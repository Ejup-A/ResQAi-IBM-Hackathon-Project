import { ChevronRight, User } from 'lucide-react';
import type { ResponderResponse } from '../../../types';
import { AvailabilityStatus } from '../../../types';

const STATUS_DOT: Record<string, string> = {
  [AvailabilityStatus.AVAILABLE]: 'bg-green-400',
  [AvailabilityStatus.ON_DUTY]: 'bg-blue-400',
  [AvailabilityStatus.UNAVAILABLE]: 'bg-red-400',
  [AvailabilityStatus.OFF_DUTY]: 'bg-gray-500',
  [AvailabilityStatus.MAINTENANCE]: 'bg-yellow-400',
};

interface ResponderListItemProps {
  responder: ResponderResponse;
  assignmentCount: number;
  selected: boolean;
  onSelect: () => void;
}

export function ResponderListItem({
  responder,
  assignmentCount,
  selected,
  onSelect,
}: ResponderListItemProps) {
  const loadPct = Math.min(
    100,
    Math.round((responder.currentLoad / Math.max(responder.capacityLimit, 1)) * 100)
  );
  const atCapacity = responder.currentLoad >= responder.capacityLimit;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full text-left p-3 rounded-lg border transition-all duration-200 ${
        selected
          ? 'bg-red-500/10 border-red-500/50 shadow-sm shadow-red-500/10'
          : 'bg-gray-900/40 border-gray-700/80 hover:border-gray-600 hover:bg-gray-800/50'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="relative flex-shrink-0 w-9 h-9 rounded-lg bg-gray-800 border border-gray-700 flex items-center justify-center">
          <User className="w-4 h-4 text-gray-400" />
          <span
            className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-gray-900 ${
              STATUS_DOT[responder.status] ?? 'bg-gray-500'
            }`}
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="font-medium text-white truncate">{responder.name}</p>
            <ChevronRight
              className={`w-4 h-4 flex-shrink-0 transition-transform ${
                selected ? 'text-red-400 rotate-90' : 'text-gray-600'
              }`}
            />
          </div>
          <p className="text-xs text-gray-500 truncate mt-0.5">
            {responder.type.replace(/_/g, ' ')}
            {responder.username ? ` · @${responder.username}` : ''}
          </p>
          <div className="mt-2 flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  atCapacity ? 'bg-red-500' : loadPct >= 60 ? 'bg-yellow-500' : 'bg-green-500'
                }`}
                style={{ width: `${loadPct}%` }}
              />
            </div>
            <span className="text-[10px] text-gray-500 tabular-nums">
              {assignmentCount} tasks
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}
