// ============================================================================
// RESQ AI - Responds Page (PRODUCTION READY)
// Responder operations center with full responder management
// ============================================================================

import { useEffect } from 'react';
import { Shield, RefreshCw, Users } from 'lucide-react';
import { MainLayout } from '../components/layout/MainLayout';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Loader';
import { EmptyState } from '../components/ui/EmptyState';
import { ActiveResponderPanel } from '../components/responders/ActiveResponderPanel';
import { useResponderStore } from '../store/responderStore';
import { useAuthStore } from '../store/authStore';
import { UserRole, AvailabilityStatus, ResponderType } from '../types';
import { formatDistanceToNow } from 'date-fns';

// ============================================================================
// RESPONDER STATISTICS CARDS
// ============================================================================

const ResponderStats = () => {
  const { responders } = useResponderStore();
  const safeList = responders ?? [];

  const available = safeList.filter((r) => r?.status === AvailabilityStatus.AVAILABLE).length;
  const onDuty = safeList.filter((r) => r?.status === AvailabilityStatus.ON_DUTY).length;
  const totalLoad = safeList.reduce((sum, r) => sum + (r?.currentLoad ?? 0), 0);
  const totalCapacity = safeList.reduce((sum, r) => sum + (r?.capacityLimit ?? 1), 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card variant="glass">
        <CardContent className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400">Total Responders</p>
            <p className="text-2xl font-bold text-white mt-1">{safeList.length}</p>
          </div>
          <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
            <Users className="w-5 h-5 text-blue-400" />
          </div>
        </CardContent>
      </Card>

      <Card variant="glass">
        <CardContent className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400">Available</p>
            <p className="text-2xl font-bold text-green-400 mt-1">{available}</p>
          </div>
          <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-green-400" />
          </div>
        </CardContent>
      </Card>

      <Card variant="glass">
        <CardContent className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400">On Duty</p>
            <p className="text-2xl font-bold text-blue-400 mt-1">{onDuty}</p>
          </div>
          <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-blue-400" />
          </div>
        </CardContent>
      </Card>

      <Card variant="glass">
        <CardContent className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400">Workload</p>
            <p className="text-2xl font-bold text-yellow-400 mt-1">
              {totalCapacity > 0 ? Math.round((totalLoad / totalCapacity) * 100) : 0}%
            </p>
          </div>
          <div className="w-10 h-10 bg-yellow-500/20 rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-yellow-400" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// ============================================================================
// RESPONDER TABLE
// ============================================================================

const ResponderTable = () => {
  const { responders, isLoading, fetchResponders } = useResponderStore();
  const safeList = responders ?? [];

  useEffect(() => {
    fetchResponders();
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner />
      </div>
    );
  }

  if (safeList.length === 0) {
    return (
      <EmptyState
        icon={<Shield className="w-16 h-16" />}
        title="No Responders Found"
        description="There are no responders registered in the system yet."
      />
    );
  }

  return (
    <div className="space-y-3">
      {safeList.map((responder) => {
        if (!responder?.id) return null;

        const loadPercent = responder.capacityLimit > 0
          ? Math.round((responder.currentLoad / responder.capacityLimit) * 100)
          : 0;

        return (
          <div
            key={responder.id}
            className="p-4 bg-gray-900/50 border border-gray-700/50 rounded-lg hover:border-gray-600 transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center">
                  <Shield className="w-6 h-6 text-gray-400" />
                </div>
                <div>
                  <h4 className="text-base font-semibold text-white">{responder.name}</h4>
                  <p className="text-sm text-gray-500">{responder.type?.replace(/_/g, ' ') ?? 'Unknown'}</p>
                  {responder.vehicleId && (
                    <p className="text-xs text-gray-600">Vehicle: {responder.vehicleId}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-right">
                  <Badge status={responder.status as any} variant="outline" />
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400">Load</p>
                  <p className="text-sm font-semibold text-white">
                    {responder.currentLoad}/{responder.capacityLimit}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400">Incidents</p>
                  <p className="text-sm font-semibold text-white">
                    {responder.assignedIncidentCount}
                  </p>
                </div>
                {responder.lastActiveAt && (
                  <div className="text-right">
                    <p className="text-xs text-gray-400">Last Active</p>
                    <p className="text-xs text-gray-500">
                      {formatDistanceToNow(new Date(responder.lastActiveAt), { addSuffix: true })}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Load bar */}
            <div className="mt-3 w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  loadPercent >= 80
                    ? 'bg-red-500'
                    : loadPercent >= 50
                    ? 'bg-yellow-500'
                    : 'bg-green-500'
                }`}
                style={{ width: `${Math.min(loadPercent, 100)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ============================================================================
// RESPONDS PAGE
// ============================================================================

export const Responds = () => {
  const { user } = useAuthStore();
  const { fetchResponders } = useResponderStore();

  const canView = user?.role === UserRole.ADMIN || user?.role === UserRole.RESPONDER;

  useEffect(() => {
    if (canView) {
      fetchResponders();
    }
  }, [canView]);

  if (!canView) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <EmptyState
            icon={<Shield className="w-16 h-16 text-gray-600" />}
            title="Access Restricted"
            description="You do not have permission to view responder operations."
          />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Responder Operations</h1>
            <p className="text-gray-400 mt-1">
              Manage and monitor emergency response units
            </p>
          </div>
          <Button
            leftIcon={<RefreshCw className="w-5 h-5" />}
            onClick={() => fetchResponders()}
            variant="outline"
          >
            Refresh
          </Button>
        </div>

        {/* Stats */}
        <ResponderStats />

        {/* Responder List */}
        <Card variant="glass">
          <CardHeader>
            <CardTitle>All Responders</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponderTable />
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
};

export default Responds;