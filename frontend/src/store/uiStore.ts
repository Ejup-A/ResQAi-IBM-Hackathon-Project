// ============================================================================
// RESQ AI - UI Store
// Zustand store for UI state management (notifications, modals, etc.)
// ============================================================================

import { create } from 'zustand';
import type { Notification } from '../types';

// ============================================================================
// STORE INTERFACE
// ============================================================================

interface UIState {
  // Notifications
  notifications: Notification[];
  
  // Modals
  isCreateIncidentModalOpen: boolean;
  isCreateReportModalOpen: boolean;
  isIncidentDetailsModalOpen: boolean;
  
  // Sidebar
  isSidebarCollapsed: boolean;
  
  // Theme
  theme: 'dark' | 'light';
  
  // Loading states
  globalLoading: boolean;
  
  // Actions
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
  
  openCreateIncidentModal: () => void;
  closeCreateIncidentModal: () => void;
  
  openCreateReportModal: () => void;
  closeCreateReportModal: () => void;
  
  openIncidentDetailsModal: () => void;
  closeIncidentDetailsModal: () => void;
  
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  
  setTheme: (theme: 'dark' | 'light') => void;
  toggleTheme: () => void;
  
  setGlobalLoading: (loading: boolean) => void;
}

// ============================================================================
// STORE IMPLEMENTATION
// ============================================================================

export const useUIStore = create<UIState>((set) => ({
  // Initial State
  notifications: [],
  isCreateIncidentModalOpen: false,
  isCreateReportModalOpen: false,
  isIncidentDetailsModalOpen: false,
  isSidebarCollapsed: false,
  theme: 'dark',
  globalLoading: false,

  // Notification Actions
  addNotification: (notification) => {
    const id = `notification-${Date.now()}-${Math.random()}`;
    const newNotification: Notification = {
      ...notification,
      id,
      duration: notification.duration || 5000,
    };

    set((state) => ({
      notifications: [...state.notifications, newNotification],
    }));

    // Auto-remove notification after duration
    if (newNotification.duration) {
      setTimeout(() => {
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        }));
      }, newNotification.duration);
    }
  },

  removeNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));
  },

  clearNotifications: () => {
    set({ notifications: [] });
  },

  // Modal Actions
  openCreateIncidentModal: () => {
    set({ isCreateIncidentModalOpen: true });
  },

  closeCreateIncidentModal: () => {
    set({ isCreateIncidentModalOpen: false });
  },

  openCreateReportModal: () => {
    set({ isCreateReportModalOpen: true });
  },

  closeCreateReportModal: () => {
    set({ isCreateReportModalOpen: false });
  },

  openIncidentDetailsModal: () => {
    set({ isIncidentDetailsModalOpen: true });
  },

  closeIncidentDetailsModal: () => {
    set({ isIncidentDetailsModalOpen: false });
  },

  // Sidebar Actions
  toggleSidebar: () => {
    set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed }));
  },

  setSidebarCollapsed: (collapsed) => {
    set({ isSidebarCollapsed: collapsed });
  },

  // Theme Actions
  setTheme: (theme) => {
    set({ theme });
    // Apply theme to document
    document.documentElement.classList.toggle('dark', theme === 'dark');
  },

  toggleTheme: () => {
    set((state) => {
      const newTheme = state.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.classList.toggle('dark', newTheme === 'dark');
      return { theme: newTheme };
    });
  },

  // Global Loading
  setGlobalLoading: (loading) => {
    set({ globalLoading: loading });
  },
}));

// ============================================================================
// NOTIFICATION HELPER FUNCTIONS
// ============================================================================

export const showSuccessNotification = (title: string, message: string) => {
  useUIStore.getState().addNotification({
    type: 'success',
    title,
    message,
  });
};

export const showErrorNotification = (title: string, message: string) => {
  useUIStore.getState().addNotification({
    type: 'error',
    title,
    message,
    duration: 7000,
  });
};

export const showWarningNotification = (title: string, message: string) => {
  useUIStore.getState().addNotification({
    type: 'warning',
    title,
    message,
  });
};

export const showInfoNotification = (title: string, message: string) => {
  useUIStore.getState().addNotification({
    type: 'info',
    title,
    message,
  });
};

// Made with Bob
