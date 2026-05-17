package com.codewithjupi.RESQAI.controller;

import com.codewithjupi.RESQAI.dto.request.IncidentRequest;
import com.codewithjupi.RESQAI.dto.response.IncidentResponse;
import com.codewithjupi.RESQAI.entity.Incident;
import com.codewithjupi.RESQAI.security.SecurityUtils;
import com.codewithjupi.RESQAI.service.IncidentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/incidents")
@RequiredArgsConstructor
@Tag(name = "Incidents", description = "Incident management APIs")
public class IncidentController {

    private final IncidentService incidentService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'COORDINATOR', 'CITIZEN')")
    @Operation(summary = "Create incident", description = "Create a new incident")
    public ResponseEntity<IncidentResponse> createIncident(
            @Valid @RequestBody IncidentRequest request,
            @RequestParam UUID createdById) {
        IncidentResponse response = incidentService.createIncident(request, createdById);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get incident by ID", description = "Retrieve incident details by ID")
    public ResponseEntity<IncidentResponse> getIncidentById(@PathVariable UUID id) {
        IncidentResponse response = incidentService.getIncidentById(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    @Operation(summary = "Get incidents", description = "Retrieve incidents (role-filtered for responders)")
    public ResponseEntity<Page<IncidentResponse>> getIncidents(Pageable pageable) {
        String username = SecurityUtils.getCurrentUsername();
        Page<IncidentResponse> incidents = incidentService.getIncidentsForUser(username, pageable);
        return ResponseEntity.ok(incidents);
    }

    @GetMapping("/assigned/me")
    @PreAuthorize("hasAnyRole('ADMIN', 'RESPONDER')")
    @Operation(summary = "Get my assigned incidents", description = "Retrieve incidents assigned to the current responder")
    public ResponseEntity<Page<IncidentResponse>> getMyAssignedIncidents(Pageable pageable) {
        String username = SecurityUtils.getCurrentUsername();
        Page<IncidentResponse> incidents = incidentService.getMyAssignedIncidents(username, pageable);
        return ResponseEntity.ok(incidents);
    }

    @GetMapping("/status/{status}")
    @Operation(summary = "Get incidents by status", description = "Retrieve incidents filtered by status")
    public ResponseEntity<Page<IncidentResponse>> getIncidentsByStatus(
            @PathVariable Incident.IncidentStatus status,
            Pageable pageable) {
        Page<IncidentResponse> incidents = incidentService.getIncidentsByStatus(status, pageable);
        return ResponseEntity.ok(incidents);
    }

    @GetMapping("/severity/{severity}")
    @Operation(summary = "Get incidents by severity", description = "Retrieve incidents filtered by severity level")
    public ResponseEntity<Page<IncidentResponse>> getIncidentsBySeverity(
            @PathVariable Incident.SeverityLevel severity,
            Pageable pageable) {
        Page<IncidentResponse> incidents = incidentService.getIncidentsBySeverity(severity, pageable);
        return ResponseEntity.ok(incidents);
    }

    @GetMapping("/category/{category}")
    @Operation(summary = "Get incidents by category", description = "Retrieve incidents filtered by category")
    public ResponseEntity<Page<IncidentResponse>> getIncidentsByCategory(
            @PathVariable Incident.IncidentCategory category,
            Pageable pageable) {
        Page<IncidentResponse> incidents = incidentService.getIncidentsByCategory(category, pageable);
        return ResponseEntity.ok(incidents);
    }

    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Assign responder", description = "Assign a responder to an incident")
    public ResponseEntity<IncidentResponse> assignResponder(
            @PathVariable UUID id,
            @RequestParam UUID responderId) {
        IncidentResponse response = incidentService.assignResponder(id, responderId);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'COORDINATOR')")
    @Operation(summary = "Update incident", description = "Update incident details")
    public ResponseEntity<IncidentResponse> updateIncident(
            @PathVariable UUID id,
            @Valid @RequestBody IncidentRequest request) {
        IncidentResponse response = incidentService.updateIncident(id, request);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'RESPONDER', 'COORDINATOR')")
    @Operation(summary = "Update incident status", description = "Update the status of an incident")
    public ResponseEntity<IncidentResponse> updateIncidentStatus(
            @PathVariable UUID id,
            @RequestParam Incident.IncidentStatus status) {
        String username = SecurityUtils.getCurrentUsername();
        IncidentResponse response = incidentService.updateIncidentStatus(id, status, username);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/severity")
    @PreAuthorize("hasAnyRole('ADMIN', 'COORDINATOR')")
    @Operation(summary = "Update incident severity", description = "Update the severity level of an incident")
    public ResponseEntity<IncidentResponse> updateIncidentSeverity(
            @PathVariable UUID id,
            @RequestParam Incident.SeverityLevel severity) {
        IncidentResponse response = incidentService.updateIncidentSeverity(id, severity);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete incident", description = "Delete an incident")
    public ResponseEntity<Void> deleteIncident(@PathVariable UUID id) {
        incidentService.deleteIncident(id);
        return ResponseEntity.noContent().build();
    }
}
