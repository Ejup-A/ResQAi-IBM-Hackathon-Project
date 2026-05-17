package com.codewithjupi.RESQAI.controller;

import com.codewithjupi.RESQAI.dto.request.EmergencyReportRequest;
import com.codewithjupi.RESQAI.dto.response.EmergencyReportResponse;
import com.codewithjupi.RESQAI.entity.EmergencyReport;
import com.codewithjupi.RESQAI.service.EmergencyReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
@Tag(name = "Emergency Reports", description = "Emergency report management APIs")
public class EmergencyReportController {

    private final EmergencyReportService reportService;

    @PostMapping
    @Operation(summary = "Submit emergency report", description = "Submit a new emergency report with AI analysis")
    public ResponseEntity<EmergencyReportResponse> createReport(
            @Valid @RequestBody EmergencyReportRequest request,
            @RequestParam UUID reporterId) {
        EmergencyReportResponse response = reportService.createReport(request, reporterId);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get report by ID", description = "Retrieve emergency report details by ID")
    public ResponseEntity<EmergencyReportResponse> getReportById(@PathVariable UUID id) {
        EmergencyReportResponse response = reportService.getReportById(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    @Operation(summary = "Get all reports", description = "Retrieve all emergency reports with pagination")
    public ResponseEntity<Page<EmergencyReportResponse>> getAllReports(Pageable pageable) {
        Page<EmergencyReportResponse> reports = reportService.getAllReports(pageable);
        return ResponseEntity.ok(reports);
    }

    @GetMapping("/status/{status}")
    @Operation(summary = "Get reports by status", description = "Retrieve emergency reports filtered by status")
    public ResponseEntity<Page<EmergencyReportResponse>> getReportsByStatus(
            @PathVariable EmergencyReport.ReportStatus status,
            Pageable pageable) {
        Page<EmergencyReportResponse> reports = reportService.getReportsByStatus(status, pageable);
        return ResponseEntity.ok(reports);
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Update report status", description = "Update the status of an emergency report")
    public ResponseEntity<EmergencyReportResponse> updateReportStatus(
            @PathVariable UUID id,
            @RequestParam EmergencyReport.ReportStatus status) {
        EmergencyReportResponse response = reportService.updateReportStatus(id, status);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete report", description = "Delete an emergency report")
    public ResponseEntity<Void> deleteReport(@PathVariable UUID id) {
        reportService.deleteReport(id);
        return ResponseEntity.noContent().build();
    }
}

// Made with Bob
