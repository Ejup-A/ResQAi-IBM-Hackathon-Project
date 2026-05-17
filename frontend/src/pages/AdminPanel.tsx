// ============================================================================
// RESQ AI - Admin Panel
// Analytics dashboard with charts and system management
// ============================================================================

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Loader';
import { useIncidentStore } from '../store/incidentStore';
import { aiAPI } from '../services/api';
import { AISummaryResponse, IncidentCategory, SeverityLevel } from '../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import { TrendingUp, AlertTriangle, Users, Activity } from 'lucide-react';
import AIAnalysisCard from '../components/ui/AiAnalysisCard';

// ============================================================================
// COMPONENT
// ============================================================================

export const AdminPanel = () => {
  const navigate = useNavigate();
  const { incidents, fetchIncidents, subscribeToUpdates } = useIncidentStore();
  const [aiSummary, setAiSummary] = useState<AISummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      await fetchIncidents(0, 100);
      try {
        const summary = await aiAPI.generateSummary();
        setAiSummary(summary);
      } catch (error) {
        console.error('Failed to load AI summary:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
    const unsubscribe = subscribeToUpdates();
    return () => unsubscribe();
  }, [fetchIncidents, subscribeToUpdates]);

  // Prepare chart data
  const categoryData = Object.values(IncidentCategory).map((category) => ({
    name: category.replace('_', ' '),
    count: incidents.filter((inc) => inc.category === category).length,
  }));

  const severityData = Object.values(SeverityLevel).map((severity) => ({
    name: severity,
    count: incidents.filter((inc) => inc.severity === severity).length,
  }));

  const COLORS = ['#ef4444', '#f97316', '#eab308', '#10b981'];

  // Status distribution
  const statusData = [
    { name: 'Reported', value: incidents.filter((i) => i.status === 'REPORTED').length },
    { name: 'Verified', value: incidents.filter((i) => i.status === 'VERIFIED').length },
    { name: 'In Progress', value: incidents.filter((i) => i.status === 'IN_PROGRESS').length },
    { name: 'Resolved', value: incidents.filter((i) => i.status === 'RESOLVED').length },
  ];

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <Spinner size="lg" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-gray-400 mt-1">System analytics and management</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card variant="glass" hover>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Incidents</p>
                <p className="text-3xl font-bold text-white mt-1">
                  {aiSummary?.totalActiveIncidents || incidents.length}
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
                <p className="text-sm text-gray-400">Critical Incidents</p>
                <p className="text-3xl font-bold text-red-400 mt-1">
                  {aiSummary?.criticalIncidents || 0}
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
                <p className="text-sm text-gray-400">Reports Today</p>
                <p className="text-3xl font-bold text-green-400 mt-1">
                  {aiSummary?.totalReportsToday || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                <Activity className="w-6 h-6 text-green-400" />
              </div>
            </CardContent>
          </Card>

          <Card variant="glass" hover>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Spam Detected</p>
                <p className="text-3xl font-bold text-yellow-400 mt-1">
                  {aiSummary?.spamReportsDetected || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-yellow-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Incidents by Category */}
          <Card variant="glass">
            <CardHeader>
              <CardTitle>Incidents by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis
                    dataKey="name"
                    stroke="#9ca3af"
                    angle={-45}
                    textAnchor="end"
                    height={100}
                  />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1f2937',
                      border: '1px solid #374151',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="count" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Severity Distribution */}
          <Card variant="glass">
            <CardHeader>
              <CardTitle>Severity Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={severityData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {severityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1f2937',
                      border: '1px solid #374151',
                      borderRadius: '8px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Status Distribution */}
          <Card variant="glass">
            <CardHeader>
              <CardTitle>Status Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={statusData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="name" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1f2937',
                      border: '1px solid #374151',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="value" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* System Health */}
          <Card variant="glass">
            <CardHeader>
              <CardTitle>System Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-400">Resource Utilization</span>
                    <span className="text-sm font-semibold text-white">
                      {aiSummary?.resourceUtilization || 0}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{ width: `${aiSummary?.resourceUtilization || 0}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-400">Avg Response Time</span>
                    <span className="text-sm font-semibold text-white">
                      {aiSummary?.averageResponseTime || 0} min
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{
                        width: `${Math.min((aiSummary?.averageResponseTime || 0) * 2, 100)}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-700">
                  <h4 className="text-sm font-semibold text-gray-400 mb-3">
                    Top Emergency Types
                  </h4>
                  <div className="space-y-2">
                    {(aiSummary?.topEmergencyTypes ?? []).slice(0, 5).map((type) => (
                      <div
                        key={type.category}
                        className="flex items-center justify-between p-2 bg-gray-900/50 rounded"
                      >
                        <span className="text-sm text-gray-300">
                          {type.category.replace('_', ' ')}
                        </span>
                        <Badge severity={SeverityLevel.MEDIUM}>{type.count}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
};

// Made with Bob
