'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { useAuthStore } from '@/stores/auth-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { formatIST } from '@/utils/format-date';
import { Button } from '@/components/ui/button';
import { Plus, Truck, RefreshCw } from 'lucide-react';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { CreateDialog } from '@/components/shared/create-dialog';

const UNIT_OPTIONS = [
  { value: 'BAGS', label: 'Bags' },
  { value: 'KG', label: 'Kilograms (kg)' },
  { value: 'TONNES', label: 'Tonnes' },
  { value: 'PIECES', label: 'Pieces (pcs)' },
  { value: 'METERS', label: 'Meters' },
  { value: 'CUBIC_METERS', label: 'Cubic meters (cum)' },
  { value: 'LITRES', label: 'Litres' },
  { value: 'BOXES', label: 'Boxes' },
];

interface MaterialIssue {
  id: string;
  issueNumber: string;
  materialName: string;
  quantity: number;
  unit: string;
  issuedTo: string;
  issueDate: string;
  purpose: string | null;
}

interface IssuesResponse {
  data: MaterialIssue[];
  pagination?: { page: number; limit: number; total: number; totalPages: number };
}

export default function MaterialIssuesPage() {
  const { currentProjectId } = useProjectStore();
  const userId = useAuthStore((s) => s.user?.id);

  const url = currentProjectId ? `/api/store/issues?projectId=${currentProjectId}` : null;
  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<IssuesResponse>(url);
  const issues = response?.data ?? [];

  const createIssueAction = currentProjectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />New Issue</Button>}
      title="New Material Issue"
      description="Issue materials from the store to a site or worker"
      submitLabel="Create issue"
      successMessage="Material issue recorded"
      endpoint="/api/store/issues"
      size="lg"
      disabled={!userId}
      onSuccess={() => mutate()}
      fields={[
        { name: 'materialName', label: 'Material', type: 'text', required: true, placeholder: 'e.g. Cement OPC 53 grade', span: 2 },
        { name: 'quantity', label: 'Quantity', type: 'number', required: true, step: '0.01', placeholder: 'e.g. 50' },
        { name: 'unit', label: 'Unit', type: 'select', required: true, options: UNIT_OPTIONS, defaultValue: 'BAGS' },
        { name: 'issuedTo', label: 'Issued To', type: 'text', required: true, placeholder: 'Worker, contractor or site name' },
        { name: 'workOrderId', label: 'Work Order ID', type: 'text', placeholder: 'Optional reference' },
        { name: 'remarks', label: 'Remarks', type: 'textarea', span: 2 },
      ]}
      buildPayload={(form) => ({
        projectId: currentProjectId,
        issuedById: userId,
        materialName: form.materialName,
        quantity: parseFloat(form.quantity || '0'),
        unit: form.unit,
        issuedTo: form.issuedTo,
        workOrderId: form.workOrderId || null,
        remarks: form.remarks || null,
      })}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Material Issues" description="Issue materials from store to site" />
        <EmptyState
          icon={<Truck className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view material issues."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Material Issues" description="Issue materials from store to site" />
        <EmptyState
          icon={<Truck className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load material issues"
          description={error.message}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  const issueExportColumns = [
    { header: 'Issue No', accessor: 'issueNumber' as const },
    { header: 'Material', accessor: 'materialName' as const },
    { header: 'Quantity', accessor: 'quantity' as const, format: 'number' as const },
    { header: 'Unit', accessor: 'unit' as const },
    { header: 'Issued To', accessor: 'issuedTo' as const },
    { header: 'Date', accessor: 'issueDate' as const, format: 'date' as const },
  ] satisfies ExportColumn<MaterialIssue>[];

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Material Issues"
        description="Issue materials from store to site"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={issues} columns={issueExportColumns} filename="material-issues" />
            {createIssueAction}
          </div>
        }
      />
      {issues.length === 0 ? (
        <EmptyState
          icon={<Truck className="h-8 w-8 text-muted-foreground" />}
          message="No material issues recorded"
          description="Issue materials from the store to track consumption on site."
          action={createIssueAction ?? undefined}
        />
      ) : (
        <div className="rounded-lg border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50 border-b">
                <th className="text-left p-3 font-medium">Issue No</th>
                <th className="text-left p-3 font-medium">Material</th>
                <th className="text-right p-3 font-medium">Qty</th>
                <th className="text-left p-3 font-medium">Unit</th>
                <th className="text-left p-3 font-medium">Issued To</th>
                <th className="text-left p-3 font-medium">Date</th>
                <th className="text-left p-3 font-medium">Purpose</th>
              </tr>
            </thead>
            <tbody>
              {issues.map((issue) => (
                <tr key={issue.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="p-3 font-medium font-mono">{issue.issueNumber}</td>
                  <td className="p-3">{issue.materialName}</td>
                  <td className="p-3 text-right tabular-nums">{issue.quantity}</td>
                  <td className="p-3">{issue.unit}</td>
                  <td className="p-3">{issue.issuedTo}</td>
                  <td className="p-3">{formatIST(issue.issueDate)}</td>
                  <td className="p-3 max-w-[200px] truncate">{issue.purpose ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
