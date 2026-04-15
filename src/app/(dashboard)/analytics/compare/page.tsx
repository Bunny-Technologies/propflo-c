'use client';

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/shared/stat-card';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { useProjectStore } from '@/stores/project-store';
import { formatCompactINR } from '@/utils/format-currency';
import { BarChart3, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

const RechartsBar = dynamic(
  () => import('recharts').then((mod) => {
    const { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } = mod;

    function ComparisonBarChart({ data, bars, height = 320 }: ComparisonChartProps) {
      return (
        <ResponsiveContainer width="100%" height={height}>
          <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip
              contentStyle={{ borderRadius: 8, fontSize: 13 }}
              formatter={(value, name) => {
                const v = Number(value ?? 0);
                const n = String(name ?? '');
                if (n.toLowerCase().includes('collection')) return [formatCompactINR(v), n];
                return [v.toLocaleString('en-IN'), n];
              }}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            {bars.map((bar) => (
              <Bar key={bar.key} dataKey={bar.key} name={bar.label} fill={bar.color} radius={[4, 4, 0, 0]} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      );
    }
    return ComparisonBarChart;
  }),
  { ssr: false, loading: () => <div className="h-80 animate-pulse rounded-lg bg-muted" /> }
);

interface BarConfig {
  key: string;
  label: string;
  color: string;
}

interface ComparisonChartProps {
  data: Record<string, string | number>[];
  bars: BarConfig[];
  height?: number;
}

interface TowerMetrics {
  towerName: string;
  totalUnits: number;
  soldUnits: number;
  bookedUnits: number;
  availableUnits: number;
  bookingCount: number;
  collectionTotal: number;
  ticketCount: number;
}

interface PeriodMetrics {
  label: string;
  bookingCount: number;
  collectionTotal: number;
  ticketCount: number;
  newLeads: number;
}

type CompareType = 'towers' | 'periods';

function VarianceIndicator({ current, previous }: { current: number; previous: number }) {
  if (previous === 0 && current === 0) return <Minus className="h-3.5 w-3.5 text-gray-400" />;
  const pct = previous === 0 ? 100 : Math.round(((current - previous) / previous) * 100);
  if (pct > 0) {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-medium text-emerald-600">
        <ArrowUpRight className="h-3.5 w-3.5" />+{pct}%
      </span>
    );
  }
  if (pct < 0) {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-medium text-red-600">
        <ArrowDownRight className="h-3.5 w-3.5" />{pct}%
      </span>
    );
  }
  return <Minus className="h-3.5 w-3.5 text-gray-400" />;
}

export default function ComparePage() {
  const [compareType, setCompareType] = useState<CompareType>('towers');
  const [towerData, setTowerData] = useState<TowerMetrics[] | null>(null);
  const [periodData, setPeriodData] = useState<{ periodA: PeriodMetrics; periodB: PeriodMetrics } | null>(null);
  const [loading, setLoading] = useState(false);
  const projectId = useProjectStore((s) => s.currentProjectId);

  const fetchData = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/analytics/compare?projectId=${projectId}&compareType=${compareType}`
      );
      if (!res.ok) return;
      const json = await res.json();
      if (compareType === 'towers') {
        setTowerData(json.metrics ?? []);
      } else {
        setPeriodData({ periodA: json.periodA, periodB: json.periodB });
      }
    } catch {
      /* allow graceful degradation */
    } finally {
      setLoading(false);
    }
  }, [projectId, compareType]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (!projectId) {
    return (
      <div className="p-6">
        <PageHeader title="Comparative Analytics" description="Select a project to view comparisons" />
        <EmptyState
          icon={<BarChart3 className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the switcher above to compare towers and time periods."
        />
      </div>
    );
  }

  if (loading) return <PageSkeleton />;

  const salesVelocityData =
    towerData?.map((t) => ({
      name: t.towerName,
      Sold: t.soldUnits,
      Booked: t.bookedUnits,
      Available: t.availableUnits,
    })) ?? [];

  const collectionData =
    towerData?.map((t) => ({
      name: t.towerName,
      Collections: t.collectionTotal,
    })) ?? [];

  const ticketData =
    towerData?.map((t) => ({
      name: t.towerName,
      Tickets: t.ticketCount,
    })) ?? [];

  const periodChartData = periodData
    ? [
        {
          name: 'Bookings',
          'This Period': periodData.periodA.bookingCount,
          'Last Period': periodData.periodB.bookingCount,
        },
        {
          name: 'Leads',
          'This Period': periodData.periodA.newLeads,
          'Last Period': periodData.periodB.newLeads,
        },
        {
          name: 'Tickets',
          'This Period': periodData.periodA.ticketCount,
          'Last Period': periodData.periodB.ticketCount,
        },
      ]
    : [];

  const periodCollectionData = periodData
    ? [
        {
          name: 'Collections',
          'This Period': periodData.periodA.collectionTotal,
          'Last Period': periodData.periodB.collectionTotal,
        },
      ]
    : [];

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Comparative Analytics"
        description="Compare towers and time periods side-by-side"
        action={
          <div className="flex items-center rounded-lg border bg-muted/50 p-0.5">
            <button
              onClick={() => setCompareType('towers')}
              className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
                compareType === 'towers'
                  ? 'bg-white shadow-sm dark:bg-zinc-800'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Towers
            </button>
            <button
              onClick={() => setCompareType('periods')}
              className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
                compareType === 'periods'
                  ? 'bg-white shadow-sm dark:bg-zinc-800'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Time Periods
            </button>
          </div>
        }
      />

      {compareType === 'towers' && towerData && (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <StatCard
              label="Total Towers"
              value={towerData.length}
              accentColor="blue"
            />
            <StatCard
              label="Total Units"
              value={towerData.reduce((s, t) => s + t.totalUnits, 0)}
              accentColor="purple"
            />
            <StatCard
              label="Total Sold"
              value={towerData.reduce((s, t) => s + t.soldUnits, 0)}
              accentColor="green"
            />
            <StatCard
              label="Total Booked"
              value={towerData.reduce((s, t) => s + t.bookedUnits, 0)}
              accentColor="amber"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border bg-card p-5">
              <h3 className="mb-4 text-sm font-semibold">Sales Velocity by Tower</h3>
              {salesVelocityData.length > 0 ? (
                <RechartsBar
                  data={salesVelocityData}
                  bars={[
                    { key: 'Sold', label: 'Sold', color: '#8b5cf6' },
                    { key: 'Booked', label: 'Booked', color: '#3b82f6' },
                    { key: 'Available', label: 'Available', color: '#10b981' },
                  ]}
                />
              ) : (
                <p className="py-16 text-center text-sm text-muted-foreground">No tower data</p>
              )}
            </div>

            <div className="rounded-xl border bg-card p-5">
              <h3 className="mb-4 text-sm font-semibold">Collections by Tower</h3>
              {collectionData.length > 0 ? (
                <RechartsBar
                  data={collectionData}
                  bars={[
                    { key: 'Collections', label: 'Collections (₹)', color: '#f59e0b' },
                  ]}
                />
              ) : (
                <p className="py-16 text-center text-sm text-muted-foreground">No collection data</p>
              )}
            </div>
          </div>

          <div className="rounded-xl border bg-card p-5">
            <h3 className="mb-4 text-sm font-semibold">Ticket Volume by Tower</h3>
            {ticketData.length > 0 ? (
              <RechartsBar
                data={ticketData}
                bars={[
                  { key: 'Tickets', label: 'Tickets', color: '#ef4444' },
                ]}
                height={260}
              />
            ) : (
              <p className="py-16 text-center text-sm text-muted-foreground">No ticket data</p>
            )}
          </div>
        </>
      )}

      {compareType === 'periods' && periodData && (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="rounded-xl border bg-card p-5">
              <p className="text-[13px] font-medium text-muted-foreground">Bookings</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold">{periodData.periodA.bookingCount}</span>
                <VarianceIndicator
                  current={periodData.periodA.bookingCount}
                  previous={periodData.periodB.bookingCount}
                />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                vs {periodData.periodB.bookingCount} last period
              </p>
            </div>
            <div className="rounded-xl border bg-card p-5">
              <p className="text-[13px] font-medium text-muted-foreground">Collections</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold">
                  {formatCompactINR(periodData.periodA.collectionTotal)}
                </span>
                <VarianceIndicator
                  current={periodData.periodA.collectionTotal}
                  previous={periodData.periodB.collectionTotal}
                />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                vs {formatCompactINR(periodData.periodB.collectionTotal)} last period
              </p>
            </div>
            <div className="rounded-xl border bg-card p-5">
              <p className="text-[13px] font-medium text-muted-foreground">New Leads</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold">{periodData.periodA.newLeads}</span>
                <VarianceIndicator
                  current={periodData.periodA.newLeads}
                  previous={periodData.periodB.newLeads}
                />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                vs {periodData.periodB.newLeads} last period
              </p>
            </div>
            <div className="rounded-xl border bg-card p-5">
              <p className="text-[13px] font-medium text-muted-foreground">Tickets</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold">{periodData.periodA.ticketCount}</span>
                <VarianceIndicator
                  current={periodData.periodA.ticketCount}
                  previous={periodData.periodB.ticketCount}
                />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                vs {periodData.periodB.ticketCount} last period
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border bg-card p-5">
              <h3 className="mb-4 text-sm font-semibold">
                Activity Comparison — This Period vs Last Period
              </h3>
              {periodChartData.length > 0 ? (
                <RechartsBar
                  data={periodChartData}
                  bars={[
                    { key: 'This Period', label: 'This Period', color: '#3b82f6' },
                    { key: 'Last Period', label: 'Last Period', color: '#94a3b8' },
                  ]}
                />
              ) : (
                <p className="py-16 text-center text-sm text-muted-foreground">No data</p>
              )}
            </div>

            <div className="rounded-xl border bg-card p-5">
              <h3 className="mb-4 text-sm font-semibold">
                Collection Comparison
              </h3>
              {periodCollectionData.length > 0 ? (
                <RechartsBar
                  data={periodCollectionData}
                  bars={[
                    { key: 'This Period', label: 'This Period', color: '#10b981' },
                    { key: 'Last Period', label: 'Last Period', color: '#94a3b8' },
                  ]}
                />
              ) : (
                <p className="py-16 text-center text-sm text-muted-foreground">No data</p>
              )}
            </div>
          </div>
        </>
      )}

      {compareType === 'towers' && (!towerData || towerData.length === 0) && !loading && (
        <EmptyState
          icon={<BarChart3 className="h-8 w-8 text-muted-foreground" />}
          message="No towers found"
          description="This project has no towers configured for comparison."
        />
      )}
    </div>
  );
}
