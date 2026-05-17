// ============================================================================
// RESQ AI - Dashboard Page (FIXED: Stable deps, no AI spam, proper role checks)
// Mission control center with live incident feed, AI insights, and responder panel
// ============================================================================

import { useEffect, useState, useCallback } from 'react';
import { Plus, TrendingUp, AlertTriangle, CheckCircle, Shield } from 'lucide-react';
import { MainLayout } from '../components/layout/MainLayout';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Spinner, CardSkeleton } from '../components/ui/Loader';
import { EmptyState } from '../components/ui/EmptyState';
import { ActiveResponderPanel } from '../components/responders/ActiveResponderPanel';
import { useIncidentStore } from '../store/incidentStore';
import { useAuthStore } from '../store/authStore';
import { aiAPI } from '../services/api';
import { AISummaryResponse, UserRole } from '../types';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';

// ============================================================================
// COMPONENT (FIXED: Null-safe rendering, role-aware, responder panel integrated,
//                   stable deps, no duplicate AI calls, proper cleanup)
// ============================================================================

export const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { incidents, fetchIncidents, isLoading, subscribeToUpdates } = useIncidentStore();
  const [aiSummary, setAiSummary] = useState<AISummaryResponse | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);

  // Determine role-based access — stable, never changes
  const canViewResponders = user?.role === UserRole.ADMIN || user?.role === UserRole.RESPONDER;
  const canViewAI = user?.role === UserRole.ADMIN || user?.role === UserRole.RESPONDER;

  // Stable callback for AI summary load
  const loadAISummary = useCallback(async () => {
    if (!canViewAI) return;
    setLoadingAI(true);
    try {
      const summary = await aiAPI.generateSummary();
      setAiSummary(summary);
    } catch (error) {
      console.error('Failed to load AI summary:', error);
      setAiSummary(null);
    } finally {
      setLoadingAI(false);
    }
  }, [canViewAI]);

  // Fetch incidents on mount
  useEffect(() => {
    let cancelled = false;

    const loadInitial = async () => {
      await fetchIncidents(0, 10);
      if (!cancelled) {
        // Only fetch AI summary once on load (no auto-polling here)
        void loadAISummary();
      }
    };

    void loadInitial();

    // Subscribe to real-time WebSocket updates
    const unsubIncidents = subscribeToUpdates();

    return () => {
      cancelled = true;
      unsubIncidents();
    };
    // Only run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Calculate stats (FIXED: Safe array operations)
  const safeIncidents = incidents ?? [];
  const activeIncidents = safeIncidents.filter(
    (inc) => inc?.status === 'REPORTED' || inc?.status === 'VERIFIED' || inc?.status === 'IN_PROGRESS'
  );
  const criticalIncidents = safeIncidents.filter((inc) => inc?.severity === 'CRITICAL');
  const resolvedToday = safeIncidents.filter(
    (inc) => {
      if (!inc?.status || inc.status !== 'RESOLVED' || !inc.resolvedAt) return false;
      try {
        return new Date(inc.resolvedAt).toDateString() === new Date().toDateString();
      } catch {
        return false;
      }
    }
  );

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Mission Control</h1>
            <p className="text-gray-400 mt-1">
              Welcome back, {user?.fullName ?? 'User'}
            </p>
          </div>
          <Button
            leftIcon={<Plus className="w-5 h-5" />}
            onClick={() => navigate('/incidents')}
          >
            Report Incident
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card variant="glass" hover>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Active Incidents</p>
                <p className="text-3xl font-bold text-white mt-1">
                  {activeIncidents.length}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card variant="glass" hover>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Critical</p>
                <p className="text-3xl font-bold text-red-400 mt-1">
                  {criticalIncidents.length}
                </p>
              </div>
              <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-red-400" />
              </div>
            </CardContent>
          </Card>

          <Card variant="glass" hover>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Resolved Today</p>
                <p className="text-3xl font-bold text-green-400 mt-1">
                  {resolvedToday.length}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-400" />
              </div>
            </CardContent>
          </Card>

          <Card variant="glass" hover>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Active Responders</p>
                <p className="text-3xl font-bold text-yellow-400 mt-1">
                  {canViewResponders && aiSummary ? (aiSummary as any)?.activeResponders ?? '—' : '—'}
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-yellow-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Dashboard Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Live Incident Feed - Takes 2 columns */}
          <div className="lg:col-span-2">
            <Card variant="glass">
              <CardHeader>
                <CardTitle>Live Incident Feed</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <CardSkeleton key={i} />
                    ))}
                  </div>
                ) : safeIncidents.length === 0 ? (
                  <EmptyState
                    icon={<AlertTriangle className="w-16 h-16" />}
                    title="No Active Incidents"
                    description="All clear! No incidents reported at this time."
                  />
                ) : (
                  <div className="space-y-4 max-h-[600px] overflow-y-auto">
                    {safeIncidents.slice(0, 10).map((incident) => {
                      if (!incident?.id) return null;
                      
                      return (
                        <div
                          key={incident.id}
                          onClick={() => navigate(`/incidents/${incident.id}`)}
                          className="p-4 bg-gray-900/50 border border-gray-700 rounded-lg hover:border-gray-600 cursor-pointer transition-all"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <Badge severity={incident.severity} />
                                <Badge status={incident.status} variant="outline" />
                              </div>
                              <h4 className="text-lg font-semibold text-white">
                                {incident.title ?? 'Untitled Incident'}
                              </h4>
                              <p className="text-sm text-gray-400 mt-1 line-clamp-2">
                                {incident.description ?? 'No description available'}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center justify-between text-xs text-gray-500">
                            <span>{incident.locationDescription ?? 'Unknown location'}</span>
                            <span>
                              {incident.createdAt ? (
                                formatDistanceToNow(new Date(incident.createdAt), {
                                  addSuffix: true,
                                })
                              ) : (
                                'Unknown time'
                              )}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Sidebar - AI Insights & Responders */}
          <div className="space-y-6">
            {/* AI Insights Panel - Only for authorized roles */}
            {canViewAI && (
              <Card variant="glass">
                <CardHeader>
                  <CardTitle>AI Insights</CardTitle>
                </CardHeader>
                <CardContent>
                  {loadingAI ? (
                    <div className="flex justify-center py-8">
                      <Spinner />
                    </div>
                  ) : aiSummary ? (
                    <div className="space-y-4">
                      {/* Summary */}
                      {aiSummary.overallSummary && (
                        <div>
                          <h4 className="text-sm font-semibold text-gray-400 mb-2">Summary</h4>
                          <p className="text-sm text-gray-300 leading-relaxed">
                            {aiSummary.overallSummary}
                          </p>
                        </div>
                      )}

                      {/* Stats Grid */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 bg-gray-900/50 rounded-lg text-center">
                          <p className="text-2xl font-bold text-white">{aiSummary.totalIncidents ?? 0}</p>
                          <p className="text-xs text-gray-400">Total Active</p>
                        </div>
                        <div className="p-3 bg-gray-900/50 rounded-lg text-center">
                          <p className="text-2xl font-bold text-red-400">{aiSummary.criticalIncidents ?? 0}</p>
                          <p className="text-xs text-gray-400">Critical</p>
                        </div>
                        <div className="p-3 bg-gray-900/50 rounded-lg text-center">
                          <p className="text-2xl font-bold text-orange-400">{aiSummary.highSeverityIncidents ?? 0}</p>
                          <p className="text-xs text-gray-400">High Severity</p>
                        </div>
                        <div className="p-3 bg-gray-900/50 rounded-lg text-center">
                          <p className="text-2xl font-bold text-purple-400">
                            {aiSummary.totalAffectedPeople?.toLocaleString() ?? 0}
                          </p>
                          <p className="text-xs text-gray-400">Affected</p>
                        </div>
                      </div>

                      {/* Resource Status */}
                      {aiSummary.resourceStatus && (
                        <div className="p-3 bg-gray-900/50 border border-gray-700/50 rounded-lg">
                          <p className="text-xs text-gray-500 font-semibold mb-1">RESOURCE STATUS</p>
                          <p className="text-sm text-gray-300">{aiSummary.resourceStatus}</p>
                        </div>
                      )}

                      {/* Urgent Actions */}
                      {aiSummary.urgentActions && aiSummary.urgentActions !== 'No urgent actions required at this time.' && (
                        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                          <p className="text-xs text-red-400 font-semibold mb-1">URGENT ACTIONS</p>
                          <p className="text-sm text-red-300">{aiSummary.urgentActions}</p>
                        </div>
                      )}

                      {/* Recommendations */}
                      {aiSummary.recommendations && (
                        <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                          <p className="text-xs text-blue-400 font-semibold mb-1">RECOMMENDATIONS</p>
                          <p className="text-sm text-blue-300">{aiSummary.recommendations}</p>
                        </div>
                      )}

                      {/* Category Breakdown */}
                      {aiSummary.incidentsByCategory && Object.keys(aiSummary.incidentsByCategory).length > 0 && (
                        <div>
                          <h4 className="text-sm font-semibold text-gray-400 mb-2">By Category</h4>
                          <div className="space-y-1.5">
                            {Object.entries(aiSummary.incidentsByCategory)
                              .sort(([, a], [, b]) => b - a)
                              .slice(0, 5)
                              .map(([cat, count]) => (
                                <div key={cat} className="flex items-center justify-between text-sm">
                                  <span className="text-gray-400">{cat.replace(/_/g, ' ')}</span>
                                  <span className="text-white font-semibold">{count}</span>
                                </div>
                              ))}
                          </div>
                        </div>
                      )}

                      {/* Refresh Button — only manual, no auto-poll */}
                      <button
                        onClick={loadAISummary}
                        className="w-full py-2 text-sm text-gray-400 hover:text-white bg-gray-900/50 hover:bg-gray-800/50 rounded-lg transition-colors"
                      >
                        ↻ Refresh AI Insights
                      </button>
                    </div>
                  ) : (
                    <EmptyState
                      title="No AI Data"
                      description="Unable to load AI insights"
                      action={{
                        label: 'Retry',
                        onClick: loadAISummary,
                      }}
                    />
                  )}
                </CardContent>
              </Card>
            )}

            {/* Active Responder Panel */}
            {canViewResponders && <ActiveResponderPanel />}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};