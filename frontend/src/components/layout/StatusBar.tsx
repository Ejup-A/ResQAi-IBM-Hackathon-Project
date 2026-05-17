// ============================================================================
// RESQ AI - Status Bar
// Top status bar showing system health and active incidents
// ============================================================================

import { useEffect, useState } from 'react';
import { Activity, AlertCircle, Wifi, WifiOff } from 'lucide-react';
import { useIncidentStore } from '../../store/incidentStore';
import websocketService from '../../services/websocket';
import { Badge } from '../ui/Badge';
import { SeverityLevel } from '../../types';

// ============================================================================
// COMPONENT
// ============================================================================

export const StatusBar = () => {
  const { incidents } = useIncidentStore();
  const [isConnected, setIsConnected] = useState(false);

  // Monitor WebSocket connection
  useEffect(() => {
    const checkConnection = () => {
      setIsConnected(websocketService.isConnected());
    };

    checkConnection();
    const interval = setInterval(checkConnection, 3000);

    return () => clearInterval(interval);
  }, []);

  // Calculate stats
  const activeIncidents = incidents.filter(
    (inc) => inc.status === 'REPORTED' || inc.status === 'VERIFIED' || inc.status === 'IN_PROGRESS'
  ).length;

  const criticalIncidents = incidents.filter(
    (inc) => inc.severity === 'CRITICAL' && inc.status !== 'RESOLVED' && inc.status !== 'CLOSED'
  ).length;

  return (
    <div className="bg-gray-900 border-b border-gray-800 px-6 py-3">
      <div className="flex items-center justify-between">
        {/* Left: System Status */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-green-400" />
            <span className="text-sm text-gray-300">System Online</span>
          </div>

          <div className="flex items-center gap-2">
            {isConnected ? (
              <>
                <Wifi className="w-4 h-4 text-green-400" />
                <span className="text-sm text-gray-300">Live Updates</span>
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4 text-red-400" />
                <span className="text-sm text-gray-400">Disconnected</span>
              </>
            )}
          </div>
        </div>

        {/* Right: Incident Stats */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-blue-400" />
            <span className="text-sm text-gray-300">
              Active: <span className="font-semibold text-white">{activeIncidents}</span>
            </span>
          </div>

          {criticalIncidents > 0 && (
            <div className="flex items-center gap-2">
              <Badge severity={SeverityLevel.CRITICAL} variant="outline">
                {criticalIncidents} Critical
              </Badge>
            </div>
          )}

          <div className="text-xs text-gray-500">
            {new Date().toLocaleTimeString()}
          </div>
        </div>
      </div>
    </div>
  );
};

// Made with Bob
