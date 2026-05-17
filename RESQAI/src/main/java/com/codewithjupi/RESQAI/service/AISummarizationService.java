package com.codewithjupi.RESQAI.service;

import com.codewithjupi.RESQAI.dto.response.AISummaryResponse;
import com.codewithjupi.RESQAI.entity.Incident;
import com.codewithjupi.RESQAI.repository.IncidentRepository;
import com.codewithjupi.RESQAI.repository.ResponderRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Generates comprehensive operational summaries for the command centre dashboard.
 *
 * <p><b>Summary text strategy:</b>
 * <ul>
 *   <li>When {@code watsonx.enabled=true} and {@link WatsonxService} is present,
 *       the aggregated statistics are assembled into a context string and sent to
 *       IBM watsonx.ai (Granite) which returns a natural-language paragraph.</li>
 *   <li>Otherwise the original rule-based text builder is used as a fallback so
 *       the dashboard always gets a useful summary.</li>
 * </ul>
 *
 * <p>All other fields (counts, categories, regions, resource status, urgent
 * actions, recommendations) are always produced by the rule-based logic here —
 * watsonx only enhances the {@code overallSummary} field.
 */
@Service
@Slf4j
public class AISummarizationService {

    @Value("${watsonx.enabled:false}")
    private boolean watsonxEnabled;

    private final IncidentRepository  incidentRepository;
    private final ResponderRepository responderRepository;
    /** Present only when watsonx.enabled=true. */
    private final Optional<WatsonxService> watsonxService;

    public AISummarizationService(
            IncidentRepository incidentRepository,
            ResponderRepository responderRepository,
            Optional<WatsonxService> watsonxService) {
        this.incidentRepository  = incidentRepository;
        this.responderRepository = responderRepository;
        this.watsonxService      = watsonxService;
    }

    // =========================================================================
    // Public entry point
    // =========================================================================

    /**
     * Generates a comprehensive operational summary for the command centre.
     * Never throws — falls back gracefully on any error.
     */
    public AISummaryResponse generateOperationalSummary() {
        log.info("Generating operational summary");

        List<Incident.IncidentStatus> activeStatuses = Arrays.asList(
                Incident.IncidentStatus.REPORTED,
                Incident.IncidentStatus.VERIFIED,
                Incident.IncidentStatus.IN_PROGRESS
        );
        List<Incident> activeIncidents = incidentRepository.findActiveIncidentsByPriority(activeStatuses);

        // ---- Statistics (always rule-based) ----
        int totalIncidents    = activeIncidents.size();
        int criticalIncidents = (int) activeIncidents.stream()
                .filter(i -> i.getSeverity() == Incident.SeverityLevel.CRITICAL).count();
        int highSeverityIncidents = (int) activeIncidents.stream()
                .filter(i -> i.getSeverity() == Incident.SeverityLevel.HIGH).count();
        int totalAffectedPeople = activeIncidents.stream()
                .mapToInt(Incident::getEstimatedAffectedPeople).sum();

        Map<String, Integer> incidentsByCategory = activeIncidents.stream()
                .collect(Collectors.groupingBy(
                        i -> i.getCategory().name(),
                        Collectors.collectingAndThen(Collectors.counting(), Long::intValue)));

        Map<String, Integer> incidentsByRegion = groupByRegion(activeIncidents);

        // ---- Natural-language overall summary ----
        String overallSummary = buildOverallSummary(
                activeIncidents, totalIncidents, criticalIncidents,
                highSeverityIncidents, totalAffectedPeople, incidentsByCategory);

        // ---- Remaining fields (rule-based) ----
        String resourceStatus = generateResourceStatus();
        String urgentActions  = generateUrgentActions(activeIncidents);
        String recommendations = generateRecommendations(activeIncidents, criticalIncidents, highSeverityIncidents);

        return AISummaryResponse.builder()
                .overallSummary(overallSummary)
                .totalIncidents(totalIncidents)
                .criticalIncidents(criticalIncidents)
                .highSeverityIncidents(highSeverityIncidents)
                .totalAffectedPeople(totalAffectedPeople)
                .incidentsByCategory(incidentsByCategory)
                .incidentsByRegion(incidentsByRegion)
                .resourceStatus(resourceStatus)
                .urgentActions(urgentActions)
                .recommendations(recommendations)
                .build();
    }

    // =========================================================================
    // Overall summary — watsonx or rule-based
    // =========================================================================

    private String buildOverallSummary(
            List<Incident> incidents,
            int total, int critical, int high, int affected,
            Map<String, Integer> byCategory) {

        if (watsonxEnabled && watsonxService.isPresent()) {
            try {
                String context = buildWatsonxContext(incidents, total, critical, high, affected, byCategory);
                String aiSummary = watsonxService.get().generateSummary(context);
                if (aiSummary != null && !aiSummary.isBlank()) {
                    log.info("AISummarization[watsonx] summary generated ({} chars)", aiSummary.length());
                    return aiSummary.trim();
                }
                log.warn("AISummarization[watsonx] returned blank — falling back to rule-based summary");
            } catch (Exception e) {
                log.error("AISummarization[watsonx] failed — falling back: {}", e.getMessage(), e);
            }
        }

        return generateRuleBasedSummary(total, critical, high, affected, byCategory);
    }

    private String buildWatsonxContext(
            List<Incident> incidents,
            int total, int critical, int high, int affected,
            Map<String, Integer> byCategory) {

        long availableResponders = responderRepository.findAvailableResponders().size();
        long totalResponders     = responderRepository.count();

        // Top-5 urgent incidents detail
        String incidentDetails = incidents.stream()
                .filter(i -> i.getSeverity() == Incident.SeverityLevel.CRITICAL || i.getUrgencyScore() >= 8)
                .limit(5)
                .map(i -> "- [%s] %s at %s (urgency: %d)".formatted(
                        i.getSeverity().name(),
                        i.getCategory().name().replace("_", " "),
                        i.getLocationDescription(),
                        i.getUrgencyScore()))
                .collect(Collectors.joining("\n"));

        if (incidentDetails.isBlank()) {
            incidentDetails = "- No critical incidents at this time.";
        }

        return """
                Current Situation:
                - Total Active Incidents: %d
                - Critical Incidents: %d
                - High Severity: %d
                - Total Affected: %d
                - Incidents by Category: %s
                - Available Responders: %d/%d

                Top Urgent Incidents:
                %s
                """.formatted(total, critical, high, affected,
                byCategory, availableResponders, totalResponders, incidentDetails);
    }

    // =========================================================================
    // Rule-based summary (original logic — preserved)
    // =========================================================================

    private String generateRuleBasedSummary(
            int total, int critical, int high, int affected,
            Map<String, Integer> byCategory) {

        if (total == 0) {
            return "No active incidents at this time. All systems operational.";
        }

        StringBuilder summary = new StringBuilder();
        summary.append(String.format("Currently managing %d active incident%s. ", total, total == 1 ? "" : "s"));

        if (critical > 0) {
            summary.append(String.format("%d CRITICAL incident%s requiring immediate attention. ",
                    critical, critical == 1 ? "" : "s"));
        }
        if (high > 0) {
            summary.append(String.format("%d HIGH severity incident%s in progress. ",
                    high, high == 1 ? "" : "s"));
        }
        if (affected > 0) {
            summary.append(String.format("Estimated %d people affected. ", affected));
        }
        if (!byCategory.isEmpty()) {
            String dominant = byCategory.entrySet().stream()
                    .max(Map.Entry.comparingByValue())
                    .map(e -> e.getKey().replace("_", " ").toLowerCase())
                    .orElse("various");
            summary.append(String.format("Primary concern: %s incidents.", dominant));
        }
        return summary.toString();
    }

    // =========================================================================
    // Resource status (unchanged)
    // =========================================================================

    private String generateResourceStatus() {
        long availableResponders = responderRepository.findAvailableResponders().size();
        long totalResponders     = responderRepository.count();

        if (totalResponders == 0) {
            return "No responders registered in system.";
        }

        double availabilityRate = (double) availableResponders / totalResponders * 100;
        StringBuilder status = new StringBuilder();
        status.append(String.format("%d of %d responders available (%.1f%%). ",
                availableResponders, totalResponders, availabilityRate));

        if (availabilityRate < 30)       status.append("CRITICAL: Resource capacity severely limited. ");
        else if (availabilityRate < 50)  status.append("WARNING: Resource capacity strained. ");
        else                             status.append("Resource capacity adequate. ");

        return status.toString();
    }

    // =========================================================================
    // Urgent actions (unchanged)
    // =========================================================================

    private String generateUrgentActions(List<Incident> incidents) {
        List<Incident> urgentIncidents = incidents.stream()
                .filter(i -> i.getSeverity() == Incident.SeverityLevel.CRITICAL || i.getUrgencyScore() >= 8)
                .limit(5)
                .collect(Collectors.toList());

        if (urgentIncidents.isEmpty()) {
            return "No urgent actions required at this time.";
        }

        StringBuilder actions = new StringBuilder("URGENT ACTIONS REQUIRED: ");
        for (int i = 0; i < urgentIncidents.size(); i++) {
            Incident incident = urgentIncidents.get(i);
            actions.append(String.format("%d) %s at %s - %s severity. ",
                    i + 1,
                    incident.getCategory().name().replace("_", " "),
                    incident.getLocationDescription(),
                    incident.getSeverity().name()));
        }
        return actions.toString();
    }

    // =========================================================================
    // Recommendations (unchanged)
    // =========================================================================

    private String generateRecommendations(List<Incident> incidents, int critical, int high) {
        StringBuilder rec = new StringBuilder();

        if (critical > 5)       rec.append("RECOMMENDATION: Activate emergency protocol. Request additional resources from neighboring regions. ");
        else if (critical > 2)  rec.append("RECOMMENDATION: Prioritize critical incidents. Consider requesting backup resources. ");

        if (high > 10) rec.append("Establish incident command center for coordination. ");

        long unassigned = incidents.stream().filter(i -> i.getAssignedResponder() == null).count();
        if (unassigned > 0) {
            rec.append(String.format("Assign responders to %d unassigned incident%s. ",
                    unassigned, unassigned == 1 ? "" : "s"));
        }

        Map<String, Integer> byCategory = incidents.stream()
                .collect(Collectors.groupingBy(
                        i -> i.getCategory().name(),
                        Collectors.collectingAndThen(Collectors.counting(), Long::intValue)));

        byCategory.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .filter(e -> e.getValue() > incidents.size() * 0.5)
                .ifPresent(e -> rec.append(String.format("Focus resources on %s response. ",
                        e.getKey().replace("_", " ").toLowerCase())));

        return rec.isEmpty()
                ? "Continue monitoring situation. Maintain current response protocols."
                : rec.toString();
    }

    // =========================================================================
    // Region grouping (unchanged)
    // =========================================================================

    private Map<String, Integer> groupByRegion(List<Incident> incidents) {
        Map<String, Integer> regions = new HashMap<>();
        for (Incident incident : incidents) {
            String region = extractRegion(incident.getLocationDescription().toLowerCase());
            regions.merge(region, 1, Integer::sum);
        }
        return regions;
    }

    private String extractRegion(String location) {
        if (location.contains("north"))                                    return "Northern Region";
        if (location.contains("south"))                                    return "Southern Region";
        if (location.contains("east"))                                     return "Eastern Region";
        if (location.contains("west"))                                     return "Western Region";
        if (location.contains("central") || location.contains("center"))  return "Central Region";
        if (location.contains("downtown") || location.contains("city center")) return "Downtown";
        return "Other Areas";
    }
}

// Made with Bob