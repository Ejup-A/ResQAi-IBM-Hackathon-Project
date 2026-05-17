// ============================================================================
// RESQ AI - Map View Page
// Interactive map with incident markers and clustering
// ============================================================================

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon, LatLngExpression } from 'leaflet';
import { MainLayout } from '../components/layout/MainLayout';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { useIncidentStore } from '../store/incidentStore';
import { useNavigate } from 'react-router-dom';
import { IncidentStatus, SeverityLevel } from '../types';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default icon issue
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = new Icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// ============================================================================
// MAP CONTROLLER COMPONENT
// ============================================================================

const MapController = ({ center }: { center: LatLngExpression }) => {
  const map = useMap();
  
  useEffect(() => {
    map.setView(center, 13);
  }, [center, map]);

  return null;
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export const MapView = () => {
  const navigate = useNavigate();
  const { incidents, fetchIncidents } = useIncidentStore();
  const [mapCenter, setMapCenter] = useState<LatLngExpression>([41.9973, 21.4280]); // Skopje, Macedonia

  useEffect(() => {
    fetchIncidents(0, 200);
    const unsubscribe = useIncidentStore.getState().subscribeToUpdates();
    return () => unsubscribe();
  }, [fetchIncidents]);

  // Get marker color based on severity
  const getMarkerColor = (severity: SeverityLevel): string => {
    switch (severity) {
      case SeverityLevel.LOW:
        return '#10b981'; // green
      case SeverityLevel.MEDIUM:
        return '#eab308'; // yellow
      case SeverityLevel.HIGH:
        return '#f97316'; // orange
      case SeverityLevel.CRITICAL:
        return '#ef4444'; // red
      default:
        return '#6b7280'; // gray
    }
  };

  // Create custom marker icons
  const createCustomIcon = (severity: SeverityLevel) => {
    const color = getMarkerColor(severity);
    return new Icon({
      iconUrl: `data:image/svg+xml;base64,${btoa(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" width="32" height="32">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
        </svg>
      `)}`,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    });
  };

  const terminalStatuses = [
    IncidentStatus.RESOLVED,
    IncidentStatus.CLOSED,
    IncidentStatus.FALSE_ALARM,
  ];

  const validIncidents = incidents.filter(
    (inc) =>
      inc.latitude !== 0 &&
      inc.longitude !== 0 &&
      !terminalStatuses.includes(inc.status)
  );

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Live Map View</h1>
            <p className="text-gray-400 mt-1">
              Real-time incident locations - {validIncidents.length} incidents on map
            </p>
          </div>
        </div>

        {/* Map Container */}
        <Card variant="glass" className="overflow-hidden">
          <CardContent className="p-0">
            <div className="h-[calc(100vh-250px)] min-h-[600px] relative">
              <MapContainer
                center={mapCenter}
                zoom={13}
                style={{ height: '100%', width: '100%' }}
                className="z-0"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                
                <MapController center={mapCenter} />

                {validIncidents.map((incident) => (
                  <Marker
                    key={incident.id}
                    position={[incident.latitude, incident.longitude]}
                    icon={createCustomIcon(incident.severity)}
                  >
                    <Popup>
                      <div className="p-2 min-w-[250px]">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge severity={incident.severity} />
                          <Badge status={incident.status} variant="outline" />
                        </div>
                        <h3 className="font-bold text-lg mb-1">{incident.title}</h3>
                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                          {incident.description}
                        </p>
                        <p className="text-xs text-gray-500 mb-3">
                          📍 {incident.locationDescription}
                        </p>
                        <Button
                          size="sm"
                          onClick={() => navigate(`/incidents/${incident.id}`)}
                          className="w-full"
                        >
                          View Details
                        </Button>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>

              {/* Legend */}
              <div className="absolute bottom-4 right-4 z-[1000] bg-gray-900/95 backdrop-blur-sm border border-gray-700 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-white mb-3">Severity Levels</h4>
                <div className="space-y-2">
                  {Object.values(SeverityLevel).map((severity) => (
                    <div key={severity} className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: getMarkerColor(severity) }}
                      />
                      <span className="text-xs text-gray-300">{severity}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.values(SeverityLevel).map((severity) => {
            const count = validIncidents.filter((inc) => inc.severity === severity).length;
            return (
              <Card key={severity} variant="glass" hover>
                <CardContent className="text-center">
                  <div
                    className="w-3 h-3 rounded-full mx-auto mb-2"
                    style={{ backgroundColor: getMarkerColor(severity) }}
                  />
                  <p className="text-2xl font-bold text-white">{count}</p>
                  <p className="text-xs text-gray-400">{severity}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </MainLayout>
  );
};

// Made with Bob
