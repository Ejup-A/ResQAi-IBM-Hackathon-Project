package com.codewithjupi.RESQAI.dto.response;

import com.codewithjupi.RESQAI.entity.Incident;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AIAnalysisResponse {

    private Integer severityScore;
    private Incident.IncidentCategory detectedCategory;
    private Integer urgencyLevel;
    private Integer estimatedAffectedPeople;
    private String analysisNotes;
    private Boolean requiresImmediateAction;
    private String recommendedAction;
}

// Made with Bob
