// ============================================================================
// RESQ AI - Incident Store (FIXED + PRODUCTION SAFE)
// ============================================================================

import { create } from 'zustand';
import type {
  IncidentResponse,
  IncidentRequest,
  IncidentStatus,
  SeverityLevel,
  IncidentCategory,
  PageResponse,
} from '../types';
import { incidentsAPI } from '../services/api';
import websocketService from '../services/websocket';

interface IncidentState {
  incidents: IncidentResponse[];
  selectedIncident: IncidentResponse | null;
  isLoading: boolean;
  error: string | null;
  totalPages: number;
  totalElements: number;
  currentPage: number;
  filters: {
    category?: IncidentCategory;
    severity?: SeverityLevel;
    status?: IncidentStatus;
    search?: string;
  };

  fetchIncidents: (page?: number, size?: number) => Promise<void>;
  fetchIncidentById: (id: string) => Promise<void>;
  createIncident: (data: IncidentRequest, createdById: string) => Promise<IncidentResponse>;
  updateIncident: (id: string, data: IncidentRequest) => Promise<void>;
  updateIncidentStatus: (id: string, status: IncidentStatus) => Promise<void>;
  assignResponder: (incidentId: string, responderId: string) => Promise<IncidentResponse>;
  fetchMyAssignedIncidents: (page?: number, size?: number) => Promise<void>;
  updateIncidentSeverity: (id: string, severity: SeverityLevel) => Promise<void>;
  deleteIncident: (id: string) => Promise<void>;
  setSelectedIncident: (incident: IncidentResponse | null) => void;
  setFilters: (filters: Partial<IncidentState['filters']>) => void;
  clearFilters: () => void;
  addIncident: (incident: IncidentResponse) => void;
  updateIncidentInList: (incident: IncidentResponse) => void;
  subscribeToUpdates: () => () => void;
  clearError: () => void;
}

export const useIncidentStore = create<IncidentState>((set, get) => ({
  // =========================================================================
  // SAFE INITIAL STATE (CRITICAL FIX)
  // =========================================================================
  incidents: [],
  selectedIncident: null,
  isLoading: false,
  error: null,
  totalPages: 0,
  totalElements: 0,
  currentPage: 0,
  filters: {},

  // =========================================================================
  // FETCH INCIDENTS (FIXED NULL SAFETY)
  // =========================================================================
  fetchIncidents: async (page = 0, size = 20) => {
    set({ isLoading: true, error: null });

    try {
      const { filters } = get();

      let response: PageResponse<IncidentResponse>;

      if (filters.status) {
        response = await incidentsAPI.getByStatus(filters.status, { page, size });
      } else if (filters.severity) {
        response = await incidentsAPI.getBySeverity(filters.severity, { page, size });
      } else if (filters.category) {
        response = await incidentsAPI.getByCategory(filters.category, { page, size });
      } else {
        response = await incidentsAPI.getAll({ page, size });
      }

      const safeContent = response?.content ?? [];

      set({
        incidents: safeContent,
        totalPages: response?.totalPages ?? 0,
        totalElements: response?.totalElements ?? 0,
        currentPage: response?.number ?? 0,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error?.response?.data?.message || 'Failed to fetch incidents',
        isLoading: false,
      });
    }
  },

  // =========================================================================
  // FETCH BY ID (SAFE)
  // =========================================================================
  fetchIncidentById: async (id: string) => {
    set({ isLoading: true, error: null });

    try {
      const incident = await incidentsAPI.getById(id);

      set({
        selectedIncident: incident ?? null,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error?.response?.data?.message || 'Failed to fetch incident',
        isLoading: false,
      });
    }
  },

  // =========================================================================
  // CREATE INCIDENT (SAFE PREPEND)
  // =========================================================================
  createIncident: async (data: IncidentRequest, createdById: string) => {
    set({ isLoading: true, error: null });

    try {
      const incident = await incidentsAPI.create(data, createdById);

      set((state) => ({
        incidents: [incident, ...(state.incidents ?? [])],
        isLoading: false,
      }));

      return incident;
    } catch (error: any) {
      set({
        error: error?.response?.data?.message || 'Failed to create incident',
        isLoading: false,
      });
      throw error;
    }
  },

  // =========================================================================
  // UPDATE INCIDENT (SAFE MAP)
  // =========================================================================
  updateIncident: async (id: string, data: IncidentRequest) => {
    set({ isLoading: true, error: null });

    try {
      const updated = await incidentsAPI.update(id, data);

      set((state) => ({
        incidents: (state.incidents ?? []).map((inc) =>
          inc.id === id ? updated : inc
        ),
        selectedIncident:
          state.selectedIncident?.id === id ? updated : state.selectedIncident,
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        error: error?.response?.data?.message || 'Failed to update incident',
        isLoading: false,
      });
      throw error;
    }
  },

  updateIncidentStatus: async (id: string, status: IncidentStatus) => {
    set({ isLoading: true, error: null });

    try {
      const updated = await incidentsAPI.updateStatus(id, status);

      set((state) => ({
        incidents: (state.incidents ?? []).map((inc) =>
          inc.id === id ? updated : inc
        ),
        selectedIncident:
          state.selectedIncident?.id === id ? updated : state.selectedIncident,
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        error: error?.response?.data?.message || 'Failed to update status',
        isLoading: false,
      });
      throw error;
    }
  },

  assignResponder: async (incidentId: string, responderId: string) => {
    try {
      const updated = await incidentsAPI.assignResponder(incidentId, responderId);

      set((state) => ({
        incidents: (state.incidents ?? []).map((inc) =>
          inc.id === incidentId ? updated : inc
        ),
        selectedIncident:
          state.selectedIncident?.id === incidentId ? updated : state.selectedIncident,
        error: null,
      }));

      return updated;
    } catch (error: any) {
      const message = error?.response?.data?.message || 'Failed to assign responder';
      set({ error: message });
      throw error;
    }
  },

  fetchMyAssignedIncidents: async (page = 0, size = 50) => {
    set({ isLoading: true, error: null });

    try {
      const response = await incidentsAPI.getMyAssigned({ page, size });
      const safeContent = response?.content ?? [];

      set({
        incidents: safeContent,
        totalPages: response?.totalPages ?? 0,
        totalElements: response?.totalElements ?? 0,
        currentPage: response?.number ?? 0,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error?.response?.data?.message || 'Failed to fetch assigned incidents',
        isLoading: false,
      });
    }
  },

  updateIncidentSeverity: async (id: string, severity: SeverityLevel) => {
    set({ isLoading: true, error: null });

    try {
      const updated = await incidentsAPI.updateSeverity(id, severity);

      set((state) => ({
        incidents: (state.incidents ?? []).map((inc) =>
          inc.id === id ? updated : inc
        ),
        selectedIncident:
          state.selectedIncident?.id === id ? updated : state.selectedIncident,
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        error: error?.response?.data?.message || 'Failed to update severity',
        isLoading: false,
      });
      throw error;
    }
  },

  // =========================================================================
  // DELETE INCIDENT (SAFE FILTER)
  // =========================================================================
  deleteIncident: async (id: string) => {
    set({ isLoading: true, error: null });

    try {
      await incidentsAPI.delete(id);

      set((state) => ({
        incidents: (state.incidents ?? []).filter((inc) => inc.id !== id),
        selectedIncident:
          state.selectedIncident?.id === id ? null : state.selectedIncident,
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        error: error?.response?.data?.message || 'Failed to delete incident',
        isLoading: false,
      });
      throw error;
    }
  },

  setSelectedIncident: (incident) => set({ selectedIncident: incident }),

  setFilters: (filters) =>
    set((state) => ({
      filters: { ...state.filters, ...filters },
    })),

  clearFilters: () => set({ filters: {} }),

  // =========================================================================
  // REALTIME SAFE ADD (NO DUPLICATES)
  // =========================================================================
  addIncident: (incident) =>
    set((state) => {
      const list = state.incidents ?? [];
      const exists = list.some((i) => i.id === incident.id);

      if (exists) return state;

      return {
        incidents: [incident, ...list],
      };
    }),

  updateIncidentInList: (incident) =>
    set((state) => ({
      incidents: (state.incidents ?? []).map((inc) =>
        inc.id === incident.id ? incident : inc
      ),
      selectedIncident:
        state.selectedIncident?.id === incident.id
          ? incident
          : state.selectedIncident,
    })),

  // =========================================================================
  // WEBSOCKET SUBSCRIPTION (RACE CONDITION SAFE)
  // =========================================================================
  subscribeToUpdates: () => {
    const unsubscribe = websocketService.subscribeToIncidents((incident) => {
      const state = get();

      const list = state.incidents ?? [];
      const exists = list.some((i) => i.id === incident.id);

      if (exists) {
        state.updateIncidentInList(incident);
      } else {
        state.addIncident(incident);
      }
    });

    return unsubscribe;
  },

  clearError: () => set({ error: null }),
}));