'use client';

import { useState } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { StatusBadge } from '@/components/shared/status-badge';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { TableFilters, useTableFilters, type FilterConfig } from '@/components/shared/table-filters';
import { Button } from '@/components/ui/button';
import { useProjectStore } from '@/stores/project-store';
import { formatINR } from '@/utils/format-currency';
import { formatIST } from '@/utils/format-date';
import { Receipt, AlertTriangle, RefreshCw, Plus } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { CreateDialog } from '@/components/shared/create-dialog';

const INVOICE_STATUS_FILTERS: FilterConfig[] = [
  {
    key: 'status',
    label: 'Status',
    options: [
      { label: 'Draft', value: 'DRAFT' },
      { label: 'Sent', value: 'SENT' },
      { label: 'Paid', value: 'PAID' },
      { label: 'Partially Paid', value: 'PARTIALLY_PAID' },
      { label: 'Overdue', value: 'OVERDUE' },
      { label: 'Cancelled', value: 'CANCELLED' },
    ],
  },
];

interface InvoiceRow {
  id: string;
  invoiceNumber: string;
  month: number;
  year: number;
  rentAmount: string;
  camAmount: string;
  netPayable: string;
  dueDate: string;
  status: string;
  tenant: { companyName: string };
  lease: { leaseNumber: string };
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const MONTH_SHORT = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const exportColumns = [
  { header: 'Invoice #', accessor: 'invoiceNumber' },
  { header: 'Tenant', accessor: (r) => r.tenant.companyName },
  { header: 'Period', accessor: (r) => `${MONTH_SHORT[r.month]} ${r.year}` },
  { header: 'Rent', accessor: (r) => Number(r.rentAmount), format: 'currency' },
  { header: 'CAM', accessor: (r) => Number(r.camAmount), format: 'currency' },
  { header: 'Net Payable', accessor: (r) => Number(r.netPayable), format: 'currency' },
  { header: 'Due Date', accessor: 'dueDate', format: 'date' },
  { header: 'Status', accessor: 'status' },
] satisfies ExportColumn<InvoiceRow>[];

export default function LeaseInvoicesPage() {
  const currentProject = useProjectStore((s) => s.currentProject);
  const projectId = currentProject?.id ?? null;

  const [page, setPage] = useState(1);
  const { search, setSearch, filters, updateFilter, clearFilters, dateRange, setDateRange, buildQueryString } = useTableFilters();

  const qs = buildQueryString();
  const invoicesUrl = projectId ? `/api/leasing/invoices?page=${page}&limit=20&${qs}` : null;
  const { data: invoicesResponse, isLoading: loading, error: swrError, mutate } = useSWRFetch<{ data: InvoiceRow[]; pagination: Pagination }>(invoicesUrl);
  const invoices = invoicesResponse?.data ?? [];
  const pagination = invoicesResponse?.pagination ?? null;
  const error = swrError?.message ?? null;

  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  const monthOptions = MONTH_SHORT.slice(1).map((m, i) => ({ value: String(i + 1), label: m }));

  const generateInvoiceAction = projectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Generate Invoice</Button>}
      title="Generate Lease Invoices"
      description="Generate monthly invoices for all active leases in this project"
      submitLabel="Generate"
      endpoint="/api/leasing/invoices/generate"
      onSuccess={(created) => {
        const result = created as { generated?: number } | null;
        toast.success(`Generated ${result?.generated ?? 0} invoice(s)`);
        mutate();
      }}
      fields={[
        { name: 'month', label: 'Month', type: 'select', required: true, defaultValue: String(currentMonth), options: monthOptions },
        { name: 'year', label: 'Year', type: 'number', required: true, defaultValue: currentYear, min: '2000' },
      ]}
      buildPayload={(form) => ({
        projectId,
        month: parseInt(form.month, 10),
        year: parseInt(form.year, 10),
      })}
    />
  ) : null;

  if (!projectId) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<Receipt className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to view lease invoices."
        />
      </div>
    );
  }

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Lease Invoices" description="Generate and track lease rental invoices" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-red-500" />}
          message="Failed to load invoices"
          description={error}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Lease Invoices"
        description="Generate and track lease rental invoices"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={invoices} columns={exportColumns} filename="lease-invoices" />
            {generateInvoiceAction}
          </div>
        }
      />

      <TableFilters
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search invoices..."
        filters={INVOICE_STATUS_FILTERS}
        activeFilters={filters}
        onFilterChange={updateFilter}
        onClearFilters={clearFilters}
        showDateRange={true}
        dateRange={dateRange}
        onDateRangeChange={(from, to) => setDateRange({ from, to })}
      />

      {invoices.length === 0 ? (
        <EmptyState
          icon={<Receipt className="h-8 w-8 text-muted-foreground" />}
          message="No lease invoices"
          description="Invoices will be generated based on active lease agreements."
          action={generateInvoiceAction ?? undefined}
        />
      ) : (
        <>
          <div className="rounded-lg border">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-4 py-3 text-left font-medium">Invoice #</th>
                    <th className="px-4 py-3 text-left font-medium">Tenant</th>
                    <th className="px-4 py-3 text-left font-medium">Period</th>
                    <th className="px-4 py-3 text-right font-medium">Rent</th>
                    <th className="px-4 py-3 text-right font-medium">CAM</th>
                    <th className="px-4 py-3 text-right font-medium">Net Payable</th>
                    <th className="px-4 py-3 text-left font-medium">Due Date</th>
                    <th className="px-4 py-3 text-left font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="border-b last:border-b-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <Link href={`/leasing/invoices/${inv.id}`} className="font-mono text-xs text-blue-600 hover:underline">
                          {inv.invoiceNumber}
                        </Link>
                      </td>
                      <td className="px-4 py-3 font-medium">{inv.tenant.companyName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{MONTH_SHORT[inv.month]} {inv.year}</td>
                      <td className="px-4 py-3 text-right font-mono">{formatINR(Number(inv.rentAmount))}</td>
                      <td className="px-4 py-3 text-right font-mono">{formatINR(Number(inv.camAmount))}</td>
                      <td className="px-4 py-3 text-right font-mono font-semibold">{formatINR(Number(inv.netPayable))}</td>
                      <td className="px-4 py-3 text-muted-foreground">{formatIST(inv.dueDate)}</td>
                      <td className="px-4 py-3"><StatusBadge status={inv.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Showing {(pagination.page - 1) * pagination.limit + 1}–
                {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  Previous
                </Button>
                <Button variant="outline" size="sm" disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)}>
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
