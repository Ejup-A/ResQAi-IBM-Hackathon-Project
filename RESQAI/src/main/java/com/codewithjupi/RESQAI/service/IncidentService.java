package com.codewithjupi.RESQAI.service;

import com.codewithjupi.RESQAI.dto.request.IncidentRequest;
import com.codewithjupi.RESQAI.dto.response.IncidentResponse;
import com.codewithjupi.RESQAI.entity.Incident;
import com.codewithjupi.RESQAI.entity.ResourceAssignment;
import com.codewithjupi.RESQAI.entity.Responder;
import com.codewithjupi.RESQAI.entity.User;
import com.codewithjupi.RESQAI.exception.ResourceNotFoundException;
import com.codewithjupi.RESQAI.repository.IncidentRepository;
import com.codewithjupi.RESQAI.repository.ResourceAssignmentRepository;
import com.codewithjupi.RESQAI.repository.ResponderRepository;
import com.codewithjupi.RESQAI.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class IncidentService {

    private final IncidentRepository incidentRepository;
    private final UserRepository userRepository;
    private final ResponderRepository responderRepository;
    private final ResourceAssignmentRepository assignmentRepository;
    private final RealtimeEventPublisher eventPublisher;

    @Transactional
    public IncidentResponse createIncident(IncidentRequest request, UUID createdById) {
        log.info("Creating incident: {}", request.getTitle());

        User createdBy = userRepository.findById(createdById)
            .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + createdById));

        Incident incident = Incident.builder()
            .title(request.getTitle())
            .description(request.getDescription())
            .category(request.getCategory())
            .severity(request.getSeverity())
            .status(Incident.IncidentStatus.REPORTED)
            .latitude(request.getLatitude())
            .longitude(request.getLongitude())
            .locationDescription(request.getLocationDescription())
            .estimatedAffectedPeople(request.getEstimatedAffectedPeople() != null ? request.getEstimatedAffectedPeople() : 0)
            .urgencyScore(request.getUrgencyScore() != null ? request.getUrgencyScore() : 5)
            .createdBy(createdBy)
            .build();

        Incident savedIncident = incidentRepository.save(incident);
        IncidentResponse response = mapToResponse(savedIncident);
        eventPublisher.publishIncident(response, "INCIDENT_CREATED");
        return response;
    }

    @Transactional(readOnly = true)
    public IncidentResponse getIncidentById(UUID id) {
        Incident incident = incidentRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Incident not found with id: " + id));
        return mapToResponse(incident);
    }

    @Transactional(readOnly = true)
    public Page<IncidentResponse> getAllIncidents(Pageable pageable) {
        return incidentRepository.findAll(pageable).map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public Page<IncidentResponse> getIncidentsForUser(String username, Pageable pageable) {
        User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));

        if (user.getRole() == User.UserRole.ADMIN || user.getRole() == User.UserRole.COORDINATOR) {
            return getAllIncidents(pageable);
        }

        if (user.getRole() == User.UserRole.RESPONDER) {
            Responder responder = responderRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Responder profile not found for user: " + username));
            return incidentRepository.findByFilters(null, null, null, responder.getId(), pageable)
                .map(this::mapToResponse);
        }

        return incidentRepository.findAll(pageable).map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public Page<IncidentResponse> getMyAssignedIncidents(String username, Pageable pageable) {
        User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));

        Responder responder = responderRepository.findByUserId(user.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Responder profile not found for user: " + username));

        return incidentRepository.findByFilters(null, null, null, responder.getId(), pageable)
            .map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public Page<IncidentResponse> getIncidentsByStatus(Incident.IncidentStatus status, Pageable pageable) {
        return incidentRepository.findByStatus(status, pageable).map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public Page<IncidentResponse> getIncidentsBySeverity(Incident.SeverityLevel severity, Pageable pageable) {
        return incidentRepository.findBySeverity(severity, pageable).map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public Page<IncidentResponse> getIncidentsByCategory(Incident.IncidentCategory category, Pageable pageable) {
        return incidentRepository.findByCategory(category, pageable).map(this::mapToResponse);
    }

    @Transactional
    public IncidentResponse assignResponder(UUID incidentId, UUID responderId) {
        log.info("Assigning responder {} to incident {}", responderId, incidentId);

        Incident incident = incidentRepository.findById(incidentId)
            .orElseThrow(() -> new ResourceNotFoundException("Incident not found with id: " + incidentId));

        Responder responder = responderRepository.findById(responderId)
            .orElseThrow(() -> new ResourceNotFoundException("Responder not found with id: " + responderId));

        if (incident.getStatus() == Incident.IncidentStatus.RESOLVED
            || incident.getStatus() == Incident.IncidentStatus.CLOSED) {
            throw new IllegalStateException("Cannot assign responder to a closed incident");
        }

        Responder previous = incident.getAssignedResponder();
        if (previous != null && !previous.getId().equals(responderId)) {
            decrementResponderLoad(previous);
        }

        if (previous == null || !previous.getId().equals(responderId)) {
            if (responder.getCurrentLoad() >= responder.getCapacityLimit()) {
                throw new IllegalStateException("Responder has reached capacity limit");
            }
            responder.setCurrentLoad(responder.getCurrentLoad() + 1);
            if (responder.getStatus() == Responder.AvailabilityStatus.AVAILABLE) {
                responder.setStatus(Responder.AvailabilityStatus.ON_DUTY);
            }
            responderRepository.save(responder);
        }

        incident.setAssignedResponder(responder);
        if (incident.getStatus() == Incident.IncidentStatus.REPORTED
            || incident.getStatus() == Incident.IncidentStatus.VERIFIED) {
            incident.setStatus(Incident.IncidentStatus.ASSIGNED);
        }

        Incident saved = incidentRepository.save(incident);

        List<ResourceAssignment.AssignmentStatus> terminal = List.of(
            ResourceAssignment.AssignmentStatus.COMPLETED,
            ResourceAssignment.AssignmentStatus.CANCELLED,
            ResourceAssignment.AssignmentStatus.REJECTED
        );

        boolean hasActiveAssignment = assignmentRepository
            .findByIncidentAndResponderAndStatusNotIn(saved, responder, terminal)
            .isPresent();

        if (!hasActiveAssignment) {
            ResourceAssignment assignment = ResourceAssignment.builder()
                .incident(saved)
                .responder(responder)
                .status(ResourceAssignment.AssignmentStatus.ACCEPTED)
                .priority(5)
                .notes("Assigned by admin")
                .assignedAt(LocalDateTime.now())
                .acceptedAt(LocalDateTime.now())
                .build();
            assignmentRepository.save(assignment);
        }

        IncidentResponse response = mapToResponse(saved);
        eventPublisher.publishIncident(response, "INCIDENT_UPDATED");
        return response;
    }

    @Transactional
    public IncidentResponse updateIncident(UUID id, IncidentRequest request) {
        log.info("Updating incident: {}", id);

        Incident incident = incidentRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Incident not found with id: " + id));

        incident.setTitle(request.getTitle());
        incident.setDescription(request.getDescription());
        incident.setCategory(request.getCategory());
        incident.setSeverity(request.getSeverity());
        incident.setLatitude(request.getLatitude());
        incident.setLongitude(request.getLongitude());
        incident.setLocationDescription(request.getLocationDescription());

        if (request.getEstimatedAffectedPeople() != null) {
            incident.setEstimatedAffectedPeople(request.getEstimatedAffectedPeople());
        }

        if (request.getUrgencyScore() != null) {
            incident.setUrgencyScore(request.getUrgencyScore());
        }

        Incident updatedIncident = incidentRepository.save(incident);
        IncidentResponse response = mapToResponse(updatedIncident);
        eventPublisher.publishIncident(response, "INCIDENT_UPDATED");
        return response;
    }

    @Transactional
    public IncidentResponse updateIncidentStatus(UUID id, Incident.IncidentStatus status, String username) {
        log.info("Updating incident status: {} to {} by {}", id, status, username);

        Incident incident = incidentRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Incident not found with id: " + id));

        User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));

        if (user.getRole() == User.UserRole.RESPONDER) {
            Responder responder = responderRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Responder profile not found"));
            if (incident.getAssignedResponder() == null
                || !incident.getAssignedResponder().getId().equals(responder.getId())) {
                throw new AccessDeniedException("You can only update incidents assigned to you");
            }
        }

        incident.setStatus(status);

        if (status == Incident.IncidentStatus.RESOLVED || status == Incident.IncidentStatus.CLOSED) {
            incident.setResolvedAt(LocalDateTime.now());
            if (incident.getAssignedResponder() != null) {
                decrementResponderLoad(incident.getAssignedResponder());
            }
        }

        Incident updatedIncident = incidentRepository.save(incident);
        IncidentResponse response = mapToResponse(updatedIncident);
        eventPublisher.publishIncident(response, "INCIDENT_UPDATED");
        return response;
    }

    @Transactional
    public IncidentResponse updateIncidentSeverity(UUID id, Incident.SeverityLevel severity) {
        log.info("Updating incident severity: {} to {}", id, severity);

        Incident incident = incidentRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Incident not found with id: " + id));

        incident.setSeverity(severity);

        Incident updatedIncident = incidentRepository.save(incident);
        IncidentResponse response = mapToResponse(updatedIncident);
        eventPublisher.publishIncident(response, "INCIDENT_UPDATED");
        return response;
    }

    @Transactional
    public void deleteIncident(UUID id) {
        log.info("Deleting incident: {}", id);

        if (!incidentRepository.existsById(id)) {
            throw new ResourceNotFoundException("Incident not found with id: " + id);
        }

        incidentRepository.deleteById(id);
    }

    private void decrementResponderLoad(Responder responder) {
        if (responder.getCurrentLoad() != null && responder.getCurrentLoad() > 0) {
            responder.setCurrentLoad(responder.getCurrentLoad() - 1);
        }
        if (responder.getCurrentLoad() != null && responder.getCurrentLoad() == 0) {
            responder.setStatus(Responder.AvailabilityStatus.AVAILABLE);
        }
        responderRepository.save(responder);
    }

    private IncidentResponse mapToResponse(Incident incident) {
        return IncidentResponse.builder()
            .id(incident.getId())
            .title(incident.getTitle())
            .description(incident.getDescription())
            .category(incident.getCategory())
            .severity(incident.getSeverity())
            .status(incident.getStatus())
            .latitude(incident.getLatitude())
            .longitude(incident.getLongitude())
            .locationDescription(incident.getLocationDescription())
            .estimatedAffectedPeople(incident.getEstimatedAffectedPeople())
            .urgencyScore(incident.getUrgencyScore())
            .createdById(incident.getCreatedBy() != null ? incident.getCreatedBy().getId() : null)
            .createdByName(incident.getCreatedBy() != null ? incident.getCreatedBy().getFullName() : null)
            .assignedResponderId(incident.getAssignedResponder() != null ? incident.getAssignedResponder().getId() : null)
            .assignedResponderName(incident.getAssignedResponder() != null ? incident.getAssignedResponder().getName() : null)
            .reportCount(incident.getReports() != null ? incident.getReports().size() : 0)
            .assignedResourceCount(incident.getResourceAssignments() != null ? incident.getResourceAssignments().size() : 0)
            .createdAt(incident.getCreatedAt())
            .updatedAt(incident.getUpdatedAt())
            .resolvedAt(incident.getResolvedAt())
            .build();
    }
}
