'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { useAuthStore } from '@/stores/auth-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatIST } from '@/utils/format-date';
import { ClipboardList, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { CreateDialog } from '@/components/shared/create-dialog';

interface AssignedUser {
  name: string;
}

interface SubTask {
  id: string;
  title: string;
  status: string;
  percentComplete: number;
}

interface ConstructionTask {
  id: string;
  title: string;
  stage: string;
  status: string;
  percentComplete: number;
  plannedStart: string | null;
  plannedEnd: string | null;
  actualStart: string | null;
  actualEnd: string | null;
  assignedTo: AssignedUser | null;
  subTasks: SubTask[];
}

const exportColumns = [
  { header: 'Title', accessor: 'title' },
  { header: 'Stage', accessor: 'stage' },
  { header: 'Status', accessor: 'status' },
  { header: 'Progress (%)', accessor: 'percentComplete', format: 'percent' },
  { header: 'Planned Start', accessor: 'plannedStart', format: 'date' },
  { header: 'Planned End', accessor: 'plannedEnd', format: 'date' },
  { header: 'Actual Start', accessor: 'actualStart', format: 'date' },
  { header: 'Actual End', accessor: 'actualEnd', format: 'date' },
  { header: 'Assigned To', accessor: (r: ConstructionTask) => r.assignedTo?.name || '' },
] satisfies ExportColumn<ConstructionTask>[];

export default function ConstructionTasksPage() {
  const { currentProjectId } = useProjectStore();
  const userId = useAuthStore((s) => s.user?.id);

  const tasksUrl = currentProjectId ? `/api/construction/tasks?projectId=${currentProjectId}&limit=50` : null;
  const { data: tasksResponse, isLoading: loading, error: swrError, mutate } = useSWRFetch<{ data: ConstructionTask[] }>(tasksUrl);
  const data = tasksResponse?.data ?? [];
  const error = swrError?.message ?? null;

  const createTaskAction = currentProjectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Add Task</Button>}
      title="Create Construction Task"
      description="Plan a construction activity or milestone"
      submitLabel="Create task"
      successMessage="Task created"
      endpoint="/api/construction/tasks"
      size="lg"
      onSuccess={() => mutate()}
      fields={[
        { name: 'title', label: 'Title', type: 'text', required: true, span: 2, placeholder: 'e.g. Tower A — Slab cast L5' },
        { name: 'description', label: 'Description', type: 'textarea', span: 2, rows: 2 },
        { name: 'stage', label: 'Stage', type: 'select', options: [
          { value: 'EXCAVATION', label: 'Excavation' },
          { value: 'FOUNDATION', label: 'Foundation' },
          { value: 'BASEMENT', label: 'Basement' },
          { value: 'SLAB', label: 'Slab' },
          { value: 'BRICKWORK', label: 'Brickwork' },
          { value: 'PLASTERING', label: 'Plastering' },
          { value: 'ELECTRICAL', label: 'Electrical' },
          { value: 'PLUMBING', label: 'Plumbing' },
          { value: 'INTERIOR_FINISHING', label: 'Interior Finishing' },
          { value: 'HANDOVER', label: 'Handover' },
        ] },
        { name: 'status', label: 'Status', type: 'select', defaultValue: 'NOT_STARTED', options: [
          { value: 'NOT_STARTED', label: 'Not Started' },
          { value: 'IN_PROGRESS', label: 'In Progress' },
          { value: 'COMPLETED', label: 'Completed' },
          { value: 'DELAYED', label: 'Delayed' },
          { value: 'ON_HOLD', label: 'On Hold' },
        ] },
        { name: 'plannedStart', label: 'Planned Start', type: 'date' },
        { name: 'plannedEnd', label: 'Planned End', type: 'date' },
        { name: 'estimatedDays', label: 'Estimated Days', type: 'number', min: '0' },
        { name: 'percentComplete', label: 'Progress (%)', type: 'number', defaultValue: 0, min: '0', max: '100' },
        { name: 'towerName', label: 'Tower', type: 'text', placeholder: 'Tower A' },
        { name: 'floorNumber', label: 'Floor', type: 'number' },
      ]}
      buildPayload={(form) => ({
        projectId: currentProjectId,
        ...(userId ? { createdById: userId } : {}),
        title: form.title,
        description: form.description || null,
        stage: form.stage || null,
        status: form.status || 'NOT_STARTED',
        plannedStart: form.plannedStart || null,
        plannedEnd: form.plannedEnd || null,
        estimatedDays: form.estimatedDays ? parseInt(form.estimatedDays, 10) : null,
        percentComplete: form.percentComplete ? parseFloat(form.percentComplete) : 0,
        towerName: form.towerName || null,
        floorNumber: form.floorNumber ? parseInt(form.floorNumber, 10) : null,
      })}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Construction Tasks" description="Manage and track construction activities" />
        <EmptyState
          icon={<ClipboardList className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view construction tasks."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Construction Tasks" description="Manage and track construction activities" action={createTaskAction} />
        <EmptyState
          icon={<ClipboardList className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load tasks"
          description={error}
          action={<Button onClick={() => mutate()}>Retry</Button>}
        />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Construction Tasks" description="Manage and track construction activities" action={createTaskAction} />
        <EmptyState
          icon={<ClipboardList className="h-8 w-8 text-muted-foreground" />}
          message="No construction tasks created"
          description="Create tasks to track construction activities, milestones, and progress."
          action={createTaskAction ?? undefined}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Construction Tasks"
        description="Manage and track construction activities"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={data} columns={exportColumns} filename="construction-tasks" />
            {createTaskAction}
          </div>
        }
      />
      <div className="rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium">Title</th>
                <th className="px-4 py-3 text-left font-medium">Stage</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-left font-medium">Progress</th>
                <th className="px-4 py-3 text-left font-medium">Planned Start</th>
                <th className="px-4 py-3 text-left font-medium">Planned End</th>
                <th className="px-4 py-3 text-left font-medium">Assigned To</th>
              </tr>
            </thead>
            <tbody>
              {data.map((t) => (
                <tr key={t.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{t.title}</td>
                  <td className="px-4 py-3">{t.stage}</td>
                  <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-20 rounded-full bg-muted">
                        <div
                          className="h-2 rounded-full bg-emerald-500"
                          style={{ width: `${Math.min(t.percentComplete, 100)}%` }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground">{t.percentComplete}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">{formatIST(t.plannedStart)}</td>
                  <td className="px-4 py-3">{formatIST(t.plannedEnd)}</td>
                  <td className="px-4 py-3">{t.assignedTo?.name || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
