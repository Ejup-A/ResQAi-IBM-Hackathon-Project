// ============================================================================
// RESQ AI - AI Summary Panel (FIXED: No auto-poll, stable deps, no spam calls)
// Standalone panel for displaying operational summary from AI
// ============================================================================

import React, { useEffect, useCallback, useRef } from 'react';
import { useAIStore } from '../store/incidentStore.ai';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Spinner } from '../components/ui/Loader';
import { EmptyState } from '../components/ui/EmptyState';
import { AlertTriangle } from 'lucide-react';

// ---- Category colour map ----------------------------------------------------
const CATEGORY_COLORS: Record<string, string> = {
  EARTHQUAKE:        '#dc2626',
  FLOOD:             '#2563eb',
  FIRE:              '#ea580c',
  MEDICAL_EMERGENCY: '#9333ea',
  BUILDING_COLLAPSE: '#78716c',
  WAR_CONFLICT:      '#991b1b',
  CHEMICAL_HAZARD:   '#65a30d',
  EXPLOSION:         '#d97706',
  MISSING_PERSON:    '#0891b2',
  OTHER:             '#6b7280',
};

const categoryColor = (cat: string): string =>
  CATEGORY_COLORS[cat] ?? CATEGORY_COLORS.OTHER;

// ---- Main component ---------------------------------------------------------

interface AISummaryPanelProps {
  /** Auto-refresh interval in milliseconds. Default: 0 (disabled — manual only). */
  refreshIntervalMs?: number;
}

const AISummaryPanel: React.FC<AISummaryPanelProps> = ({ refreshIntervalMs = 0 }) => {
  const { aiSummary, isFetchingSummary, aiError, fetchAISummary, clearAIError } = useAIStore();
  const mountedRef = useRef(true);

  const refresh = useCallback(() => {
    void fetchAISummary();
  }, [fetchAISummary]);

  // Initial load only (no auto-polling unless explicitly configured)
  useEffect(() => {
    mountedRef.current = true;
    
    const doFetch = async () => {
      if (mountedRef.current) {
        await fetchAISummary();
      }
    };
    
    doFetch();

    // Only set up polling if refreshIntervalMs > 0
    if (refreshIntervalMs > 0) {
      const timer = setInterval(() => {
        void fetchAISummary();
      }, refreshIntervalMs);
      return () => {
        mountedRef.current = false;
        clearInterval(timer);
      };
    }

    return () => {
      mountedRef.current = false;
    };
  }, [fetchAISummary, refreshIntervalMs]);

  // ---- Loading skeleton ----
  if (isFetchingSummary && !aiSummary) {
    return (
      <Card variant="glass">
        <CardHeader>
          <CardTitle>AI Operational Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        </CardContent>
      </Card>
    );
  }

  // ---- Error state ----
  if (aiError && !aiSummary) {
    return (
      <Card variant="glass">
        <CardHeader>
          <CardTitle>AI Operational Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
            <p className="text-sm text-red-400">
              <strong>Error:</strong> {aiError}{' '}
              <button
                onClick={clearAIError}
                className="underline ml-1 text-red-300 hover:text-red-200"
              >
                Dismiss
              </button>
            </p>
          </div>
          <button
            onClick={refresh}
            className="mt-4 w-full py-2 text-sm text-gray-400 hover:text-white bg-gray-900/50 hover:bg-gray-800/50 rounded-lg transition-colors"
          >
            ↻ Retry
          </button>
        </CardContent>
      </Card>
    );
  }

  if (!aiSummary) return null;

  const {
    overallSummary,
    totalIncidents,
    criticalIncidents,
    highSeverityIncidents,
    totalAffectedPeople,
    incidentsByCategory,
    resourceStatus,
    urgentActions,
    recommendations,
  } = aiSummary;

  const hasCritical = criticalIncidents > 0;

  return (
    <Card variant="glass">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>AI Operational Summary</CardTitle>
          <button
            onClick={refresh}
            disabled={isFetchingSummary}
            className="px-3 py-1 text-xs text-gray-400 hover:text-white bg-gray-900/50 hover:bg-gray-800/50 rounded-lg transition-colors disabled:opacity-50"
          >
            {isFetchingSummary ? 'Refreshing…' : '↻ Refresh'}
          </button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Critical alert banner */}
        {hasCritical && (
          <div className="p-3 bg-red-500/20 border border-red-500/40 rounded-lg mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            <span className="text-sm font-semibold text-red-400">
              {criticalIncidents} CRITICAL incident{criticalIncidents !== 1 ? 's' : ''} require immediate attention
            </span>
          </div>
        )}

        <div className="space-y-4">
          {/* Summary text */}
          {overallSummary && (
            <p className="text-sm text-gray-300 leading-relaxed">{overallSummary}</p>
          )}

          {/* Stat cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard label="Total Active" value={totalIncidents} accent="#2563eb" />
            <StatCard
              label="Critical"
              value={criticalIncidents}
              accent={criticalIncidents > 0 ? '#dc2626' : '#16a34a'}
            />
            <StatCard
              label="High Severity"
              value={highSeverityIncidents}
              accent={highSeverityIncidents > 0 ? '#ea580c' : '#16a34a'}
            />
            <StatCard label="Affected" value={totalAffectedPeople.toLocaleString()} accent="#7c3aed" />
          </div>

          {/* Category breakdown */}
          {incidentsByCategory && Object.keys(incidentsByCategory).length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Incidents by Category
              </h4>
              <div className="flex flex-wrap gap-2">
              {(Object.entries(incidentsByCategory) as [string, number][])
                  .sort((a, b) => b[1] - a[1])
                  .map(([cat, count]) => (
                    <span
                      key={cat}
                      className="px-3 py-1 text-xs font-semibold rounded-full"
                      style={{
                        background: `${categoryColor(cat)}20`,
                        color: categoryColor(cat),
                        border: `1px solid ${categoryColor(cat)}40`,
                      }}
                    >
                      {cat.replace(/_/g, ' ')} — {count}
                    </span>
                  ))}
              </div>
            </div>
          )}

          {/* Resource status */}
          {resourceStatus && (
            <InfoRow label="Resources" text={resourceStatus} />
          )}

          {/* Urgent actions */}
          {urgentActions && urgentActions !== 'No urgent actions required at this time.' && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
              <p className="text-xs text-red-400 font-semibold mb-1">URGENT</p>
              <p className="text-sm text-red-300">{urgentActions}</p>
            </div>
          )}

          {/* Recommendations */}
          {recommendations && (
            <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <p className="text-xs text-blue-400 font-semibold mb-1">RECOMMENDATIONS</p>
              <p className="text-sm text-blue-300">{recommendations}</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

// ---- StatCard ---------------------------------------------------------------

interface StatCardProps {
  label: string;
  value: number | string;
  accent?: string;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, accent = '#111827' }) => (
  <div className="p-3 bg-gray-900/50 border border-gray-700/50 rounded-lg text-center">
    <p className="text-2xl font-bold" style={{ color: accent }}>
      {value}
    </p>
    <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">{label}</p>
  </div>
);

// ---- InfoRow ----------------------------------------------------------------

const InfoRow: React.FC<{ label: string; text: string }> = ({ label, text }) => (
  <div className="p-3 bg-gray-900/50 border border-gray-700/50 rounded-lg">
    <p className="text-xs text-gray-500 font-semibold mb-1">{label.toUpperCase()}</p>
    <p className="text-sm text-gray-300">{text}</p>
  </div>
);

export default AISummaryPanel;