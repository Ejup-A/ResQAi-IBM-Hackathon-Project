package com.codewithjupi.RESQAI.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "incidents")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Incident {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private IncidentCategory category;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SeverityLevel severity;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private IncidentStatus status;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Column(nullable = false)
    private String locationDescription;

    @Column(nullable = false)
    private Integer estimatedAffectedPeople = 0;

    @Column(nullable = false)
    private Integer urgencyScore = 0;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by_id")
    private User createdBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_responder_id")
    private Responder assignedResponder;

    @OneToMany(mappedBy = "incident", cascade = CascadeType.ALL)
    private Set<EmergencyReport> reports = new HashSet<>();

    @OneToMany(mappedBy = "incident", cascade = CascadeType.ALL)
    private Set<ResourceAssignment> resourceAssignments = new HashSet<>();

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @Column
    private LocalDateTime resolvedAt;

    public enum IncidentCategory {
        EARTHQUAKE,
        FLOOD,
        FIRE,
        MEDICAL_EMERGENCY,
        MISSING_PERSON,
        WAR_CONFLICT,
        BUILDING_COLLAPSE,
        CHEMICAL_HAZARD,
        EXPLOSION,
        OTHER
    }

    public enum SeverityLevel {
        LOW,
        MEDIUM,
        HIGH,
        CRITICAL
    }

    public enum IncidentStatus {
        REPORTED,
        VERIFIED,
        ASSIGNED,
        EN_ROUTE,
        ON_SCENE,
        IN_PROGRESS,
        RESOLVED,
        CLOSED,
        FALSE_ALARM
    }
}

// Made with Bob
