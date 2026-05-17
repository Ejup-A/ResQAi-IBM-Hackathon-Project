package com.codewithjupi.RESQAI.controller;

import com.codewithjupi.RESQAI.dto.request.ResponderRequest;
import com.codewithjupi.RESQAI.dto.response.ResponderResponse;
import com.codewithjupi.RESQAI.entity.Responder;
import com.codewithjupi.RESQAI.entity.User;
import com.codewithjupi.RESQAI.repository.UserRepository;
import com.codewithjupi.RESQAI.security.SecurityUtils;
import com.codewithjupi.RESQAI.service.ResponderService;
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

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/responders")
@RequiredArgsConstructor
@Tag(name = "Responders", description = "Responder management APIs")
public class ResponderController {

    private final ResponderService responderService;
    private final UserRepository userRepository;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create responder", description = "Register a new responder")
    public ResponseEntity<ResponderResponse> createResponder(@Valid @RequestBody ResponderRequest request) {
        ResponderResponse response = responderService.createResponder(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('ADMIN', 'RESPONDER')")
    @Operation(summary = "Get current responder profile", description = "Retrieve responder linked to authenticated user")
    public ResponseEntity<ResponderResponse> getMyResponderProfile() {
        String username = SecurityUtils.getCurrentUsername();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        ResponderResponse response = responderService.getResponderByUserId(user.getId());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get responder by ID", description = "Retrieve responder details by ID")
    public ResponseEntity<ResponderResponse> getResponderById(@PathVariable UUID id) {
        ResponderResponse response = responderService.getResponderById(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    @Operation(summary = "Get all responders", description = "Retrieve all responders with pagination")
    public ResponseEntity<Page<ResponderResponse>> getAllResponders(Pageable pageable) {
        Page<ResponderResponse> responders = responderService.getAllResponders(pageable);
        return ResponseEntity.ok(responders);
    }

    @GetMapping("/available")
    @Operation(summary = "Get available responders", description = "Retrieve all available responders")
    public ResponseEntity<List<ResponderResponse>> getAvailableResponders() {
        List<ResponderResponse> responders = responderService.getAvailableResponders();
        return ResponseEntity.ok(responders);
    }

    @GetMapping("/type/{type}")
    @Operation(summary = "Get responders by type", description = "Retrieve responders filtered by type")
    public ResponseEntity<List<ResponderResponse>> getRespondersByType(@PathVariable Responder.ResponderType type) {
        List<ResponderResponse> responders = responderService.getRespondersByType(type);
        return ResponseEntity.ok(responders);
    }

    @GetMapping("/status/{status}")
    @Operation(summary = "Get responders by status", description = "Retrieve responders filtered by availability status")
    public ResponseEntity<List<ResponderResponse>> getRespondersByStatus(
            @PathVariable Responder.AvailabilityStatus status) {
        List<ResponderResponse> responders = responderService.getRespondersByStatus(status);
        return ResponseEntity.ok(responders);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update responder", description = "Update responder details")
    public ResponseEntity<ResponderResponse> updateResponder(
            @PathVariable UUID id,
            @Valid @RequestBody ResponderRequest request) {
        ResponderResponse response = responderService.updateResponder(id, request);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'RESPONDER')")
    @Operation(summary = "Update responder status", description = "Update the availability status of a responder")
    public ResponseEntity<ResponderResponse> updateResponderStatus(
            @PathVariable UUID id,
            @RequestParam Responder.AvailabilityStatus status) {
        ResponderResponse response = responderService.updateResponderStatus(id, status);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/location")
    @PreAuthorize("hasAnyRole('ADMIN', 'RESPONDER')")
    @Operation(summary = "Update responder location", description = "Update the current location of a responder")
    public ResponseEntity<ResponderResponse> updateResponderLocation(
            @PathVariable UUID id,
            @RequestParam Double latitude,
            @RequestParam Double longitude,
            @RequestParam String location) {
        ResponderResponse response = responderService.updateResponderLocation(id, latitude, longitude, location);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete responder", description = "Delete a responder")
    public ResponseEntity<Void> deleteResponder(@PathVariable UUID id) {
        responderService.deleteResponder(id);
        return ResponseEntity.noContent().build();
    }
}
