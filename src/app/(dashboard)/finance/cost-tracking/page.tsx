'use client';

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { useProjectStore } from '@/stores/project-store';
import { formatINR } from '@/utils/format-currency';
import { BarChart3, AlertTriangle } from 'lucide-react';

const CostChart = dynamic(
  () =>
    import('recharts').then((mod) => {
      const { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } = mod;

      function Chart({ data }: { data: ChartRow[] }) {
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={data} margin={{ top: 10, right: 20, left: 10, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 10 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis
                tick={{ fontSize: 11 }}
                tickFormatter={(v: number) =>
                  `₹${(v / 100).toLocaleString('en-IN', { notation: 'compact' } as Intl.NumberFormatOptions)}`
                }
              />
              <Tooltip formatter={(value) => formatINR(Number(value))} />
              <Legend />
              <Bar dataKey="estimate" name="BOQ Estimate" fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="actual" name="Actual Spent" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );
      }
      return Chart;
    }),
  {
    ssr: false,
    loading: () => (
      <div className="h-[400px] flex items-center justify-center text-muted-foreground">
        Loading chart…
      </div>
    ),
  },
);

interface ChartRow {
  name: string;
  estimate: number;
  actual: number;
}

interface CategoryRow {
  category: string;
  boqEstimate: string;
  actualSpent: string;
  variance: string;
  variancePercent: string;
  status: 'GREEN' | 'AMBER' | 'RED';
}

interface CostTrackingResponse {
  categories: CategoryRow[];
  summary: {
    totalBoq: string;
    totalActual: string;
    totalVariance: string;
    totalVariancePercent: string;
  };
}

const STATUS_MAP: Record<string, string> = {
  GREEN: 'ACTIVE',
  AMBER: 'PENDING',
  RED: 'CANCELLED',
};

const STATUS_LABEL: Record<string, string> = {
  GREEN: 'Under Budget',
  AMBER: 'Near Budget',
  RED: 'Over Budget',
};

export default function CostTrackingPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const projectName = useProjectStore((s) => s.currentProject?.name);
  const [data, setData] = useState<CostTrackingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!projectId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/finance/cost-tracking?projectId=${projectId}`);
      if (!res.ok) throw new Error('Failed to fetch cost tracking data');
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) return <PageSkeleton />;

  if (!projectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Cost Tracking" description="BOQ estimate vs actual spend per category" />
        <EmptyState
          icon={<BarChart3 className="h-8 w-8 text-muted-foreground" />}
          message="Select a project"
          description="Choose a project from the sidebar to view cost tracking."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Cost Tracking" description="BOQ estimate vs actual spend per category" />
        <div className="rounded-lg border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30 p-6 text-center">
          <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          <Button variant="outline" className="mt-3" onClick={fetchData}>Retry</Button>
        </div>
      </div>
    );
  }

  if (!data || data.categories.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Cost Tracking" description="BOQ estimate vs actual spend per category" />
        <EmptyState
          icon={<BarChart3 className="h-8 w-8 text-muted-foreground" />}
          message="No cost data available"
          description="Add BOQ items and vendor invoices to start tracking costs."
        />
      </div>
    );
  }

  const redCount = data.categories.filter((c) => c.status === 'RED').length;
  const amberCount = data.categories.filter((c) => c.status === 'AMBER').length;

  const chartData: ChartRow[] = data.categories
    .filter((c) => Number(c.boqEstimate) > 0 || Number(c.actualSpent) > 0)
    .map((c) => ({
      name: c.category.replace(/_/g, ' '),
      estimate: Number(c.boqEstimate),
      actual: Number(c.actualSpent),
    }));

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Cost Tracking"
        description={`BOQ estimate vs actual spend — ${projectName ?? 'Project'}`}
      />

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border bg-card p-5">
          <p className="text-[13px] font-medium text-muted-foreground">Total BOQ Estimate</p>
          <p className="mt-2 text-2xl font-bold tabular-nums">{formatINR(Number(data.summary.totalBoq))}</p>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <p className="text-[13px] font-medium text-muted-foreground">Actual Spent</p>
          <p className="mt-2 text-2xl font-bold tabular-nums">{formatINR(Number(data.summary.totalActual))}</p>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <p className="text-[13px] font-medium text-muted-foreground">Total Variance</p>
          <p className={`mt-2 text-2xl font-bold tabular-nums ${Number(data.summary.totalVariance) >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
            {formatINR(Math.abs(Number(data.summary.totalVariance)))}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {Number(data.summary.totalVariance) >= 0 ? 'Under budget' : 'Over budget'} ({data.summary.totalVariancePercent}%)
          </p>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <p className="text-[13px] font-medium text-muted-foreground">Alerts</p>
          <div className="mt-2 flex items-center gap-3">
            {redCount > 0 && (
              <span className="flex items-center gap-1 text-red-600 text-sm font-semibold">
                <AlertTriangle className="h-4 w-4" /> {redCount} over budget
              </span>
            )}
            {amberCount > 0 && (
              <span className="flex items-center gap-1 text-amber-600 text-sm font-semibold">
                <AlertTriangle className="h-4 w-4" /> {amberCount} near budget
              </span>
            )}
            {redCount === 0 && amberCount === 0 && (
              <span className="text-emerald-600 text-sm font-semibold">All categories on track</span>
            )}
          </div>
        </div>
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="rounded-xl border bg-card p-5">
          <h3 className="text-base font-medium">Estimate vs Actual by Category</h3>
          <p className="text-xs text-muted-foreground mt-1">Grouped comparison</p>
          <div className="mt-4">
            <CostChart data={chartData} />
          </div>
        </div>
      )}

      {/* Category table */}
      <div className="rounded-xl border bg-card">
        <div className="p-5 border-b">
          <h3 className="text-base font-medium">Category-wise Details</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-left p-3 font-medium">Category</th>
                <th className="text-right p-3 font-medium">BOQ Estimate</th>
                <th className="text-right p-3 font-medium">Actual Spent</th>
                <th className="text-right p-3 font-medium">Variance</th>
                <th className="text-right p-3 font-medium">Variance %</th>
                <th className="text-center p-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.categories.map((c) => {
                const varianceNum = Number(c.variance);
                return (
                  <tr key={c.category} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-medium">{c.category.replace(/_/g, ' ')}</td>
                    <td className="p-3 text-right tabular-nums">{formatINR(Number(c.boqEstimate))}</td>
                    <td className="p-3 text-right tabular-nums">{formatINR(Number(c.actualSpent))}</td>
                    <td className={`p-3 text-right tabular-nums font-medium ${varianceNum >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {varianceNum >= 0 ? '+' : ''}{formatINR(varianceNum)}
                    </td>
                    <td className={`p-3 text-right tabular-nums ${varianceNum >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {c.variancePercent}%
                    </td>
                    <td className="p-3 text-center">
                      <StatusBadge status={STATUS_MAP[c.status] ?? 'PENDING'} />
                      <span className="ml-1.5 text-[10px] text-muted-foreground">{STATUS_LABEL[c.status]}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
