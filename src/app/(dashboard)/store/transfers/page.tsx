'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { useAuthStore } from '@/stores/auth-store';
import { PageHeader } from '@/components/shared/page-header';
import { formatIST } from '@/utils/format-date';
import { ArrowLeftRight, Package, Plus, RefreshCw, Warehouse } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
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
  purpose: string;
  status: string;
  issueDate: string;
  material?: { name: string; hsnCode: string };
}

interface TransfersResponse {
  data: MaterialIssue[];
}

const exportCols: ExportColumn<MaterialIssue>[] = [
  { header: 'Issue No.', accessor: 'issueNumber' },
  { header: 'Material', accessor: 'materialName' },
  { header: 'Quantity', accessor: 'quantity', format: 'number' },
  { header: 'Unit', accessor: 'unit' },
  { header: 'Issued To', accessor: 'issuedTo' },
  { header: 'Purpose', accessor: 'purpose' },
  { header: 'Status', accessor: 'status' },
  { header: 'Date', accessor: 'issueDate', format: 'date' },
];

export default function TransfersPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const currentProject = useProjectStore((s) => s.currentProject);
  const userId = useAuthStore((s) => s.user?.id);

  const url = projectId ? `/api/store/issues?projectId=${projectId}&limit=100` : null;
  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<TransfersResponse>(url);
  const issues = response?.data ?? [];

  const issued = issues.filter((i) => i.status === 'ISSUED').length;
  const returned = issues.filter((i) => i.status === 'RETURNED').length;

  const createTransferAction = projectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />New Transfer</Button>}
      title="New Material Transfer"
      description="Issue materials from store to a site or worker"
      submitLabel="Create transfer"
      successMessage="Material transfer recorded"
      endpoint="/api/store/issues"
      size="lg"
      disabled={!userId}
      onSuccess={() => mutate()}
      fields={[
        { name: 'materialName', label: 'Material', type: 'text', required: true, placeholder: 'e.g. TMT bars 12mm', span: 2 },
        { name: 'quantity', label: 'Quantity', type: 'number', required: true, step: '0.01' },
        { name: 'unit', label: 'Unit', type: 'select', required: true, options: UNIT_OPTIONS, defaultValue: 'BAGS' },
        { name: 'issuedTo', label: 'Issued To', type: 'text', required: true, placeholder: 'Worker, contractor or site' },
        { name: 'workOrderId', label: 'Work Order ID', type: 'text', placeholder: 'Optional reference' },
        { name: 'remarks', label: 'Remarks', type: 'textarea', span: 2 },
      ]}
      buildPayload={(form) => ({
        projectId,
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

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Material Transfers & Issues" description="Track material movement from store to site" />
        <EmptyState
          icon={<ArrowLeftRight className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load transfers"
          description={error.message}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Material Transfers & Issues"
        description={`Track material movement from store to site${currentProject ? ` for ${currentProject.name}` : ''}`}
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={issues} columns={exportCols} filename="material-transfers" />
            {createTransferAction}
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-900/30">
              <Package className="h-5 w-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{issues.length}</p>
              <p className="text-xs text-slate-500">Total Issues</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-900/30">
              <ArrowLeftRight className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-emerald-600">{issued}</p>
              <p className="text-xs text-slate-500">Issued to Site</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-900/30">
              <Warehouse className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-amber-600">{returned}</p>
              <p className="text-xs text-slate-500">Returned</p>
            </div>
          </div>
        </div>
      </div>

      {issues.length === 0 ? (
        <EmptyState
          icon={<ArrowLeftRight className="h-8 w-8 text-muted-foreground" />}
          message="No material transfers found"
          description="Material transfers will appear here as issues are tracked."
          action={createTransferAction ?? undefined}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Issue No.</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Material</th>
                <th className="px-4 py-3 text-right font-medium text-slate-500">Qty</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Issued To</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Purpose</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Status</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {issues.map((issue) => (
                <tr key={issue.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3 font-mono text-xs text-indigo-600">{issue.issueNumber}</td>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{issue.materialName}</td>
                  <td className="px-4 py-3 text-right text-slate-700 dark:text-slate-300">{issue.quantity} {issue.unit}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{issue.issuedTo}</td>
                  <td className="px-4 py-3 text-xs text-slate-500 max-w-[200px] truncate">{issue.purpose}</td>
                  <td className="px-4 py-3">
                    <span className={cn('inline-flex rounded-full px-2 py-0.5 text-xs font-medium',
                      issue.status === 'ISSUED' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                      issue.status === 'RETURNED' ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                      'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'
                    )}>{issue.status}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{formatIST(issue.issueDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
