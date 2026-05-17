// =============================================================================
// AI SERVICE ADDITIONS — paste into your existing api.ts
//
// Place the type definitions alongside your other interfaces/types, and
// add the aiService object alongside your other service objects.
// =============================================================================

import { IncidentCategory } from "../types";
import apiClient from "./api";

// ---- Types ------------------------------------------------------------------

export interface AIAnalysisResponse {
  severityScore: number;           // 1-10
  detectedCategory: IncidentCategory;
  urgencyLevel: number;            // 1-10
  estimatedAffectedPeople: number;
  analysisNotes: string;
  requiresImmediateAction: boolean;
  recommendedAction: string;
}

// Import from types instead of redefining
import { AISummaryResponse } from '../types';

// ---- Service object ---------------------------------------------------------

export const aiService = {
  /**
   * Fetches the current AI-generated operational summary for the dashboard.
   * Falls back to rule-based summary when watsonx is disabled.
   */
  getOperationalSummary: () =>
    apiClient.get<AISummaryResponse>('/ai/summarize'),

  /**
   * Re-runs AI triage on an existing report by its UUID.
   * Returns a fresh AIAnalysisResponse — does NOT persist the result.
   */
  analyzeReport: (reportId: string) =>
    apiClient.post<AIAnalysisResponse>(`/ai/analyze-report/${reportId}`),

  /**
   * Returns a prioritised list of recommended response actions
   * for the specified report.
   */
  generateActions: (reportId: string) =>
    apiClient.post<string[]>(`/ai/generate-actions/${reportId}`),
};