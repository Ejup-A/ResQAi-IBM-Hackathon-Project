import { useCallback, useEffect, useMemo, useState } from 'react';
import { useIncidentStore } from '../store/incidentStore';
import { useResponderStore } from '../store/responderStore';
import type { IncidentResponse, ResponderResponse } from '../types';
import { IncidentStatus } from '../types';
import toast from 'react-hot-toast';

const TERMINAL_STATUSES: IncidentStatus[] = [
  IncidentStatus.RESOLVED,
  IncidentStatus.CLOSED,
  IncidentStatus.FALSE_ALARM,
];

export function useManageResponders() {
  const {
    incidents,
    fetchIncidents,
    assignResponder,
    subscribeToUpdates,
  } = useIncidentStore();

  const {
    responders,
    selectedResponder,
    isLoading: respondersLoading,
    error: responderError,
    fetchResponders,
    fetchResponderById,
    setSelectedResponder,
    updateResponderStatus,
    createResponder,
    deleteResponder,
    clearError,
  } = useResponderStore();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [assigningIncidentId, setAssigningIncidentId] = useState<string | null>(null);
  const [incidentsLoading, setIncidentsLoading] = useState(false);

  const loadAll = useCallback(async () => {
    setIncidentsLoading(true);
    await Promise.all([fetchResponders(), fetchIncidents(0, 200)]);
    setIncidentsLoading(false);
  }, [fetchResponders, fetchIncidents]);

  useEffect(() => {
    loadAll();
    const unsubscribe = subscribeToUpdates();
    return () => unsubscribe();
  }, [loadAll, subscribeToUpdates]);

  const filteredResponders = useMemo(() => {
    let list = responders ?? [];
    if (typeFilter !== 'ALL') {
      list = list.filter((r) => r.type === typeFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.contactNumber?.toLowerCase().includes(q) ||
          r.username?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [responders, typeFilter, search]);

  const incidentsByResponder = useMemo(() => {
    const map = new Map<string, IncidentResponse[]>();
    for (const inc of incidents ?? []) {
      if (!inc.assignedResponderId) continue;
      const list = map.get(inc.assignedResponderId) ?? [];
      list.push(inc);
      map.set(inc.assignedResponderId, list);
    }
    return map;
  }, [incidents]);

  const selectedAssignments = useMemo(() => {
    if (!selectedResponder) return [];
    return incidentsByResponder.get(selectedResponder.id) ?? [];
  }, [selectedResponder, incidentsByResponder]);

  const unassignedIncidents = useMemo(() => {
    return (incidents ?? []).filter(
      (inc) =>
        !inc.assignedResponderId &&
        !TERMINAL_STATUSES.includes(inc.status)
    );
  }, [incidents]);

  const activeMapIncidents = useMemo(() => {
    return (incidents ?? []).filter((inc) => !TERMINAL_STATUSES.includes(inc.status));
  }, [incidents]);

  const fleetStats = useMemo(() => {
    const list = responders ?? [];
    return {
      total: list.length,
      available: list.filter((r) => r.status === 'AVAILABLE').length,
      onDuty: list.filter((r) => r.status === 'ON_DUTY').length,
      atCapacity: list.filter((r) => r.currentLoad >= r.capacityLimit).length,
      openIncidents: activeMapIncidents.length,
      unassigned: unassignedIncidents.length,
    };
  }, [responders, activeMapIncidents.length, unassignedIncidents.length]);

  const selectResponder = useCallback(
    async (responder: ResponderResponse) => {
      setSelectedResponder(responder);
      await fetchResponderById(responder.id);
    },
    [setSelectedResponder, fetchResponderById]
  );

  const assignIncidentToSelected = useCallback(
    async (incidentId: string) => {
      if (!selectedResponder) {
        toast.error('Select a responder first');
        return;
      }
      setAssigningIncidentId(incidentId);
      try {
        await assignResponder(incidentId, selectedResponder.id);
        await Promise.all([
          fetchResponderById(selectedResponder.id),
          fetchResponders(),
        ]);
        toast.success(`Assigned to ${selectedResponder.name}`);
      } catch (err: unknown) {
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response?.data
            ?.message ?? 'Assignment failed';
        toast.error(msg);
      } finally {
        setAssigningIncidentId(null);
      }
    },
    [selectedResponder, assignResponder, fetchResponderById, fetchResponders]
  );

  const reassignIncident = useCallback(
    async (incidentId: string, responderId: string) => {
      setAssigningIncidentId(incidentId);
      try {
        await assignResponder(incidentId, responderId);
        if (selectedResponder?.id === responderId) {
          await fetchResponderById(responderId);
        }
        toast.success('Responder reassigned');
      } catch (err: unknown) {
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response?.data
            ?.message ?? 'Reassignment failed';
        toast.error(msg);
      } finally {
        setAssigningIncidentId(null);
      }
    },
    [assignResponder, fetchResponderById, selectedResponder?.id]
  );

  return {
    search,
    setSearch,
    typeFilter,
    setTypeFilter,
    filteredResponders,
    selectedResponder,
    selectedAssignments,
    unassignedIncidents,
    fleetStats,
    respondersLoading,
    incidentsLoading,
    isLoading: respondersLoading || incidentsLoading,
    error: responderError,
    assigningIncidentId,
    selectResponder,
    assignIncidentToSelected,
    reassignIncident,
    updateResponderStatus,
    createResponder,
    deleteResponder,
    clearError,
    refresh: loadAll,
    incidentsByResponder,
  };
}
