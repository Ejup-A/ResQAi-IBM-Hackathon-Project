package com.codewithjupi.RESQAI.dto.response;

import com.codewithjupi.RESQAI.entity.Responder.ResponderType;
import com.codewithjupi.RESQAI.entity.Responder.AvailabilityStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResponderResponse {
    private UUID id;
    private String name;
    private ResponderType type;
    private String contactNumber;
    private String vehicleId;
    private AvailabilityStatus status;
    private Double currentLatitude;
    private Double currentLongitude;
    private String currentLocation;
    private Integer capacityLimit;
    private Integer currentLoad;
    private UUID userId;
    private String username;
    private String email;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime lastActiveAt;
    private List<AssignmentResponse> assignedIncidents; // Using AssignmentResponse for detailed assignment info
}