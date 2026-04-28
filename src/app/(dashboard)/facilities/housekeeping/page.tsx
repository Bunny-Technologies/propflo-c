'use client';

import { toast } from 'sonner';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { CreateDialog } from '@/components/shared/create-dialog';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { formatIST } from '@/utils/format-date';
import { Plus, Sparkles, AlertTriangle, RefreshCw } from 'lucide-react';

interface Completion {
  id: string;
  date: string;
  status: string;
  remarks: string | null;
  completedAt: string | null;
}

interface HousekeepingTask {
  id: string;
  area: string;
  taskName: string;
  frequency: string;
  shift: string | null;
  assignedTo: string | null;
  completions: Completion[];
}

const FREQUENCY_OPTIONS = [
  { value: 'DAILY', label: 'Daily' },
  { value: 'TWICE_DAILY', label: 'Twice Daily' },
  { value: 'WEEKLY', label: 'Weekly' },
  { value: 'MONTHLY', label: 'Monthly' },
];

const SHIFT_OPTIONS = [
  { value: 'MORNING', label: 'Morning' },
  { value: 'EVENING', label: 'Evening' },
];

export default function HousekeepingPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const today = new Date().toISOString().split('T')[0];

  const tasksUrl = projectId ? `/api/facilities/housekeeping?projectId=${projectId}&date=${today}&limit=100` : null;
  const { data: tasksResponse, isLoading: loading, error, mutate } = useSWRFetch<{ data: HousekeepingTask[] }>(tasksUrl);
  const tasks = tasksResponse?.data ?? [];

  const markCompletion = async (taskId: string, status: string) => {
    try {
      const res = await fetch(`/api/facilities/housekeeping/${taskId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: today, status }),
      });
      if (!res.ok) throw new Error('Failed to update');
      toast.success(`Task marked as ${status.toLowerCase().replace('_', ' ')}`);
      mutate();
    } catch {
      toast.error('Failed to update task status');
    }
  };

  const grouped = tasks.reduce<Record<string, HousekeepingTask[]>>((acc, t) => {
    (acc[t.area] = acc[t.area] || []).push(t);
    return acc;
  }, {});

  const completedCount = tasks.filter((t) => t.completions[0]?.status === 'COMPLETED').length;
  const compliance = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const housekeepingExportColumns: ExportColumn<HousekeepingTask>[] = [
    { header: 'Area', accessor: 'area' },
    { header: 'Task Name', accessor: 'taskName' },
    { header: 'Frequency', accessor: 'frequency' },
    { header: 'Shift', accessor: (r) => r.shift || '' },
    { header: 'Assigned To', accessor: (r) => r.assignedTo || '' },
    { header: 'Status', accessor: (r) => r.completions[0]?.status || 'PENDING' },
  ];

  const createTaskAction = projectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Add Task</Button>}
      title="Add Housekeeping Task"
      description="Configure a recurring housekeeping task"
      submitLabel="Create task"
      successMessage="Housekeeping task added"
      endpoint="/api/facilities/housekeeping"
      onSuccess={() => mutate()}
      fields={[
        { name: 'area', label: 'Area', type: 'text', required: true, placeholder: 'e.g. Lobby, Tower A common areas' },
        { name: 'taskName', label: 'Task Name', type: 'text', required: true, placeholder: 'e.g. Sweep and mop' },
        { name: 'frequency', label: 'Frequency', type: 'select', required: true, options: FREQUENCY_OPTIONS, defaultValue: 'DAILY' },
        { name: 'shift', label: 'Shift', type: 'select', options: SHIFT_OPTIONS, placeholder: 'Any shift' },
        { name: 'assignedTo', label: 'Assigned To', type: 'text', placeholder: 'Staff name', span: 2 },
      ]}
      buildPayload={(form) => ({
        projectId,
        area: form.area,
        taskName: form.taskName,
        frequency: form.frequency,
        shift: form.shift || null,
        assignedTo: form.assignedTo || null,
      })}
    />
  ) : null;

  if (!projectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Housekeeping Checklist" description="Daily housekeeping tasks and compliance" />
        <EmptyState
          icon={<Sparkles className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to view housekeeping tasks."
        />
      </div>
    );
  }

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Housekeeping Checklist" description="Daily housekeeping tasks and compliance" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-red-500" />}
          message="Failed to load housekeeping tasks"
          description={error.message}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Housekeeping Checklist"
        description="Daily housekeeping tasks and compliance"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={tasks} columns={housekeepingExportColumns} filename="housekeeping-tasks" />
            {createTaskAction}
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-lg border bg-white p-4 dark:bg-gray-800">
          <p className="text-sm text-gray-500">Today&apos;s Date</p>
          <p className="text-lg font-semibold">{formatIST(new Date())}</p>
        </div>
        <div className="rounded-lg border bg-white p-4 dark:bg-gray-800">
          <p className="text-sm text-gray-500">Tasks Completed</p>
          <p className="text-lg font-semibold">{completedCount} / {tasks.length}</p>
        </div>
        <div className="rounded-lg border bg-white p-4 dark:bg-gray-800">
          <p className="text-sm text-gray-500">Compliance Score</p>
          <p className={`text-lg font-semibold ${compliance >= 95 ? 'text-green-600' : compliance >= 80 ? 'text-yellow-600' : 'text-red-600'}`}>{compliance}%</p>
          <div className="mt-1 h-2 w-full rounded-full bg-gray-200">
            <div className={`h-2 rounded-full ${compliance >= 95 ? 'bg-green-500' : compliance >= 80 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${compliance}%` }} />
          </div>
        </div>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="h-8 w-8 text-muted-foreground" />}
          message="No housekeeping tasks configured"
          description="Add recurring housekeeping tasks to track daily operations."
          action={createTaskAction ?? undefined}
        />
      ) : (
        Object.entries(grouped).map(([area, areaTasks]) => (
          <div key={area} className="rounded-lg border bg-white dark:bg-gray-800">
            <div className="border-b px-4 py-3">
              <h3 className="font-semibold">{area}</h3>
            </div>
            <div className="divide-y">
              {areaTasks.map((task) => {
                const completion = task.completions[0];
                const status = completion?.status || 'PENDING';
                return (
                  <div key={task.id} className="flex items-center justify-between px-4 py-3">
                    <div>
                      <p className="font-medium">{task.taskName}</p>
                      <p className="text-sm text-gray-500">
                        {task.frequency} {task.shift ? `· ${task.shift}` : ''} {task.assignedTo ? `· ${task.assignedTo}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {status === 'COMPLETED' ? (
                        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">Completed</span>
                      ) : status === 'SKIPPED' ? (
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">Skipped</span>
                      ) : status === 'ISSUE_FOUND' ? (
                        <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">Issue Found</span>
                      ) : (
                        <>
                          <button onClick={() => markCompletion(task.id, 'COMPLETED')} className="rounded bg-green-100 px-3 py-1 text-xs font-medium text-green-700 hover:bg-green-200">✓ Done</button>
                          <button onClick={() => markCompletion(task.id, 'SKIPPED')} className="rounded bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 hover:bg-gray-200">Skip</button>
                          <button onClick={() => markCompletion(task.id, 'ISSUE_FOUND')} className="rounded bg-red-100 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-200">Issue</button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
