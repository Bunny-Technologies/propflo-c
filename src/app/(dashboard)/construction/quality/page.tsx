'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { useAuthStore } from '@/stores/auth-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatIST } from '@/utils/format-date';
import { Shield, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { CreateDialog } from '@/components/shared/create-dialog';

interface QualityInspection {
  id: string;
  inspectionType: string;
  inspectionDate: string;
  location: string | null;
  result: string;
  remarks: string | null;
  checklist: unknown;
}

interface QualityResponse {
  data: QualityInspection[];
}

export default function QualityInspectionsPage() {
  const { currentProjectId } = useProjectStore();
  const userId = useAuthStore((s) => s.user?.id);

  const url = currentProjectId ? `/api/construction/quality?projectId=${currentProjectId}` : null;
  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<QualityResponse>(url);
  const data = response?.data ?? [];

  const createInspectionAction = currentProjectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Record Inspection</Button>}
      title="Record Quality Inspection"
      description="Log a quality check, test or inspection result"
      submitLabel="Create inspection"
      successMessage="Inspection recorded"
      endpoint="/api/construction/quality"
      onSuccess={() => mutate()}
      fields={[
        { name: 'inspectionType', label: 'Inspection Type', type: 'text', required: true, placeholder: 'e.g. Concrete Cube Test' },
        { name: 'inspectionDate', label: 'Inspection Date', type: 'datetime-local', required: true },
        { name: 'result', label: 'Result', type: 'select', required: true, options: [
          { value: 'PASS', label: 'Pass' },
          { value: 'FAIL', label: 'Fail' },
          { value: 'CONDITIONAL_PASS', label: 'Conditional Pass' },
          { value: 'PENDING', label: 'Pending' },
        ] },
        { name: 'towerName', label: 'Tower', type: 'text', placeholder: 'Tower A' },
        { name: 'floor', label: 'Floor', type: 'number' },
        { name: 'remarks', label: 'Remarks', type: 'textarea', span: 2, rows: 3 },
        { name: 'certificateUrl', label: 'Certificate URL', type: 'text', span: 2, placeholder: 'https://…' },
      ]}
      buildPayload={(form) => ({
        projectId: currentProjectId,
        inspectedById: userId,
        inspectionType: form.inspectionType,
        inspectionDate: form.inspectionDate,
        result: form.result,
        towerName: form.towerName || null,
        floor: form.floor ? parseInt(form.floor, 10) : null,
        remarks: form.remarks || null,
        certificateUrl: form.certificateUrl || null,
      })}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Quality Inspections" description="Track quality checks and inspection results" />
        <EmptyState
          icon={<Shield className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view quality inspections."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Quality Inspections" description="Track quality checks and inspection results" action={createInspectionAction} />
        <EmptyState
          icon={<Shield className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load inspections"
          description={error.message}
          action={<Button onClick={() => mutate()}>Retry</Button>}
        />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Quality Inspections" description="Track quality checks and inspection results" action={createInspectionAction} />
        <EmptyState
          icon={<Shield className="h-8 w-8 text-muted-foreground" />}
          message="No inspections recorded"
          description="Schedule and record quality inspections for construction activities."
          action={createInspectionAction ?? undefined}
        />
      </div>
    );
  }

  const exportColumns = [
    { header: 'Type', accessor: 'inspectionType' as const },
    { header: 'Date', accessor: 'inspectionDate' as const, format: 'date' as const },
    { header: 'Location', accessor: ((r: QualityInspection) => r.location || '') },
    { header: 'Result', accessor: 'result' as const },
    { header: 'Remarks', accessor: ((r: QualityInspection) => r.remarks || '') },
  ] satisfies ExportColumn<QualityInspection>[];

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Quality Inspections"
        description="Track quality checks and inspection results"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={data} columns={exportColumns} filename="quality-inspections" />
            {createInspectionAction}
          </div>
        }
      />
      <div className="rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium">Type</th>
                <th className="px-4 py-3 text-left font-medium">Date</th>
                <th className="px-4 py-3 text-left font-medium">Location</th>
                <th className="px-4 py-3 text-left font-medium">Result</th>
                <th className="px-4 py-3 text-left font-medium">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {data.map((q) => (
                <tr key={q.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{q.inspectionType}</td>
                  <td className="px-4 py-3">{formatIST(q.inspectionDate)}</td>
                  <td className="px-4 py-3">{q.location || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={q.result} /></td>
                  <td className="px-4 py-3 max-w-[250px] truncate">{q.remarks || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
