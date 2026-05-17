// ============================================================================
// RESQ AI - Responder Store (PRODUCTION READY)
// Zustand store for responder state management
// ============================================================================

import { create } from 'zustand';
import type {
  ResponderResponse,
  ResponderRequest,
  AvailabilityStatus,
  ResponderType,
} from '../types';
import { respondersAPI } from '../services/api';

// ============================================================================
// STORE INTERFACE
// ============================================================================

interface ResponderState {
  // State
  responders: ResponderResponse[];
  availableResponders: ResponderResponse[];
  selectedResponder: ResponderResponse | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchResponders: () => Promise<void>;
  fetchMyResponder: () => Promise<ResponderResponse | null>;
  fetchAvailableResponders: () => Promise<void>;
  fetchResponderById: (id: string) => Promise<void>;
  fetchRespondersByType: (type: ResponderType) => Promise<void>;
  fetchRespondersByStatus: (status: AvailabilityStatus) => Promise<void>;
  createResponder: (data: ResponderRequest) => Promise<ResponderResponse>;
  updateResponder: (id: string, data: ResponderRequest) => Promise<void>;
  updateResponderStatus: (id: string, status: AvailabilityStatus) => Promise<void>;
  deleteResponder: (id: string) => Promise<void>;
  setSelectedResponder: (responder: ResponderResponse | null) => void;
  clearError: () => void;
}

// ============================================================================
// STORE IMPLEMENTATION
// ============================================================================

export const useResponderStore = create<ResponderState>((set, get) => ({
  // Initial State
  responders: [],
  availableResponders: [],
  selectedResponder: null,
  isLoading: false,
  error: null,

  // =========================================================================
  // FETCH ALL RESPONDERS
  // =========================================================================
  fetchResponders: async () => {
    set({ isLoading: true, error: null });

    try {
      const response = await respondersAPI.getAll({ page: 0, size: 50 });
      set({
        responders: response?.content ?? [],
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error?.response?.data?.message || 'Failed to fetch responders',
        isLoading: false,
      });
    }
  },

  fetchMyResponder: async () => {
    try {
      const responder = await respondersAPI.getMe();
      set({ selectedResponder: responder });
      return responder;
    } catch {
      return null;
    }
  },

  // =========================================================================
  // FETCH AVAILABLE RESPONDERS
  // =========================================================================
  fetchAvailableResponders: async () => {
    try {
      let available = await respondersAPI.getAvailable();
      if (!available?.length) {
        const page = await respondersAPI.getAll({ page: 0, size: 100 });
        const all = page?.content ?? [];
        available = all.filter(
          (r) => r.status === 'AVAILABLE' && r.currentLoad < r.capacityLimit
        );
        if (!available.length) {
          available = all.filter((r) => r.currentLoad < r.capacityLimit);
        }
      }
      set({ availableResponders: available ?? [] });
    } catch (error: any) {
      set({
        error: error?.response?.data?.message || 'Failed to fetch available responders',
      });
    }
  },

  // =========================================================================
  // FETCH BY ID
  // =========================================================================
  fetchResponderById: async (id: string) => {
    set({ isLoading: true, error: null });

    try {
      const responder = await respondersAPI.getById(id);
      set({
        selectedResponder: responder ?? null,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error?.response?.data?.message || 'Failed to fetch responder',
        isLoading: false,
      });
    }
  },

  // =========================================================================
  // FETCH BY TYPE
  // =========================================================================
  fetchRespondersByType: async (type: ResponderType) => {
    set({ isLoading: true, error: null });

    try {
      const responders = await respondersAPI.getByType(type);
      set({
        responders: responders ?? [],
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error?.response?.data?.message || 'Failed to fetch responders by type',
        isLoading: false,
      });
    }
  },

  // =========================================================================
  // FETCH BY STATUS
  // =========================================================================
  fetchRespondersByStatus: async (status: AvailabilityStatus) => {
    set({ isLoading: true, error: null });

    try {
      const responders = await respondersAPI.getByStatus(status);
      set({
        responders: responders ?? [],
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error?.response?.data?.message || 'Failed to fetch responders by status',
        isLoading: false,
      });
    }
  },

  // =========================================================================
  // CREATE RESPONDER
  // =========================================================================
  createResponder: async (data: ResponderRequest) => {
    set({ isLoading: true, error: null });

    try {
      const responder = await respondersAPI.create(data);

      set((state) => ({
        responders: [...(state.responders ?? []), responder],
        isLoading: false,
      }));

      return responder;
    } catch (error: any) {
      set({
        error: error?.response?.data?.message || 'Failed to create responder',
        isLoading: false,
      });
      throw error;
    }
  },

  // =========================================================================
  // UPDATE RESPONDER
  // =========================================================================
  updateResponder: async (id: string, data: ResponderRequest) => {
    set({ isLoading: true, error: null });

    try {
      const updated = await respondersAPI.update(id, data);

      set((state) => ({
        responders: (state.responders ?? []).map((r) =>
          r.id === id ? updated : r
        ),
        selectedResponder:
          state.selectedResponder?.id === id ? updated : state.selectedResponder,
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        error: error?.response?.data?.message || 'Failed to update responder',
        isLoading: false,
      });
      throw error;
    }
  },

  // =========================================================================
  // UPDATE RESPONDER STATUS
  // =========================================================================
  updateResponderStatus: async (id: string, status: AvailabilityStatus) => {
    set({ isLoading: true, error: null });

    try {
      const updated = await respondersAPI.updateStatus(id, status);

      set((state) => ({
        responders: (state.responders ?? []).map((r) =>
          r.id === id ? updated : r
        ),
        availableResponders: (state.availableResponders ?? []).map((r) =>
          r.id === id ? updated : r
        ),
        selectedResponder:
          state.selectedResponder?.id === id ? updated : state.selectedResponder,
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        error: error?.response?.data?.message || 'Failed to update responder status',
        isLoading: false,
      });
      throw error;
    }
  },

  // =========================================================================
  // DELETE RESPONDER
  // =========================================================================
  deleteResponder: async (id: string) => {
    set({ isLoading: true, error: null });

    try {
      await respondersAPI.delete(id);

      set((state) => ({
        responders: (state.responders ?? []).filter((r) => r.id !== id),
        availableResponders: (state.availableResponders ?? []).filter((r) => r.id !== id),
        selectedResponder:
          state.selectedResponder?.id === id ? null : state.selectedResponder,
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        error: error?.response?.data?.message || 'Failed to delete responder',
        isLoading: false,
      });
      throw error;
    }
  },

  // =========================================================================
  // SET SELECTED RESPONDER
  // =========================================================================
  setSelectedResponder: (responder) => set({ selectedResponder: responder }),

  // =========================================================================
  // CLEAR ERROR
  // =========================================================================
  clearError: () => set({ error: null }),
}));