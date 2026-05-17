package com.codewithjupi.RESQAI.controller;

import com.codewithjupi.RESQAI.dto.response.AIAnalysisResponse;
import com.codewithjupi.RESQAI.dto.response.AISummaryResponse;
import com.codewithjupi.RESQAI.entity.EmergencyReport;
import com.codewithjupi.RESQAI.repository.EmergencyReportRepository;
import com.codewithjupi.RESQAI.service.AISummarizationService;
import com.codewithjupi.RESQAI.service.AITriageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * REST controller exposing AI-powered analysis and summarization endpoints.
 *
 * <p>All endpoints are under {@code /api/ai} and require no additional auth
 * beyond whatever the existing security filter chain enforces globally.
 */
@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "AI Services", description = "AI-powered analysis and summarization APIs")
public class AIController {

    private final AISummarizationService    summarizationService;
    private final AITriageService           triageService;
    private final EmergencyReportRepository reportRepository;

    // =========================================================================
    // Existing endpoint — unchanged
    // =========================================================================

    @GetMapping("/summarize")
    @Operation(
            summary = "Generate operational summary",
            description = "Generate AI-powered operational summary for command center dashboard. " +
                          "Uses IBM watsonx.ai when enabled, rule-based logic otherwise."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Summary generated successfully"),
            @ApiResponse(responseCode = "500", description = "Internal error during summarization")
    })
    public ResponseEntity<AISummaryResponse> generateOperationalSummary() {
        log.info("GET /api/ai/summarize");
        AISummaryResponse summary = summarizationService.generateOperationalSummary();
        return ResponseEntity.ok(summary);
    }

    // =========================================================================
    // New endpoint 1 — re-analyze a specific report by ID
    // =========================================================================

    @PostMapping("/analyze-report/{reportId}")
    @Operation(
            summary = "Analyze a specific emergency report",
            description = "Runs AI triage on an existing report and returns the analysis result. " +
                          "Useful for re-analyzing after model upgrade or manual review."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Analysis completed"),
            @ApiResponse(responseCode = "404", description = "Report not found")
    })
    public ResponseEntity<AIAnalysisResponse> analyzeReport(
            @Parameter(description = "UUID of the emergency report to analyse")
            @PathVariable UUID reportId) {

        log.info("POST /api/ai/analyze-report/{}", reportId);

        return reportRepository.findById(reportId)
                .map(report -> {
                    AIAnalysisResponse analysis = triageService.analyzeEmergencyReport(report);
                    return ResponseEntity.ok(analysis);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // =========================================================================
    // New endpoint 2 — generate recommended actions for an existing report
    // =========================================================================

    @PostMapping("/generate-actions/{reportId}")
    @Operation(
            summary = "Generate recommended actions for an emergency report",
            description = "Returns a prioritized list of recommended response actions " +
                          "derived from AI triage of the specified report."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Actions generated"),
            @ApiResponse(responseCode = "404", description = "Report not found")
    })
    public ResponseEntity<List<String>> generateEmergencyActions(
            @Parameter(description = "UUID of the emergency report")
            @PathVariable UUID reportId) {

        log.info("POST /api/ai/generate-actions/{}", reportId);

        return reportRepository.findById(reportId)
                .map(report -> {
                    AIAnalysisResponse analysis = triageService.analyzeEmergencyReport(report);
                    List<String> actions = buildActionList(report, analysis);
                    return ResponseEntity.ok(actions);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // =========================================================================
    // Helper — convert analysis into an ordered action list
    // =========================================================================

    /**
     * Builds a deterministic, ordered list of response actions from the triage
     * result. Immediate-dispatch situations are always listed first.
     */
    private List<String> buildActionList(EmergencyReport report, AIAnalysisResponse analysis) {
        var actions = new java.util.ArrayList<String>();

        // 1. Immediate dispatch flag
        if (Boolean.TRUE.equals(analysis.getRequiresImmediateAction())) {
            actions.add("🚨 IMMEDIATE DISPATCH REQUIRED — deploy nearest available responders now");
        }

        // 2. Primary recommended action from triage
        if (analysis.getRecommendedAction() != null && !analysis.getRecommendedAction().isBlank()) {
            actions.add(analysis.getRecommendedAction());
        }

        // 3. Severity-based escalation guidance
        int severity = analysis.getSeverityScore() != null ? analysis.getSeverityScore() : 0;
        if (severity >= 9) {
            actions.add("Escalate to regional emergency management authority");
            actions.add("Activate mass-casualty incident protocol if applicable");
        } else if (severity >= 7) {
            actions.add("Notify senior duty officer and prepare additional resource request");
        }

        // 4. Affected-people-based guidance
        int affected = analysis.getEstimatedAffectedPeople() != null ? analysis.getEstimatedAffectedPeople() : 0;
        if (affected >= 100) {
            actions.add("Establish evacuation centre and public information hotline");
        } else if (affected >= 10) {
            actions.add("Coordinate with local authority for temporary shelter if needed");
        }

        // 5. Always: document and monitor
        actions.add("Document all actions taken and update incident status in RESQAI");
        actions.add("Monitor situation and reassess every 30 minutes until resolved");

        return actions;
    }
}

// Made with Bob