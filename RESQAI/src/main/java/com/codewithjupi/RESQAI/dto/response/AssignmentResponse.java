package com.codewithjupi.RESQAI.dto.response;

import com.codewithjupi.RESQAI.entity.ResourceAssignment.AssignmentStatus;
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
public class AssignmentResponse {
    private UUID id;
    private IncidentSummaryResponse incident;
    private ResponderSummaryResponse responder;
    private AssignmentStatus status;
    private Integer priority;
    private String notes;
    private LocalDateTime assignedAt;
    private LocalDateTime acceptedAt;
    private LocalDateTime arrivedAt;
    private LocalDateTime completedAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}