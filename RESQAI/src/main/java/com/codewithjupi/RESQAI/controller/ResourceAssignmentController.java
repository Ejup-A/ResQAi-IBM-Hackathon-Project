package com.codewithjupi.RESQAI.controller;

import com.codewithjupi.RESQAI.dto.request.AssignmentRequest;
import com.codewithjupi.RESQAI.dto.response.AssignmentResponse;
import com.codewithjupi.RESQAI.entity.ResourceAssignment;
import com.codewithjupi.RESQAI.service.ResourceAssignmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/resources")
@RequiredArgsConstructor
@Tag(name = "Resource Assignments", description = "Incident-responder assignment APIs")
public class ResourceAssignmentController {

    private final ResourceAssignmentService assignmentService;

    @PostMapping("/assignments")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create assignment", description = "Assign a responder to an incident")
    public ResponseEntity<AssignmentResponse> createAssignment(@Valid @RequestBody AssignmentRequest request) {
        AssignmentResponse response = assignmentService.createAssignment(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping("/assignments")
    @PreAuthorize("hasAnyRole('ADMIN', 'RESPONDER')")
    public ResponseEntity<List<AssignmentResponse>> getAllAssignments() {
        return ResponseEntity.ok(assignmentService.getAllAssignments());
    }

    @GetMapping("/assignments/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RESPONDER')")
    public ResponseEntity<AssignmentResponse> getAssignmentById(@PathVariable UUID id) {
        return ResponseEntity.ok(assignmentService.getAssignmentById(id));
    }

    @GetMapping("/assignments/responder/{responderId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RESPONDER')")
    public ResponseEntity<List<AssignmentResponse>> getAssignmentsByResponder(@PathVariable UUID responderId) {
        return ResponseEntity.ok(assignmentService.getAssignmentsByResponderId(responderId));
    }

    @PatchMapping("/assignments/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'RESPONDER')")
    public ResponseEntity<AssignmentResponse> updateAssignmentStatus(
            @PathVariable UUID id,
            @RequestParam ResourceAssignment.AssignmentStatus status) {
        return ResponseEntity.ok(assignmentService.updateAssignmentStatus(id, status));
    }

    @DeleteMapping("/assignments/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteAssignment(@PathVariable UUID id) {
        assignmentService.deleteAssignment(id);
        return ResponseEntity.noContent().build();
    }
}
