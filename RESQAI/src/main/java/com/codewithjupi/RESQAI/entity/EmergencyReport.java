package com.codewithjupi.RESQAI.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "emergency_reports")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmergencyReport {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ReportType reportType;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Column(nullable = false)
    private String locationDescription;

    @Column
    private String imageUrl;

    @Column(columnDefinition = "TEXT")
    private String voiceTranscription;

    @Column
    private String mediaUrl;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reporter_id", nullable = false)
    private User reporter;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "incident_id")
    private Incident incident;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ReportStatus status;

    @Column(nullable = false)
    private Integer credibilityScore = 50;

    @Column(nullable = false)
    private Boolean isFlagged = false;

    @Column
    private String flagReason;

    @Column(nullable = false)
    private Integer aiSeverityScore = 0;

    @Enumerated(EnumType.STRING)
    @Column
    private Incident.IncidentCategory aiDetectedCategory;

    @Column(nullable = false)
    private Integer aiUrgencyLevel = 0;

    @Column
    private Integer aiEstimatedAffected = 0;

    @Column(columnDefinition = "TEXT")
    private String aiAnalysisNotes;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @Column
    private LocalDateTime verifiedAt;

    public enum ReportType {
        TEXT,
        IMAGE,
        VOICE,
        VIDEO,
        MIXED
    }

    public enum ReportStatus {
        PENDING,
        VERIFIED,
        REJECTED,
        SPAM,
        DUPLICATE,
        ASSIGNED_TO_INCIDENT
    }
}

// Made with Bob
