// ============================================================================
// RESQ AI - Main Layout
// Layout wrapper with sidebar and status bar
// ============================================================================

import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { StatusBar } from './StatusBar';
import { useUIStore } from '../../store/uiStore';

// ============================================================================
// TYPES
// ============================================================================

interface MainLayoutProps {
  children: ReactNode;
}

// ============================================================================
// COMPONENT
// ============================================================================

export const MainLayout = ({ children }: MainLayoutProps) => {
  const { isSidebarCollapsed } = useUIStore();

  return (
    <div className="min-h-screen bg-gray-900">
      <Sidebar />
      
      <div
        className={`
          transition-all duration-300
          ${isSidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'}
        `}
      >
        <StatusBar />
        
        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

// Made with Bob
