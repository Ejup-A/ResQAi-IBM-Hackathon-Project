// ============================================================================
// RESQ AI - Main Application Component (FIXED: Auth sync between store and api.ts)
// Root component with routing and global providers
// ============================================================================

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect, useState, useRef } from 'react';
import { useAuthStore } from './store/authStore';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { Incidents } from './pages/Incidents';
import { IncidentDetails } from './pages/IncidentDetails';
import { MapView } from './pages/MapView';
import { AdminPanel } from './pages/AdminPanel';
import { Settings } from './pages/Settings';
import { NotFound } from './pages/NotFound';
import { UserRole } from './types';
import websocketService from './services/websocket';
import { getAuthToken, setAuthToken } from './services/api';
import ResponderDashboard from './pages/ResponderDashboard';
import AdminResponders from './pages/AdminResponders';

// ============================================================================
// MAIN APP COMPONENT (FIXED: Auth sync between zustand persist and api.ts)
// ============================================================================

function App() {
  const { isAuthenticated, getCurrentUser, token } = useAuthStore();
  const [isInitialized, setIsInitialized] = useState(false);
  const initialized = useRef(false);

  // Initialize app on mount — runs exactly once
  useEffect(() => {
    // Prevent double execution in StrictMode
    if (initialized.current) return;
    initialized.current = true;

    let isMounted = true;

    const initializeApp = async () => {
      const lsToken = getAuthToken();
      console.log('[App] Initializing... lsToken:', !!lsToken, 'storeToken:', !!token, 'isAuthenticated:', isAuthenticated);

      // SYNC FIX: If store has token but api.ts doesn't, sync it
      if (token && !lsToken) {
        console.log('[App] Syncing token from store to localStorage');
        setAuthToken(token);
      }

      // SYNC FIX: If api.ts has token but store doesn't have user, fetch user
      if ((lsToken || token) && !isAuthenticated) {
        const activeToken = token || lsToken;
        if (activeToken) {
          // Ensure token is in localStorage for axios interceptor
          if (!lsToken && activeToken) {
            setAuthToken(activeToken);
          }

          try {
            // Fetch current user if token exists
            await getCurrentUser();
            console.log('[App] User fetched successfully');

            // Only connect WebSocket after successful auth
            if (isMounted) {
              try {
                await websocketService.connect(activeToken);
                console.log('[App] WebSocket connected successfully');
              } catch (wsError) {
                console.error('[App] WebSocket connection failed (non-critical):', wsError);
              }
            }
          } catch (error) {
            console.error('[App] Failed to initialize app:', error);
            // Clear invalid token from both locations
            localStorage.removeItem('auth_token');
            try {
              localStorage.removeItem('auth-storage');
            } catch (e) { /* ignore */ }
          }
        }
      }

      if (isMounted) {
        setIsInitialized(true);
      }
    };

    initializeApp();

    // Cleanup on unmount
    return () => {
      isMounted = false;
      websocketService.disconnect();
    };
    // Intentionally empty — only runs once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Show loading state during initialization
  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Initializing RESQ AI...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      {/* Toast Notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1f2937',
            color: '#fff',
            border: '1px solid #374151',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />

      {/* Routes */}
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/incidents"
          element={
            <ProtectedRoute>
              <Incidents />
            </ProtectedRoute>
          }
        />

        <Route
          path="/incidents/:id"
          element={
            <ProtectedRoute>
              <IncidentDetails />
            </ProtectedRoute>
          }
        />

        {/* Responder Operations - Accessible by ADMIN, COORDINATOR, DISPATCHER, RESPONDER */}
        <Route
          path="/responds"
          element={
            <ProtectedRoute allowedRoles={[UserRole.RESPONDER, UserRole.ADMIN]}>
              <ResponderDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/map"
          element={
            <ProtectedRoute>
              <MapView />
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />

        {/* Admin Only Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <AdminPanel />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/responders"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <AdminResponders />
            </ProtectedRoute>
          }
        />

        {/* Default Redirects */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;