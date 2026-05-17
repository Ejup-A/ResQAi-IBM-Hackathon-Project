package com.codewithjupi.RESQAI.dto.response;

import com.codewithjupi.RESQAI.entity.Incident;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IncidentResponse {

    private UUID id;
    private String title;
    private String description;
    private Incident.IncidentCategory category;
    private Incident.SeverityLevel severity;
    private Incident.IncidentStatus status;
    private Double latitude;
    private Double longitude;
    private String locationDescription;
    private Integer estimatedAffectedPeople;
    private Integer urgencyScore;
    private UUID createdById;
    private String createdByName;
    private UUID assignedResponderId;
    private String assignedResponderName;
    private Integer reportCount;
    private Integer assignedResourceCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime resolvedAt;
}

// Made with Bob
