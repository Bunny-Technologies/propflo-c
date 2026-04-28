'use client';

import { useProjectStore } from '@/stores/project-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { formatINR } from '@/utils/format-currency';
import { ClipboardList, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { CreateDialog } from '@/components/shared/create-dialog';

interface BOQItem {
  id: string;
  activity: string;
  description: string | null;
  unit: string;
  quantity: number;
  materialRate: string;
  labourRate: string;
  totalRate: string;
  totalAmount: string;
}

export default function BOQPage() {
  const { currentProjectId } = useProjectStore();

  const url = currentProjectId ? `/api/design/boq?projectId=${currentProjectId}&limit=50` : null;
  const { data: response, isLoading: loading, error: fetchError, mutate } = useSWRFetch<{ data: BOQItem[] }>(url);
  const data = response?.data ?? [];
  const error = fetchError?.message ?? null;

  const createBOQAction = currentProjectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Add BOQ Item</Button>}
      title="Add BOQ Item"
      description="Capture activity-level material and labour rates"
      submitLabel="Create item"
      successMessage="BOQ item added"
      endpoint="/api/design/boq"
      onSuccess={() => mutate()}
      fields={[
        { name: 'activity', label: 'Activity', type: 'text', required: true, placeholder: 'e.g. RCC slab casting', span: 2 },
        { name: 'description', label: 'Description', type: 'textarea', span: 2, placeholder: 'Scope or specification' },
        { name: 'unit', label: 'Unit', type: 'text', required: true, placeholder: 'sqm, kg, cum…' },
        { name: 'quantity', label: 'Quantity', type: 'number', required: true, step: 'any' },
        { name: 'materialRate', label: 'Material Rate (₹)', type: 'currency', helperText: 'Per unit, in rupees' },
        { name: 'labourRate', label: 'Labour Rate (₹)', type: 'currency', helperText: 'Per unit, in rupees' },
        { name: 'overheadRate', label: 'Overhead Rate (₹)', type: 'currency' },
      ]}
      buildPayload={(form) => {
        const qty = parseFloat(form.quantity || '0');
        const mat = parseFloat(form.materialRate || '0');
        const lab = parseFloat(form.labourRate || '0');
        const oh = parseFloat(form.overheadRate || '0');
        const totalRate = mat + lab + oh;
        return {
          projectId: currentProjectId,
          activity: form.activity,
          description: form.description || null,
          unit: form.unit,
          quantity: qty,
          materialRate: Math.round(mat * 100),
          labourRate: Math.round(lab * 100),
          overheadRate: Math.round(oh * 100),
          totalRate: Math.round(totalRate * 100),
          totalAmount: Math.round(totalRate * qty * 100),
        };
      }}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Bill of Quantities" description="Manage BOQ items and cost estimates" />
        <EmptyState
          icon={<ClipboardList className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view BOQ items."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Bill of Quantities" description="Manage BOQ items and cost estimates" action={createBOQAction} />
        <EmptyState
          icon={<ClipboardList className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load BOQ items"
          description={error}
          action={<Button onClick={() => mutate()}>Retry</Button>}
        />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Bill of Quantities" description="Manage BOQ items and cost estimates" action={createBOQAction} />
        <EmptyState
          icon={<ClipboardList className="h-8 w-8 text-muted-foreground" />}
          message="No BOQ items defined"
          description="Create your bill of quantities to estimate project costs and materials."
          action={createBOQAction ?? undefined}
        />
      </div>
    );
  }

  const exportColumns = [
    { header: 'Activity', accessor: 'activity' as const },
    { header: 'Description', accessor: ((r: BOQItem) => r.description || '') },
    { header: 'Unit', accessor: 'unit' as const },
    { header: 'Quantity', accessor: 'quantity' as const, format: 'number' as const },
    { header: 'Material Rate', accessor: 'materialRate' as const, format: 'currency' as const },
    { header: 'Labour Rate', accessor: 'labourRate' as const, format: 'currency' as const },
    { header: 'Total Rate', accessor: 'totalRate' as const, format: 'currency' as const },
    { header: 'Total Amount', accessor: 'totalAmount' as const, format: 'currency' as const },
  ] satisfies ExportColumn<BOQItem>[];

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Bill of Quantities"
        description="Manage BOQ items and cost estimates"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={data} columns={exportColumns} filename="bill-of-quantities" />
            {createBOQAction}
          </div>
        }
      />
      <div className="rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium">Activity</th>
                <th className="px-4 py-3 text-left font-medium">Description</th>
                <th className="px-4 py-3 text-left font-medium">Unit</th>
                <th className="px-4 py-3 text-right font-medium">Qty</th>
                <th className="px-4 py-3 text-right font-medium">Material Rate</th>
                <th className="px-4 py-3 text-right font-medium">Labour Rate</th>
                <th className="px-4 py-3 text-right font-medium">Total Rate</th>
                <th className="px-4 py-3 text-right font-medium">Total Amount</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{item.activity}</td>
                  <td className="px-4 py-3 max-w-[200px] truncate">{item.description || '—'}</td>
                  <td className="px-4 py-3">{item.unit}</td>
                  <td className="px-4 py-3 text-right">{item.quantity}</td>
                  <td className="px-4 py-3 text-right">{formatINR(Number(item.materialRate) / 100)}</td>
                  <td className="px-4 py-3 text-right">{formatINR(Number(item.labourRate) / 100)}</td>
                  <td className="px-4 py-3 text-right">{formatINR(Number(item.totalRate) / 100)}</td>
                  <td className="px-4 py-3 text-right font-medium">{formatINR(Number(item.totalAmount) / 100)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
