// ============================================================================
// RESQ AI - Incidents Page (PRODUCTION READY)
// Full CRUD incident management with filters
// ============================================================================

import { useEffect, useState } from 'react';
import { Plus, Search, Filter, MapPin } from 'lucide-react';
import { MainLayout } from '../components/layout/MainLayout';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input, Select } from '../components/ui/Input';
import { Modal, ModalFooter } from '../components/ui/Modal';
import { Spinner, CardSkeleton } from '../components/ui/Loader';
import { EmptyState } from '../components/ui/EmptyState';
import { useIncidentStore } from '../store/incidentStore';
import { useAuthStore } from '../store/authStore';
import { IncidentCategory, SeverityLevel, IncidentStatus, UserRole } from '../types';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

// ============================================================================
// COMPONENT (FIXED: Null-safe operations, proper cleanup)
// ============================================================================

export const Incidents = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    incidents,
    fetchIncidents,
    createIncident,
    isLoading,
    filters,
    setFilters,
    clearFilters,
  } = useIncidentStore();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: IncidentCategory.OTHER,
    severity: SeverityLevel.MEDIUM,
    latitude: 0,
    longitude: 0,
    locationDescription: '',
    estimatedAffectedPeople: 0,
  });

  useEffect(() => {
    let isMounted = true;

    const loadIncidents = async () => {
      if (isMounted) {
        await fetchIncidents();
      }
    };

    loadIncidents();

    return () => {
      isMounted = false;
    };
  }, [filters]);

  const handleCreateIncident = async () => {
    if (!user?.id) {
      toast.error('User not authenticated');
      return;
    }

    if (!formData.title.trim()) {
      toast.error('Title is required');
      return;
    }

    if (!formData.description.trim()) {
      toast.error('Description is required');
      return;
    }

    try {
      await createIncident(formData, user.id);
      toast.success('Incident created successfully');
      setIsCreateModalOpen(false);
      setFormData({
        title: '',
        description: '',
        category: IncidentCategory.OTHER,
        severity: SeverityLevel.MEDIUM,
        latitude: 0,
        longitude: 0,
        locationDescription: '',
        estimatedAffectedPeople: 0,
      });
    } catch (error: any) {
      // Show the actual backend error (e.g., "Access Denied" or "Invalid Role")
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to create incident';
      toast.error(errorMessage);
      console.error('Incident creation failed:', error);
    }
  };

  // FIXED: Null-safe filtering
  const safeIncidents = incidents ?? [];
  const filteredIncidents = safeIncidents.filter((incident) => {
    if (!incident) return false;
    
    const searchLower = searchTerm.toLowerCase();
    const titleMatch = incident.title?.toLowerCase().includes(searchLower) ?? false;
    const descMatch = incident.description?.toLowerCase().includes(searchLower) ?? false;
    const locMatch = incident.locationDescription?.toLowerCase().includes(searchLower) ?? false;
    
    return titleMatch || descMatch || locMatch;
  });

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Incident Management</h1>
            <p className="text-gray-400 mt-1">
              Monitor and manage all emergency incidents
            </p>
          </div>
          {(user?.role === UserRole.ADMIN || user?.role === UserRole.COORDINATOR) && (
            <Button
              leftIcon={<Plus className="w-5 h-5" />}
              onClick={() => setIsCreateModalOpen(true)}
            >
              Create Incident
            </Button>
          )}
        </div>

        {/* Filters */}
        <Card variant="glass">
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Input
                placeholder="Search incidents..."
                leftIcon={<Search className="w-5 h-5" />}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

              <Select
                options={[
                  { value: '', label: 'All Categories' },
                  ...Object.values(IncidentCategory).map((cat) => ({
                    value: cat,
                    label: cat.replace('_', ' '),
                  })),
                ]}
                value={filters.category || ''}
                onChange={(e) =>
                  setFilters({ category: e.target.value as IncidentCategory || undefined })
                }
              />

              <Select
                options={[
                  { value: '', label: 'All Severities' },
                  ...Object.values(SeverityLevel).map((sev) => ({
                    value: sev,
                    label: sev,
                  })),
                ]}
                value={filters.severity || ''}
                onChange={(e) =>
                  setFilters({ severity: e.target.value as SeverityLevel || undefined })
                }
              />

              <Select
                options={[
                  { value: '', label: 'All Statuses' },
                  ...Object.values(IncidentStatus).map((status) => ({
                    value: status,
                    label: status.replace('_', ' '),
                  })),
                ]}
                value={filters.status || ''}
                onChange={(e) =>
                  setFilters({ status: e.target.value as IncidentStatus || undefined })
                }
              />
            </div>

            {(filters.category || filters.severity || filters.status) && (
              <div className="mt-4">
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  Clear Filters
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Incidents List */}
        <Card variant="glass">
          <CardHeader>
            <CardTitle>
              {filteredIncidents.length} Incident{filteredIncidents.length !== 1 ? 's' : ''}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <CardSkeleton key={i} />
                ))}
              </div>
            ) : filteredIncidents.length === 0 ? (
              <EmptyState
                icon={<Filter className="w-16 h-16" />}
                title="No Incidents Found"
                description="Try adjusting your filters or create a new incident"
                action={{
                  label: 'Create Incident',
                  onClick: () => setIsCreateModalOpen(true),
                }}
              />
            ) : (
              <div className="space-y-4">
                {filteredIncidents.map((incident) => {
                  if (!incident?.id) return null;

                  return (
                    <div
                      key={incident.id}
                      onClick={() => navigate(`/incidents/${incident.id}`)}
                      className="p-6 bg-gray-900/50 border border-gray-700 rounded-lg hover:border-gray-600 cursor-pointer transition-all"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge severity={incident.severity} />
                            <Badge status={incident.status} variant="outline" />
                            <span className="text-xs text-gray-500">
                              {incident.category?.replace('_', ' ') ?? 'Unknown'}
                            </span>
                          </div>
                          <h3 className="text-xl font-semibold text-white mb-2">
                            {incident.title ?? 'Untitled Incident'}
                          </h3>
                          <p className="text-gray-400 mb-3 line-clamp-2">
                            {incident.description ?? 'No description available'}
                          </p>
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <div className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              <span>{incident.locationDescription ?? 'Unknown location'}</span>
                            </div>
                            <span>•</span>
                            <span>
                              {incident.createdAt ? (
                                formatDistanceToNow(new Date(incident.createdAt), {
                                  addSuffix: true,
                                })
                              ) : (
                                'Unknown time'
                              )}
                            </span>
                            <span>•</span>
                            <span>By {incident.createdByName ?? 'Unknown'}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-white">
                            {incident.urgencyScore ?? 0}
                          </div>
                          <div className="text-xs text-gray-500">Urgency</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Create Incident Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Report New Incident"
        size="lg"
      >
        <div className="space-y-4">
          <Input
            label="Title"
            placeholder="Brief description of the incident"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Category"
              options={Object.values(IncidentCategory).map((cat) => ({
                value: cat,
                label: cat.replace('_', ' '),
              }))}
              value={formData.category}
              onChange={(e) =>
                setFormData({ ...formData, category: e.target.value as IncidentCategory })
              }
            />

            <Select
              label="Severity"
              options={Object.values(SeverityLevel).map((sev) => ({
                value: sev,
                label: sev,
              }))}
              value={formData.severity}
              onChange={(e) =>
                setFormData({ ...formData, severity: e.target.value as SeverityLevel })
              }
            />
          </div>

          <Input
            label="Location Description"
            placeholder="e.g., Main Street, Downtown"
            value={formData.locationDescription}
            onChange={(e) =>
              setFormData({ ...formData, locationDescription: e.target.value })
            }
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Latitude"
              type="number"
              step="0.000001"
              value={formData.latitude}
              onChange={(e) =>
                setFormData({ ...formData, latitude: parseFloat(e.target.value) || 0 })
              }
            />

            <Input
              label="Longitude"
              type="number"
              step="0.000001"
              value={formData.longitude}
              onChange={(e) =>
                setFormData({ ...formData, longitude: parseFloat(e.target.value) || 0 })
              }
            />
          </div>

          <Input
            label="Estimated Affected People"
            type="number"
            value={formData.estimatedAffectedPeople}
            onChange={(e) =>
              setFormData({
                ...formData,
                estimatedAffectedPeople: parseInt(e.target.value) || 0,
              })
            }
          />

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Description *
            </label>
            <textarea
              rows={4}
              className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all resize-none"
              placeholder="Detailed description of the incident..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              required
            />
          </div>
        </div>

        <ModalFooter>
          <Button variant="ghost" onClick={() => setIsCreateModalOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleCreateIncident} isLoading={isLoading}>
            Create Incident
          </Button>
        </ModalFooter>
      </Modal>
    </MainLayout>
  );
};

// Made with Bob
