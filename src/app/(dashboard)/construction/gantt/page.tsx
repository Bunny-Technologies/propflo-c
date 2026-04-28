'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import dynamic from 'next/dynamic';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { useProjectStore } from '@/stores/project-store';
import { BarChart3 } from 'lucide-react';

const GanttChart = dynamic(
  () => import('@/components/construction/gantt-chart').then(mod => ({ default: mod.GanttChart })),
  { ssr: false, loading: () => <PageSkeleton /> },
);

interface TaskData {
  id: string;
  title: string;
  status: string;
  plannedStart: string | null;
  plannedEnd: string | null;
  actualStart: string | null;
  actualEnd: string | null;
  percentComplete: number;
  dependsOnId: string | null;
  stage: string | null;
  assignedTo: { name: string } | null;
  dependsOn: { id: string; title: string } | null;
}

export default function GanttChartPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);

  const tasksUrl = projectId ? `/api/construction/tasks?projectId=${projectId}&limit=500` : null;
  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<{ data: TaskData[] }>(tasksUrl);
  const tasks = response?.data || [];

  if (loading) return <PageSkeleton />;

  const tasksWithDates = tasks.filter(t => t.plannedStart && t.plannedEnd);

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Gantt Chart"
        description="Visualize project schedule and task dependencies"
      />

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 dark:bg-red-950 dark:border-red-800 p-4 text-sm text-red-700 dark:text-red-300">
          {error.message || 'Failed to load tasks'}
        </div>
      )}

      {tasksWithDates.length === 0 ? (
        <EmptyState
          icon={<BarChart3 className="h-8 w-8 text-muted-foreground" />}
          message="No schedule data available"
          description="Add construction tasks with start and end dates to see the Gantt chart."
        />
      ) : (
        <GanttChart tasks={tasks} onTasksUpdated={() => mutate()} />
      )}
    </div>
  );
}
