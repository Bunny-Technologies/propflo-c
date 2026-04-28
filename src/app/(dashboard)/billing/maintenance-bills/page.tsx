'use client';

import { useState } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { TableFilters, useTableFilters, type FilterConfig } from '@/components/shared/table-filters';
import { Button } from '@/components/ui/button';
import { formatINR } from '@/utils/format-currency';
import { useProjectStore } from '@/stores/project-store';
import {
  Plus, Receipt, ChevronDown, ChevronRight, ChevronLeft, RefreshCw,
} from 'lucide-react';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { CreateDialog } from '@/components/shared/create-dialog';

interface BillLineItem {
  id: string;
  chargeHead: string;
  description: string | null;
  amount: string;
}

interface MaintenanceBill {
  id: string;
  billNumber: string;
  residentId: string;
  projectId: string;
  month: number;
  year: number;
  camCharge: string;
  corpusFund: string;
  sinkingFund: string;
  waterCharge: string;
  powerCharge: string;
  parkingCharge: string;
  clubCharge: string;
  nonOccupancyCharge: string;
  subtotal: string;
  penaltyAmount: string;
  interestAmount: string;
  totalAmount: string;
  paidAmount: string;
  status: string;
  dueDate: string;
  paidAt: string | null;
  resident: {
    name: string;
    unit: { unitNumber: string } | null;
  };
  lineItems: BillLineItem[];
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const MONTH_NAMES = [
  '', 'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const BILL_STATUSES = ['GENERATED', 'SENT', 'PAID', 'OVERDUE', 'PARTIALLY_PAID'];

const BILL_FILTERS: FilterConfig[] = [
  {
    key: 'status',
    label: 'Status',
    options: [
      { label: 'Generated', value: 'GENERATED' },
      { label: 'Sent', value: 'SENT' },
      { label: 'Paid', value: 'PAID' },
      { label: 'Partially Paid', value: 'PARTIALLY_PAID' },
      { label: 'Overdue', value: 'OVERDUE' },
    ],
  },
  {
    key: 'month',
    label: 'Month',
    options: MONTH_NAMES.slice(1).map((m, i) => ({ label: m, value: String(i + 1) })),
  },
];

export default function MaintenanceBillsPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { search, setSearch, filters: tableFilters, updateFilter, clearFilters, buildQueryString } = useTableFilters();

  const billsQs = buildQueryString();
  const billsUrl = projectId ? `/api/billing/maintenance-bills?projectId=${projectId}&page=${page}&limit=20&${billsQs}` : null;
  const { data: billsResponse, isLoading: loading, error: swrError, mutate } = useSWRFetch<{ data: MaintenanceBill[]; pagination: Pagination }>(billsUrl);
  const bills = billsResponse?.data ?? [];
  const pagination = billsResponse?.pagination ?? { page: 1, limit: 20, total: 0, totalPages: 0 };
  const error = swrError?.message ?? null;

  const exportColumns = [
    { header: 'Bill #', accessor: 'billNumber' },
    { header: 'Resident', accessor: (r: MaintenanceBill) => r.resident.name },
    { header: 'Unit', accessor: (r: MaintenanceBill) => r.resident.unit?.unitNumber ?? '' },
    { header: 'Period', accessor: (r: MaintenanceBill) => `${MONTH_NAMES[r.month]} ${r.year}` },
    { header: 'Subtotal', accessor: 'subtotal', format: 'currency' },
    { header: 'Penalty', accessor: 'penaltyAmount', format: 'currency' },
    { header: 'Interest', accessor: 'interestAmount', format: 'currency' },
    { header: 'Total', accessor: 'totalAmount', format: 'currency' },
    { header: 'Paid', accessor: 'paidAmount', format: 'currency' },
    { header: 'Status', accessor: 'status' },
    { header: 'Due Date', accessor: 'dueDate', format: 'date' },
  ] satisfies ExportColumn<MaintenanceBill>[];

  if (!projectId) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<Receipt className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to view maintenance bills."
        />
      </div>
    );
  }

  if (loading && bills.length === 0) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Maintenance Bills" description="Generate and manage monthly maintenance bills" />
        <EmptyState
          icon={<Receipt className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load maintenance bills"
          description={error}
          action={<Button variant="outline" onClick={() => { setPage(1); mutate(); }}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Maintenance Bills"
        description="Generate and manage monthly maintenance bills"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={bills} columns={exportColumns} filename="maintenance-bills" />
            {projectId && (
              <CreateDialog
                trigger={<Button><Plus className="mr-2 h-4 w-4" />Generate Bills</Button>}
                title="Generate Maintenance Bills"
                description="Generate monthly bills for all active residents in this project."
                submitLabel="Generate"
                successMessage="Maintenance bills generated"
                endpoint="/api/billing/maintenance-bills/generate"
                onSuccess={() => mutate()}
                size="lg"
                fields={[
                  { name: 'month', label: 'Month', type: 'select', required: true,
                    defaultValue: String(new Date().getMonth() + 1),
                    options: MONTH_NAMES.slice(1).map((m, i) => ({ value: String(i + 1), label: m })),
                  },
                  { name: 'year', label: 'Year', type: 'number', required: true,
                    defaultValue: String(new Date().getFullYear()),
                    min: '2020', max: '2100',
                  },
                  { name: 'camCharge', label: 'CAM Charges (₹)', type: 'currency', helperText: 'Per resident' },
                  { name: 'corpusFund', label: 'Corpus Fund (₹)', type: 'currency' },
                  { name: 'sinkingFund', label: 'Sinking Fund (₹)', type: 'currency' },
                  { name: 'waterCharge', label: 'Water Charges (₹)', type: 'currency' },
                  { name: 'powerCharge', label: 'Power Backup (₹)', type: 'currency' },
                  { name: 'parkingCharge', label: 'Parking (₹)', type: 'currency' },
                  { name: 'clubCharge', label: 'Club House (₹)', type: 'currency' },
                  { name: 'nonOccupancyCharge', label: 'Non-Occupancy (₹)', type: 'currency' },
                ]}
                buildPayload={(form) => ({
                  projectId,
                  month: parseInt(form.month),
                  year: parseInt(form.year),
                  camCharge: Math.round(parseFloat(form.camCharge || '0') * 100),
                  corpusFund: Math.round(parseFloat(form.corpusFund || '0') * 100),
                  sinkingFund: Math.round(parseFloat(form.sinkingFund || '0') * 100),
                  waterCharge: Math.round(parseFloat(form.waterCharge || '0') * 100),
                  powerCharge: Math.round(parseFloat(form.powerCharge || '0') * 100),
                  parkingCharge: Math.round(parseFloat(form.parkingCharge || '0') * 100),
                  clubCharge: Math.round(parseFloat(form.clubCharge || '0') * 100),
                  nonOccupancyCharge: Math.round(parseFloat(form.nonOccupancyCharge || '0') * 100),
                })}
              />
            )}
          </div>
        }
      />

      <TableFilters
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search bills..."
        filters={BILL_FILTERS}
        activeFilters={tableFilters}
        onFilterChange={updateFilter}
        onClearFilters={clearFilters}
      />

      {/* Table */}
      {bills.length === 0 ? (
        <EmptyState
          icon={<Receipt className="h-8 w-8 text-muted-foreground" />}
          message="No maintenance bills generated"
          description="Generate monthly maintenance bills for residents based on configured rates."
        />
      ) : (
        <div className="rounded-lg border">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="w-8 p-3" />
                  <th className="p-3 text-left font-medium">Bill #</th>
                  <th className="p-3 text-left font-medium">Resident</th>
                  <th className="p-3 text-left font-medium">Unit</th>
                  <th className="p-3 text-left font-medium">Period</th>
                  <th className="p-3 text-right font-medium">Subtotal</th>
                  <th className="p-3 text-right font-medium">Penalty</th>
                  <th className="p-3 text-right font-medium">Interest</th>
                  <th className="p-3 text-right font-medium">Total</th>
                  <th className="p-3 text-left font-medium">Status</th>
                  <th className="p-3 text-left font-medium">Due Date</th>
                </tr>
              </thead>
              <tbody>
                {bills.map((bill) => {
                  const isExpanded = expandedId === bill.id;
                  return (
                    <BillRow
                      key={bill.id}
                      bill={bill}
                      isExpanded={isExpanded}
                      onToggle={() => setExpandedId(isExpanded ? null : bill.id)}
                    />
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t px-4 py-3">
              <p className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} bills)
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage(p => p + 1)}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function BillRow({
  bill,
  isExpanded,
  onToggle,
}: {
  bill: MaintenanceBill;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const penalty = BigInt(bill.penaltyAmount);
  const interest = BigInt(bill.interestAmount);
  const dueDateStr = new Date(bill.dueDate).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });

  return (
    <>
      <tr
        className="border-b cursor-pointer hover:bg-muted/30 transition-colors"
        onClick={onToggle}
      >
        <td className="p-3 text-center">
          {isExpanded
            ? <ChevronDown className="h-4 w-4 text-muted-foreground" />
            : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
        </td>
        <td className="p-3 font-mono text-xs">{bill.billNumber}</td>
        <td className="p-3 font-medium">{bill.resident.name}</td>
        <td className="p-3 text-muted-foreground">{bill.resident.unit?.unitNumber ?? '—'}</td>
        <td className="p-3 text-muted-foreground">{MONTH_NAMES[bill.month]} {bill.year}</td>
        <td className="p-3 text-right">{formatINR(BigInt(bill.subtotal))}</td>
        <td className="p-3 text-right">
          {penalty > BigInt(0) ? (
            <span className="text-amber-600">{formatINR(penalty)}</span>
          ) : '—'}
        </td>
        <td className="p-3 text-right">
          {interest > BigInt(0) ? (
            <span className="text-orange-600">{formatINR(interest)}</span>
          ) : '—'}
        </td>
        <td className="p-3 text-right font-semibold">{formatINR(BigInt(bill.totalAmount))}</td>
        <td className="p-3"><StatusBadge status={bill.status} /></td>
        <td className="p-3 text-muted-foreground">{dueDateStr}</td>
      </tr>

      {isExpanded && (
        <tr className="border-b bg-muted/10">
          <td colSpan={11} className="p-0">
            <div className="p-5 space-y-4">
              <h4 className="text-sm font-medium">Charge Breakdown</h4>

              {bill.lineItems.length > 0 ? (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="pb-2 text-left font-medium text-muted-foreground">Charge Head</th>
                      <th className="pb-2 text-left font-medium text-muted-foreground">Description</th>
                      <th className="pb-2 text-right font-medium text-muted-foreground">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bill.lineItems.map((li) => (
                      <tr key={li.id} className="border-b last:border-b-0">
                        <td className="py-2 font-medium">{li.chargeHead}</td>
                        <td className="py-2 text-muted-foreground">{li.description || '—'}</td>
                        <td className="py-2 text-right">{formatINR(BigInt(li.amount))}</td>
                      </tr>
                    ))}
                    <tr className="font-semibold">
                      <td className="pt-3" colSpan={2}>Total</td>
                      <td className="pt-3 text-right">{formatINR(BigInt(bill.totalAmount))}</td>
                    </tr>
                  </tbody>
                </table>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 text-sm">
                  {[
                    { label: 'CAM Charges', value: bill.camCharge },
                    { label: 'Corpus Fund', value: bill.corpusFund },
                    { label: 'Sinking Fund', value: bill.sinkingFund },
                    { label: 'Water Charges', value: bill.waterCharge },
                    { label: 'Power Backup', value: bill.powerCharge },
                    { label: 'Parking', value: bill.parkingCharge },
                    { label: 'Club House', value: bill.clubCharge },
                    { label: 'Non-Occupancy', value: bill.nonOccupancyCharge },
                  ]
                    .filter((ch) => BigInt(ch.value) > BigInt(0))
                    .map((ch) => (
                      <div key={ch.label} className="flex justify-between rounded-md border px-3 py-2">
                        <span className="text-muted-foreground">{ch.label}</span>
                        <span className="font-medium">{formatINR(BigInt(ch.value))}</span>
                      </div>
                    ))}
                </div>
              )}

              {/* Payment info */}
              <div className="grid gap-4 sm:grid-cols-3 text-sm border-t pt-4">
                <div>
                  <p className="text-muted-foreground">Paid Amount</p>
                  <p className="font-medium">{formatINR(BigInt(bill.paidAmount))}</p>
                </div>
                {bill.paidAt && (
                  <div>
                    <p className="text-muted-foreground">Paid At</p>
                    <p className="font-medium">
                      {new Date(bill.paidAt).toLocaleDateString('en-IN', {
                        day: '2-digit', month: 'short', year: 'numeric',
                      })}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-muted-foreground">Outstanding</p>
                  <p className="font-semibold text-red-600">
                    {formatINR(BigInt(bill.totalAmount) - BigInt(bill.paidAmount))}
                  </p>
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
