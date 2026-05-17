package com.codewithjupi.RESQAI.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Getter;

/**
 * Request body for the IBM watsonx.ai /ml/v1/text/generation endpoint.
 *
 * <p>Uses {@code @Builder} so call sites stay readable:
 * <pre>{@code
 *   WatsonxRequest.builder()
 *       .modelId("ibm/granite-13b-chat-v2")
 *       .input(prompt)
 *       .parameters(WatsonxRequest.Parameters.builder()
 *           .maxNewTokens(500).temperature(0.7).topP(0.9).topK(50).build())
 *       .projectId(projectId)
 *       .build();
 * }</pre>
 */
@Getter
@Builder
public class WatsonxRequest {

    @JsonProperty("model_id")
    private String modelId;

    @JsonProperty("input")
    private String input;

    @JsonProperty("parameters")
    private Parameters parameters;

    @JsonProperty("project_id")
    private String projectId;

    // -------------------------------------------------------------------------
    // Nested parameters object
    // -------------------------------------------------------------------------

    @Getter
    @Builder
    public static class Parameters {

        @JsonProperty("max_new_tokens")
        private int maxNewTokens;

        @JsonProperty("temperature")
        private double temperature;

        @JsonProperty("top_p")
        private double topP;

        @JsonProperty("top_k")
        private int topK;
    }
}