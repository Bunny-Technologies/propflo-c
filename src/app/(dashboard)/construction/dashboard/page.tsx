'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { HardHat, ListChecks, AlertTriangle, ShieldAlert, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ConstructionStats {
  totalTasks: number;
  notStarted: number;
  inProgress: number;
  completed: number;
  delayed: number;
  completionPercent: number;
  totalSnags: number;
  openSnags: number;
  totalIncidents: number;
}

function StatCard({ label, value, icon, accent }: { label: string; value: string | number; icon: React.ReactNode; accent: string }) {
  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <div className="flex items-center gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${accent}`}>
          {icon}
        </div>
        <div>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</p>
          <p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p>
        </div>
      </div>
    </div>
  );
}

export default function ConstructionDashboardPage() {
  const { currentProjectId } = useProjectStore();

  const dashUrl = currentProjectId ? `/api/dashboard/construction?projectId=${currentProjectId}` : null;
  const { data: stats, isLoading: loading, error, mutate } = useSWRFetch<ConstructionStats>(dashUrl);

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Construction Dashboard" description="Overview of construction progress and key metrics" />
        <EmptyState
          icon={<HardHat className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view construction metrics."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Construction Dashboard" description="Overview of construction progress and key metrics" />
        <EmptyState
          icon={<HardHat className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load construction data"
          description={error?.message || 'Failed to load construction data'}
          action={<Button onClick={() => mutate()}>Retry</Button>}
        />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Construction Dashboard" description="Overview of construction progress and key metrics" />
        <EmptyState
          icon={<HardHat className="h-8 w-8 text-muted-foreground" />}
          message="No construction data yet"
          description="Construction metrics will appear here once tasks and progress reports are added."
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Construction Dashboard" description="Overview of construction progress and key metrics" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Tasks"
          value={stats.totalTasks}
          icon={<ListChecks className="h-5 w-5 text-blue-600" />}
          accent="bg-blue-50 dark:bg-blue-950"
        />
        <StatCard
          label="Completion"
          value={`${stats.completionPercent}%`}
          icon={<TrendingUp className="h-5 w-5 text-emerald-600" />}
          accent="bg-emerald-50 dark:bg-emerald-950"
        />
        <StatCard
          label="Open Snags"
          value={`${stats.openSnags} / ${stats.totalSnags}`}
          icon={<AlertTriangle className="h-5 w-5 text-amber-600" />}
          accent="bg-amber-50 dark:bg-amber-950"
        />
        <StatCard
          label="Safety Incidents"
          value={stats.totalIncidents}
          icon={<ShieldAlert className="h-5 w-5 text-red-600" />}
          accent="bg-red-50 dark:bg-red-950"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Not Started"
          value={stats.notStarted}
          icon={<ListChecks className="h-5 w-5 text-gray-500" />}
          accent="bg-gray-50 dark:bg-gray-900"
        />
        <StatCard
          label="In Progress"
          value={stats.inProgress}
          icon={<ListChecks className="h-5 w-5 text-amber-600" />}
          accent="bg-amber-50 dark:bg-amber-950"
        />
        <StatCard
          label="Completed"
          value={stats.completed}
          icon={<ListChecks className="h-5 w-5 text-emerald-600" />}
          accent="bg-emerald-50 dark:bg-emerald-950"
        />
        <StatCard
          label="Delayed"
          value={stats.delayed}
          icon={<ListChecks className="h-5 w-5 text-red-600" />}
          accent="bg-red-50 dark:bg-red-950"
        />
      </div>

      {stats.totalTasks > 0 && (
        <div className="rounded-xl border bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <h3 className="mb-4 text-sm font-medium text-gray-500 dark:text-gray-400">Task Progress</h3>
          <div className="h-3 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${stats.completionPercent}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            {stats.completed} of {stats.totalTasks} tasks completed
          </p>
        </div>
      )}
    </div>
  );
}
