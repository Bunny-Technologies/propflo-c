'use client';

import { useState } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { PageHeader } from '@/components/shared/page-header';
import { Zap, Droplets, Gauge, Flame, CheckCircle2, Clock, AlertCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';

interface MeterData {
  id: string;
  meterNumber: string;
  meterType: string;
  location: string;
  status: string;
  lastReading: number | null;
  unitId: string | null;
}

const METER_ICONS: Record<string, typeof Zap> = {
  ELECTRICITY: Zap, WATER: Droplets, GAS: Flame, DG: Gauge,
};

const METER_COLORS: Record<string, string> = {
  ELECTRICITY: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30',
  WATER: 'text-blue-600 bg-blue-50 dark:bg-blue-900/30',
  GAS: 'text-red-600 bg-red-50 dark:bg-red-900/30',
  DG: 'text-slate-600 bg-slate-50 dark:bg-slate-800',
};

export default function HandoverUtilitiesPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const currentProject = useProjectStore((s) => s.currentProject);

  const metersUrl = projectId ? `/api/utilities/meters?projectId=${projectId}&limit=100` : null;
  const { data: metersResponse, isLoading: loading, error, mutate } = useSWRFetch<{ data: MeterData[] }>(metersUrl);
  const meters = metersResponse?.data || [];

  const metersByType = meters.reduce<Record<string, MeterData[]>>((acc, m) => {
    const type = m.meterType || 'OTHER';
    if (!acc[type]) acc[type] = [];
    acc[type].push(m);
    return acc;
  }, {});

  const installed = meters.filter((m) => m.status === 'ACTIVE' || m.status === 'INSTALLED').length;
  const pending = meters.length - installed;

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Utility Connections & Handover" description="Meter installations and utility handover status" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-red-500" />}
          message="Failed to load utility data"
          description={error?.message || 'Failed to load utility data'}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Utility Connections & Handover"
        description={`Meter installations and utility handover status${currentProject ? ` for ${currentProject.name}` : ''}`}
      />

      <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{meters.length}</p>
              <p className="text-xs text-slate-500">Total Meters</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
              <p className="text-2xl font-bold text-emerald-600">{installed}</p>
              <p className="text-xs text-slate-500">Installed & Active</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
              <p className="text-2xl font-bold text-amber-600">{pending}</p>
              <p className="text-xs text-slate-500">Pending Installation</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Connection Handover Workflow</h3>
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {['Application Filed', 'Payment Done', 'Meter Installed', 'Connection Active', 'Handed to Tenant'].map((step, i) => (
                <div key={step} className="flex items-center gap-2 shrink-0">
                  <div className={cn(
                    'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium',
                    i < 3 ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
                  )}>
                    {i < 3 ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                    {step}
                  </div>
                  {i < 4 && <span className="text-slate-300">→</span>}
                </div>
              ))}
            </div>
          </div>

          {Object.entries(metersByType).map(([type, typeMeters]) => {
            const Icon = METER_ICONS[type] || Gauge;
            const color = METER_COLORS[type] || METER_COLORS.DG;
            return (
              <div key={type} className="rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 overflow-hidden">
                <div className="flex items-center gap-3 px-5 py-3 border-b border-slate-100 dark:border-slate-700">
                  <div className={cn('flex h-8 w-8 items-center justify-center rounded-lg', color)}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">{type}</h3>
                  <span className="text-xs text-slate-400">{typeMeters.length} meters</span>
                </div>
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-800/80">
                    <tr>
                      <th className="px-5 py-2 text-left font-medium text-slate-500 text-xs">Meter No.</th>
                      <th className="px-5 py-2 text-left font-medium text-slate-500 text-xs">Location</th>
                      <th className="px-5 py-2 text-left font-medium text-slate-500 text-xs">Status</th>
                      <th className="px-5 py-2 text-right font-medium text-slate-500 text-xs">Last Reading</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
                    {typeMeters.map((m) => (
                      <tr key={m.id}>
                        <td className="px-5 py-2.5 font-mono text-xs text-slate-900 dark:text-white">{m.meterNumber}</td>
                        <td className="px-5 py-2.5 text-slate-600 dark:text-slate-400">{m.location || '—'}</td>
                        <td className="px-5 py-2.5">
                          <span className={cn('inline-flex rounded-full px-2 py-0.5 text-xs font-medium',
                            m.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                          )}>{m.status}</span>
                        </td>
                        <td className="px-5 py-2.5 text-right text-slate-700 dark:text-slate-300">{m.lastReading ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })}
    </div>
  );
}
