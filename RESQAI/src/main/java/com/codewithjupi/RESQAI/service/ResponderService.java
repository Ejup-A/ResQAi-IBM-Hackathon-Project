package com.codewithjupi.RESQAI.service;

import com.codewithjupi.RESQAI.dto.request.ResponderRequest;
import com.codewithjupi.RESQAI.dto.response.AssignmentResponse;
import com.codewithjupi.RESQAI.dto.response.IncidentSummaryResponse;
import com.codewithjupi.RESQAI.dto.response.ResponderResponse;
import com.codewithjupi.RESQAI.dto.response.ResponderSummaryResponse;
import com.codewithjupi.RESQAI.entity.Responder;
import com.codewithjupi.RESQAI.entity.User;
import com.codewithjupi.RESQAI.exception.ResourceNotFoundException;
import com.codewithjupi.RESQAI.repository.ResponderRepository;
import com.codewithjupi.RESQAI.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ResponderService {

    private final ResponderRepository responderRepository;
    private final UserRepository userRepository;
    private final RealtimeEventPublisher eventPublisher;

    @Transactional
    public ResponderResponse createResponder(ResponderRequest request) {
        User user = null;
        if (request.getUserId() != null) {
            user = userRepository.findById(request.getUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("User not found"));
            if (!user.getRole().equals(User.UserRole.RESPONDER)) {
                throw new IllegalArgumentException("User is not a RESPONDER");
            }
            if (user.getResponder() != null) {
                throw new IllegalArgumentException("User already linked to a responder");
            }
        }

        Responder responder = Responder.builder()
                .name(request.getName())
                .type(request.getType())
                .contactNumber(request.getContactNumber())
                .vehicleId(request.getVehicleId())
                .status(request.getStatus() != null ? request.getStatus() : Responder.AvailabilityStatus.AVAILABLE)
                .currentLatitude(request.getCurrentLatitude())
                .currentLongitude(request.getCurrentLongitude())
                .currentLocation(request.getCurrentLocation())
                .capacityLimit(request.getCapacityLimit() != null ? request.getCapacityLimit() : 5)
                .currentLoad(request.getCurrentLoad() != null ? request.getCurrentLoad() : 0)
                .user(user)
                .build();

        Responder savedResponder = responderRepository.save(responder);
        if (user != null) {
            user.setResponder(savedResponder);
            userRepository.save(user);
        }

        ResponderResponse response = mapToResponderResponse(savedResponder);
        eventPublisher.publishResponder(response, "RESPONDER_CREATED");
        return response;
    }

    @Transactional(readOnly = true)
    public Page<ResponderResponse> getAllResponders(Pageable pageable) {
        List<ResponderResponse> all = responderRepository.findAllRespondersForAdmin().stream()
                .map(this::mapToResponderResponse)
                .collect(Collectors.toList());
        return paginate(all, pageable);
    }

    @Transactional(readOnly = true)
    public List<ResponderResponse> getAllRespondersList() {
        return responderRepository.findAll().stream()
                .map(this::mapToResponderResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ResponderResponse getResponderById(UUID id) {
        Responder responder = responderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Responder not found"));
        return mapToResponderResponse(responder);
    }

    @Transactional(readOnly = true)
    public ResponderResponse getResponderByUserId(UUID userId) {
        Responder responder = responderRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Responder not found for user"));
        return mapToResponderResponse(responder);
    }

    @Transactional(readOnly = true)
    public List<ResponderResponse> getAvailableResponders() {
        return responderRepository.findAvailableResponders().stream()
                .map(this::mapToResponderResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ResponderResponse> getRespondersByType(Responder.ResponderType type) {
        return responderRepository.findByType(type).stream()
                .map(this::mapToResponderResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ResponderResponse> getRespondersByStatus(Responder.AvailabilityStatus status) {
        return responderRepository.findByStatus(status).stream()
                .map(this::mapToResponderResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public ResponderResponse updateResponder(UUID id, ResponderRequest request) {
        Responder existingResponder = responderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Responder not found"));

        existingResponder.setName(request.getName());
        existingResponder.setType(request.getType());
        existingResponder.setContactNumber(request.getContactNumber());
        existingResponder.setVehicleId(request.getVehicleId());
        if (request.getStatus() != null) {
            existingResponder.setStatus(request.getStatus());
        }
        existingResponder.setCurrentLatitude(request.getCurrentLatitude());
        existingResponder.setCurrentLongitude(request.getCurrentLongitude());
        existingResponder.setCurrentLocation(request.getCurrentLocation());
        if (request.getCapacityLimit() != null) {
            existingResponder.setCapacityLimit(request.getCapacityLimit());
        }

        Responder updatedResponder = responderRepository.save(existingResponder);
        ResponderResponse response = mapToResponderResponse(updatedResponder);
        eventPublisher.publishResponder(response, "RESPONDER_UPDATED");
        return response;
    }

    @Transactional
    public ResponderResponse updateResponderStatus(UUID id, Responder.AvailabilityStatus status) {
        Responder responder = responderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Responder not found"));
        responder.setStatus(status);
        responder.setLastActiveAt(LocalDateTime.now());
        Responder updated = responderRepository.save(responder);
        ResponderResponse response = mapToResponderResponse(updated);
        eventPublisher.publishResponder(response, "RESPONDER_UPDATED");
        return response;
    }

    @Transactional
    public ResponderResponse updateResponderLocation(UUID id, Double latitude, Double longitude, String location) {
        Responder responder = responderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Responder not found"));
        responder.setCurrentLatitude(latitude);
        responder.setCurrentLongitude(longitude);
        responder.setCurrentLocation(location);
        responder.setLastActiveAt(LocalDateTime.now());
        Responder updated = responderRepository.save(responder);
        ResponderResponse response = mapToResponderResponse(updated);
        eventPublisher.publishResponder(response, "RESPONDER_UPDATED");
        return response;
    }

    @Transactional
    public void deleteResponder(UUID id) {
        Responder responder = responderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Responder not found"));
        User user = responder.getUser();
        if (user != null) {
            user.setResponder(null);
            userRepository.save(user);
        }
        responderRepository.delete(responder);
    }

    private Page<ResponderResponse> paginate(List<ResponderResponse> list, Pageable pageable) {
        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), list.size());
        List<ResponderResponse> pageContent = start > list.size() ? List.of() : list.subList(start, end);
        return new PageImpl<>(pageContent, pageable, list.size());
    }

    private ResponderResponse mapToResponderResponse(Responder responder) {
        List<AssignmentResponse> assignments = responder.getResourceAssignments() == null
            ? List.of()
            : responder.getResourceAssignments().stream()
                .map(assignment -> AssignmentResponse.builder()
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
                        .build())
                .collect(Collectors.toList());

        return ResponderResponse.builder()
                .id(responder.getId())
                .name(responder.getName())
                .type(responder.getType())
                .contactNumber(responder.getContactNumber())
                .vehicleId(responder.getVehicleId())
                .status(responder.getStatus())
                .currentLatitude(responder.getCurrentLatitude())
                .currentLongitude(responder.getCurrentLongitude())
                .currentLocation(responder.getCurrentLocation())
                .capacityLimit(responder.getCapacityLimit())
                .currentLoad(responder.getCurrentLoad())
                .userId(responder.getUser() != null ? responder.getUser().getId() : null)
                .username(responder.getUser() != null ? responder.getUser().getUsername() : null)
                .email(responder.getUser() != null ? responder.getUser().getEmail() : null)
                .createdAt(responder.getCreatedAt())
                .updatedAt(responder.getUpdatedAt())
                .lastActiveAt(responder.getLastActiveAt())
                .assignedIncidents(assignments)
                .build();
    }
}
