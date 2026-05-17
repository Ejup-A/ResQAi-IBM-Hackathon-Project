package com.codewithjupi.RESQAI.dto.response;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Maps the JSON envelope returned by watsonx.ai /ml/v1/text/generation.
 *
 * <p>Unknown fields are ignored so the DTO stays forward-compatible as the
 * IBM API evolves.
 */
@Getter
@NoArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class WatsonxResponse {

    @JsonProperty("model_id")
    private String modelId;

    @JsonProperty("created_at")
    private String createdAt;

    @JsonProperty("results")
    private List<Result> results;

    // -------------------------------------------------------------------------
    // Nested result entry
    // -------------------------------------------------------------------------

    @Getter
    @NoArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Result {

        @JsonProperty("generated_text")
        private String generatedText;

        @JsonProperty("generated_token_count")
        private int generatedTokenCount;

        @JsonProperty("input_token_count")
        private int inputTokenCount;

        @JsonProperty("stop_reason")
        private String stopReason;
    }
}