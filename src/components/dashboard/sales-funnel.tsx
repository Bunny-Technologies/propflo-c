'use client';

import { useEffect, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

interface FunnelStage {
  name: string;
  count: number;
  percentage: number;
  dropOff: number;
  dropOffPercent: number;
}

const STAGE_COLORS = [
  'bg-blue-500',
  'bg-blue-400',
  'bg-indigo-400',
  'bg-violet-400',
  'bg-emerald-500',
];

const STAGE_LINKS = [
  '/sales/leads',
  '/sales/leads',
  '/sales/site-visits',
  '/sales/bookings',
  '/sales/bookings',
];

const PERIODS = [
  { key: 'month', label: 'This Month' },
  { key: 'quarter', label: 'This Quarter' },
  { key: 'year', label: 'This Year' },
  { key: 'all', label: 'All Time' },
] as const;

export function SalesFunnel({ projectId }: { projectId: string | null }) {
  const router = useRouter();
  const [funnel, setFunnel] = useState<FunnelStage[]>([]);
  const [period, setPeriod] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  const fetchFunnel = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (projectId) params.set('projectId', projectId);
      params.set('period', period);
      const res = await fetch(`/api/dashboard/funnel?${params}`);
      if (res.ok) {
        const json = await res.json();
        setFunnel(json.funnel ?? []);
      }
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [projectId, period]);

  useEffect(() => { fetchFunnel(); }, [fetchFunnel]);

  if (loading) {
    return (
      <div className="rounded-xl border bg-card p-6 animate-pulse">
        <div className="h-5 w-32 rounded bg-muted mb-4" />
        <div className="space-y-3">
          {[100, 80, 55, 35, 20].map((w, i) => (
            <div key={i} className="h-10 rounded bg-muted" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
    );
  }

  const maxCount = funnel[0]?.count ?? 1;

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-medium">Sales Funnel</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Lead to closure conversion</p>
        </div>
        <div className="flex gap-1">
          {PERIODS.map((p) => (
            <button
              key={p.key}
              onClick={() => { setLoading(true); setPeriod(p.key); }}
              className={cn(
                'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                period === p.key
                  ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300'
                  : 'text-muted-foreground hover:bg-muted'
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        {funnel.map((stage, i) => {
          const widthPct = maxCount > 0 ? Math.max((stage.count / maxCount) * 100, 8) : 8;
          return (
            <button
              key={stage.name}
              onClick={() => router.push(STAGE_LINKS[i] ?? '/sales/leads')}
              className="group flex w-full items-center gap-3 rounded-lg p-1 text-left transition-colors hover:bg-muted/50"
            >
              <div className="flex-1 min-w-0">
                <div
                  className={cn('relative h-10 rounded-lg flex items-center px-3 transition-all', STAGE_COLORS[i])}
                  style={{ width: `${widthPct}%` }}
                >
                  <span className="text-sm font-semibold text-white truncate">
                    {stage.name}
                  </span>
                  <span className="ml-auto text-sm font-bold text-white/90">
                    {stage.count}
                  </span>
                </div>
              </div>
              <div className="w-20 text-right shrink-0">
                <span className="text-sm font-semibold">{stage.percentage}%</span>
                {i > 0 && stage.dropOffPercent > 0 && (
                  <p className="text-[10px] text-red-500">-{stage.dropOffPercent}% drop</p>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {funnel.length === 0 && (
        <p className="text-center text-sm text-muted-foreground py-8">No lead data available</p>
      )}
    </div>
  );
}
