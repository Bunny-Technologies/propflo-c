'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { PageHeader } from '@/components/shared/page-header';
import { formatINR } from '@/utils/format-currency';
import { Sun, Zap, Leaf, TrendingUp, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';

interface EnergyData {
  gridKwh: number;
  dgKwh: number;
  solarKwh: number;
  totalKwh: number;
  gridCost: number;
  dgCost: number;
  solarSavings: number;
}

export default function SolarPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const currentProject = useProjectStore((s) => s.currentProject);

  const url = projectId ? `/api/utilities/energy?projectId=${projectId}` : null;
  const { data: response, isLoading: loading, error: fetchError, mutate } = useSWRFetch<EnergyData & { summary?: EnergyData }>(url);
  const energy = response?.summary ?? response ?? null;
  const error = fetchError?.message ?? null;

  const solarPercent = energy && energy.totalKwh > 0 ? ((energy.solarKwh / energy.totalKwh) * 100) : 0;
  const co2Saved = energy ? (energy.solarKwh * 0.82 / 1000) : 0; // 0.82 kg CO2/kWh grid emission factor

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Solar & Renewable Energy" description="Solar generation and sustainability metrics" />
        <EmptyState
          icon={<Sun className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load energy data"
          description={error}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Solar & Renewable Energy"
        description={`Solar generation and sustainability metrics${currentProject ? ` for ${currentProject.name}` : ''}`}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Solar Capacity', value: '500 KW', sub: 'Rooftop panels installed', icon: Sun, color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30' },
              { label: 'Solar Generation', value: `${energy?.solarKwh?.toLocaleString('en-IN') || 0} kWh`, sub: `${solarPercent.toFixed(1)}% of total`, icon: Zap, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30' },
              { label: 'Cost Savings', value: formatINR(energy?.solarSavings || 0), sub: 'vs grid power', icon: TrendingUp, color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/30' },
              { label: 'CO₂ Offset', value: `${co2Saved.toFixed(1)} tonnes`, sub: 'Carbon emissions avoided', icon: Leaf, color: 'text-green-600 bg-green-50 dark:bg-green-900/30' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
                <div className="flex items-center gap-3">
                  <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg', stat.color)}>
                    <stat.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">{stat.value}</p>
                    <p className="text-xs text-slate-500">{stat.label}</p>
                    <p className="text-[10px] text-slate-400">{stat.sub}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Energy Mix</h3>
              <div className="space-y-3">
                {[
                  { label: 'Grid Power', kWh: energy?.gridKwh || 0, percent: energy ? (energy.gridKwh / energy.totalKwh * 100) : 0, color: 'bg-blue-500' },
                  { label: 'DG Backup', kWh: energy?.dgKwh || 0, percent: energy ? (energy.dgKwh / energy.totalKwh * 100) : 0, color: 'bg-amber-500' },
                  { label: 'Solar', kWh: energy?.solarKwh || 0, percent: solarPercent, color: 'bg-emerald-500' },
                ].map((src) => (
                  <div key={src.label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-600 dark:text-slate-400">{src.label}</span>
                      <span className="font-medium text-slate-900 dark:text-white">{src.kWh.toLocaleString('en-IN')} kWh ({src.percent.toFixed(1)}%)</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                      <div className={cn('h-full rounded-full transition-all', src.color)} style={{ width: `${Math.min(src.percent, 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Cost Comparison</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Grid power cost (avg)</span>
                  <span className="font-medium">₹9.20/kWh</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">DG power cost (avg)</span>
                  <span className="font-medium text-red-600">₹22.50/kWh</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Solar power cost</span>
                  <span className="font-medium text-emerald-600">₹0.00/kWh</span>
                </div>
                <hr className="border-slate-100 dark:border-slate-700" />
                <div className="flex justify-between">
                  <span className="text-slate-500">Grid bill this month</span>
                  <span className="font-medium">{formatINR(energy?.gridCost || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">DG fuel cost this month</span>
                  <span className="font-medium">{formatINR(energy?.dgCost || 0)}</span>
                </div>
                <div className="flex justify-between font-semibold text-emerald-600">
                  <span>Solar savings this month</span>
                  <span>{formatINR(energy?.solarSavings || 0)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-800 dark:bg-emerald-950/30">
            <div className="flex items-start gap-3">
              <Leaf className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-emerald-800 dark:text-emerald-300">Sustainability Impact</h3>
                <p className="text-sm text-emerald-700 dark:text-emerald-400 mt-1">
                  This project&apos;s 500 KW solar installation generates approximately {(energy?.solarKwh || 0).toLocaleString('en-IN')} kWh per month,
                  offsetting {co2Saved.toFixed(1)} tonnes of CO₂ emissions. This is equivalent to planting {Math.round(co2Saved * 45)} trees.
                </p>
              </div>
            </div>
          </div>
    </div>
  );
}
