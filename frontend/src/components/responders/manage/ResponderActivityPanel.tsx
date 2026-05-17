import { Activity, Radio, Users, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '../../ui/Card';

interface FleetStats {
  total: number;
  available: number;
  onDuty: number;
  atCapacity: number;
  openIncidents: number;
  unassigned: number;
}

interface ResponderActivityPanelProps {
  stats: FleetStats;
}

export function ResponderActivityPanel({ stats }: ResponderActivityPanelProps) {
  const metrics = [
    { label: 'Fleet units', value: stats.total, icon: Users, color: 'text-blue-400' },
    { label: 'Available', value: stats.available, icon: Radio, color: 'text-green-400' },
    { label: 'On duty', value: stats.onDuty, icon: Activity, color: 'text-cyan-400' },
    { label: 'At capacity', value: stats.atCapacity, icon: AlertCircle, color: 'text-red-400' },
  ];

  return (
    <div className="p-4 border-t border-gray-800 bg-gray-900/30 flex-shrink-0">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
        Fleet overview
      </p>
      <div className="grid grid-cols-2 gap-2 mb-3">
        {metrics.map((m) => (
          <Card key={m.label} variant="solid" className="!p-3">
            <CardContent className="!p-0 flex items-center gap-2">
              <m.icon className={`w-4 h-4 ${m.color}`} />
              <div>
                <p className="text-lg font-bold text-white leading-none">{m.value}</p>
                <p className="text-[10px] text-gray-500 mt-0.5">{m.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="flex justify-between text-xs text-gray-500 pt-2 border-t border-gray-800">
        <span>Open incidents: <strong className="text-white">{stats.openIncidents}</strong></span>
        <span>Unassigned: <strong className="text-amber-400">{stats.unassigned}</strong></span>
      </div>
    </div>
  );
}
