package com.codewithjupi.RESQAI.service;

import com.codewithjupi.RESQAI.dto.request.EmergencyReportRequest;
import com.codewithjupi.RESQAI.dto.response.AIAnalysisResponse;
import com.codewithjupi.RESQAI.dto.response.EmergencyReportResponse;
import com.codewithjupi.RESQAI.entity.EmergencyReport;
import com.codewithjupi.RESQAI.entity.User;
import com.codewithjupi.RESQAI.exception.ResourceNotFoundException;
import com.codewithjupi.RESQAI.repository.EmergencyReportRepository;
import com.codewithjupi.RESQAI.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmergencyReportService {

    private final EmergencyReportRepository reportRepository;
    private final UserRepository userRepository;
    private final AITriageService aiTriageService;
    private final SpamDetectionService spamDetectionService;

    @Transactional
    public EmergencyReportResponse createReport(EmergencyReportRequest request, UUID reporterId) {
        log.info("Creating emergency report for user: {}", reporterId);

        User reporter = userRepository.findById(reporterId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + reporterId));

        // Create report entity
        EmergencyReport report = EmergencyReport.builder()
            .content(request.getContent())
            .reportType(request.getReportType())
            .latitude(request.getLatitude())
            .longitude(request.getLongitude())
            .locationDescription(request.getLocationDescription())
            .imageUrl(request.getImageUrl())
            .voiceTranscription(request.getVoiceTranscription())
            .mediaUrl(request.getMediaUrl())
            .reporter(reporter)
            .status(EmergencyReport.ReportStatus.PENDING)
            .build();

        // Calculate credibility score
        int credibilityScore = spamDetectionService.calculateCredibilityScore(report);
        report.setCredibilityScore(credibilityScore);

        // Check if should be flagged
        boolean shouldFlag = spamDetectionService.shouldFlagReport(report, credibilityScore);
        report.setIsFlagged(shouldFlag);

        if (shouldFlag) {
            String flagReason = spamDetectionService.generateFlagReason(report, credibilityScore);
            report.setFlagReason(flagReason);
            log.warn("Report flagged as suspicious: {}", flagReason);
        }

        // Perform AI analysis
        AIAnalysisResponse aiAnalysis = aiTriageService.analyzeEmergencyReport(report);
        report.setAiSeverityScore(aiAnalysis.getSeverityScore());
        report.setAiDetectedCategory(aiAnalysis.getDetectedCategory());
        report.setAiUrgencyLevel(aiAnalysis.getUrgencyLevel());
        report.setAiEstimatedAffected(aiAnalysis.getEstimatedAffectedPeople());
        report.setAiAnalysisNotes(aiAnalysis.getAnalysisNotes());

        // Auto-verify if credibility is high and not flagged
        if (credibilityScore >= 70 && !shouldFlag) {
            report.setStatus(EmergencyReport.ReportStatus.VERIFIED);
            report.setVerifiedAt(LocalDateTime.now());
        }

        EmergencyReport savedReport = reportRepository.save(report);
        log.info("Emergency report created successfully: {}", savedReport.getId());

        return mapToResponse(savedReport);
    }

    @Transactional(readOnly = true)
    public EmergencyReportResponse getReportById(UUID id) {
        EmergencyReport report = reportRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Report not found with id: " + id));
        return mapToResponse(report);
    }

    @Transactional(readOnly = true)
    public Page<EmergencyReportResponse> getAllReports(Pageable pageable) {
        return reportRepository.findAll(pageable).map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public Page<EmergencyReportResponse> getReportsByStatus(EmergencyReport.ReportStatus status, Pageable pageable) {
        return reportRepository.findByStatus(status, pageable).map(this::mapToResponse);
    }

    @Transactional
    public EmergencyReportResponse updateReportStatus(UUID id, EmergencyReport.ReportStatus status) {
        log.info("Updating report status: {} to {}", id, status);

        EmergencyReport report = reportRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Report not found with id: " + id));

        report.setStatus(status);

        if (status == EmergencyReport.ReportStatus.VERIFIED) {
            report.setVerifiedAt(LocalDateTime.now());
        }

        EmergencyReport updatedReport = reportRepository.save(report);
        return mapToResponse(updatedReport);
    }

    @Transactional
    public void deleteReport(UUID id) {
        log.info("Deleting report: {}", id);
        
        if (!reportRepository.existsById(id)) {
            throw new ResourceNotFoundException("Report not found with id: " + id);
        }

        reportRepository.deleteById(id);
    }

    private EmergencyReportResponse mapToResponse(EmergencyReport report) {
        return EmergencyReportResponse.builder()
            .id(report.getId())
            .content(report.getContent())
            .reportType(report.getReportType())
            .latitude(report.getLatitude())
            .longitude(report.getLongitude())
            .locationDescription(report.getLocationDescription())
            .imageUrl(report.getImageUrl())
            .voiceTranscription(report.getVoiceTranscription())
            .mediaUrl(report.getMediaUrl())
            .reporterId(report.getReporter().getId())
            .reporterName(report.getReporter().getFullName())
            .incidentId(report.getIncident() != null ? report.getIncident().getId() : null)
            .status(report.getStatus())
            .credibilityScore(report.getCredibilityScore())
            .isFlagged(report.getIsFlagged())
            .flagReason(report.getFlagReason())
            .aiSeverityScore(report.getAiSeverityScore())
            .aiDetectedCategory(report.getAiDetectedCategory())
            .aiUrgencyLevel(report.getAiUrgencyLevel())
            .aiEstimatedAffected(report.getAiEstimatedAffected())
            .aiAnalysisNotes(report.getAiAnalysisNotes())
            .createdAt(report.getCreatedAt())
            .updatedAt(report.getUpdatedAt())
            .verifiedAt(report.getVerifiedAt())
            .build();
    }
}

// Made with Bob
