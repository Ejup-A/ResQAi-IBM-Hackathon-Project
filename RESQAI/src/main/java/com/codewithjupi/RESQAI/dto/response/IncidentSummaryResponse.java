package com.codewithjupi.RESQAI.dto.response;

import com.codewithjupi.RESQAI.entity.Incident.IncidentCategory;
import com.codewithjupi.RESQAI.entity.Incident.SeverityLevel;
import com.codewithjupi.RESQAI.entity.Incident.IncidentStatus;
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
public class IncidentSummaryResponse {
    private UUID id;
    private String title;
    private IncidentCategory category;
    private SeverityLevel severity;
    private IncidentStatus status;
    private String locationDescription;
    private LocalDateTime createdAt;
}