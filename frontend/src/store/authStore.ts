// ============================================================================
// RESQ AI - Authentication Store (PRODUCTION READY)
// Zustand store for authentication state management
// ============================================================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserResponse, LoginRequest, RegisterRequest } from '../types';
import { authAPI, setAuthToken, removeAuthToken } from '../services/api';
import websocketService from '../services/websocket';

// ============================================================================
// STORE INTERFACE
// ============================================================================

interface AuthState {
  // State
  user: UserResponse | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (credentials: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  getCurrentUser: () => Promise<void>;
  clearError: () => void;
  setUser: (user: UserResponse) => void;
}

// ============================================================================
// STORE IMPLEMENTATION (FIXED: Proper WebSocket lifecycle)
// ============================================================================

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial State
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // Login Action (FIXED: Proper async WebSocket connection)
      login: async (credentials: LoginRequest) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authAPI.login(credentials);
          
          // Store token
          setAuthToken(response.token);
          
          // Update state
          set({
            user: response.user,
            token: response.token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });

          // Connect to WebSocket after successful login
          try {
            await websocketService.connect(response.token);
            console.log('[Auth] WebSocket connected after login');
          } catch (wsError) {
            console.error('[Auth] WebSocket connection failed (non-critical):', wsError);
            // Don't fail login if WebSocket fails
          }
        } catch (error: any) {
          const errorMessage = error?.response?.data?.message || 'Login failed';
          set({
            error: errorMessage,
            isLoading: false,
            isAuthenticated: false,
          });
          throw error;
        }
      },

      // Register Action (FIXED: Proper async WebSocket connection)
      register: async (data: RegisterRequest) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authAPI.register(data);
          
          // Store token
          setAuthToken(response.token);
          
          // Update state
          set({
            user: response.user,
            token: response.token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });

          // Connect to WebSocket after successful registration
          try {
            await websocketService.connect(response.token);
            console.log('[Auth] WebSocket connected after registration');
          } catch (wsError) {
            console.error('[Auth] WebSocket connection failed (non-critical):', wsError);
            // Don't fail registration if WebSocket fails
          }
        } catch (error: any) {
          const errorMessage = error?.response?.data?.message || 'Registration failed';
          set({
            error: errorMessage,
            isLoading: false,
            isAuthenticated: false,
          });
          throw error;
        }
      },

      // Logout Action (FIXED: Proper cleanup + persist storage reset)
      logout: () => {
        // Disconnect WebSocket
        try {
          websocketService.disconnect();
          console.log('[Auth] WebSocket disconnected on logout');
        } catch (error) {
          console.error('[Auth] Error disconnecting WebSocket:', error);
        }
        
        // Remove token
        removeAuthToken();
        
        // Clear in-memory state
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        });

        // Also clear persisted storage to avoid stale state on refresh
        try {
          localStorage.removeItem('auth-storage');
        } catch (e) {
          // Ignore localStorage errors
        }
      },

      // Get Current User Action (FIXED: Safe error handling)
      getCurrentUser: async () => {
        set({ isLoading: true, error: null });
        try {
          const user = await authAPI.getCurrentUser();
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error: any) {
          const errorMessage = error?.response?.data?.message || 'Failed to fetch user';
          console.error('[Auth] Get current user error:', errorMessage);
          set({
            error: errorMessage,
            isLoading: false,
            isAuthenticated: false,
            user: null,
            token: null,
          });
          removeAuthToken();
          throw error;
        }
      },

      // Clear Error Action
      clearError: () => {
        set({ error: null });
      },

      // Set User Action
      setUser: (user: UserResponse) => {
        set({ user });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);