'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { toast } from 'sonner';
import { formatIST } from '@/utils/format-date';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { CreateDialog } from '@/components/shared/create-dialog';
import { ExportButton } from '@/components/shared/export-button';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import type { ExportColumn } from '@/lib/export-utils';
import { Plus, Trees, AlertTriangle, RefreshCw } from 'lucide-react';

interface GardeningTask {
  id: string;
  zone: string;
  activity: string;
  frequency: string;
  assignedTo: string | null;
  nextDueDate: string | null;
}

const FREQUENCY_OPTIONS = [
  { value: 'DAILY', label: 'Daily' },
  { value: 'WEEKLY', label: 'Weekly' },
  { value: 'MONTHLY', label: 'Monthly' },
  { value: 'SEASONAL', label: 'Seasonal' },
];

export default function GardeningPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);

  const tasksUrl = projectId ? `/api/facilities/gardening?projectId=${projectId}&limit=100` : null;
  const { data: tasksResponse, isLoading: loading, error, mutate } = useSWRFetch<{ data: GardeningTask[] }>(tasksUrl);
  const tasks = tasksResponse?.data ?? [];

  const deleteTask = async (id: string) => {
    try {
      const res = await fetch(`/api/facilities/gardening/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete task');
      toast.success('Gardening task removed');
      mutate();
    } catch {
      toast.error('Failed to remove gardening task');
    }
  };

  const grouped = tasks.reduce<Record<string, GardeningTask[]>>((acc, t) => {
    (acc[t.zone] = acc[t.zone] || []).push(t);
    return acc;
  }, {});

  const freqLabel: Record<string, string> = { DAILY: 'Daily', WEEKLY: 'Weekly', MONTHLY: 'Monthly', SEASONAL: 'Seasonal' };

  const gardeningExportColumns: ExportColumn<GardeningTask>[] = [
    { header: 'Zone', accessor: 'zone' },
    { header: 'Activity', accessor: 'activity' },
    { header: 'Frequency', accessor: 'frequency' },
    { header: 'Assigned To', accessor: (r) => r.assignedTo || '' },
    { header: 'Next Due Date', accessor: 'nextDueDate', format: 'date' },
  ];

  const createTaskAction = projectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Add Task</Button>}
      title="Add Gardening Task"
      description="Schedule landscaping or gardening activity"
      submitLabel="Create task"
      successMessage="Gardening task added"
      endpoint="/api/facilities/gardening"
      onSuccess={() => mutate()}
      fields={[
        { name: 'zone', label: 'Zone', type: 'text', required: true, placeholder: 'e.g. Front Lawn, Tower B garden' },
        { name: 'activity', label: 'Activity', type: 'text', required: true, placeholder: 'e.g. Lawn mowing, hedge trimming' },
        { name: 'frequency', label: 'Frequency', type: 'select', required: true, options: FREQUENCY_OPTIONS, defaultValue: 'WEEKLY' },
        { name: 'assignedTo', label: 'Assigned To', type: 'text', placeholder: 'Gardener or vendor' },
        { name: 'nextDueDate', label: 'Next Due Date', type: 'date', span: 2 },
      ]}
      buildPayload={(form) => ({
        projectId,
        zone: form.zone,
        activity: form.activity,
        frequency: form.frequency,
        assignedTo: form.assignedTo || null,
        nextDueDate: form.nextDueDate ? new Date(form.nextDueDate).toISOString() : null,
      })}
    />
  ) : null;

  if (!projectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Gardening Schedule" description="Landscaping and gardening operations" />
        <EmptyState
          icon={<Trees className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to view gardening tasks."
        />
      </div>
    );
  }

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Gardening Schedule" description="Landscaping and gardening operations" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-red-500" />}
          message="Failed to load gardening tasks"
          description={error.message}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Gardening Schedule"
        description="Landscaping and gardening operations"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={tasks} columns={gardeningExportColumns} filename="gardening-tasks" />
            {createTaskAction}
          </div>
        }
      />

      {tasks.length === 0 ? (
        <EmptyState
          icon={<Trees className="h-8 w-8 text-muted-foreground" />}
          message="No gardening tasks configured"
          description="Schedule routine gardening activities by zone."
          action={createTaskAction ?? undefined}
        />
      ) : (
        Object.entries(grouped).map(([zone, zoneTasks]) => (
          <div key={zone} className="rounded-lg border bg-white dark:bg-gray-800">
            <div className="border-b px-4 py-3">
              <h3 className="font-semibold text-green-700">{zone}</h3>
            </div>
            <div className="divide-y">
              {zoneTasks.map((task) => (
                <div key={task.id} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="font-medium">{task.activity}</p>
                    <p className="text-sm text-gray-500">
                      {freqLabel[task.frequency] || task.frequency}
                      {task.assignedTo ? ` · ${task.assignedTo}` : ''}
                      {task.nextDueDate ? ` · Next: ${formatIST(task.nextDueDate)}` : ''}
                    </p>
                  </div>
                  <ConfirmDialog
                    trigger={<button className="text-sm text-red-500 hover:text-red-700">Remove</button>}
                    title="Remove gardening task"
                    description="This will permanently remove this gardening task. This action cannot be undone."
                    onConfirm={() => deleteTask(task.id)}
                    confirmText="Remove"
                    destructive
                  />
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
