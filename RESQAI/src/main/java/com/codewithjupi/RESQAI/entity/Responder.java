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
@Table(name = "responders")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Responder {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ResponderType type;

    @Column(nullable = false)
    private String contactNumber;

    @Column
    private String vehicleId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AvailabilityStatus status;

    @Column
    private Double currentLatitude;

    @Column
    private Double currentLongitude;

    @Column
    private String currentLocation;

    @Column(nullable = false)
    private Integer capacityLimit = 1;

    @Column(nullable = false)
    private Integer currentLoad = 0;

    @OneToMany(mappedBy = "assignedResponder", cascade = CascadeType.ALL)
    private Set<Incident> assignedIncidents = new HashSet<>();

    @OneToMany(mappedBy = "responder", cascade = CascadeType.ALL)
    private Set<ResourceAssignment> resourceAssignments = new HashSet<>();

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @Column
    private LocalDateTime lastActiveAt;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", unique = true)
    private User user;

    public enum ResponderType {
        AMBULANCE,
        FIRE_BRIGADE,
        POLICE,
        RESCUE_TEAM,
        MEDICAL_TEAM,
        MILITARY,
        VOLUNTEER,
        NGO
    }

    public enum AvailabilityStatus {
        AVAILABLE,
        ON_DUTY,
        UNAVAILABLE,
        OFF_DUTY,
        MAINTENANCE
    }
}

// Made with Bob
