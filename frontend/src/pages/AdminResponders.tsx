import { useEffect, useMemo } from 'react';
import { RefreshCw, Shield } from 'lucide-react';
import { MainLayout } from '../components/layout/MainLayout';
import { Button } from '../components/ui/Button';
import { useManageResponders } from '../hooks/useManageResponders';
import { ResponderList } from '../components/responders/manage/ResponderList';
import { ResponderDetailsPanel } from '../components/responders/manage/ResponderDetailsPanel';
import { AssignmentPanel } from '../components/responders/manage/AssignmentPanel';
import { ResponderActivityPanel } from '../components/responders/manage/ResponderActivityPanel';
import { CreateResponderForm } from '../components/responders/manage/CreateResponderForm';
import toast from 'react-hot-toast';

export default function AdminResponders() {
  const {
    search,
    setSearch,
    typeFilter,
    setTypeFilter,
    filteredResponders,
    selectedResponder,
    selectedAssignments,
    unassignedIncidents,
    fleetStats,
    isLoading,
    error,
    assigningIncidentId,
    selectResponder,
    assignIncidentToSelected,
    updateResponderStatus,
    createResponder,
    clearError,
    refresh,
    incidentsByResponder,
  } = useManageResponders();

  useEffect(() => {
    if (!selectedResponder && filteredResponders.length > 0 && !isLoading) {
      selectResponder(filteredResponders[0]);
    }
  }, [filteredResponders, selectedResponder, isLoading, selectResponder]);

  const assignmentCounts = useMemo(() => {
    const counts = new Map<string, number>();
    incidentsByResponder.forEach((list, id) => {
      counts.set(
        id,
        list.filter(
          (i) =>
            i.status !== 'RESOLVED' && i.status !== 'CLOSED' && i.status !== 'FALSE_ALARM'
        ).length
      );
    });
    return counts;
  }, [incidentsByResponder]);

  const handleRefresh = async () => {
    await refresh();
    toast.success('Fleet data refreshed');
  };

  return (
    <MainLayout>
      <div className="flex flex-col h-[calc(100vh-4rem)] max-h-[calc(100vh-4rem)]">
        <header className="flex-shrink-0 px-6 py-4 border-b border-gray-800 flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-red-400" />
              <h1 className="text-2xl font-bold text-white">Manage Responders</h1>
            </div>
            <p className="text-sm text-gray-400 mt-1">
              Operational control — assign incidents to field units. Responders see tasks on their
              dashboard.
            </p>
          </div>
          <Button
            variant="outline"
            leftIcon={<RefreshCw className="w-4 h-4" />}
            onClick={handleRefresh}
            disabled={isLoading}
          >
            Refresh
          </Button>
        </header>

        {error && (
          <div className="mx-6 mt-3 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex justify-between">
            <span>{error}</span>
            <button type="button" onClick={clearError} className="text-red-400 hover:text-white">
              Dismiss
            </button>
          </div>
        )}

        <div className="flex-1 grid grid-cols-12 min-h-0 overflow-hidden">
          <section className="col-span-12 lg:col-span-3 flex flex-col min-h-0 bg-gray-950/50">
            <ResponderList
              responders={filteredResponders}
              selectedId={selectedResponder?.id ?? null}
              search={search}
              typeFilter={typeFilter}
              isLoading={isLoading}
              assignmentCounts={assignmentCounts}
              onSearchChange={setSearch}
              onTypeFilterChange={setTypeFilter}
              onSelect={selectResponder}
            />
            <div className="p-3 border-t border-gray-800 flex-shrink-0 space-y-3">
              <CreateResponderForm onCreate={createResponder} />
              <ResponderActivityPanel stats={fleetStats} />
            </div>
          </section>

          <section className="col-span-12 lg:col-span-5 min-h-0 border-x border-gray-800">
            <ResponderDetailsPanel
              responder={selectedResponder}
              assignments={selectedAssignments}
              onStatusChange={updateResponderStatus}
            />
          </section>

          <section className="col-span-12 lg:col-span-4 min-h-0">
            <AssignmentPanel
              unassignedIncidents={unassignedIncidents}
              selectedResponder={selectedResponder}
              assigningIncidentId={assigningIncidentId}
              onAssign={assignIncidentToSelected}
            />
          </section>
        </div>
      </div>
    </MainLayout>
  );
}
