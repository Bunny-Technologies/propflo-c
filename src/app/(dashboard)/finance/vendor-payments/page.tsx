'use client';

import { useState } from 'react';
import { useProjectStore } from '@/stores/project-store';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatINR } from '@/utils/format-currency';
import { formatIST } from '@/utils/format-date';
import { Button } from '@/components/ui/button';
import { Plus, CreditCard, RefreshCw } from 'lucide-react';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { CreateDialog } from '@/components/shared/create-dialog';

interface VendorOption {
  id: string;
  name: string;
  companyName: string | null;
}

const vendorPaymentExportColumns = [
  { header: 'Invoice Number', accessor: 'invoiceNumber' },
  { header: 'Vendor', accessor: (r) => r.vendor?.companyName ?? r.vendor?.name ?? '' },
  { header: 'PO Number', accessor: (r) => r.po?.poNumber ?? '' },
  { header: 'Invoice Date', accessor: 'invoiceDate', format: 'date' },
  { header: 'Due Date', accessor: (r) => r.dueDate ?? '', format: 'date' },
  { header: 'Amount', accessor: 'amount', format: 'currency' },
  { header: 'GST', accessor: 'gstAmount', format: 'currency' },
  { header: 'TDS', accessor: 'tdsAmount', format: 'currency' },
  { header: 'Net Payable', accessor: 'netPayable', format: 'currency' },
  { header: 'Status', accessor: 'status' },
] satisfies ExportColumn<VendorPayment>[];

interface VendorPayment {
  id: string;
  invoiceNumber: string;
  status: string;
  invoiceDate: string;
  dueDate: string | null;
  amount: string;
  gstAmount: string;
  tdsAmount: string;
  netPayable: string;
  vendor: { name: string; companyName: string | null };
  po: { poNumber: string } | null;
}

interface VendorPaymentsResponse {
  data: VendorPayment[];
  pagination?: { page: number; limit: number; total: number; totalPages: number };
}

export default function VendorPaymentsPage() {
  const { currentProject, currentProjectId } = useProjectStore();
  const orgId = currentProject?.orgId ?? null;
  const [page, setPage] = useState(1);

  const url = currentProjectId
    ? `/api/finance/vendor-payments?projectId=${currentProjectId}&page=${page}&limit=20`
    : null;
  const { data: response, isLoading: loading, error: fetchError, mutate } = useSWRFetch<VendorPaymentsResponse>(url);
  const payments = response?.data ?? [];
  const pagination = response?.pagination ?? null;

  const vendorsUrl = orgId ? `/api/procurement/vendors?orgId=${orgId}&limit=200` : null;
  const { data: vendorsResponse } = useSWRFetch<{ data: VendorOption[] }>(vendorsUrl);
  const vendorOptions = (vendorsResponse?.data ?? []).map((v) => ({
    value: v.id,
    label: v.companyName ?? v.name,
  }));

  const createInvoiceAction = currentProjectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />New Payment</Button>}
      title="Record Vendor Invoice"
      description="Capture a vendor invoice with GST and TDS for payment processing"
      submitLabel="Record invoice"
      successMessage="Vendor invoice recorded"
      endpoint="/api/finance/vendor-payments"
      onSuccess={() => mutate()}
      size="lg"
      fields={[
        { name: 'invoiceNumber', label: 'Invoice Number', type: 'text', required: true, placeholder: 'INV-2026-0001' },
        vendorOptions.length > 0
          ? { name: 'vendorId', label: 'Vendor', type: 'select', required: true, options: vendorOptions }
          : { name: 'vendorId', label: 'Vendor ID', type: 'text', required: true, placeholder: 'Vendor ID', helperText: 'TODO: vendor list could not be loaded; paste a vendor ID' },
        { name: 'invoiceDate', label: 'Invoice Date', type: 'date', required: true },
        { name: 'dueDate', label: 'Due Date', type: 'date', required: true },
        { name: 'amount', label: 'Invoice Amount (₹)', type: 'currency', required: true, helperText: 'Pre-tax invoice amount' },
        { name: 'gstAmount', label: 'GST Amount (₹)', type: 'currency' },
        { name: 'tdsAmount', label: 'TDS Amount (₹)', type: 'currency' },
        { name: 'remarks', label: 'Remarks', type: 'textarea', span: 2 },
      ]}
      buildPayload={(form) => {
        const amount = Math.round(parseFloat(form.amount || '0') * 100);
        const gst = Math.round(parseFloat(form.gstAmount || '0') * 100);
        const tds = Math.round(parseFloat(form.tdsAmount || '0') * 100);
        return {
          invoiceNumber: form.invoiceNumber.trim(),
          vendorId: form.vendorId,
          projectId: currentProjectId,
          invoiceDate: form.invoiceDate,
          dueDate: form.dueDate,
          amount,
          gstAmount: gst,
          tdsAmount: tds,
          netPayable: amount + gst - tds,
          remarks: form.remarks || null,
        };
      }}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Vendor Payments" description="Process and track vendor payment disbursements" />
        <EmptyState
          icon={<CreditCard className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view vendor payments."
        />
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Vendor Payments" description="Process and track vendor payment disbursements" />
        <EmptyState
          icon={<CreditCard className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load vendor payments"
          description={fetchError.message}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Vendor Payments"
        description="Process and track vendor payment disbursements"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={payments} columns={vendorPaymentExportColumns} filename="vendor-payments" />
            {createInvoiceAction}
          </div>
        }
      />
      {payments.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="h-8 w-8 text-muted-foreground" />}
          message="No vendor payments"
          description="Record vendor payments against invoices and purchase orders."
          action={createInvoiceAction ?? undefined}
        />
      ) : (
        <>
        <div className="rounded-lg border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50 border-b">
                <th className="text-left p-3 font-medium">Invoice No</th>
                <th className="text-left p-3 font-medium">Vendor</th>
                <th className="text-left p-3 font-medium">PO</th>
                <th className="text-left p-3 font-medium">Date</th>
                <th className="text-left p-3 font-medium">Due Date</th>
                <th className="text-right p-3 font-medium">Amount</th>
                <th className="text-right p-3 font-medium">GST</th>
                <th className="text-right p-3 font-medium">TDS</th>
                <th className="text-right p-3 font-medium">Net Payable</th>
                <th className="text-left p-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="p-3 font-medium font-mono">{p.invoiceNumber}</td>
                  <td className="p-3">{p.vendor?.companyName ?? p.vendor?.name ?? '—'}</td>
                  <td className="p-3 font-mono">{p.po?.poNumber ?? '—'}</td>
                  <td className="p-3">{formatIST(p.invoiceDate)}</td>
                  <td className="p-3">{formatIST(p.dueDate)}</td>
                  <td className="p-3 text-right tabular-nums">{formatINR(Number(p.amount))}</td>
                  <td className="p-3 text-right tabular-nums">{formatINR(Number(p.gstAmount))}</td>
                  <td className="p-3 text-right tabular-nums">{formatINR(Number(p.tdsAmount))}</td>
                  <td className="p-3 text-right tabular-nums font-medium">{formatINR(Number(p.netPayable))}</td>
                  <td className="p-3"><StatusBadge status={p.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              Showing {(pagination.page - 1) * pagination.limit + 1}–
              {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="rounded-md border px-3 py-1.5 hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <button
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                disabled={page >= pagination.totalPages}
                className="rounded-md border px-3 py-1.5 hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
        </>
      )}
    </div>
  );
}
