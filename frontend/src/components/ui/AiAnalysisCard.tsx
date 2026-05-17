// ============================================================================
// RESQ AI - AI Analysis Card (DARK THEME / GLASSMORPHISM)
// Displays AI triage analysis with severity, urgency, and recommended actions
// ============================================================================

import React from 'react';
import { AIAnalysisResponse } from '../../services/api.ai';
import { Card, CardContent } from './Card';

// ---- Helpers ----------------------------------------------------------------

const severityColor = (score: number): string => {
  if (score >= 8) return '#dc2626';
  if (score >= 6) return '#ea580c';
  if (score >= 4) return '#ca8a04';
  return '#16a34a';
};

const severityLabel = (score: number): string => {
  if (score >= 8) return 'CRITICAL';
  if (score >= 6) return 'HIGH';
  if (score >= 4) return 'MEDIUM';
  return 'LOW';
};

const urgencyLabel = (level: number): string => {
  if (level >= 8) return 'IMMEDIATE';
  if (level >= 6) return 'HIGH';
  if (level >= 4) return 'MODERATE';
  return 'LOW';
};

const categoryDisplay = (cat: string): string =>
  cat.replace(/_/g, ' ');

// ---- ScoreBar ---------------------------------------------------------------

interface ScoreBarProps {
  value: number;
  color: string;
}

const ScoreBar: React.FC<ScoreBarProps> = ({ value, color }) => (
  <div className="flex items-center gap-2">
    <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-400"
        style={{ width: `${value * 10}%`, background: color }}
      />
    </div>
    <span className="font-bold text-sm" style={{ color, minWidth: 24 }}>
      {value}
    </span>
  </div>
);

// ---- StatPill ---------------------------------------------------------------

interface StatPillProps {
  label: string;
  value: string;
  valueColor?: string;
}

const StatPill: React.FC<StatPillProps> = ({ label, value, valueColor = '#f9fafb' }) => (
  <div className="bg-gray-900/50 rounded-lg p-2.5 text-center">
    <p className="text-xs text-gray-500 font-semibold mb-0.5">{label}</p>
    <p className="text-base font-bold" style={{ color: valueColor }}>{value}</p>
  </div>
);

// ---- Main component ---------------------------------------------------------

interface AIAnalysisCardProps {
  analysis: AIAnalysisResponse;
  /** Optional: show a "Re-analyse" button */
  onReanalyze?: () => void;
  isReanalysing?: boolean;
}

const AIAnalysisCard: React.FC<AIAnalysisCardProps> = ({
  analysis,
  onReanalyze,
  isReanalysing = false,
}) => {
  const color = severityColor(analysis.severityScore);

  return (
    <Card variant="glass">
      <CardContent>
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">AI Triage Analysis</h3>
            {analysis.requiresImmediateAction && (
              <span className="bg-red-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full tracking-wider">
                IMMEDIATE ACTION
              </span>
            )}
          </div>

          {/* Category badge */}
          <div>
            <span
              className="inline-block px-3 py-1 text-xs font-semibold rounded-lg"
              style={{
                background: `${color}20`,
                color,
                border: `1px solid ${color}`,
              }}
            >
              {categoryDisplay(analysis.detectedCategory)}
            </span>
          </div>

          {/* Scores */}
          <div className="space-y-3">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-[11px] text-gray-500 font-semibold tracking-wider">SEVERITY</span>
                <span className="text-[11px] font-bold" style={{ color }}>{severityLabel(analysis.severityScore)}</span>
              </div>
              <ScoreBar value={analysis.severityScore} color={color} />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-[11px] text-gray-500 font-semibold tracking-wider">URGENCY</span>
                <span className="text-[11px] font-bold" style={{ color: severityColor(analysis.urgencyLevel) }}>
                  {urgencyLabel(analysis.urgencyLevel)}
                </span>
              </div>
              <ScoreBar value={analysis.urgencyLevel} color={severityColor(analysis.urgencyLevel)} />
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 gap-2">
            <StatPill label="Affected People" value={analysis.estimatedAffectedPeople.toLocaleString()} />
            <StatPill
              label="Action Required"
              value={analysis.requiresImmediateAction ? 'Yes' : 'No'}
              valueColor={analysis.requiresImmediateAction ? '#dc2626' : '#16a34a'}
            />
          </div>

          {/* Recommended action */}
          <div className="bg-gray-900/50 border border-gray-700/50 rounded-lg p-3">
            <p className="text-[11px] text-gray-500 font-semibold mb-1 tracking-wider">RECOMMENDED ACTION</p>
            <p className="text-sm text-gray-300 leading-relaxed">{analysis.recommendedAction}</p>
          </div>

          {/* Analysis notes */}
          {analysis.analysisNotes && (
            <p className="text-[11px] text-gray-600 italic">{analysis.analysisNotes}</p>
          )}

          {/* Re-analyse button */}
          {onReanalyze && (
            <button
              onClick={onReanalyze}
              disabled={isReanalysing}
              className="w-full py-2 text-sm font-semibold rounded-lg border transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                borderColor: color,
                background: isReanalysing ? '#1f2937' : 'transparent',
                color: isReanalysing ? '#6b7280' : color,
              }}
            >
              {isReanalysing ? '⏳ Analysing…' : '🔄 Re-analyse with AI'}
            </button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default AIAnalysisCard;