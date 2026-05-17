package com.codewithjupi.RESQAI.dto.response;

import com.codewithjupi.RESQAI.entity.EmergencyReport;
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
public class EmergencyReportResponse {

    private UUID id;
    private String content;
    private EmergencyReport.ReportType reportType;
    private Double latitude;
    private Double longitude;
    private String locationDescription;
    private String imageUrl;
    private String voiceTranscription;
    private String mediaUrl;
    private UUID reporterId;
    private String reporterName;
    private UUID incidentId;
    private EmergencyReport.ReportStatus status;
    private Integer credibilityScore;
    private Boolean isFlagged;
    private String flagReason;
    private Integer aiSeverityScore;
    private Incident.IncidentCategory aiDetectedCategory;
    private Integer aiUrgencyLevel;
    private Integer aiEstimatedAffected;
    private String aiAnalysisNotes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime verifiedAt;
}

// Made with Bob
