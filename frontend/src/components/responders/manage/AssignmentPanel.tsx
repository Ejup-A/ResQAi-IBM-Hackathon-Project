import { AlertTriangle, UserPlus } from 'lucide-react';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { EmptyState } from '../../ui/EmptyState';
import { Spinner } from '../../ui/Loader';
import type { IncidentResponse, ResponderResponse } from '../../../types';

interface AssignmentPanelProps {
  unassignedIncidents: IncidentResponse[];
  selectedResponder: ResponderResponse | null;
  assigningIncidentId: string | null;
  onAssign: (incidentId: string) => void;
}

export function AssignmentPanel({
  unassignedIncidents,
  selectedResponder,
  assigningIncidentId,
  onAssign,
}: AssignmentPanelProps) {
  return (
    <div className="flex flex-col h-full min-h-0 border-l border-gray-800">
      <div className="p-4 border-b border-gray-800 flex-shrink-0">
        <div className="flex items-center gap-2 mb-1">
          <AlertTriangle className="w-5 h-5 text-amber-400" />
          <h2 className="text-sm font-semibold text-white uppercase tracking-wide">
            Dispatch Queue
          </h2>
        </div>
        <p className="text-xs text-gray-500">
          {unassignedIncidents.length} unassigned ·{' '}
          {selectedResponder
            ? `Assigning to ${selectedResponder.name}`
            : 'Select a responder first'}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2 min-h-0">
        {!selectedResponder ? (
          <EmptyState
            icon={<UserPlus className="w-10 h-10" />}
            title="Select responder"
            description="Pick a unit from the directory to dispatch incidents."
          />
        ) : unassignedIncidents.length === 0 ? (
          <EmptyState
            title="Queue clear"
            description="All active incidents are assigned. New incidents appear here automatically."
          />
        ) : (
          unassignedIncidents.map((inc) => {
            const isAssigning = assigningIncidentId === inc.id;
            return (
              <div
                key={inc.id}
                className="p-3 rounded-lg border border-gray-700/80 bg-gray-900/40"
              >
                <div className="flex gap-2 mb-2 flex-wrap">
                  <Badge severity={inc.severity} />
                  <Badge status={inc.status} variant="outline" />
                </div>
                <p className="text-sm font-medium text-white line-clamp-2">{inc.title}</p>
                <p className="text-xs text-gray-500 mt-1 line-clamp-1">{inc.locationDescription}</p>
                <Button
                  size="sm"
                  className="w-full mt-3"
                  disabled={isAssigning || assigningIncidentId !== null}
                  onClick={() => onAssign(inc.id)}
                >
                  {isAssigning ? (
                    <span className="flex items-center justify-center gap-2">
                      <Spinner size="sm" />
                      Assigning...
                    </span>
                  ) : (
                    'Assign to selected unit'
                  )}
                </Button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
