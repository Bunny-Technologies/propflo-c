'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { ColumnDef } from '@tanstack/react-table';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { DataTable } from '@/components/shared/data-table';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { useProjectStore } from '@/stores/project-store';
import { formatINR } from '@/utils/format-currency';
import { TrendingUp, AlertTriangle } from 'lucide-react';

const AreaChart = dynamic(
  () => import('recharts').then((m) => m.AreaChart),
  { ssr: false },
);
const Area = dynamic(() => import('recharts').then((m) => m.Area), { ssr: false });
const XAxis = dynamic(() => import('recharts').then((m) => m.XAxis), { ssr: false });
const YAxis = dynamic(() => import('recharts').then((m) => m.YAxis), { ssr: false });
const Tooltip = dynamic(() => import('recharts').then((m) => m.Tooltip), { ssr: false });
const ResponsiveContainer = dynamic(
  () => import('recharts').then((m) => m.ResponsiveContainer),
  { ssr: false },
);
const CartesianGrid = dynamic(
  () => import('recharts').then((m) => m.CartesianGrid),
  { ssr: false },
);
const Legend = dynamic(() => import('recharts').then((m) => m.Legend), { ssr: false });
const ReferenceLine = dynamic(
  () => import('recharts').then((m) => m.ReferenceLine),
  { ssr: false },
);

interface CashFlowRow {
  month: number;
  year: number;
  label: string;
  expectedInflow: string;
  expectedOutflow: string;
  net: string;
  cumulativeBalance: string;
}

function toRupees(paiseStr: string): number {
  return Number(paiseStr) / 100;
}

export default function CashFlowPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const [data, setData] = useState<CashFlowRow[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/finance/cashflow?projectId=${projectId}`);
      if (!res.ok) throw new Error('Failed to load cash flow data');
      const json = await res.json();
      setData(json.data ?? []);
      setWarnings(json.warnings ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const chartData = useMemo(
    () =>
      data.map((d) => ({
        label: d.label,
        inflow: toRupees(d.expectedInflow),
        outflow: toRupees(d.expectedOutflow),
        net: toRupees(d.net),
      })),
    [data],
  );

  const columns: ColumnDef<CashFlowRow>[] = useMemo(
    () => [
      {
        accessorKey: 'label',
        header: 'Month',
        cell: ({ row }) => (
          <span className="font-medium">{row.original.label}</span>
        ),
      },
      {
        accessorKey: 'expectedInflow',
        header: 'Expected Inflow',
        cell: ({ row }) => (
          <span className="text-emerald-700 dark:text-emerald-400 tabular-nums">
            {formatINR(Number(row.original.expectedInflow))}
          </span>
        ),
      },
      {
        accessorKey: 'expectedOutflow',
        header: 'Expected Outflow',
        cell: ({ row }) => (
          <span className="text-red-700 dark:text-red-400 tabular-nums">
            {formatINR(Number(row.original.expectedOutflow))}
          </span>
        ),
      },
      {
        accessorKey: 'net',
        header: 'Net',
        cell: ({ row }) => {
          const net = Number(row.original.net);
          return (
            <span
              className={`font-semibold tabular-nums ${
                net >= 0
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-red-700 dark:text-red-400'
              }`}
            >
              {net < 0 ? '-' : ''}
              {formatINR(Math.abs(net))}
            </span>
          );
        },
      },
      {
        accessorKey: 'cumulativeBalance',
        header: 'Cumulative Balance',
        cell: ({ row }) => {
          const bal = Number(row.original.cumulativeBalance);
          return (
            <span
              className={`font-semibold tabular-nums ${
                bal >= 0
                  ? 'text-blue-700 dark:text-blue-400'
                  : 'text-red-700 dark:text-red-400'
              }`}
            >
              {bal < 0 ? '-' : ''}
              {formatINR(Math.abs(bal))}
            </span>
          );
        },
      },
    ],
    [],
  );

  if (!projectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Cash Flow Forecast" description="Projected cash flow analysis for the next 6 months" />
        <EmptyState
          icon={<TrendingUp className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to view cash flow projections."
        />
      </div>
    );
  }

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Cash Flow Forecast" description="Projected cash flow analysis for the next 6 months" />
        <div className="rounded-lg border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30 p-4 flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-red-600" />
          <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Cash Flow Forecast" description="Projected cash flow analysis for the next 6 months" />
        <EmptyState
          icon={<TrendingUp className="h-8 w-8 text-muted-foreground" />}
          message="No cash flow data"
          description="Cash flow projections will be generated from milestones, leases, bills, vendor invoices, and payroll."
        />
      </div>
    );
  }

  const formatTooltip = (
    value: number | string | readonly (string | number)[] | undefined,
  ) => {
    const raw = Array.isArray(value) ? value[0] : value;
    const num = typeof raw === 'string' ? parseFloat(raw) : (raw ?? 0);
    return '₹' + num.toLocaleString('en-IN', { maximumFractionDigits: 0 });
  };

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Cash Flow Forecast"
        description="Projected cash flow analysis for the next 6 months"
      />

      {warnings.length > 0 && (
        <div className="space-y-2">
          {warnings.map((w, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 p-3"
            >
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span className="text-sm text-amber-800 dark:text-amber-300">{w}</span>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-xl border bg-card p-5">
        <h3 className="mb-4 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          6-Month Projection
        </h3>
        <div className="h-[340px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorInflow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorOutflow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis
                tick={{ fontSize: 12 }}
                tickFormatter={(v: number) => {
                  if (v >= 10000000) return `₹${(v / 10000000).toFixed(1)}Cr`;
                  if (v >= 100000) return `₹${(v / 100000).toFixed(1)}L`;
                  if (v >= 1000) return `₹${(v / 1000).toFixed(0)}K`;
                  return `₹${v}`;
                }}
              />
              <Tooltip formatter={formatTooltip} />
              <Legend />
              <ReferenceLine y={0} stroke="#666" strokeDasharray="3 3" />
              <Area
                type="monotone"
                dataKey="inflow"
                name="Inflow"
                stroke="#10b981"
                fillOpacity={1}
                fill="url(#colorInflow)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="outflow"
                name="Outflow"
                stroke="#ef4444"
                fillOpacity={1}
                fill="url(#colorOutflow)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="net"
                name="Net"
                stroke="#6366f1"
                fill="none"
                strokeWidth={2}
                strokeDasharray="5 5"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <DataTable columns={columns} data={data} />
    </div>
  );
}
