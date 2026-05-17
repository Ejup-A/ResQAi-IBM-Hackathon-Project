package com.codewithjupi.RESQAI.service;

import com.codewithjupi.RESQAI.dto.request.AssignmentRequest;
import com.codewithjupi.RESQAI.dto.response.AssignmentResponse;
import com.codewithjupi.RESQAI.dto.response.IncidentSummaryResponse;
import com.codewithjupi.RESQAI.dto.response.ResponderSummaryResponse;
import com.codewithjupi.RESQAI.entity.Incident;
import com.codewithjupi.RESQAI.entity.ResourceAssignment;
import com.codewithjupi.RESQAI.entity.Responder;
import com.codewithjupi.RESQAI.exception.ResourceNotFoundException;
import com.codewithjupi.RESQAI.repository.IncidentRepository;
import com.codewithjupi.RESQAI.repository.ResourceAssignmentRepository;
import com.codewithjupi.RESQAI.repository.ResponderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ResourceAssignmentService {

    private final ResourceAssignmentRepository assignmentRepository;
    private final IncidentRepository incidentRepository;
    private final ResponderRepository responderRepository;
    private final IncidentService incidentService;

    @Transactional
    public AssignmentResponse createAssignment(AssignmentRequest request) {
        if (request.getIncidentId() == null || request.getResponderId() == null) {
            throw new IllegalArgumentException("incidentId and responderId are required");
        }

        incidentService.assignResponder(request.getIncidentId(), request.getResponderId());

        Incident incident = incidentRepository.findById(request.getIncidentId())
                .orElseThrow(() -> new ResourceNotFoundException("Incident not found"));
        Responder responder = responderRepository.findById(request.getResponderId())
                .orElseThrow(() -> new ResourceNotFoundException("Responder not found"));

        List<ResourceAssignment.AssignmentStatus> terminal = List.of(
            ResourceAssignment.AssignmentStatus.COMPLETED,
            ResourceAssignment.AssignmentStatus.CANCELLED,
            ResourceAssignment.AssignmentStatus.REJECTED
        );

        ResourceAssignment assignment = assignmentRepository
            .findByIncidentAndResponderAndStatusNotIn(incident, responder, terminal)
            .orElseThrow(() -> new ResourceNotFoundException("Assignment not found after creation"));

        return mapToAssignmentResponse(assignment);
    }

    @Transactional(readOnly = true)
    public List<AssignmentResponse> getAllAssignments() {
        return assignmentRepository.findAll().stream()
                .map(this::mapToAssignmentResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public AssignmentResponse getAssignmentById(UUID id) {
        ResourceAssignment assignment = assignmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment not found"));
        return mapToAssignmentResponse(assignment);
    }

    @Transactional(readOnly = true)
    public List<AssignmentResponse> getAssignmentsByResponderId(UUID responderId) {
        Responder responder = responderRepository.findById(responderId)
                .orElseThrow(() -> new ResourceNotFoundException("Responder not found"));
        return assignmentRepository.findByResponder(responder).stream()
                .map(this::mapToAssignmentResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public AssignmentResponse updateAssignmentStatus(UUID id, ResourceAssignment.AssignmentStatus newStatus) {
        ResourceAssignment existingAssignment = assignmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment not found"));

        existingAssignment.setStatus(newStatus);

        if (newStatus.equals(ResourceAssignment.AssignmentStatus.ACCEPTED)) {
            existingAssignment.setAcceptedAt(LocalDateTime.now());
        } else if (newStatus.equals(ResourceAssignment.AssignmentStatus.ON_SITE)) {
            existingAssignment.setArrivedAt(LocalDateTime.now());
        } else if (newStatus.equals(ResourceAssignment.AssignmentStatus.COMPLETED)) {
            existingAssignment.setCompletedAt(LocalDateTime.now());
        }

        ResourceAssignment updatedAssignment = assignmentRepository.save(existingAssignment);
        return mapToAssignmentResponse(updatedAssignment);
    }

    @Transactional
    public void deleteAssignment(UUID id) {
        if (!assignmentRepository.existsById(id)) {
            throw new ResourceNotFoundException("Assignment not found");
        }
        assignmentRepository.deleteById(id);
    }

    private AssignmentResponse mapToAssignmentResponse(ResourceAssignment assignment) {
        return AssignmentResponse.builder()
                .id(assignment.getId())
                .incident(IncidentSummaryResponse.builder()
                        .id(assignment.getIncident().getId())
                        .title(assignment.getIncident().getTitle())
                        .category(assignment.getIncident().getCategory())
                        .severity(assignment.getIncident().getSeverity())
                        .status(assignment.getIncident().getStatus())
                        .locationDescription(assignment.getIncident().getLocationDescription())
                        .createdAt(assignment.getIncident().getCreatedAt())
                        .build())
                .responder(ResponderSummaryResponse.builder()
                        .id(assignment.getResponder().getId())
                        .name(assignment.getResponder().getName())
                        .type(assignment.getResponder().getType())
                        .status(assignment.getResponder().getStatus())
                        .contactNumber(assignment.getResponder().getContactNumber())
                        .currentLocation(assignment.getResponder().getCurrentLocation())
                        .build())
                .status(assignment.getStatus())
                .priority(assignment.getPriority())
                .notes(assignment.getNotes())
                .assignedAt(assignment.getAssignedAt())
                .acceptedAt(assignment.getAcceptedAt())
                .arrivedAt(assignment.getArrivedAt())
                .completedAt(assignment.getCompletedAt())
                .createdAt(assignment.getCreatedAt())
                .updatedAt(assignment.getUpdatedAt())
                .build();
    }
}
