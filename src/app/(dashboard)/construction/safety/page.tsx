'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { useAuthStore } from '@/stores/auth-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatIST } from '@/utils/format-date';
import { AlertTriangle, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { CreateDialog } from '@/components/shared/create-dialog';

interface SafetyIncident {
  id: string;
  incidentDate: string;
  severity: string;
  description: string;
  location: string | null;
  injuriesCount: number;
  actionTaken: string | null;
  isResolved: boolean;
  reportedBy: string | null;
}

interface SafetyResponse {
  data: SafetyIncident[];
}

const exportColumns = [
  { header: 'Date', accessor: 'incidentDate', format: 'date' },
  { header: 'Severity', accessor: 'severity' },
  { header: 'Description', accessor: 'description' },
  { header: 'Location', accessor: (r: SafetyIncident) => r.location || '' },
  { header: 'Injuries', accessor: 'injuriesCount', format: 'number' },
  { header: 'Action Taken', accessor: (r: SafetyIncident) => r.actionTaken || '' },
  { header: 'Resolved', accessor: (r: SafetyIncident) => r.isResolved ? 'Yes' : 'No' },
  { header: 'Reported By', accessor: (r: SafetyIncident) => r.reportedBy || '' },
] satisfies ExportColumn<SafetyIncident>[];

export default function SafetyIncidentsPage() {
  const { currentProjectId } = useProjectStore();
  const userId = useAuthStore((s) => s.user?.id);

  const url = currentProjectId ? `/api/construction/safety?projectId=${currentProjectId}` : null;
  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<SafetyResponse>(url);
  const data = response?.data ?? [];

  const createIncidentAction = currentProjectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Report Incident</Button>}
      title="Report Safety Incident"
      description="Log a near-miss, injury or other site safety event"
      submitLabel="Create incident"
      successMessage="Incident logged"
      endpoint="/api/construction/safety"
      size="lg"
      onSuccess={() => mutate()}
      fields={[
        { name: 'incidentDate', label: 'Incident Date', type: 'datetime-local', required: true },
        { name: 'severity', label: 'Severity', type: 'select', required: true, options: [
          { value: 'NEAR_MISS', label: 'Near Miss' },
          { value: 'MINOR', label: 'Minor' },
          { value: 'MAJOR', label: 'Major' },
          { value: 'FATAL', label: 'Fatal' },
        ] },
        { name: 'description', label: 'Description', type: 'textarea', required: true, span: 2, rows: 3 },
        { name: 'location', label: 'Location', type: 'text', placeholder: 'e.g. Tower A, Level 3' },
        { name: 'injuredPerson', label: 'Injured Person', type: 'text', placeholder: 'Name (if any)' },
        { name: 'rootCause', label: 'Root Cause', type: 'textarea', span: 2, rows: 2 },
        { name: 'correctiveAction', label: 'Corrective Action', type: 'textarea', span: 2, rows: 2 },
      ]}
      buildPayload={(form) => ({
        projectId: currentProjectId,
        reportedById: userId,
        incidentDate: form.incidentDate,
        severity: form.severity,
        description: form.description,
        location: form.location || null,
        injuredPerson: form.injuredPerson || null,
        rootCause: form.rootCause || null,
        correctiveAction: form.correctiveAction || null,
      })}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Safety Incidents" description="Report and track safety incidents on site" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view safety incidents."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Safety Incidents" description="Report and track safety incidents on site" action={createIncidentAction} />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load safety incidents"
          description={error.message}
          action={<Button onClick={() => mutate()}>Retry</Button>}
        />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Safety Incidents" description="Report and track safety incidents on site" action={createIncidentAction} />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-muted-foreground" />}
          message="No safety incidents reported"
          description="Report safety incidents to maintain site safety records and compliance."
          action={createIncidentAction ?? undefined}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Safety Incidents"
        description="Report and track safety incidents on site"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={data} columns={exportColumns} filename="safety-incidents" />
            {createIncidentAction}
          </div>
        }
      />
      <div className="rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium">Date</th>
                <th className="px-4 py-3 text-left font-medium">Severity</th>
                <th className="px-4 py-3 text-left font-medium">Description</th>
                <th className="px-4 py-3 text-left font-medium">Location</th>
                <th className="px-4 py-3 text-right font-medium">Injuries</th>
                <th className="px-4 py-3 text-left font-medium">Action Taken</th>
                <th className="px-4 py-3 text-center font-medium">Resolved</th>
              </tr>
            </thead>
            <tbody>
              {data.map((s) => (
                <tr key={s.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="px-4 py-3">{formatIST(s.incidentDate)}</td>
                  <td className="px-4 py-3"><StatusBadge status={s.severity} /></td>
                  <td className="px-4 py-3 max-w-[250px] truncate">{s.description}</td>
                  <td className="px-4 py-3">{s.location || '—'}</td>
                  <td className="px-4 py-3 text-right">{s.injuriesCount}</td>
                  <td className="px-4 py-3 max-w-[200px] truncate">{s.actionTaken || '—'}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-xs font-medium ${s.isResolved ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                      {s.isResolved ? '✓' : '✗'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
