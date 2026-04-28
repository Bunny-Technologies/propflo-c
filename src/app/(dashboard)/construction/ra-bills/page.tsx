'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { useAuthStore } from '@/stores/auth-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatINR } from '@/utils/format-currency';
import { formatIST } from '@/utils/format-date';
import { Receipt, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { CreateDialog } from '@/components/shared/create-dialog';

interface ContractorOption {
  id: string;
  name: string;
  companyName: string | null;
}

interface RABillContractor {
  name: string;
  companyName: string | null;
}

interface RABillWorkOrder {
  workOrderNumber: string;
  scope: string | null;
}

interface RABillItem {
  id: string;
}

interface RABill {
  id: string;
  raBillNumber: string;
  status: string;
  grossAmount: string;
  retentionAmount: string;
  tdsAmount: string;
  netPayable: string;
  billPeriodStart: string | null;
  billPeriodEnd: string | null;
  contractor: RABillContractor;
  workOrder: RABillWorkOrder;
  items: RABillItem[];
}

const exportColumns = [
  { header: 'Bill No', accessor: 'raBillNumber' },
  { header: 'Contractor', accessor: (r: RABill) => r.contractor.name },
  { header: 'Company', accessor: (r: RABill) => r.contractor.companyName || '' },
  { header: 'Work Order', accessor: (r: RABill) => r.workOrder.workOrderNumber },
  { header: 'Scope', accessor: (r: RABill) => r.workOrder.scope || '' },
  { header: 'Period Start', accessor: 'billPeriodStart', format: 'date' },
  { header: 'Period End', accessor: 'billPeriodEnd', format: 'date' },
  { header: 'Gross Amount', accessor: 'grossAmount', format: 'currency' },
  { header: 'Retention', accessor: 'retentionAmount', format: 'currency' },
  { header: 'TDS', accessor: 'tdsAmount', format: 'currency' },
  { header: 'Net Payable', accessor: 'netPayable', format: 'currency' },
  { header: 'Status', accessor: 'status' },
] satisfies ExportColumn<RABill>[];

export default function RABillsPage() {
  const { currentProject } = useProjectStore();
  const userId = useAuthStore((s) => s.user?.id);
  const orgId = currentProject?.orgId;

  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<{ data: RABill[] }>('/api/construction/ra-bills');
  const data = response?.data ?? [];

  const { data: contractorsResponse } = useSWRFetch<{ data: ContractorOption[] }>(
    orgId ? `/api/construction/contractors?orgId=${orgId}&limit=100` : null,
  );
  const contractorOptions = (contractorsResponse?.data ?? []).map((c) => ({
    value: c.id,
    label: c.companyName ? `${c.name} (${c.companyName})` : c.name,
  }));

  const createRABillAction = userId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Add RA Bill</Button>}
      title="Create RA Bill"
      description="Raise a running account bill against a work order"
      submitLabel="Create bill"
      successMessage="RA bill created"
      endpoint="/api/construction/ra-bills"
      size="lg"
      onSuccess={() => mutate()}
      fields={[
        { name: 'contractorId', label: 'Contractor', type: 'select', required: true, options: contractorOptions },
        { name: 'workOrderId', label: 'Work Order ID', type: 'text', required: true, helperText: 'Paste the work order ID' },
        { name: 'billPeriodStart', label: 'Period Start', type: 'date', required: true },
        { name: 'billPeriodEnd', label: 'Period End', type: 'date', required: true },
        { name: 'grossAmount', label: 'Gross Amount (₹)', type: 'currency', required: true, helperText: 'Total work value before deductions' },
        { name: 'retentionPercent', label: 'Retention (%)', type: 'number', defaultValue: 5, step: '0.01', min: '0', max: '100' },
        { name: 'tdsPercent', label: 'TDS (%)', type: 'number', defaultValue: 1, step: '0.01', min: '0', max: '100' },
        { name: 'status', label: 'Status', type: 'select', defaultValue: 'DRAFT', options: [
          { value: 'DRAFT', label: 'Draft' },
          { value: 'SUBMITTED', label: 'Submitted' },
          { value: 'SITE_APPROVED', label: 'Site Approved' },
          { value: 'PM_APPROVED', label: 'PM Approved' },
          { value: 'FINANCE_APPROVED', label: 'Finance Approved' },
          { value: 'PAID', label: 'Paid' },
          { value: 'REJECTED', label: 'Rejected' },
        ] },
      ]}
      buildPayload={(form) => {
        const grossRupees = parseFloat(form.grossAmount || '0');
        const retentionPct = parseFloat(form.retentionPercent || '0');
        const tdsPct = parseFloat(form.tdsPercent || '0');
        const grossPaise = Math.round(grossRupees * 100);
        const retentionPaise = Math.round((grossPaise * retentionPct) / 100);
        const tdsPaise = Math.round((grossPaise * tdsPct) / 100);
        const netPaise = grossPaise - retentionPaise - tdsPaise;
        return {
          raBillNumber: `RA-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`,
          contractorId: form.contractorId,
          workOrderId: form.workOrderId,
          createdById: userId,
          status: form.status || 'DRAFT',
          billPeriodStart: form.billPeriodStart,
          billPeriodEnd: form.billPeriodEnd,
          grossAmount: grossPaise,
          retentionAmount: retentionPaise,
          tdsAmount: tdsPaise,
          netPayable: netPaise,
        };
      }}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="RA Bills" description="Running account bills for contractors" action={createRABillAction} />
        <EmptyState
          icon={<Receipt className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load RA bills"
          description={error?.message ?? 'Unknown error'}
          action={<Button onClick={() => mutate()}>Retry</Button>}
        />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="RA Bills" description="Running account bills for contractors" action={createRABillAction} />
        <EmptyState
          icon={<Receipt className="h-8 w-8 text-muted-foreground" />}
          message="No RA bills created"
          description="Create running account bills to track contractor payment milestones."
          action={createRABillAction ?? undefined}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="RA Bills"
        description="Running account bills for contractors"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={data} columns={exportColumns} filename="ra-bills" />
            {createRABillAction}
          </div>
        }
      />
      <div className="rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium">Bill No</th>
                <th className="px-4 py-3 text-left font-medium">Contractor</th>
                <th className="px-4 py-3 text-left font-medium">Work Order</th>
                <th className="px-4 py-3 text-left font-medium">Period</th>
                <th className="px-4 py-3 text-right font-medium">Gross Amt</th>
                <th className="px-4 py-3 text-right font-medium">Retention</th>
                <th className="px-4 py-3 text-right font-medium">TDS</th>
                <th className="px-4 py-3 text-right font-medium">Net Payable</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.map((b) => (
                <tr key={b.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium font-mono text-xs">{b.raBillNumber}</td>
                  <td className="px-4 py-3">
                    <div>{b.contractor.name}</div>
                    {b.contractor.companyName && (
                      <div className="text-xs text-muted-foreground">{b.contractor.companyName}</div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-mono text-xs">{b.workOrder.workOrderNumber}</div>
                    {b.workOrder.scope && (
                      <div className="text-xs text-muted-foreground truncate max-w-[150px]">{b.workOrder.scope}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatIST(b.billPeriodStart)} — {formatIST(b.billPeriodEnd)}
                  </td>
                  <td className="px-4 py-3 text-right">{formatINR(Number(b.grossAmount) / 100)}</td>
                  <td className="px-4 py-3 text-right">{formatINR(Number(b.retentionAmount) / 100)}</td>
                  <td className="px-4 py-3 text-right">{formatINR(Number(b.tdsAmount) / 100)}</td>
                  <td className="px-4 py-3 text-right font-medium">{formatINR(Number(b.netPayable) / 100)}</td>
                  <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
