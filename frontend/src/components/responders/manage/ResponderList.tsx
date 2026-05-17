import { Search, Users } from 'lucide-react';
import { Input, Select } from '../../ui/Input';
import { Spinner } from '../../ui/Loader';
import { EmptyState } from '../../ui/EmptyState';
import { ResponderListItem } from './ResponderListItem';
import type { ResponderResponse } from '../../../types';
import { ResponderType } from '../../../types';

interface ResponderListProps {
  responders: ResponderResponse[];
  selectedId: string | null;
  search: string;
  typeFilter: string;
  isLoading: boolean;
  assignmentCounts: Map<string, number>;
  onSearchChange: (v: string) => void;
  onTypeFilterChange: (v: string) => void;
  onSelect: (r: ResponderResponse) => void;
}

export function ResponderList({
  responders,
  selectedId,
  search,
  typeFilter,
  isLoading,
  assignmentCounts,
  onSearchChange,
  onTypeFilterChange,
  onSelect,
}: ResponderListProps) {
  return (
    <div className="flex flex-col h-full min-h-0 border-r border-gray-800">
      <div className="p-4 border-b border-gray-800 space-y-3 flex-shrink-0">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-red-400" />
          <h2 className="text-sm font-semibold text-white uppercase tracking-wide">
            Responder Directory
          </h2>
        </div>
        <Input
          placeholder="Search by name or contact..."
          leftIcon={<Search className="w-4 h-4" />}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        <Select
          options={[
            { value: 'ALL', label: 'All unit types' },
            ...Object.values(ResponderType).map((t) => ({
              value: t,
              label: t.replace(/_/g, ' '),
            })),
          ]}
          value={typeFilter}
          onChange={(e) => onTypeFilterChange(e.target.value)}
        />
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2 min-h-0">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        ) : responders.length === 0 ? (
          <EmptyState
            icon={<Users className="w-10 h-10" />}
            title="No responders"
            description="Create a responder unit or adjust filters."
          />
        ) : (
          responders.map((r) => (
            <ResponderListItem
              key={r.id}
              responder={r}
              assignmentCount={assignmentCounts.get(r.id) ?? 0}
              selected={selectedId === r.id}
              onSelect={() => onSelect(r)}
            />
          ))
        )}
      </div>
    </div>
  );
}
