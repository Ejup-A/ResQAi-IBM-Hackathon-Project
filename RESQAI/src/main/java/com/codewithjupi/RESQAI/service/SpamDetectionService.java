package com.codewithjupi.RESQAI.service;

import com.codewithjupi.RESQAI.entity.EmergencyReport;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class SpamDetectionService {

    /**
     * Analyzes emergency report for spam/fake indicators.
     * Returns credibility score (0-100) where higher is more credible.
     */
    public int calculateCredibilityScore(EmergencyReport report) {
        log.info("Calculating credibility score for report: {}", report.getId());

        int score = 50; // Start with neutral score

        String content = report.getContent().toLowerCase();

        // Positive indicators (increase credibility)
        score += checkPositiveIndicators(content, report);

        // Negative indicators (decrease credibility)
        score -= checkNegativeIndicators(content, report);

        // Ensure score is within bounds
        return Math.min(100, Math.max(0, score));
    }

    /**
     * Determines if report should be flagged as suspicious.
     */
    public boolean shouldFlagReport(EmergencyReport report, int credibilityScore) {
        // Flag if credibility is very low
        if (credibilityScore < 30) {
            return true;
        }

        String content = report.getContent().toLowerCase();

        // Flag if contains obvious spam patterns
        if (containsSpamPatterns(content)) {
            return true;
        }

        // Flag if content is too short for a real emergency
        if (content.length() < 20) {
            return true;
        }

        return false;
    }

    /**
     * Generates reason for flagging.
     */
    public String generateFlagReason(EmergencyReport report, int credibilityScore) {
        StringBuilder reason = new StringBuilder();
        String content = report.getContent().toLowerCase();

        if (credibilityScore < 20) {
            reason.append("Very low credibility score. ");
        } else if (credibilityScore < 30) {
            reason.append("Low credibility score. ");
        }

        if (containsSpamPatterns(content)) {
            reason.append("Contains spam patterns. ");
        }

        if (content.length() < 20) {
            reason.append("Content too short. ");
        }

        if (hasExcessivePunctuation(content)) {
            reason.append("Excessive punctuation. ");
        }

        if (hasExcessiveCapitals(report.getContent())) {
            reason.append("Excessive capital letters. ");
        }

        return reason.length() > 0 ? reason.toString().trim() : "Suspicious patterns detected";
    }

    private int checkPositiveIndicators(String content, EmergencyReport report) {
        int bonus = 0;

        // Specific location details
        if (report.getLocationDescription().length() > 20) {
            bonus += 10;
        }

        // Contains specific details (numbers, names, etc.)
        if (content.matches(".*\\d+.*")) {
            bonus += 5;
        }

        // Reasonable length (not too short, not too long)
        if (content.length() >= 50 && content.length() <= 1000) {
            bonus += 10;
        }

        // Contains emergency-related keywords
        if (containsEmergencyKeywords(content)) {
            bonus += 15;
        }

        // Has media attachments
        if (report.getImageUrl() != null || report.getMediaUrl() != null) {
            bonus += 10;
        }

        // Voice transcription present
        if (report.getVoiceTranscription() != null && !report.getVoiceTranscription().isEmpty()) {
            bonus += 5;
        }

        return bonus;
    }

    private int checkNegativeIndicators(String content, EmergencyReport report) {
        int penalty = 0;

        // Too short
        if (content.length() < 20) {
            penalty += 20;
        }

        // Too long (possible spam)
        if (content.length() > 2000) {
            penalty += 10;
        }

        // Excessive punctuation
        if (hasExcessivePunctuation(content)) {
            penalty += 15;
        }

        // Excessive capitals
        if (hasExcessiveCapitals(report.getContent())) {
            penalty += 15;
        }

        // Contains spam patterns
        if (containsSpamPatterns(content)) {
            penalty += 30;
        }

        // Repeated words
        if (hasRepeatedWords(content)) {
            penalty += 10;
        }

        // No specific location
        if (report.getLocationDescription().length() < 10) {
            penalty += 10;
        }

        return penalty;
    }

    private boolean containsEmergencyKeywords(String content) {
        List<String> keywords = Arrays.asList(
            "help", "emergency", "urgent", "injured", "trapped", "fire", "flood",
            "earthquake", "accident", "medical", "ambulance", "rescue", "danger",
            "critical", "severe", "casualties", "damage", "destroyed"
        );
        return keywords.stream().anyMatch(content::contains);
    }

    private boolean containsSpamPatterns(String content) {
        List<String> spamPatterns = Arrays.asList(
            "click here", "buy now", "limited offer", "act now", "free money",
            "congratulations", "you won", "claim prize", "viagra", "casino"
        );
        return spamPatterns.stream().anyMatch(content::contains);
    }

    private boolean hasExcessivePunctuation(String content) {
        long punctuationCount = content.chars()
            .filter(ch -> "!?.,;:".indexOf(ch) >= 0)
            .count();
        return punctuationCount > content.length() * 0.1; // More than 10% punctuation
    }

    private boolean hasExcessiveCapitals(String content) {
        if (content.length() < 10) return false;
        
        long capitalCount = content.chars()
            .filter(Character::isUpperCase)
            .count();
        return capitalCount > content.length() * 0.5; // More than 50% capitals
    }

    private boolean hasRepeatedWords(String content) {
        String[] words = content.split("\\s+");
        if (words.length < 5) return false;

        for (int i = 0; i < words.length - 2; i++) {
            if (words[i].equals(words[i + 1]) && words[i].equals(words[i + 2])) {
                return true;
            }
        }
        return false;
    }
}

// Made with Bob
