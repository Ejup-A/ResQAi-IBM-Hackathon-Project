package com.codewithjupi.RESQAI.service;

import com.codewithjupi.RESQAI.dto.request.WatsonxRequest;
import com.codewithjupi.RESQAI.dto.response.WatsonxResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import okhttp3.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.concurrent.TimeUnit;

/**
 * HTTP client for IBM watsonx.ai text generation.
 *
 * <p>Responsibilities:
 * <ul>
 *   <li>Exchange an IBM Cloud API key for a short-lived IAM bearer token
 *       (cached for its lifetime, refreshed 60 s before expiry).</li>
 *   <li>POST prompts to the watsonx.ai generation endpoint.</li>
 *   <li>Retry up to {@value MAX_RETRIES} times with exponential back-off;
 *       force-refresh the IAM token on HTTP 401.</li>
 *   <li>Expose two high-level helpers used by the triage and summarization
 *       services: {@link #analyzeDisasterReport} and {@link #generateSummary}.</li>
 * </ul>
 *
 * <p>This bean is only registered when {@code watsonx.enabled=true} so the
 * application starts cleanly without IBM credentials in development.
 */
@Service
@ConditionalOnProperty(name = "watsonx.enabled", havingValue = "true")
@Slf4j
public class WatsonxService {

    // -------------------------------------------------------------------------
    // Constants
    // -------------------------------------------------------------------------

    private static final String IAM_TOKEN_URL   = "https://iam.cloud.ibm.com/identity/token";
    private static final String GENERATION_PATH = "/ml/v1/text/generation?version=2023-05-29";
    private static final MediaType JSON_MEDIA   = MediaType.get("application/json; charset=utf-8");
    private static final MediaType FORM_MEDIA   = MediaType.get("application/x-www-form-urlencoded");

    private static final int  MAX_RETRIES         = 3;
    private static final long INITIAL_BACKOFF_MS  = 1_000L;
    /** Refresh IAM token this many seconds before it actually expires. */
    private static final long TOKEN_BUFFER_SECS   = 60L;

    // -------------------------------------------------------------------------
    // Config
    // -------------------------------------------------------------------------

    @Value("${watsonx.api-key}")
    private String apiKey;

    @Value("${watsonx.project-id}")
    private String projectId;

    @Value("${watsonx.url}")
    private String watsonxUrl;

    @Value("${watsonx.model-id}")
    private String modelId;

    @Value("${watsonx.max-tokens:500}")
    private int defaultMaxTokens;

    @Value("${watsonx.temperature:0.7}")
    private double temperature;

    // -------------------------------------------------------------------------
    // Infrastructure
    // -------------------------------------------------------------------------

    private final OkHttpClient httpClient;
    private final ObjectMapper objectMapper;

    /** Cached IAM bearer token. */
    private volatile String cachedIamToken;
    /** Epoch-millisecond at which the cached token becomes stale. */
    private volatile long   tokenExpiryMs = 0L;

    public WatsonxService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
        this.httpClient = new OkHttpClient.Builder()
                .connectTimeout(15, TimeUnit.SECONDS)
                .readTimeout(30, TimeUnit.SECONDS)
                .writeTimeout(15, TimeUnit.SECONDS)
                .build();
    }

    // =========================================================================
    // Public API
    // =========================================================================

    /**
     * Low-level text generation. Returns the model's raw generated text, or
     * {@code null} if every retry failed.
     *
     * @param prompt          Full prompt string to send to the model.
     * @param maxTokensOverride Override the configured default; pass {@code 0}
     *                          to use the configured {@code watsonx.max-tokens}.
     */
    public String generateText(String prompt, int maxTokensOverride) {
        int tokensLimit = maxTokensOverride > 0 ? maxTokensOverride : defaultMaxTokens;
        try {
            String token = getIamToken();
            String requestJson = objectMapper.writeValueAsString(buildRequest(prompt, tokensLimit));
            return executeWithRetry(token, requestJson);
        } catch (Exception e) {
            log.error("WatsonxService.generateText failed after retries: {}", e.getMessage(), e);
            return null;
        }
    }

    /**
     * Structured disaster-report analysis.
     * Returns the model's raw response (caller parses JSON).
     */
    public String analyzeDisasterReport(String content, String location) {
        log.debug("Sending triage prompt — location={}", location);
        return generateText(buildTriagePrompt(content, location), 500);
    }

    /**
     * Operational summary generation from pre-assembled context string.
     */
    public String generateSummary(String context) {
        log.debug("Sending summarization prompt");
        return generateText(buildSummaryPrompt(context), 300);
    }

    // =========================================================================
    // Prompt templates
    // =========================================================================

    private String buildTriagePrompt(String content, String location) {
        return """
                You are an emergency response AI analyzing disaster reports.

                Report Content: %s
                Location: %s

                Analyze this emergency report and provide:
                1. Severity Score (1-10): How severe is this emergency?
                2. Category: EARTHQUAKE, FLOOD, FIRE, MEDICAL_EMERGENCY, BUILDING_COLLAPSE, \
                WAR_CONFLICT, CHEMICAL_HAZARD, EXPLOSION, MISSING_PERSON, or OTHER
                3. Urgency Level (1-10): How urgent is immediate response?
                4. Estimated Affected People: Number of people potentially affected
                5. Recommended Actions: Specific emergency response actions

                Respond ONLY with valid JSON and no other text:
                {
                  "severityScore": <1-10>,
                  "category": "<CATEGORY>",
                  "urgencyLevel": <1-10>,
                  "estimatedAffected": <number>,
                  "recommendedAction": "<action description>"
                }
                """.formatted(content, location);
    }

    private String buildSummaryPrompt(String context) {
        return """
                You are an emergency command center AI generating operational summaries.

                %s

                Generate a concise operational summary (2-3 sentences) for emergency \
                coordinators highlighting the most critical information and recommended \
                priorities. Be direct, factual, and action-oriented.
                """.formatted(context);
    }

    // =========================================================================
    // HTTP execution with retry + exponential back-off
    // =========================================================================

    private String executeWithRetry(String iamToken, String jsonBody) throws IOException {
        IOException lastException = null;
        long backoffMs = INITIAL_BACKOFF_MS;

        for (int attempt = 1; attempt <= MAX_RETRIES; attempt++) {
            try {
                Request request = new Request.Builder()
                        .url(watsonxUrl + GENERATION_PATH)
                        .addHeader("Authorization", "Bearer " + iamToken)
                        .addHeader("Content-Type", "application/json")
                        .post(RequestBody.create(jsonBody, JSON_MEDIA))
                        .build();

                try (Response response = httpClient.newCall(request).execute()) {
                    if (!response.isSuccessful()) {
                        String errBody = response.body() != null ? response.body().string() : "(empty)";
                        log.warn("watsonx attempt {}/{} — HTTP {}: {}", attempt, MAX_RETRIES,
                                response.code(), errBody);

                        if (response.code() == 401) {
                            // Force IAM token refresh before next attempt
                            invalidateToken();
                            iamToken = getIamToken();
                        }
                        throw new IOException("HTTP " + response.code());
                    }

                    String raw = response.body().string();
                    log.debug("watsonx raw response: {}", raw);
                    return extractGeneratedText(raw);
                }
            } catch (IOException e) {
                lastException = e;
                if (attempt < MAX_RETRIES) {
                    log.warn("watsonx attempt {}/{} failed ({}); retrying in {} ms",
                            attempt, MAX_RETRIES, e.getMessage(), backoffMs);
                    sleep(backoffMs);
                    backoffMs *= 2;
                }
            }
        }
        throw lastException;
    }

    private String extractGeneratedText(String raw) throws IOException {
        WatsonxResponse resp = objectMapper.readValue(raw, WatsonxResponse.class);
        if (resp.getResults() == null || resp.getResults().isEmpty()) {
            throw new IOException("watsonx response contained no results");
        }
        return resp.getResults().get(0).getGeneratedText();
    }

    // =========================================================================
    // IAM token management
    // =========================================================================

    private synchronized String getIamToken() throws IOException {
        if (cachedIamToken != null && System.currentTimeMillis() < tokenExpiryMs) {
            return cachedIamToken;
        }

        log.info("Refreshing IBM IAM bearer token");
        String formBody = "grant_type=urn:ibm:params:oauth:grant-type:apikey&apikey=" + apiKey;

        Request request = new Request.Builder()
                .url(IAM_TOKEN_URL)
                .addHeader("Content-Type", "application/x-www-form-urlencoded")
                .post(RequestBody.create(formBody, FORM_MEDIA))
                .build();

        try (Response response = httpClient.newCall(request).execute()) {
            if (!response.isSuccessful()) {
                throw new IOException("IAM token request failed — HTTP " + response.code());
            }
            var node = objectMapper.readTree(response.body().string());
            cachedIamToken = node.get("access_token").asText();
            long expiresIn  = node.path("expires_in").asLong(3600L);
            tokenExpiryMs  = System.currentTimeMillis() + (expiresIn - TOKEN_BUFFER_SECS) * 1_000L;
            log.info("IAM token refreshed; valid for {} s", expiresIn - TOKEN_BUFFER_SECS);
            return cachedIamToken;
        }
    }

    private synchronized void invalidateToken() {
        cachedIamToken = null;
        tokenExpiryMs  = 0L;
    }

    // =========================================================================
    // Request builder
    // =========================================================================

    private WatsonxRequest buildRequest(String prompt, int tokensLimit) {
        return WatsonxRequest.builder()
                .modelId(modelId)
                .input(prompt)
                .parameters(WatsonxRequest.Parameters.builder()
                        .maxNewTokens(tokensLimit)
                        .temperature(temperature)
                        .topP(0.9)
                        .topK(50)
                        .build())
                .projectId(projectId)
                .build();
    }

    // =========================================================================
    // Utility
    // =========================================================================

    private static void sleep(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
        }
    }
}