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
@Table(name = "resource_assignments")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResourceAssignment {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "incident_id", nullable = false)
    private Incident incident;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "responder_id", nullable = false)
    private Responder responder;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AssignmentStatus status;

    @Column(nullable = false)
    private Integer priority = 5;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column
    private LocalDateTime assignedAt;

    @Column
    private LocalDateTime acceptedAt;

    @Column
    private LocalDateTime arrivedAt;

    @Column
    private LocalDateTime completedAt;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public enum AssignmentStatus {
        PENDING,
        ACCEPTED,
        EN_ROUTE,
        ON_SITE,
        COMPLETED,
        CANCELLED,
        REJECTED
    }
}

// Made with Bob
