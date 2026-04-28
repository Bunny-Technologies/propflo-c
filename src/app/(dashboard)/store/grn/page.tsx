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
import { Plus, Package, RefreshCw } from 'lucide-react';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { CreateDialog } from '@/components/shared/create-dialog';

interface POOption {
  id: string;
  poNumber: string;
  vendor: { name: string } | null;
}

const grnExportColumns = [
  { header: 'GRN Number', accessor: 'grnNumber' },
  { header: 'PO Number', accessor: (r) => r.po?.poNumber ?? '' },
  { header: 'Vendor', accessor: (r) => r.po?.vendor?.name ?? '' },
  { header: 'Received Date', accessor: 'receivedDate', format: 'date' },
  { header: 'Quality Check', accessor: 'qualityCheckStatus' },
  { header: 'Items Count', accessor: (r) => r.items?.length ?? 0 },
] satisfies ExportColumn<GRN>[];

interface GRN {
  id: string;
  grnNumber: string;
  receivedDate: string;
  qualityCheckStatus: string;
  po: {
    poNumber: string;
    vendor: { name: string };
  } | null;
  items: unknown[];
}

interface GRNResponse {
  data: GRN[];
  pagination?: { page: number; limit: number; total: number; totalPages: number };
}

export default function GRNPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const userId = useAuthStore((s) => s.user?.id);

  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<GRNResponse>('/api/store/grn');
  const grns = response?.data ?? [];

  const poUrl = projectId ? `/api/procurement/purchase-orders?projectId=${projectId}&limit=200` : null;
  const { data: poResponse } = useSWRFetch<{ data: POOption[] }>(poUrl);
  const poOptions = (poResponse?.data ?? []).map((po) => ({
    value: po.id,
    label: po.vendor?.name ? `${po.poNumber} — ${po.vendor.name}` : po.poNumber,
  }));

  const createGRNAction = (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />New GRN</Button>}
      title="New Goods Received Note"
      description="Record a material receipt against a purchase order"
      submitLabel="Create GRN"
      successMessage="Goods received note created"
      endpoint="/api/store/grn"
      size="lg"
      disabled={!userId || poOptions.length === 0}
      onSuccess={() => mutate()}
      fields={[
        { name: 'poId', label: 'Purchase Order', type: 'select', required: true, options: poOptions, span: 2 },
        { name: 'receivedDate', label: 'Received Date', type: 'date', required: true, defaultValue: new Date().toISOString().split('T')[0] },
        { name: 'remarks', label: 'Remarks', type: 'textarea', span: 2, placeholder: 'Notes on receipt or quality check' },
      ]}
      buildPayload={(form) => ({
        poId: form.poId,
        receivedById: userId,
        receivedDate: form.receivedDate,
        remarks: form.remarks || null,
      })}
    />
  );

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Goods Received Notes" description="Record and manage material receipts" />
        <EmptyState
          icon={<Package className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load GRNs"
          description={error.message}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Goods Received Notes"
        description="Record and manage material receipts"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={grns} columns={grnExportColumns} filename="goods-received-notes" />
            {createGRNAction}
          </div>
        }
      />
      {grns.length === 0 ? (
        <EmptyState
          icon={<Package className="h-8 w-8 text-muted-foreground" />}
          message="No goods received notes"
          description="Record material receipts against purchase orders to update inventory."
          action={createGRNAction}
        />
      ) : (
        <div className="rounded-lg border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50 border-b">
                <th className="text-left p-3 font-medium">GRN Number</th>
                <th className="text-left p-3 font-medium">PO Number</th>
                <th className="text-left p-3 font-medium">Vendor</th>
                <th className="text-left p-3 font-medium">Received Date</th>
                <th className="text-left p-3 font-medium">Quality Check</th>
                <th className="text-right p-3 font-medium">Items</th>
              </tr>
            </thead>
            <tbody>
              {grns.map((g) => (
                <tr key={g.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="p-3 font-medium font-mono">{g.grnNumber}</td>
                  <td className="p-3 font-mono">{g.po?.poNumber ?? '—'}</td>
                  <td className="p-3">{g.po?.vendor?.name ?? '—'}</td>
                  <td className="p-3">{formatIST(g.receivedDate)}</td>
                  <td className="p-3"><StatusBadge status={g.qualityCheckStatus} /></td>
                  <td className="p-3 text-right tabular-nums">{g.items?.length ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
