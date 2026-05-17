// ============================================================================
// RESQ AI - Active Responder Panel
// Displays responder cards with availability status, workload, and location
// ============================================================================

import { useEffect } from 'react';
import { Shield, MapPin, Clock, Activity } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Spinner } from '../ui/Loader';
import { EmptyState } from '../ui/EmptyState';
import { useResponderStore } from '../../store/responderStore';
import { AvailabilityStatus, ResponderType, UserRole } from '../../types';
import { useAuthStore } from '../../store/authStore';
import { formatDistanceToNow } from 'date-fns';

// ============================================================================
// AVAILABILITY STYLES
// ============================================================================

const AVAILABILITY_CONFIG: Record<AvailabilityStatus, { color: string; label: string; dot: string }> = {
  [AvailabilityStatus.AVAILABLE]: {
    color: 'text-green-400',
    label: 'Available',
    dot: 'bg-green-400',
  },
  [AvailabilityStatus.ON_DUTY]: {
    color: 'text-blue-400',
    label: 'On Duty',
    dot: 'bg-blue-400',
  },
  [AvailabilityStatus.UNAVAILABLE]: {
    color: 'text-red-400',
    label: 'Unavailable',
    dot: 'bg-red-400',
  },
  [AvailabilityStatus.OFF_DUTY]: {
    color: 'text-gray-400',
    label: 'Off Duty',
    dot: 'bg-gray-400',
  },
  [AvailabilityStatus.MAINTENANCE]: {
    color: 'text-yellow-400',
    label: 'Maintenance',
    dot: 'bg-yellow-400',
  },
};

// ============================================================================
// RESPONDER TYPE LABELS
// ============================================================================

const RESPONDER_TYPE_LABELS: Record<ResponderType, string> = {
  [ResponderType.AMBULANCE]: 'Ambulance',
  [ResponderType.FIRE_BRIGADE]: 'Fire Brigade',
  [ResponderType.POLICE]: 'Police',
  [ResponderType.RESCUE_TEAM]: 'Rescue Team',
  [ResponderType.MEDICAL_TEAM]: 'Medical Team',
  [ResponderType.MILITARY]: 'Military',
  [ResponderType.VOLUNTEER]: 'Volunteer',
  [ResponderType.NGO]: 'NGO',
};

// ============================================================================
// RESPONDER CARD
// ============================================================================

interface ResponderCardProps {
  responder: {
    id: string;
    name: string;
    type: ResponderType;
    status: AvailabilityStatus;
    currentLocation?: string | null;
    currentLoad: number;
    capacityLimit: number;
    assignedIncidentCount: number;
    lastActiveAt?: string | null;
    currentLatitude?: number | null;
    currentLongitude?: number | null;
  };
}

const ResponderCard = ({ responder }: ResponderCardProps) => {
  const statusConfig = AVAILABILITY_CONFIG[responder.status] ?? AVAILABILITY_CONFIG[AvailabilityStatus.UNAVAILABLE];
  const typeLabel = RESPONDER_TYPE_LABELS[responder.type] ?? responder.type;
  const loadPercent = responder.capacityLimit > 0 ? Math.round((responder.currentLoad / responder.capacityLimit) * 100) : 0;

  return (
    <div className="p-4 bg-gray-900/50 border border-gray-700/50 rounded-lg hover:border-gray-600 transition-all">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center">
            <Shield className="w-5 h-5 text-gray-400" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">{responder.name}</h4>
            <span className="text-xs text-gray-500">{typeLabel}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${statusConfig.dot}`} />
          <span className={`text-xs font-medium ${statusConfig.color}`}>{statusConfig.label}</span>
        </div>
      </div>

      {/* Details */}
      <div className="space-y-2 text-xs text-gray-400">
        {/* Location */}
        {responder.currentLocation && (
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-gray-500" />
            <span className="truncate">{responder.currentLocation}</span>
          </div>
        )}

        {/* Workload */}
        <div className="flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-gray-500" />
          <span>
            Load: {responder.currentLoad}/{responder.capacityLimit} ({loadPercent}%)
          </span>
        </div>

        {/* Assigned Incidents */}
        <div className="flex items-center gap-2">
          <Shield className="w-3.5 h-3.5 text-gray-500" />
          <span>Incidents: {responder.assignedIncidentCount}</span>
        </div>

        {/* Last Active */}
        {responder.lastActiveAt && (
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-gray-500" />
            <span>
              Last active:{' '}
              {formatDistanceToNow(new Date(responder.lastActiveAt), { addSuffix: true })}
            </span>
          </div>
        )}
      </div>

      {/* Load bar */}
      <div className="mt-3 w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            loadPercent >= 80
              ? 'bg-red-500'
              : loadPercent >= 50
              ? 'bg-yellow-500'
              : 'bg-green-500'
          }`}
          style={{ width: `${Math.min(loadPercent, 100)}%` }}
        />
      </div>
    </div>
  );
};

// ============================================================================
// ACTIVE RESPONDER PANEL
// ============================================================================

export const ActiveResponderPanel = () => {
  const { user } = useAuthStore();
  const { responders, availableResponders, fetchResponders, fetchAvailableResponders, isLoading } = useResponderStore();

  // Only ADMIN or RESPONDER should see this
  const canView = user?.role === UserRole.ADMIN || user?.role === UserRole.RESPONDER;

  useEffect(() => {
    if (canView) {
      fetchResponders();
      fetchAvailableResponders();
    }
    // Only fetch on mount, role check is stable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!canView) return null;

  const availableCount = availableResponders?.length ?? 0;
  const totalCount = responders?.length ?? 0;

  return (
    <Card variant="glass">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Active Responders</CardTitle>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">
              <span className="text-green-400 font-semibold">{availableCount}</span>/{totalCount} available
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        ) : !responders || responders.length === 0 ? (
          <EmptyState
            icon={<Shield className="w-12 h-12" />}
            title="No Responders"
            description="No responders are currently registered in the system."
          />
        ) : (
          <div className="space-y-3 max-h-[500px] overflow-y-auto">
            {responders.map((responder) => {
              if (!responder?.id) return null;
              return <ResponderCard key={responder.id} responder={responder} />;
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ActiveResponderPanel;