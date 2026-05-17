// ============================================================================
// RESQ AI - Incident Details Page (PRODUCTION READY)
// Detailed view of a single incident with update capabilities
// ============================================================================

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, User, Edit, Trash2 } from 'lucide-react';
import { MainLayout } from '../components/layout/MainLayout';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Select } from '../components/ui/Input';
import { PageLoader } from '../components/ui/Loader';
import { useIncidentStore } from '../store/incidentStore';
import { useResponderStore } from '../store/responderStore';
import { useAuthStore } from '../store/authStore';
import { IncidentStatus, SeverityLevel, UserRole } from '../types';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export const IncidentDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    selectedIncident,
    fetchIncidentById,
    updateIncidentStatus,
    updateIncidentSeverity,
    assignResponder,
    deleteIncident,
    isLoading,
  } = useIncidentStore();
  const { availableResponders, fetchAvailableResponders, responders, fetchResponders } =
    useResponderStore();

  const [isEditing, setIsEditing] = useState(false);
  const [selectedResponderId, setSelectedResponderId] = useState('');
  const [assigning, setAssigning] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadIncident = async () => {
      if (id && isMounted) {
        await fetchIncidentById(id);
      }
    };

    loadIncident();

    return () => {
      isMounted = false;
    };
  }, [id, fetchIncidentById]);

  useEffect(() => {
    if (user?.role === UserRole.ADMIN) {
      fetchResponders();
      fetchAvailableResponders();
    }
  }, [user?.role, fetchResponders, fetchAvailableResponders]);

  const assignableResponders =
    availableResponders.length > 0 ? availableResponders : responders;

  useEffect(() => {
    if (selectedIncident?.assignedResponderId) {
      setSelectedResponderId(selectedIncident.assignedResponderId);
    }
  }, [selectedIncident?.assignedResponderId]);

  const handleStatusChange = async (status: IncidentStatus) => {
    if (!id) return;
    try {
      await updateIncidentStatus(id, status);
      toast.success('Status updated successfully');
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleSeverityChange = async (severity: SeverityLevel) => {
    if (!id) return;
    try {
      await updateIncidentSeverity(id, severity);
      toast.success('Severity updated successfully');
    } catch {
      toast.error('Failed to update severity');
    }
  };

  const handleDelete = async () => {
    if (!id || !confirm('Are you sure you want to delete this incident?')) return;
    try {
      await deleteIncident(id);
      toast.success('Incident deleted successfully');
      navigate('/incidents');
    } catch {
      toast.error('Failed to delete incident');
    }
  };

  if (isLoading || !selectedIncident) {
    return <PageLoader />;
  }

  const canEdit = user?.role === UserRole.ADMIN || user?.role === UserRole.RESPONDER;
  const canAssign = user?.role === UserRole.ADMIN;

  const handleAssignResponder = async () => {
    if (!id || !selectedResponderId) {
      toast.error('Select a responder to assign');
      return;
    }
    setAssigning(true);
    try {
      await assignResponder(id, selectedResponderId);
      await fetchIncidentById(id);
      await fetchAvailableResponders();
      toast.success('Responder assigned — visible on their operations dashboard');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Failed to assign responder';
      toast.error(msg);
    } finally {
      setAssigning(false);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            leftIcon={<ArrowLeft className="w-5 h-5" />}
            onClick={() => navigate('/incidents')}
          >
            Back to Incidents
          </Button>

          {canEdit && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                leftIcon={<Edit className="w-5 h-5" />}
                onClick={() => setIsEditing(!isEditing)}
              >
                {isEditing ? 'Cancel Edit' : 'Edit'}
              </Button>
              {user?.role === UserRole.ADMIN && (
                <Button
                  variant="danger"
                  leftIcon={<Trash2 className="w-5 h-5" />}
                  onClick={handleDelete}
                >
                  Delete
                </Button>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card variant="glass">
              <CardContent>
                <div className="flex items-start gap-3 mb-4">
                  <Badge severity={selectedIncident.severity} />
                  <Badge status={selectedIncident.status} variant="outline" />
                  <span className="text-sm text-gray-500">
                    {selectedIncident.category?.replace('_', ' ') ?? 'Unknown'}
                  </span>
                </div>

                <h1 className="text-3xl font-bold text-white mb-4">
                  {selectedIncident.title ?? 'Untitled Incident'}
                </h1>

                <p className="text-gray-300 text-lg leading-relaxed">
                  {selectedIncident.description ?? 'No description available'}
                </p>
              </CardContent>
            </Card>

            <Card variant="glass">
              <CardHeader>
                <CardTitle>Location Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-red-400 mt-0.5" />
                  <div>
                    <p className="text-white font-medium">
                      {selectedIncident.locationDescription ?? 'Unknown location'}
                    </p>
                    <p className="text-sm text-gray-400 mt-1">
                      Coordinates: {selectedIncident.latitude?.toFixed(6) ?? '0.000000'},{' '}
                      {selectedIncident.longitude?.toFixed(6) ?? '0.000000'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card variant="glass">
              <CardHeader>
                <CardTitle>Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {selectedIncident.createdAt && (
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-blue-400 rounded-full mt-2" />
                      <div>
                        <p className="text-white font-medium">Incident Reported</p>
                        <p className="text-sm text-gray-400">
                          {format(new Date(selectedIncident.createdAt), 'PPpp')}
                        </p>
                      </div>
                    </div>
                  )}
                  {selectedIncident.resolvedAt && (
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-green-400 rounded-full mt-2" />
                      <div>
                        <p className="text-white font-medium">Resolved</p>
                        <p className="text-sm text-gray-400">
                          {format(new Date(selectedIncident.resolvedAt), 'PPpp')}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card variant="glass">
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-400">Urgency Score</p>
                    <p className="text-3xl font-bold text-white">
                      {selectedIncident.urgencyScore ?? 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Affected People</p>
                    <p className="text-2xl font-bold text-white">
                      {selectedIncident.estimatedAffectedPeople ?? 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {canEdit && isEditing && (
              <Card variant="glass">
                <CardHeader>
                  <CardTitle>Update Incident</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Select
                      label="Status"
                      options={Object.values(IncidentStatus).map((status) => ({
                        value: status,
                        label: status.replace('_', ' '),
                      }))}
                      value={selectedIncident.status}
                      onChange={(e) =>
                        handleStatusChange(e.target.value as IncidentStatus)
                      }
                    />
                    <Select
                      label="Severity"
                      options={Object.values(SeverityLevel).map((sev) => ({
                        value: sev,
                        label: sev,
                      }))}
                      value={selectedIncident.severity}
                      onChange={(e) =>
                        handleSeverityChange(e.target.value as SeverityLevel)
                      }
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            <Card variant="glass">
              <CardHeader>
                <CardTitle>Responder Assignment</CardTitle>
              </CardHeader>
              <CardContent>
                {selectedIncident.assignedResponderName && (
                  <div className="flex items-center gap-3 mb-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                    <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-green-400" />
                    </div>
                    <div>
                      <p className="text-white font-medium">
                        {selectedIncident.assignedResponderName}
                      </p>
                      <p className="text-sm text-gray-400">Currently assigned</p>
                    </div>
                  </div>
                )}

                {canAssign && (
                  <div className="space-y-3">
                    <Select
                      label="Assign responder"
                      options={[
                        { value: '', label: 'Select responder...' },
                        ...(assignableResponders ?? []).map((r) => ({
                          value: r.id,
                          label: `${r.name} (${r.type.replace(/_/g, ' ')}) — ${r.status}`,
                        })),
                      ]}
                      value={selectedResponderId}
                      onChange={(e) => setSelectedResponderId(e.target.value)}
                    />
                    <Button
                      onClick={handleAssignResponder}
                      disabled={assigning || !selectedResponderId}
                      className="w-full"
                    >
                      {assigning ? 'Assigning...' : 'Assign Responder'}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default IncidentDetails;
