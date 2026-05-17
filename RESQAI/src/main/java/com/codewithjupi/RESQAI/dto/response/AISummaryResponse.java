package com.codewithjupi.RESQAI.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AISummaryResponse {

    private String overallSummary;
    private Integer totalIncidents;
    private Integer criticalIncidents;
    private Integer highSeverityIncidents;
    private Integer totalAffectedPeople;
    private Map<String, Integer> incidentsByCategory;
    private Map<String, Integer> incidentsByRegion;
    private String resourceStatus;
    private String urgentActions;
    private String recommendations;
}

// Made with Bob
