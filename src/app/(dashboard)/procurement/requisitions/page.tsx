'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { useAuthStore } from '@/stores/auth-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatIST } from '@/utils/format-date';
import { Button } from '@/components/ui/button';
import { Plus, ClipboardList, RefreshCw } from 'lucide-react';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { CreateDialog } from '@/components/shared/create-dialog';

const PR_UNIT_OPTIONS = [
  { value: 'units', label: 'Units' },
  { value: 'nos', label: 'Nos' },
  { value: 'kg', label: 'Kg' },
  { value: 'tonnes', label: 'Tonnes' },
  { value: 'bags', label: 'Bags' },
  { value: 'cum', label: 'Cubic Metre' },
  { value: 'cft', label: 'CFT' },
  { value: 'sqft', label: 'SqFt' },
  { value: 'rmt', label: 'RMT' },
  { value: 'litre', label: 'Litre' },
];

function generatePRNumber(): string {
  const year = new Date().getFullYear();
  const seq = Math.floor(Math.random() * 9000) + 1000;
  return `PR-${year}-${seq}`;
}

const requisitionExportColumns = [
  { header: 'PR Number', accessor: 'prNumber' },
  { header: 'Status', accessor: 'status' },
  { header: 'Items Count', accessor: (r) => r.items?.length ?? 0 },
  { header: 'Remarks', accessor: (r) => r.remarks ?? '' },
  { header: 'Created', accessor: 'createdAt', format: 'date' },
] satisfies ExportColumn<Requisition>[];

interface RequisitionItem {
  materialName: string;
  quantity: number;
  unit: string;
}

interface Requisition {
  id: string;
  prNumber: string;
  status: string;
  remarks: string | null;
  createdAt: string;
  items: RequisitionItem[];
}

interface RequisitionsResponse {
  data: Requisition[];
  pagination?: { page: number; limit: number; total: number; totalPages: number };
}

export default function PurchaseRequisitionsPage() {
  const { currentProjectId } = useProjectStore();
  const userId = useAuthStore((s) => s.user?.id);

  const url = currentProjectId ? `/api/procurement/requisitions?projectId=${currentProjectId}` : null;
  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<RequisitionsResponse>(url);
  const requisitions = response?.data ?? [];

  const canCreate = Boolean(currentProjectId);
  const createRequisitionAction = canCreate ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />New Requisition</Button>}
      title="New Purchase Requisition"
      description="Raise a requisition for materials needed on this project"
      submitLabel="Create requisition"
      successMessage="Requisition raised"
      endpoint="/api/procurement/requisitions"
      onSuccess={() => mutate()}
      size="lg"
      fields={[
        { name: 'materialName', label: 'Material', type: 'text', required: true, placeholder: 'e.g. TMT Steel Bars 12mm', span: 2 },
        { name: 'quantity', label: 'Quantity', type: 'number', required: true, step: 'any', placeholder: '100' },
        { name: 'unit', label: 'Unit', type: 'select', required: true, options: PR_UNIT_OPTIONS, defaultValue: 'units' },
        { name: 'requiredBy', label: 'Required By', type: 'date' },
        { name: 'itemRemarks', label: 'Item Remarks', type: 'text', placeholder: 'Specifications, notes' },
        { name: 'remarks', label: 'Requisition Remarks', type: 'textarea', span: 2, placeholder: 'Reason or context for this PR' },
      ]}
      buildPayload={(form) => ({
        prNumber: generatePRNumber(),
        projectId: currentProjectId,
        requestedById: userId,
        remarks: form.remarks || null,
        items: [
          {
            materialName: form.materialName,
            quantity: parseFloat(form.quantity),
            unit: form.unit,
            requiredBy: form.requiredBy ? new Date(form.requiredBy).toISOString() : null,
            remarks: form.itemRemarks || null,
          },
        ],
      })}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Purchase Requisitions" description="Raise and manage purchase requisitions" />
        <EmptyState
          icon={<ClipboardList className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view requisitions."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Purchase Requisitions" description="Raise and manage purchase requisitions" />
        <EmptyState
          icon={<ClipboardList className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load requisitions"
          description={error.message}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Purchase Requisitions"
        description="Raise and manage purchase requisitions"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={requisitions} columns={requisitionExportColumns} filename="purchase-requisitions" />
            {createRequisitionAction}
          </div>
        }
      />
      {requisitions.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-8 w-8 text-muted-foreground" />}
          message="No purchase requisitions"
          description="Raise a purchase requisition to initiate material procurement."
          action={createRequisitionAction ?? undefined}
        />
      ) : (
        <div className="rounded-lg border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50 border-b">
                <th className="text-left p-3 font-medium">PR Number</th>
                <th className="text-left p-3 font-medium">Status</th>
                <th className="text-right p-3 font-medium">Items Count</th>
                <th className="text-left p-3 font-medium">Created</th>
              </tr>
            </thead>
            <tbody>
              {requisitions.map((r) => (
                <tr key={r.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="p-3 font-medium font-mono">{r.prNumber}</td>
                  <td className="p-3"><StatusBadge status={r.status} /></td>
                  <td className="p-3 text-right tabular-nums">{r.items?.length ?? 0}</td>
                  <td className="p-3">{formatIST(r.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
