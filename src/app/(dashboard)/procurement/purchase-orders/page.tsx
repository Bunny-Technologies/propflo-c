'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { useAuthStore } from '@/stores/auth-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { TableFilters, useTableFilters, type FilterConfig } from '@/components/shared/table-filters';
import { formatINR } from '@/utils/format-currency';
import { formatIST } from '@/utils/format-date';
import { Button } from '@/components/ui/button';
import { Plus, ShoppingCart, RefreshCw } from 'lucide-react';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { CreateDialog } from '@/components/shared/create-dialog';

interface VendorOption {
  id: string;
  name: string;
  companyName: string | null;
}

interface VendorsListResponse {
  data: VendorOption[];
}

const PO_STATUS_FILTERS: FilterConfig[] = [
  {
    key: 'status',
    label: 'Status',
    options: [
      { label: 'Draft', value: 'DRAFT' },
      { label: 'Pending Approval', value: 'PENDING_APPROVAL' },
      { label: 'Approved', value: 'APPROVED' },
      { label: 'Rejected', value: 'REJECTED' },
      { label: 'Partially Received', value: 'PARTIALLY_RECEIVED' },
      { label: 'Received', value: 'RECEIVED' },
      { label: 'Cancelled', value: 'CANCELLED' },
    ],
  },
];

const poExportColumns = [
  { header: 'PO Number', accessor: 'poNumber' },
  { header: 'Vendor', accessor: (r) => r.vendor?.companyName ?? r.vendor?.name ?? '' },
  { header: 'Status', accessor: 'status' },
  { header: 'Total', accessor: 'totalAmount', format: 'currency' },
  { header: 'GST', accessor: 'gstAmount', format: 'currency' },
  { header: 'Grand Total', accessor: 'grandTotal', format: 'currency' },
  { header: 'Delivery Date', accessor: (r) => r.deliveryDate ?? '', format: 'date' },
  { header: 'Created By', accessor: (r) => r.createdBy?.name ?? '' },
] satisfies ExportColumn<PurchaseOrder>[];

interface PurchaseOrder {
  id: string;
  poNumber: string;
  status: string;
  totalAmount: string;
  gstAmount: string;
  grandTotal: string;
  deliveryDate: string | null;
  vendor: { id: string; name: string; companyName: string | null };
  _count: { items: number };
  createdBy: { name: string } | null;
}

interface POResponse {
  data: PurchaseOrder[];
  pagination?: { page: number; limit: number; total: number; totalPages: number };
}

export default function PurchaseOrdersPage() {
  const { currentProjectId, currentProject } = useProjectStore();
  const userId = useAuthStore((s) => s.user?.id);
  const { search, setSearch, filters, updateFilter, clearFilters, buildQueryString } = useTableFilters();

  const poQs = buildQueryString();
  const poUrl = currentProjectId ? `/api/procurement/purchase-orders?projectId=${currentProjectId}&${poQs}` : null;
  const { data: poResponse, isLoading: loading, error: swrError, mutate } = useSWRFetch<POResponse>(poUrl);
  const orders = poResponse?.data ?? [];
  const error = swrError?.message ?? null;

  const vendorsUrl = currentProject?.orgId
    ? `/api/procurement/vendors?orgId=${currentProject.orgId}&limit=200`
    : null;
  const { data: vendorsResponse } = useSWRFetch<VendorsListResponse>(vendorsUrl);
  const vendorOptions = (vendorsResponse?.data ?? []).map((v) => ({
    value: v.id,
    label: v.companyName ? `${v.companyName} (${v.name})` : v.name,
  }));

  const canCreate = Boolean(currentProjectId);
  const createPOAction = canCreate ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />New Purchase Order</Button>}
      title="New Purchase Order"
      description="Create a draft PO. Add line items from the PO detail page after creation."
      submitLabel="Create PO"
      successMessage="Purchase order created"
      endpoint="/api/procurement/purchase-orders"
      onSuccess={() => mutate()}
      size="lg"
      fields={[
        {
          name: 'vendorId',
          label: 'Vendor',
          type: 'select',
          required: true,
          options: vendorOptions,
          placeholder: vendorOptions.length === 0 ? 'No vendors available — add one first' : 'Select vendor…',
          span: 2,
        },
        { name: 'deliveryDate', label: 'Delivery Date', type: 'date' },
        { name: 'paymentTerms', label: 'Payment Terms', type: 'text', placeholder: 'e.g. 30 days net' },
        { name: 'remarks', label: 'Remarks', type: 'textarea', span: 2, placeholder: 'Internal notes' },
      ]}
      validate={(form) => {
        if (!form.vendorId) return 'Vendor is required';
        return null;
      }}
      buildPayload={(form) => ({
        vendorId: form.vendorId,
        projectId: currentProjectId,
        createdById: userId,
        status: 'DRAFT',
        deliveryDate: form.deliveryDate || null,
        paymentTerms: form.paymentTerms || null,
        remarks: form.remarks || null,
      })}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Purchase Orders" description="Create and manage purchase orders" />
        <EmptyState
          icon={<ShoppingCart className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view purchase orders."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Purchase Orders" description="Create and manage purchase orders" />
        <EmptyState
          icon={<ShoppingCart className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load purchase orders"
          description={error}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Purchase Orders"
        description="Create and manage purchase orders"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={orders} columns={poExportColumns} filename="purchase-orders" />
            {createPOAction}
          </div>
        }
      />
      <TableFilters
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search purchase orders..."
        filters={PO_STATUS_FILTERS}
        activeFilters={filters}
        onFilterChange={updateFilter}
        onClearFilters={clearFilters}
      />

      {orders.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart className="h-8 w-8 text-muted-foreground" />}
          message="No purchase orders created"
          description="Create a purchase order to formalize material procurement from vendors."
          action={createPOAction ?? undefined}
        />
      ) : (
        <div className="rounded-lg border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50 border-b">
                <th className="text-left p-3 font-medium">PO Number</th>
                <th className="text-left p-3 font-medium">Vendor</th>
                <th className="text-left p-3 font-medium">Status</th>
                <th className="text-right p-3 font-medium">Total</th>
                <th className="text-right p-3 font-medium">GST</th>
                <th className="text-right p-3 font-medium">Grand Total</th>
                <th className="text-left p-3 font-medium">Delivery Date</th>
                <th className="text-left p-3 font-medium">Created By</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((po) => (
                <tr key={po.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="p-3 font-medium font-mono">{po.poNumber}</td>
                  <td className="p-3">{po.vendor?.companyName ?? po.vendor?.name ?? '—'}</td>
                  <td className="p-3"><StatusBadge status={po.status} /></td>
                  <td className="p-3 text-right tabular-nums">{formatINR(Number(po.totalAmount))}</td>
                  <td className="p-3 text-right tabular-nums">{formatINR(Number(po.gstAmount))}</td>
                  <td className="p-3 text-right tabular-nums font-medium">{formatINR(Number(po.grandTotal))}</td>
                  <td className="p-3">{formatIST(po.deliveryDate)}</td>
                  <td className="p-3">{po.createdBy?.name ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
