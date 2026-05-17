import { MapPin, Phone, Truck, UserCircle, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { Select } from '../../ui/Input';
import { EmptyState } from '../../ui/EmptyState';
import type { IncidentResponse, ResponderResponse } from '../../../types';
import { AvailabilityStatus } from '../../../types';
import { formatDistanceToNow } from 'date-fns';

interface ResponderDetailsPanelProps {
  responder: ResponderResponse | null;
  assignments: IncidentResponse[];
  onStatusChange: (id: string, status: AvailabilityStatus) => void;
}

export function ResponderDetailsPanel({
  responder,
  assignments,
  onStatusChange,
}: ResponderDetailsPanelProps) {
  const navigate = useNavigate();

  if (!responder) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px] p-8">
        <EmptyState
          icon={<UserCircle className="w-12 h-12" />}
          title="Select a responder"
          description="Choose a unit from the directory to view assignments and dispatch tasks."
        />
      </div>
    );
  }

  const activeAssignments = assignments.filter(
    (a) => a.status !== 'RESOLVED' && a.status !== 'CLOSED' && a.status !== 'FALSE_ALARM'
  );

  return (
    <div className="flex flex-col h-full min-h-0 overflow-hidden">
      <div className="p-5 border-b border-gray-800 flex-shrink-0">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">{responder.name}</h2>
            <p className="text-sm text-gray-400 mt-1">
              {responder.type.replace(/_/g, ' ')}
              {responder.username && (
                <span className="text-gray-500"> · linked to @{responder.username}</span>
              )}
            </p>
          </div>
          <Badge variant="outline">{responder.status.replace(/_/g, ' ')}</Badge>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-4 text-sm">
          <div className="flex items-center gap-2 text-gray-400">
            <Phone className="w-4 h-4" />
            <span className="text-white">{responder.contactNumber}</span>
          </div>
          {responder.vehicleId && (
            <div className="flex items-center gap-2 text-gray-400">
              <Truck className="w-4 h-4" />
              <span className="text-white">{responder.vehicleId}</span>
            </div>
          )}
          {responder.currentLocation && (
            <div className="col-span-2 flex items-start gap-2 text-gray-400">
              <MapPin className="w-4 h-4 mt-0.5" />
              <span className="text-white text-xs">{responder.currentLocation}</span>
            </div>
          )}
        </div>

        <div className="mt-4 flex items-end gap-3">
          <div className="flex-1">
            <label className="text-xs text-gray-500 block mb-1">Availability</label>
            <Select
              options={Object.values(AvailabilityStatus).map((s) => ({
                value: s,
                label: s.replace(/_/g, ' '),
              }))}
              value={responder.status}
              onChange={(e) =>
                onStatusChange(responder.id, e.target.value as AvailabilityStatus)
              }
            />
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">Workload</p>
            <p className="text-lg font-semibold text-white tabular-nums">
              {responder.currentLoad}/{responder.capacityLimit}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 min-h-0">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-white uppercase tracking-wide">
            Active assignments
          </h3>
          <span className="text-xs text-gray-500">{activeAssignments.length} incidents</span>
        </div>

        {activeAssignments.length === 0 ? (
          <EmptyState
            title="No active tasks"
            description="Assign open incidents from the dispatch queue on the right."
          />
        ) : (
          <div className="space-y-2">
            {activeAssignments.map((inc) => (
              <div
                key={inc.id}
                className="p-3 rounded-lg border border-gray-700/80 bg-gray-900/40 hover:border-gray-600 transition-colors"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex gap-2 flex-wrap">
                    <Badge severity={inc.severity} />
                    <Badge status={inc.status} variant="outline" />
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    leftIcon={<ExternalLink className="w-3.5 h-3.5" />}
                    onClick={() => navigate(`/incidents/${inc.id}`)}
                  >
                    Open
                  </Button>
                </div>
                <p className="font-medium text-white text-sm">{inc.title}</p>
                <p className="text-xs text-gray-500 mt-1 line-clamp-1">{inc.locationDescription}</p>
                <p className="text-[10px] text-gray-600 mt-2">
                  {inc.createdAt
                    ? formatDistanceToNow(new Date(inc.createdAt), { addSuffix: true })
                    : ''}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
