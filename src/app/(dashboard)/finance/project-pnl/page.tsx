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
import {
  Download,
  TrendingUp,
  TrendingDown,
  IndianRupee,
  BarChart3,
  PieChart,
  ArrowUpDown,
} from 'lucide-react';

const RechartsBar = dynamic(
  () =>
    import('recharts').then((mod) => {
      const { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } = mod;

      function PnlChart({ data }: { data: ChartRow[] }) {
        return (
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={data} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="name" className="text-xs" tick={{ fontSize: 11 }} />
              <YAxis className="text-xs" tick={{ fontSize: 11 }} tickFormatter={(v: number) => `₹${(v / 100).toLocaleString('en-IN', { notation: 'compact' } as Intl.NumberFormatOptions)}`} />
              <Tooltip
                formatter={(value) => formatINR(Number(value))}
                labelFormatter={(label) => `Project: ${String(label)}`}
              />
              <Legend />
              <Bar dataKey="revenue" name="Revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="cost" name="Cost" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );
      }
      return PnlChart;
    }),
  { ssr: false, loading: () => <div className="h-[350px] flex items-center justify-center text-muted-foreground">Loading chart…</div> },
);

interface ChartRow {
  name: string;
  revenue: number;
  cost: number;
}

interface CategoryCost {
  category: string;
  amount: string;
}

interface ProjectRow {
  projectId: string;
  projectName: string;
  bookingRevenue: string;
  leaseRevenue: string;
  maintenanceRevenue: string;
  totalRevenue: string;
  vendorCost: string;
  raBillCost: string;
  totalCost: string;
  pnl: string;
  marginPercent: string;
  categoryCosts: CategoryCost[];
}

interface PnlResponse {
  projects: ProjectRow[];
  summary: {
    totalRevenue: string;
    totalCost: string;
    pnl: string;
    marginPercent: string;
  };
  dateRange: { start: string; end: string };
}

type DatePreset = 'month' | 'quarter' | 'fy' | 'custom';

function getDateRange(preset: DatePreset): { start: string; end: string } {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();

  switch (preset) {
    case 'month': {
      const start = new Date(y, m, 1);
      return { start: start.toISOString().slice(0, 10), end: now.toISOString().slice(0, 10) };
    }
    case 'quarter': {
      const qStart = m >= 3 ? (m >= 6 ? (m >= 9 ? 9 : 6) : 3) : 0;
      const fyYear = m >= 3 ? y : y - 1;
      const quarterMonth = [3, 6, 9, 0];
      const qm = quarterMonth.indexOf(qStart) >= 0 ? qStart : 0;
      const start = new Date(qm < 3 ? fyYear + 1 : fyYear, qm, 1);
      return { start: start.toISOString().slice(0, 10), end: now.toISOString().slice(0, 10) };
    }
    case 'fy': {
      const fyYear = m >= 3 ? y : y - 1;
      const start = new Date(fyYear, 3, 1);
      return { start: start.toISOString().slice(0, 10), end: now.toISOString().slice(0, 10) };
    }
    default:
      return { start: '', end: '' };
  }
}

function exportCSV(data: PnlResponse) {
  const headers = ['Project', 'Booking Revenue', 'Lease Revenue', 'Maintenance Revenue', 'Total Revenue', 'Vendor Cost', 'RA Bill Cost', 'Total Cost', 'P&L', 'Margin %'];
  const rows = data.projects.map((p) => [
    p.projectName,
    (Number(p.bookingRevenue) / 100).toFixed(2),
    (Number(p.leaseRevenue) / 100).toFixed(2),
    (Number(p.maintenanceRevenue) / 100).toFixed(2),
    (Number(p.totalRevenue) / 100).toFixed(2),
    (Number(p.vendorCost) / 100).toFixed(2),
    (Number(p.raBillCost) / 100).toFixed(2),
    (Number(p.totalCost) / 100).toFixed(2),
    (Number(p.pnl) / 100).toFixed(2),
    p.marginPercent,
  ]);

  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `project-pnl-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ProjectPnlPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const [data, setData] = useState<PnlResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [preset, setPreset] = useState<DatePreset>('fy');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [expandedProject, setExpandedProject] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const range = preset === 'custom'
        ? { start: customStart, end: customEnd }
        : getDateRange(preset);

      const params = new URLSearchParams();
      if (projectId) params.set('projectId', projectId);
      if (range.start) params.set('startDate', range.start);
      if (range.end) params.set('endDate', range.end);

      const res = await fetch(`/api/finance/project-pnl?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch P&L data');
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, [projectId, preset, customStart, customEnd]);

  useEffect(() => {
    if (preset === 'custom' && (!customStart || !customEnd)) return;
    fetchData();
  }, [fetchData, preset, customStart, customEnd]);

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Project P&L Statement" description="Revenue, costs, and profitability per project" />
        <div className="rounded-lg border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30 p-6 text-center">
          <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          <Button variant="outline" className="mt-3" onClick={fetchData}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (!data || data.projects.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Project P&L Statement" description="Revenue, costs, and profitability per project" />
        <EmptyState
          icon={<BarChart3 className="h-8 w-8 text-muted-foreground" />}
          message="No financial data found"
          description="Financial data will appear here once bookings, invoices, or bills are recorded."
        />
      </div>
    );
  }

  const summary = data.summary;
  const pnlValue = Number(summary.pnl);
  const marginValue = parseFloat(summary.marginPercent);

  const chartData: ChartRow[] = data.projects.map((p) => ({
    name: p.projectName.length > 20 ? p.projectName.slice(0, 18) + '…' : p.projectName,
    revenue: Number(p.totalRevenue),
    cost: Number(p.totalCost),
  }));

  const allCategories = new Map<string, number>();
  for (const proj of data.projects) {
    for (const cc of proj.categoryCosts) {
      allCategories.set(cc.category, (allCategories.get(cc.category) ?? 0) + Number(cc.amount));
    }
  }
  const categorySorted = Array.from(allCategories.entries()).sort((a, b) => b[1] - a[1]);

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Project P&L Statement"
        description="Revenue, costs, and profitability per project"
        action={
          <Button variant="outline" onClick={() => data && exportCSV(data)}>
            <Download className="mr-2 h-4 w-4" />Export CSV
          </Button>
        }
      />

      {/* Date range filter */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ['month', 'This Month'],
            ['quarter', 'This Quarter'],
            ['fy', 'This FY'],
            ['custom', 'Custom'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setPreset(key)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              preset === key
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-background hover:bg-accent'
            }`}
          >
            {label}
          </button>
        ))}
        {preset === 'custom' && (
          <div className="flex items-center gap-2 ml-2">
            <input
              type="date"
              className="rounded-md border px-2 py-1.5 text-sm bg-background"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
            />
            <span className="text-muted-foreground text-sm">to</span>
            <input
              type="date"
              className="rounded-md border px-2 py-1.5 text-sm bg-background"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
            />
          </div>
        )}
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="group relative overflow-hidden rounded-xl border bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
          <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-emerald-500 to-teal-500" />
          <div className="pl-3">
            <p className="text-[13px] font-medium text-muted-foreground flex items-center gap-1.5">
              <IndianRupee className="h-3.5 w-3.5" /> Total Revenue
            </p>
            <p className="mt-2 text-3xl font-bold tabular-nums tracking-tight">
              {formatINR(Number(summary.totalRevenue))}
            </p>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-xl border bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
          <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-amber-500 to-orange-500" />
          <div className="pl-3">
            <p className="text-[13px] font-medium text-muted-foreground flex items-center gap-1.5">
              <ArrowUpDown className="h-3.5 w-3.5" /> Total Cost
            </p>
            <p className="mt-2 text-3xl font-bold tabular-nums tracking-tight">
              {formatINR(Number(summary.totalCost))}
            </p>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-xl border bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
          <div className={`absolute left-0 top-0 h-full w-1 bg-gradient-to-b ${pnlValue >= 0 ? 'from-emerald-500 to-green-500' : 'from-red-500 to-rose-500'}`} />
          <div className="pl-3">
            <p className="text-[13px] font-medium text-muted-foreground flex items-center gap-1.5">
              {pnlValue >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
              Net P&L
            </p>
            <p className={`mt-2 text-3xl font-bold tabular-nums tracking-tight ${pnlValue >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              {formatINR(Math.abs(pnlValue))}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {pnlValue >= 0 ? 'Profit' : 'Loss'}
            </p>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-xl border bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
          <div className={`absolute left-0 top-0 h-full w-1 bg-gradient-to-b ${marginValue >= 0 ? 'from-blue-500 to-indigo-500' : 'from-red-500 to-rose-500'}`} />
          <div className="pl-3">
            <p className="text-[13px] font-medium text-muted-foreground flex items-center gap-1.5">
              <PieChart className="h-3.5 w-3.5" /> Margin %
            </p>
            <p className={`mt-2 text-3xl font-bold tabular-nums tracking-tight ${marginValue >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
              {summary.marginPercent}%
            </p>
          </div>
        </div>
      </div>

      {/* Revenue vs Cost Chart */}
      {chartData.length > 0 && (
        <div className="rounded-xl border bg-card p-5">
          <h3 className="text-base font-medium">Revenue vs Cost by Project</h3>
          <p className="text-xs text-muted-foreground mt-1">Comparison across all projects</p>
          <div className="mt-4">
            <RechartsBar data={chartData} />
          </div>
        </div>
      )}

      {/* Project-wise table */}
      <div className="rounded-xl border bg-card">
        <div className="p-5 border-b">
          <h3 className="text-base font-medium">Project-wise Breakdown</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-left p-3 font-medium">Project</th>
                <th className="text-right p-3 font-medium">Revenue</th>
                <th className="text-right p-3 font-medium">Cost</th>
                <th className="text-right p-3 font-medium">P&L</th>
                <th className="text-right p-3 font-medium">Margin</th>
                <th className="text-center p-3 font-medium">Details</th>
              </tr>
            </thead>
            <tbody>
              {data.projects.map((p) => (
                <>
                  <tr key={p.projectId} className="border-b hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-medium">{p.projectName}</td>
                    <td className="p-3 text-right tabular-nums">{formatINR(Number(p.totalRevenue))}</td>
                    <td className="p-3 text-right tabular-nums">{formatINR(Number(p.totalCost))}</td>
                    <td className={`p-3 text-right tabular-nums font-medium ${Number(p.pnl) >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {Number(p.pnl) >= 0 ? '+' : ''}{formatINR(Number(p.pnl))}
                    </td>
                    <td className="p-3 text-right">
                      <StatusBadge status={Number(p.marginPercent) >= 20 ? 'ACTIVE' : Number(p.marginPercent) >= 0 ? 'PENDING' : 'CANCELLED'} />
                      <span className="ml-2 text-xs tabular-nums">{p.marginPercent}%</span>
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => setExpandedProject(expandedProject === p.projectId ? null : p.projectId)}
                        className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 underline"
                      >
                        {expandedProject === p.projectId ? 'Hide' : 'View'}
                      </button>
                    </td>
                  </tr>
                  {expandedProject === p.projectId && (
                    <tr key={`${p.projectId}-details`} className="bg-muted/20">
                      <td colSpan={6} className="p-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Revenue Breakdown</h4>
                            <div className="space-y-1 text-sm">
                              <div className="flex justify-between"><span>Bookings</span><span className="tabular-nums">{formatINR(Number(p.bookingRevenue))}</span></div>
                              <div className="flex justify-between"><span>Lease Income</span><span className="tabular-nums">{formatINR(Number(p.leaseRevenue))}</span></div>
                              <div className="flex justify-between"><span>Maintenance</span><span className="tabular-nums">{formatINR(Number(p.maintenanceRevenue))}</span></div>
                            </div>
                          </div>
                          <div>
                            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Cost Breakdown</h4>
                            <div className="space-y-1 text-sm">
                              <div className="flex justify-between"><span>Vendor Invoices</span><span className="tabular-nums">{formatINR(Number(p.vendorCost))}</span></div>
                              <div className="flex justify-between"><span>RA Bills</span><span className="tabular-nums">{formatINR(Number(p.raBillCost))}</span></div>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Category-wise cost breakdown */}
      {categorySorted.length > 0 && (
        <div className="rounded-xl border bg-card">
          <div className="p-5 border-b">
            <h3 className="text-base font-medium">Category-wise Cost Breakdown</h3>
            <p className="text-xs text-muted-foreground mt-1">Vendor costs grouped by category across all projects</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-3 font-medium">Category</th>
                  <th className="text-right p-3 font-medium">Amount</th>
                  <th className="text-right p-3 font-medium">% of Total Cost</th>
                </tr>
              </thead>
              <tbody>
                {categorySorted.map(([category, amount]) => {
                  const totalCostNum = Number(summary.totalCost);
                  const pct = totalCostNum > 0 ? ((amount / totalCostNum) * 100).toFixed(1) : '0.0';
                  return (
                    <tr key={category} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="p-3 font-medium">{category.replace(/_/g, ' ')}</td>
                      <td className="p-3 text-right tabular-nums">{formatINR(amount)}</td>
                      <td className="p-3 text-right tabular-nums">{pct}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
