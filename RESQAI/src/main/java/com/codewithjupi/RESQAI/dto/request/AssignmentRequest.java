package com.codewithjupi.RESQAI.dto.request;

import com.codewithjupi.RESQAI.entity.ResourceAssignment.AssignmentStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssignmentRequest {
    private UUID incidentId;
    private UUID responderId;
    private AssignmentStatus status;
    private Integer priority;
    private String notes;
}