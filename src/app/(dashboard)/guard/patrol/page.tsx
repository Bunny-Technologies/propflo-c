'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { useAuthStore } from '@/stores/auth-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatISTWithTime } from '@/utils/format-date';
import { Button } from '@/components/ui/button';
import { CreateDialog } from '@/components/shared/create-dialog';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { Shield, RefreshCw, Plus } from 'lucide-react';

const patrolExportColumns = [
  { header: 'Checkpoint', accessor: (r: PatrolLog) => r.checkpointId.slice(-6).toUpperCase() },
  { header: 'Guard', accessor: (r: PatrolLog) => r.guardId.slice(-6).toUpperCase() },
  { header: 'Scanned At', accessor: 'scannedAt', format: 'date' },
  { header: 'Latitude', accessor: (r: PatrolLog) => r.latitude != null ? String(r.latitude) : '' },
  { header: 'Longitude', accessor: (r: PatrolLog) => r.longitude != null ? String(r.longitude) : '' },
  { header: 'Remarks', accessor: (r: PatrolLog) => r.remarks || '' },
] satisfies ExportColumn<PatrolLog>[];

interface PatrolLog {
  id: string;
  guardId: string;
  checkpointId: string;
  scannedAt: string;
  remarks: string | null;
  latitude: number | null;
  longitude: number | null;
}

interface PatrolResponse {
  data: PatrolLog[];
  pagination?: { page: number; limit: number; total: number; totalPages: number };
}

export default function GuardPatrolPage() {
  const { currentProjectId } = useProjectStore();
  const userId = useAuthStore((s) => s.user?.id);

  const url = currentProjectId ? `/api/guard/patrol?projectId=${currentProjectId}&limit=50` : null;
  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<PatrolResponse>(url);
  const data = response?.data ?? [];

  const logScanAction = currentProjectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Log Scan</Button>}
      title="Log Patrol Scan"
      description="Record a checkpoint scan during a guard patrol"
      submitLabel="Save scan"
      successMessage="Patrol scan logged"
      endpoint="/api/guard/patrol/scan"
      onSuccess={() => mutate()}
      fields={[
        { name: 'guardId', label: 'Guard ID', type: 'text', required: true, placeholder: 'cuid of the guard user', defaultValue: userId ?? '', span: 2 },
        { name: 'checkpointId', label: 'Checkpoint ID', type: 'text', required: true, placeholder: 'cuid or QR code', span: 2 },
        { name: 'latitude', label: 'Latitude', type: 'number', step: 'any' },
        { name: 'longitude', label: 'Longitude', type: 'number', step: 'any' },
        { name: 'remarks', label: 'Remarks', type: 'textarea', span: 2, rows: 2, placeholder: 'Anything notable…' },
        { name: 'photoUrl', label: 'Photo URL', type: 'text', span: 2, placeholder: 'Optional uploaded image link' },
      ]}
      buildPayload={(form) => ({
        projectId: currentProjectId,
        guardId: form.guardId.trim(),
        checkpointId: form.checkpointId.trim(),
        latitude: form.latitude ? parseFloat(form.latitude) : null,
        longitude: form.longitude ? parseFloat(form.longitude) : null,
        remarks: form.remarks.trim() || null,
        photoUrl: form.photoUrl.trim() || null,
      })}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Guard Patrol" description="Track guard patrol routes and checkpoint scans" />
        <EmptyState
          icon={<Shield className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to view patrol logs."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Guard Patrol" description="Track guard patrol routes and checkpoint scans" action={logScanAction} />
        <EmptyState
          icon={<Shield className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load patrol logs"
          description={error.message}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Guard Patrol" description="Track guard patrol routes and checkpoint scans" action={logScanAction} />
        <EmptyState
          icon={<Shield className="h-8 w-8 text-muted-foreground" />}
          message="No patrol data"
          description="Set up patrol routes and checkpoints to monitor guard activity."
          action={logScanAction ?? undefined}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Guard Patrol"
        description={`${data.length} patrol scan${data.length !== 1 ? 's' : ''} recorded`}
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={data} columns={patrolExportColumns} filename="guard-patrol" />
            {logScanAction}
          </div>
        }
      />
      <div className="rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Checkpoint</th>
              <th className="px-4 py-3 text-left font-medium">Guard</th>
              <th className="px-4 py-3 text-left font-medium">Scanned At</th>
              <th className="px-4 py-3 text-left font-medium">Status</th>
              <th className="px-4 py-3 text-left font-medium">Location</th>
              <th className="px-4 py-3 text-left font-medium">Remarks</th>
            </tr>
          </thead>
          <tbody>
            {data.map((log) => (
              <tr key={log.id} className="border-t hover:bg-muted/30">
                <td className="px-4 py-3 font-medium">{log.checkpointId.slice(-6).toUpperCase()}</td>
                <td className="px-4 py-3">{log.guardId.slice(-6).toUpperCase()}</td>
                <td className="px-4 py-3">{formatISTWithTime(log.scannedAt)}</td>
                <td className="px-4 py-3"><StatusBadge status="COMPLETED" /></td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {log.latitude && log.longitude
                    ? `${log.latitude.toFixed(4)}, ${log.longitude.toFixed(4)}`
                    : '—'}
                </td>
                <td className="px-4 py-3">{log.remarks ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
