'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/shared/stat-card';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { useProjectStore } from '@/stores/project-store';
import { formatINR } from '@/utils/format-currency';
import { AlertTriangle, Zap, Droplets, Fuel, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

const BarChart = dynamic(
  () => import('recharts').then((mod) => mod.BarChart),
  { ssr: false },
);
const Bar = dynamic(
  () => import('recharts').then((mod) => mod.Bar),
  { ssr: false },
);
const LineChart = dynamic(
  () => import('recharts').then((mod) => mod.LineChart),
  { ssr: false },
);
const Line = dynamic(
  () => import('recharts').then((mod) => mod.Line),
  { ssr: false },
);
const XAxis = dynamic(
  () => import('recharts').then((mod) => mod.XAxis),
  { ssr: false },
);
const YAxis = dynamic(
  () => import('recharts').then((mod) => mod.YAxis),
  { ssr: false },
);
const Tooltip = dynamic(
  () => import('recharts').then((mod) => mod.Tooltip),
  { ssr: false },
);
const ResponsiveContainer = dynamic(
  () => import('recharts').then((mod) => mod.ResponsiveContainer),
  { ssr: false },
);
const CartesianGrid = dynamic(
  () => import('recharts').then((mod) => mod.CartesianGrid),
  { ssr: false },
);
const Legend = dynamic(
  () => import('recharts').then((mod) => mod.Legend),
  { ssr: false },
);

interface TrendEntry {
  month: string;
  electricity: number;
  water: number;
  dgHours: number;
  dgCost: number;
}

interface EnergyData {
  month: number;
  year: number;
  electricity: { total: number; byMeter: { meterId: string; meterNumber: string; location: string | null; consumption: number }[] };
  water: { total: number; byMeter: { meterId: string; meterNumber: string; location: string | null; consumption: number }[] };
  dg: { totalHours: number; totalFuel: number; totalCost: number; municipalHours: number };
  costPerUnit: number;
  unitCount: number;
  trend: TrendEntry[];
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function EnergyDashboardPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const energyUrl = projectId
    ? `/api/utilities/energy?${new URLSearchParams({ projectId, month: String(selectedMonth), year: String(selectedYear) })}`
    : null;
  const { data, isLoading: loading, error: fetchError, mutate } = useSWRFetch<EnergyData>(energyUrl);
  const error = fetchError?.message ?? null;

  function prevMonth() {
    if (selectedMonth === 1) {
      setSelectedMonth(12);
      setSelectedYear((y) => y - 1);
    } else {
      setSelectedMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (selectedMonth === 12) {
      setSelectedMonth(1);
      setSelectedYear((y) => y + 1);
    } else {
      setSelectedMonth((m) => m + 1);
    }
  }

  if (!projectId) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view energy data."
        />
      </div>
    );
  }

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Energy Dashboard" description="Electricity, DG, and water consumption overview" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-muted-foreground" />}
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
        title="Energy Dashboard"
        description="Electricity, DG, and water consumption overview"
      />

      {/* Month selector */}
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={prevMonth}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm font-medium min-w-[140px] text-center">
          {MONTHS[selectedMonth - 1]} {selectedYear}
        </span>
        <Button variant="outline" size="sm" onClick={nextMonth}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Electricity"
          value={data?.electricity.total ?? 0}
          suffix=" kWh"
          accentColor="amber"
        />
        <StatCard
          label="Total Water"
          value={data?.water.total ?? 0}
          suffix=" kL"
          accentColor="blue"
        />
        <StatCard
          label="DG Running Hours"
          value={data?.dg.totalHours ?? 0}
          suffix=" hrs"
          accentColor="red"
        />
        <StatCard
          label="Cost per Unit"
          value={0}
          prefix=""
          accentColor="green"
          description={data?.costPerUnit ? `${formatINR(data.costPerUnit)} across ${data.unitCount} units` : 'No occupied units'}
        />
      </div>

      {/* Charts */}
      {data && data.trend.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Electricity consumption trend */}
          <div className="rounded-xl border bg-card p-5">
            <h3 className="text-sm font-medium mb-4 flex items-center gap-2">
              <Zap className="h-4 w-4 text-amber-500" />
              Monthly Electricity Consumption (kWh)
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.trend}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="electricity" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Electricity (kWh)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* DG vs Municipal hours */}
          <div className="rounded-xl border bg-card p-5">
            <h3 className="text-sm font-medium mb-4 flex items-center gap-2">
              <Fuel className="h-4 w-4 text-red-500" />
              DG vs Municipal Power Hours
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.trend}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="dgHours" fill="#ef4444" radius={[4, 4, 0, 0]} name="DG Hours" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-sm bg-red-500" />
                <span className="text-muted-foreground">DG: {data.dg.totalHours} hrs</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-sm bg-emerald-500" />
                <span className="text-muted-foreground">Municipal: {data.dg.municipalHours} hrs</span>
              </div>
            </div>
          </div>

          {/* Water consumption trend */}
          <div className="rounded-xl border bg-card p-5">
            <h3 className="text-sm font-medium mb-4 flex items-center gap-2">
              <Droplets className="h-4 w-4 text-blue-500" />
              Water Consumption Trend (kL)
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.trend}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="water"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                    name="Water (kL)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Cost allocation */}
          <div className="rounded-xl border bg-card p-5">
            <h3 className="text-sm font-medium mb-4">Cost Allocation</h3>
            <div className="space-y-4">
              <div className="rounded-lg bg-muted/50 p-4">
                <p className="text-sm text-muted-foreground">DG Fuel Cost</p>
                <p className="text-2xl font-bold mt-1">{formatINR(data.dg.totalCost)}</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-4">
                <p className="text-sm text-muted-foreground">Fuel Consumed</p>
                <p className="text-2xl font-bold mt-1">{data.dg.totalFuel} litres</p>
              </div>
              {data.unitCount > 0 && data.costPerUnit > 0 && (
                <div className="rounded-lg bg-blue-50 dark:bg-blue-950/40 p-4 border border-blue-200 dark:border-blue-800">
                  <p className="text-sm text-blue-600 dark:text-blue-400">
                    Based on consumption, each unit should pay
                  </p>
                  <p className="text-2xl font-bold text-blue-700 dark:text-blue-300 mt-1">
                    {formatINR(data.costPerUnit)}
                  </p>
                  <p className="text-xs text-blue-500 mt-1">
                    Across {data.unitCount} occupied/booked units
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
