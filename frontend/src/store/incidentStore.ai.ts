// =============================================================================
// AI STATE SLICE — for incidentStore.ts
//
// If your store uses a single create() call, merge this slice's state and
// actions into your existing store definition.
//
// If you prefer a separate store, this file works standalone:
//   import { useAIStore } from './incidentStore.ai';
// =============================================================================

import { create } from 'zustand';
import { aiService, AIAnalysisResponse, AISummaryResponse } from '../services/api.ai';

// ---- State shape ------------------------------------------------------------

interface AIState {
  /** Current operational dashboard summary. */
  aiSummary: AISummaryResponse | null;
  /** Per-report analysis results, keyed by report UUID. */
  aiAnalyses: Record<string, AIAnalysisResponse>;
  /** Per-report recommended action lists, keyed by report UUID. */
  aiActions: Record<string, string[]>;
  /** True while the summary is being fetched. */
  isFetchingSummary: boolean;
  /** Tracks which report IDs are currently being analysed. */
  analysingReportIds: Set<string>;
  /** Last error message, or null if none. */
  aiError: string | null;
}

// ---- Action shape -----------------------------------------------------------

interface AIActions {
  /** Fetch the operational summary from the backend. */
  fetchAISummary: () => Promise<void>;
  /** Run AI triage on a specific report and cache the result. */
  analyzeReport: (reportId: string) => Promise<AIAnalysisResponse | null>;
  /** Fetch the recommended action list for a specific report. */
  fetchActions: (reportId: string) => Promise<string[] | null>;
  /** Clear any cached error. */
  clearAIError: () => void;
}

// ---- Store ------------------------------------------------------------------

export const useAIStore = create<AIState & AIActions>((set, get) => ({
  // Initial state
  aiSummary: null,
  aiAnalyses: {},
  aiActions: {},
  isFetchingSummary: false,
  analysingReportIds: new Set(),
  aiError: null,

  // ---------------------------------------------------------------------------
  fetchAISummary: async () => {
    set({ isFetchingSummary: true, aiError: null });
    try {
      const response = await aiService.getOperationalSummary();
      set({ aiSummary: response.data, isFetchingSummary: false });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to fetch AI summary';
      set({ aiError: message, isFetchingSummary: false });
    }
  },

  // ---------------------------------------------------------------------------
  analyzeReport: async (reportId: string) => {
    const { analysingReportIds } = get();
    if (analysingReportIds.has(reportId)) return null; // already in-flight

    set({ analysingReportIds: new Set([...analysingReportIds, reportId]), aiError: null });
    try {
      const response = await aiService.analyzeReport(reportId);
      const analysis = response.data;
      set((state) => ({
        aiAnalyses: { ...state.aiAnalyses, [reportId]: analysis },
        analysingReportIds: (() => {
          const next = new Set(state.analysingReportIds);
          next.delete(reportId);
          return next;
        })(),
      }));
      return analysis;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to analyse report';
      set((state) => {
        const next = new Set(state.analysingReportIds);
        next.delete(reportId);
        return { aiError: message, analysingReportIds: next };
      });
      return null;
    }
  },

  // ---------------------------------------------------------------------------
  fetchActions: async (reportId: string) => {
    set({ aiError: null });
    try {
      const response = await aiService.generateActions(reportId);
      const actions = response.data;
      set((state) => ({
        aiActions: { ...state.aiActions, [reportId]: actions },
      }));
      return actions;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to fetch AI actions';
      set({ aiError: message });
      return null;
    }
  },

  // ---------------------------------------------------------------------------
  clearAIError: () => set({ aiError: null }),
}));