package com.codewithjupi.RESQAI.service;

import com.codewithjupi.RESQAI.dto.response.AIAnalysisResponse;
import com.codewithjupi.RESQAI.entity.EmergencyReport;
import com.codewithjupi.RESQAI.entity.Incident;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

/**
 * Triage service that classifies incoming emergency reports.
 *
 * <p><b>Execution path:</b>
 * <ol>
 *   <li>When {@code watsonx.enabled=true} and {@link WatsonxService} is in the
 *       context, the report is sent to IBM watsonx.ai (Granite model) for LLM
 *       classification.</li>
 *   <li>If watsonx is disabled, unavailable, or returns an unparseable response,
 *       the service <em>transparently</em> falls back to the original
 *       keyword-matching heuristics — so no report is ever left unanalysed.</li>
 * </ol>
 *
 * <p>Both paths emit structured {@link AIAnalysisResponse} objects with identical
 * fields so callers never need to distinguish between the two sources.
 * Every decision is logged with its source tag {@code [watsonx]} or {@code [rules]}
 * for audit purposes.
 */
@Service
@Slf4j
public class AITriageService {

    @Value("${watsonx.enabled:false}")
    private boolean watsonxEnabled;

    /** Injected only when watsonx.enabled=true — may be null. */
    private final Optional<WatsonxService> watsonxService;
    private final ObjectMapper objectMapper;

    /**
     * Constructor accepts {@code Optional<WatsonxService>} so Spring never
     * throws a {@code NoSuchBeanDefinitionException} when the bean is absent.
     */
    public AITriageService(Optional<WatsonxService> watsonxService, ObjectMapper objectMapper) {
        this.watsonxService = watsonxService;
        this.objectMapper   = objectMapper;
    }

    // =========================================================================
    // Public entry point
    // =========================================================================

    /**
     * Analyse an emergency report and return a structured triage result.
     * Never returns {@code null}.
     */
    public AIAnalysisResponse analyzeEmergencyReport(EmergencyReport report) {
        log.info("Analyzing emergency report: {}", report.getId());

        if (watsonxEnabled && watsonxService.isPresent()) {
            try {
                AIAnalysisResponse aiResult = analyzeWithWatsonx(report);
                if (aiResult != null) {
                    log.info("AITriage[watsonx] id={} severity={} category={} urgency={}",
                            report.getId(),
                            aiResult.getSeverityScore(),
                            aiResult.getDetectedCategory(),
                            aiResult.getUrgencyLevel());
                    return aiResult;
                }
                log.warn("AITriage[watsonx] returned null for report={} — falling back", report.getId());
            } catch (Exception e) {
                log.error("AITriage[watsonx] exception for report={} — falling back: {}",
                        report.getId(), e.getMessage(), e);
            }
        }

        AIAnalysisResponse fallback = analyzeWithRules(report);
        log.info("AITriage[rules] id={} severity={} category={} urgency={}",
                report.getId(),
                fallback.getSeverityScore(),
                fallback.getDetectedCategory(),
                fallback.getUrgencyLevel());
        return fallback;
    }

    // =========================================================================
    // watsonx path
    // =========================================================================

    private AIAnalysisResponse analyzeWithWatsonx(EmergencyReport report) throws Exception {
        String rawJson = watsonxService.get()
                .analyzeDisasterReport(report.getContent(), report.getLocationDescription());

        if (rawJson == null || rawJson.isBlank()) {
            return null;
        }

        // Strip markdown code fences the model may prepend (```json ... ```)
        String cleaned = rawJson.trim()
                .replaceAll("(?s)^```[a-zA-Z]*\\s*", "")
                .replaceAll("(?s)```$", "")
                .trim();

        JsonNode node = objectMapper.readTree(cleaned);

        int severity   = clamp(node.path("severityScore").asInt(5), 1, 10);
        int urgency    = clamp(node.path("urgencyLevel").asInt(5), 1, 10);
        int affected   = Math.max(0, node.path("estimatedAffected").asInt(0));
        String action  = node.path("recommendedAction")
                .asText("Assess situation and respond accordingly.");
        String catStr  = node.path("category").asText("OTHER");

        return AIAnalysisResponse.builder()
                .severityScore(severity)
                .detectedCategory(parseCategory(catStr))
                .urgencyLevel(urgency)
                .estimatedAffectedPeople(affected)
                .recommendedAction(action)
                .analysisNotes("AI-generated analysis via watsonx.ai (model: Granite) — category: " + catStr)
                .requiresImmediateAction(urgency >= 7 || severity >= 8)
                .build();
    }

    // =========================================================================
    // Rule-based fallback (original logic — preserved exactly)
    // =========================================================================

    private AIAnalysisResponse analyzeWithRules(EmergencyReport report) {
        String content  = report.getContent().toLowerCase();
        String location = report.getLocationDescription().toLowerCase();
        String fullText = content + " " + location;

        Incident.IncidentCategory category = detectCategory(fullText);
        int severityScore                  = calculateSeverityScore(fullText, category);
        int urgencyLevel                   = calculateUrgencyLevel(fullText, severityScore);
        int estimatedAffected              = estimateAffectedPeople(fullText);
        String analysisNotes               = generateAnalysisNotes(category, severityScore, urgencyLevel);
        boolean requiresImmediateAction    = severityScore >= 7 || urgencyLevel >= 8;
        String recommendedAction           = generateRecommendedAction(category, severityScore, urgencyLevel);

        return AIAnalysisResponse.builder()
                .severityScore(severityScore)
                .detectedCategory(category)
                .urgencyLevel(urgencyLevel)
                .estimatedAffectedPeople(estimatedAffected)
                .analysisNotes(analysisNotes)
                .requiresImmediateAction(requiresImmediateAction)
                .recommendedAction(recommendedAction)
                .build();
    }

    private Incident.IncidentCategory detectCategory(String text) {
        if (containsAny(text, Arrays.asList("earthquake", "tremor", "seismic", "quake", "shaking", "aftershock")))
            return Incident.IncidentCategory.EARTHQUAKE;
        if (containsAny(text, Arrays.asList("flood", "flooding", "water rising", "inundation", "overflow", "submerged")))
            return Incident.IncidentCategory.FLOOD;
        if (containsAny(text, Arrays.asList("fire", "burning", "flames", "smoke", "blaze", "inferno")))
            return Incident.IncidentCategory.FIRE;
        if (containsAny(text, Arrays.asList("injured", "casualty", "medical", "ambulance", "hospital", "wounded", "bleeding", "unconscious")))
            return Incident.IncidentCategory.MEDICAL_EMERGENCY;
        if (containsAny(text, Arrays.asList("missing", "lost", "disappeared", "cannot find", "searching for")))
            return Incident.IncidentCategory.MISSING_PERSON;
        if (containsAny(text, Arrays.asList("war", "conflict", "attack", "bombing", "explosion", "gunfire", "shelling", "missile")))
            return Incident.IncidentCategory.WAR_CONFLICT;
        if (containsAny(text, Arrays.asList("collapse", "collapsed", "building down", "structure failed", "rubble", "debris")))
            return Incident.IncidentCategory.BUILDING_COLLAPSE;
        if (containsAny(text, Arrays.asList("chemical", "toxic", "gas", "hazardous", "contamination", "poison")))
            return Incident.IncidentCategory.CHEMICAL_HAZARD;
        if (containsAny(text, Arrays.asList("explosion", "blast", "detonation", "exploded")))
            return Incident.IncidentCategory.EXPLOSION;
        return Incident.IncidentCategory.OTHER;
    }

    private int calculateSeverityScore(String text, Incident.IncidentCategory category) {
        int score = 5;
        if (containsAny(text, Arrays.asList("critical", "severe", "catastrophic", "disaster", "emergency"))) score += 3;
        if (containsAny(text, Arrays.asList("dead", "death", "fatality", "killed")))                          score += 4;
        if (containsAny(text, Arrays.asList("injured", "wounded", "casualty")))                               score += 2;
        if (containsAny(text, Arrays.asList("many", "multiple", "numerous", "widespread", "massive")))        score += 2;
        if (containsAny(text, Arrays.asList("trapped", "stuck", "buried", "cannot escape")))                  score += 3;
        if (category == Incident.IncidentCategory.EARTHQUAKE ||
            category == Incident.IncidentCategory.BUILDING_COLLAPSE ||
            category == Incident.IncidentCategory.WAR_CONFLICT)                                               score += 1;
        return clamp(score, 1, 10);
    }

    private int calculateUrgencyLevel(String text, int severityScore) {
        int urgency = severityScore;
        if (containsAny(text, Arrays.asList("urgent", "immediate", "now", "quickly", "asap", "emergency")))       urgency += 2;
        if (containsAny(text, Arrays.asList("dying", "life-threatening", "critical condition", "bleeding out")))   urgency += 3;
        if (containsAny(text, Arrays.asList("still", "ongoing", "continuing", "spreading", "getting worse")))      urgency += 1;
        return clamp(urgency, 1, 10);
    }

    private int estimateAffectedPeople(String text) {
        if (text.contains("hundreds"))                                          return 200;
        if (text.contains("dozens"))                                            return 30;
        if (text.contains("many"))                                              return 20;
        if (text.contains("several"))                                           return 5;
        if (text.contains("few"))                                               return 3;
        if (containsAny(text, Arrays.asList("family", "household")))           return 5;
        if (containsAny(text, Arrays.asList("building", "apartment")))         return 15;
        if (containsAny(text, Arrays.asList("neighborhood", "area", "district"))) return 100;
        if (containsAny(text, Arrays.asList("city", "town")))                  return 1000;
        return 1;
    }

    private String generateAnalysisNotes(Incident.IncidentCategory category, int severity, int urgency) {
        return "AI Analysis: Category detected as " + category.name().replace("_", " ") +
               ". Severity level: " + getSeverityLabel(severity) +
               ". Urgency level: " + getUrgencyLabel(urgency) + ".";
    }

    private String generateRecommendedAction(Incident.IncidentCategory category, int severity, int urgency) {
        if (severity >= 8 || urgency >= 9) {
            return "IMMEDIATE DISPATCH REQUIRED - Deploy emergency responders immediately";
        }
        return switch (category) {
            case EARTHQUAKE, BUILDING_COLLAPSE -> "Deploy rescue teams with heavy equipment. Coordinate with structural engineers.";
            case FIRE                          -> "Dispatch fire brigade immediately. Evacuate surrounding area.";
            case FLOOD                         -> "Deploy rescue boats. Coordinate evacuation of affected areas.";
            case MEDICAL_EMERGENCY             -> "Dispatch ambulance and medical team immediately.";
            case WAR_CONFLICT                  -> "Alert military/security forces. Coordinate civilian evacuation.";
            case CHEMICAL_HAZARD               -> "Deploy hazmat team. Establish safety perimeter.";
            case MISSING_PERSON                -> "Initiate search and rescue operations. Alert local authorities.";
            default                            -> "Assess situation and dispatch appropriate responders.";
        };
    }

    // =========================================================================
    // Shared helpers
    // =========================================================================

    private Incident.IncidentCategory parseCategory(String raw) {
        try {
            return Incident.IncidentCategory.valueOf(
                    raw.toUpperCase().replace(" ", "_").replace("-", "_"));
        } catch (IllegalArgumentException e) {
            log.warn("Unknown category '{}' from watsonx — defaulting to OTHER", raw);
            return Incident.IncidentCategory.OTHER;
        }
    }

    private String getSeverityLabel(int score) {
        if (score >= 8) return "CRITICAL";
        if (score >= 6) return "HIGH";
        if (score >= 4) return "MEDIUM";
        return "LOW";
    }

    private String getUrgencyLabel(int level) {
        if (level >= 8) return "IMMEDIATE";
        if (level >= 6) return "HIGH";
        if (level >= 4) return "MODERATE";
        return "LOW";
    }

    private boolean containsAny(String text, List<String> keywords) {
        return keywords.stream().anyMatch(text::contains);
    }

    private static int clamp(int value, int min, int max) {
        return Math.min(max, Math.max(min, value));
    }
}

// Made with Bob