'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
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

const APPROVAL_STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'SUBMITTED', label: 'Submitted' },
  { value: 'IN_REVIEW', label: 'In Review' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'EXPIRED', label: 'Expired' },
];

interface Approval {
  id: string;
  authority: string;
  applicationType: string;
  referenceNumber: string | null;
  status: string;
  submittedDate: string | null;
  approvedDate: string | null;
  expiryDate: string | null;
  remarks: string | null;
}

export default function ApprovalsPage() {
  const { currentProjectId } = useProjectStore();

  const url = currentProjectId ? `/api/legal/approvals?projectId=${currentProjectId}` : null;
  const { data: response, isLoading: loading, error: fetchError, mutate } = useSWRFetch<{ data: Approval[] }>(url);
  const data = response?.data ?? [];
  const error = fetchError?.message ?? null;

  const createApprovalAction = currentProjectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />New Approval</Button>}
      title="Track New Approval"
      description="Record an application with a regulatory authority"
      submitLabel="Add approval"
      successMessage="Approval recorded"
      endpoint="/api/legal/approvals"
      onSuccess={() => mutate()}
      size="lg"
      fields={[
        { name: 'authority', label: 'Authority', type: 'text', required: true, placeholder: 'e.g. RERA, GHMC, HMDA' },
        { name: 'applicationType', label: 'Application Type', type: 'text', required: true, placeholder: 'e.g. Project Registration, Building Plan' },
        { name: 'applicationNumber', label: 'Application Number', type: 'text', placeholder: 'Reference number' },
        { name: 'status', label: 'Status', type: 'select', defaultValue: 'PENDING', options: APPROVAL_STATUS_OPTIONS },
        { name: 'submittedDate', label: 'Submitted Date', type: 'date' },
        { name: 'approvedDate', label: 'Approved Date', type: 'date' },
        { name: 'expiryDate', label: 'Expiry Date', type: 'date' },
        { name: 'documentUrl', label: 'Document URL', type: 'text', span: 2, placeholder: 'https://…' },
        { name: 'remarks', label: 'Remarks', type: 'textarea', span: 2 },
      ]}
      buildPayload={(form) => ({
        projectId: currentProjectId,
        authority: form.authority.trim(),
        applicationType: form.applicationType.trim(),
        applicationNumber: form.applicationNumber || null,
        status: form.status || 'PENDING',
        submittedDate: form.submittedDate || null,
        approvedDate: form.approvedDate || null,
        expiryDate: form.expiryDate || null,
        documentUrl: form.documentUrl || null,
        remarks: form.remarks || null,
      })}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Approvals" description="Track regulatory and government approvals" />
        <EmptyState
          icon={<ClipboardList className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view approvals."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Approvals" description="Track regulatory and government approvals" />
        <EmptyState
          icon={<ClipboardList className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load approvals"
          description={error}
          action={<Button onClick={() => mutate()}>Retry</Button>}
        />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader
          title="Approvals"
          description="Track regulatory and government approvals"
          action={createApprovalAction}
        />
        <EmptyState
          icon={<ClipboardList className="h-8 w-8 text-muted-foreground" />}
          message="No approvals recorded"
          description="Start tracking RERA, environmental, and building approvals for your projects."
          action={createApprovalAction ?? undefined}
        />
      </div>
    );
  }

  const exportColumns = [
    { header: 'Authority', accessor: 'authority' },
    { header: 'Type', accessor: 'applicationType' },
    { header: 'Reference No', accessor: (r: Approval) => r.referenceNumber || '' },
    { header: 'Status', accessor: 'status' },
    { header: 'Submitted', accessor: 'submittedDate', format: 'date' },
    { header: 'Approved', accessor: 'approvedDate', format: 'date' },
    { header: 'Expiry', accessor: 'expiryDate', format: 'date' },
  ] satisfies ExportColumn<Approval>[];

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Approvals"
        description="Track regulatory and government approvals"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={data} columns={exportColumns} filename="approvals" />
            {createApprovalAction}
          </div>
        }
      />
      <div className="rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium">Authority</th>
                <th className="px-4 py-3 text-left font-medium">Type</th>
                <th className="px-4 py-3 text-left font-medium">Ref No</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-left font-medium">Submitted</th>
                <th className="px-4 py-3 text-left font-medium">Approved</th>
                <th className="px-4 py-3 text-left font-medium">Expiry</th>
              </tr>
            </thead>
            <tbody>
              {data.map((a) => (
                <tr key={a.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{a.authority}</td>
                  <td className="px-4 py-3">{a.applicationType}</td>
                  <td className="px-4 py-3">{a.referenceNumber || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                  <td className="px-4 py-3">{formatIST(a.submittedDate)}</td>
                  <td className="px-4 py-3">{formatIST(a.approvedDate)}</td>
                  <td className="px-4 py-3">{formatIST(a.expiryDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
