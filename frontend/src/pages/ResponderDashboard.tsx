// ============================================================================
// RESQ AI - Responder Dashboard (PRODUCTION READY)
// Dedicated operational panel for emergency responders with real-time data
// ============================================================================

import { useEffect, useState, useMemo } from 'react';
import { Shield, MapPin, Clock, Activity, RefreshCw, CheckCircle, AlertTriangle } from 'lucide-react';
import { MainLayout } from '../components/layout/MainLayout';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Loader';
import { EmptyState } from '../components/ui/EmptyState';
import { useAuthStore } from '../store/authStore';
import { useIncidentStore } from '../store/incidentStore';
import { useResponderStore } from '../store/responderStore';
import { AvailabilityStatus, IncidentStatus, UserRole, type IncidentResponse } from '../types';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

// ============================================================================
// STATUS CONFIGURATION
// ============================================================================

const STATUS_CONFIG: Record<AvailabilityStatus, { 
  color: string; 
  label: string; 
  description: string;
  icon: string;
}> = {
  [AvailabilityStatus.AVAILABLE]: {
    color: 'bg-green-500',
    label: 'Available',
    description: 'Ready for assignment',
    icon: '✓',
  },
  [AvailabilityStatus.ON_DUTY]: {
    color: 'bg-blue-500',
    label: 'On Duty',
    description: 'Currently responding',
    icon: '◉',
  },
  [AvailabilityStatus.UNAVAILABLE]: {
    color: 'bg-red-500',
    label: 'Unavailable',
    description: 'Not available for duty',
    icon: '✕',
  },
  [AvailabilityStatus.OFF_DUTY]: {
    color: 'bg-gray-500',
    label: 'Off Duty',
    description: 'Not on shift',
    icon: '○',
  },
  [AvailabilityStatus.MAINTENANCE]: {
    color: 'bg-yellow-500',
    label: 'Maintenance',
    description: 'Vehicle/equipment maintenance',
    icon: '⚙',
  },
};

// ============================================================================
// RESPONDER STATUS CONTROL COMPONENT
// ============================================================================

interface ResponderStatusControlProps {
  currentStatus: AvailabilityStatus;
  onStatusChange: (status: AvailabilityStatus) => void;
  loading?: boolean;
}

const ResponderStatusControl = ({ currentStatus, onStatusChange, loading }: ResponderStatusControlProps) => {
  return (
    <div className="space-y-3">
      <div className="p-4 bg-gray-900/50 rounded-lg border border-gray-700">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">Current Status</span>
          <div className={`w-3 h-3 rounded-full ${STATUS_CONFIG[currentStatus].color}`} />
        </div>
        <div className="text-2xl font-bold text-white mb-1">
          {STATUS_CONFIG[currentStatus].label}
        </div>
        <div className="text-xs text-gray-500">
          {STATUS_CONFIG[currentStatus].description}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs text-gray-500 font-semibold mb-2">CHANGE STATUS</p>
        {Object.entries(STATUS_CONFIG).map(([status, config]) => {
          const isActive = currentStatus === status;
          return (
            <button
              key={status}
              onClick={() => onStatusChange(status as AvailabilityStatus)}
              disabled={loading || isActive}
              className={`w-full p-3 rounded-lg border transition-all text-left ${
                isActive
                  ? 'bg-gray-700 border-gray-600 cursor-default'
                  : 'bg-gray-900/50 border-gray-700 hover:border-gray-600 hover:bg-gray-800/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${config.color}`} />
                  <div>
                    <div className="text-sm font-medium text-white">{config.label}</div>
                    <div className="text-xs text-gray-500">{config.description}</div>
                  </div>
                </div>
                {isActive && <CheckCircle className="w-4 h-4 text-green-400" />}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// INCIDENT CARD COMPONENT
// ============================================================================

interface IncidentCardProps {
  incident: IncidentResponse;
  onAction: (incidentId: string, action: 'acknowledge' | 'enRoute' | 'onScene' | 'resolve') => void;
}

const IncidentCard = ({ incident, onAction }: IncidentCardProps) => {
  const navigate = useNavigate();
  const canAcknowledge = incident.status === IncidentStatus.REPORTED || incident.status === IncidentStatus.VERIFIED;
  const canEnRoute = incident.status === IncidentStatus.ASSIGNED;
  const canOnScene = incident.status === IncidentStatus.EN_ROUTE;
  const canResolve = incident.status === IncidentStatus.ON_SCENE;

  return (
    <div className="p-4 bg-gray-900/50 border border-gray-700 rounded-lg hover:border-gray-600 transition-all">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Badge severity={incident.severity} />
            <Badge status={incident.status} variant="outline" />
          </div>
          <h4 className="text-lg font-semibold text-white mb-1">
            {incident.title || 'Untitled Incident'}
          </h4>
          <p className="text-sm text-gray-400 line-clamp-2">
            {incident.description || 'No description'}
          </p>
        </div>
      </div>

      <div className="space-y-2 text-xs text-gray-500 mb-4">
        {incident.locationDescription && (
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5" />
            <span>{incident.locationDescription}</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Clock className="w-3.5 h-3.5" />
          <span>
            {incident.createdAt
              ? formatDistanceToNow(new Date(incident.createdAt), { addSuffix: true })
              : 'Unknown time'}
          </span>
        </div>
        {(incident.estimatedAffectedPeople ?? 0) > 0 && (
          <div className="flex items-center gap-2">
            <Activity className="w-3.5 h-3.5" />
            <span>{incident.estimatedAffectedPeople ?? 0} affected</span>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        {canAcknowledge && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => onAction(incident.id, 'acknowledge')}
            className="flex-1"
          >
            Acknowledge
          </Button>
        )}
        {canEnRoute && (
          <Button
            size="sm"
            onClick={() => onAction(incident.id, 'enRoute')}
            className="flex-1"
          >
            En Route
          </Button>
        )}
        {canOnScene && (
          <Button
            size="sm"
            onClick={() => onAction(incident.id, 'onScene')}
            className="flex-1"
          >
            On Scene
          </Button>
        )}
        {canResolve && (
          <Button
            size="sm"
            variant="success"
            onClick={() => onAction(incident.id, 'resolve')}
            className="flex-1"
          >
            Mark Resolved
          </Button>
        )}
        <Button
          size="sm"
          variant="ghost"
          onClick={() => navigate(`/incidents/${incident.id}`)}
        >
          View
        </Button>
      </div>
    </div>
  );
};

// ============================================================================
// RESPONDER DASHBOARD MAIN COMPONENT
// ============================================================================

export const ResponderDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    incidents,
    fetchIncidents,
    fetchMyAssignedIncidents,
    updateIncidentStatus,
    subscribeToUpdates,
    isLoading: incidentsLoading,
  } = useIncidentStore();
  const {
    selectedResponder,
    fetchMyResponder,
    updateResponderStatus,
    isLoading: respondersLoading,
  } = useResponderStore();
  const [statusUpdating, setStatusUpdating] = useState(false);

  const canAccess =
    user?.role === UserRole.RESPONDER ||
    user?.role === UserRole.ADMIN ||
    user?.role === UserRole.COORDINATOR;

  const currentResponder = selectedResponder;

  const assignedIncidents = useMemo(() => incidents ?? [], [incidents]);

  const stats = useMemo(() => {
    const active = assignedIncidents.filter(
      (inc) =>
        inc.status !== IncidentStatus.RESOLVED &&
        inc.status !== IncidentStatus.CLOSED &&
        inc.status !== IncidentStatus.FALSE_ALARM
    );
    const enRoute = assignedIncidents.filter((inc) => inc.status === IncidentStatus.EN_ROUTE);
    const onScene = assignedIncidents.filter(
      (inc) => inc.status === IncidentStatus.ON_SCENE || inc.status === IncidentStatus.IN_PROGRESS
    );
    const resolved = assignedIncidents.filter((inc) => inc.status === IncidentStatus.RESOLVED);

    return {
      active: active.length,
      enRoute: enRoute.length,
      onScene: onScene.length,
      resolved: resolved.length,
      total: assignedIncidents.length,
    };
  }, [assignedIncidents]);

  useEffect(() => {
    if (!canAccess) return;

    const loadData = async () => {
      await fetchMyResponder();
      if (user?.role === UserRole.RESPONDER) {
        await fetchMyAssignedIncidents(0, 100);
      } else {
        await fetchIncidents(0, 100);
      }
    };

    loadData();
    const unsubscribe = subscribeToUpdates();
    return () => unsubscribe();
  }, [canAccess, user?.role, fetchMyResponder, fetchMyAssignedIncidents, fetchIncidents, subscribeToUpdates]);

  const handleStatusChange = async (newStatus: AvailabilityStatus) => {
    if (!currentResponder?.id) return;

    setStatusUpdating(true);
    try {
      await updateResponderStatus(currentResponder.id, newStatus);
      toast.success('Availability status updated');
    } catch {
      toast.error('Failed to update status');
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleIncidentAction = async (
    incidentId: string,
    action: 'acknowledge' | 'enRoute' | 'onScene' | 'resolve'
  ) => {
    const statusMap = {
      acknowledge: IncidentStatus.ASSIGNED,
      enRoute: IncidentStatus.EN_ROUTE,
      onScene: IncidentStatus.ON_SCENE,
      resolve: IncidentStatus.RESOLVED,
    } as const;

    try {
      await updateIncidentStatus(incidentId, statusMap[action]);
      toast.success('Incident status updated');
    } catch {
      toast.error('Failed to update incident');
    }
  };

  const handleRefresh = async () => {
    await fetchMyResponder();
    await fetchMyAssignedIncidents(0, 100);
  };

  // Access control
  if (!canAccess) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <EmptyState
            icon={<Shield className="w-16 h-16 text-gray-600" />}
            title="Access Restricted"
            description="Only responders can access this dashboard. Please log in with a responder account."
            action={{
              label: 'Go to Dashboard',
              onClick: () => navigate('/dashboard'),
            }}
          />
        </div>
      </MainLayout>
    );
  }

  const isLoading = incidentsLoading || respondersLoading;
  const currentStatus = currentResponder?.status || AvailabilityStatus.OFF_DUTY;

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Responder Operations</h1>
            <p className="text-gray-400 mt-1">
              Welcome, {currentResponder?.name || user?.fullName || 'Responder'}
            </p>
          </div>
          <Button
            leftIcon={<RefreshCw className="w-5 h-5" />}
            onClick={handleRefresh}
            variant="outline"
            disabled={isLoading}
          >
            Refresh
          </Button>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card variant="glass" hover>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Active Assignments</p>
                <p className="text-3xl font-bold text-blue-400 mt-1">{stats.active}</p>
              </div>
              <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card variant="glass" hover>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">En Route</p>
                <p className="text-3xl font-bold text-yellow-400 mt-1">{stats.enRoute}</p>
              </div>
              <div className="w-10 h-10 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                <Activity className="w-5 h-5 text-yellow-400" />
              </div>
            </CardContent>
          </Card>

          <Card variant="glass" hover>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">On Scene</p>
                <p className="text-3xl font-bold text-orange-400 mt-1">{stats.onScene}</p>
              </div>
              <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-orange-400" />
              </div>
            </CardContent>
          </Card>

          <Card variant="glass" hover>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Resolved</p>
                <p className="text-3xl font-bold text-green-400 mt-1">{stats.resolved}</p>
              </div>
              <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Status Control Panel */}
          <div className="lg:col-span-1">
            <Card variant="glass">
              <CardHeader>
                <CardTitle>My Status</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponderStatusControl
                  currentStatus={currentStatus}
                  onStatusChange={handleStatusChange}
                  loading={statusUpdating}
                />
              </CardContent>
            </Card>

            {/* Responder Info */}
            {currentResponder && (
              <Card variant="glass" className="mt-4">
                <CardHeader>
                  <CardTitle>My Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 text-sm">
                    <div>
                      <p className="text-gray-400 text-xs mb-1">Type</p>
                      <p className="text-white font-medium">
                        {currentResponder.type?.replace(/_/g, ' ') || 'Unknown'}
                      </p>
                    </div>
                    {currentResponder.vehicleId && (
                      <div>
                        <p className="text-gray-400 text-xs mb-1">Vehicle ID</p>
                        <p className="text-white font-medium">{currentResponder.vehicleId}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-gray-400 text-xs mb-1">Capacity</p>
                      <p className="text-white font-medium">
                        {currentResponder.currentLoad}/{currentResponder.capacityLimit}
                      </p>
                      <div className="w-full h-2 bg-gray-800 rounded-full mt-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            currentResponder.currentLoad / currentResponder.capacityLimit >= 0.8
                              ? 'bg-red-500'
                              : currentResponder.currentLoad / currentResponder.capacityLimit >= 0.5
                              ? 'bg-yellow-500'
                              : 'bg-green-500'
                          }`}
                          style={{
                            width: `${Math.min(
                              (currentResponder.currentLoad / currentResponder.capacityLimit) * 100,
                              100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                    {currentResponder.currentLocation && (
                      <div>
                        <p className="text-gray-400 text-xs mb-1">Current Location</p>
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
                          <p className="text-white text-xs">{currentResponder.currentLocation}</p>
                        </div>
                      </div>
                    )}
                    {currentResponder.lastActiveAt && (
                      <div>
                        <p className="text-gray-400 text-xs mb-1">Last Active</p>
                        <p className="text-white text-xs">
                          {formatDistanceToNow(new Date(currentResponder.lastActiveAt), {
                            addSuffix: true,
                          })}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Assigned Incidents Feed */}
          <div className="lg:col-span-2">
            <Card variant="glass">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>My Assigned Incidents</CardTitle>
                  <Badge variant="outline">
                    {stats.total} total
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex justify-center py-12">
                    <Spinner />
                  </div>
                ) : assignedIncidents.length === 0 ? (
                  <EmptyState
                    icon={<AlertTriangle className="w-12 h-12" />}
                    title="No Assigned Incidents"
                    description="You don't have any incidents assigned at the moment. Your status will be updated when new incidents are assigned."
                  />
                ) : (
                  <div className="space-y-4 max-h-[800px] overflow-y-auto">
                    {assignedIncidents.map((incident) => (
                      <IncidentCard
                        key={incident.id}
                        incident={incident}
                        onAction={handleIncidentAction}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default ResponderDashboard;