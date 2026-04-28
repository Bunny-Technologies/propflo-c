'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatINR } from '@/utils/format-currency';
import { formatIST } from '@/utils/format-date';
import { Button } from '@/components/ui/button';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';

interface OverdueBill {
  id: string;
  billNumber: string;
  residentName: string;
  unitNumber: string;
  totalAmount: string;
  status: string;
  billMonth: number;
  billYear: number;
  dueDate: string;
}

interface DefaultersResponse {
  data: OverdueBill[];
  pagination?: { page: number; limit: number; total: number; totalPages: number };
}

function calcOverdueDays(dueDate: string): number {
  const due = new Date(dueDate);
  const now = new Date();
  const diff = now.getTime() - due.getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

export default function DefaultersPage() {
  const { currentProjectId } = useProjectStore();

  const defaultersUrl = currentProjectId
    ? `/api/billing/maintenance-bills?projectId=${currentProjectId}&status=OVERDUE&limit=50`
    : null;
  const { data: defaultersResponse, isLoading: loading, error, mutate } = useSWRFetch<DefaultersResponse>(defaultersUrl);
  const bills = defaultersResponse?.data || [];

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Defaulters" description="View residents with overdue maintenance payments" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view defaulters."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Defaulters" description="View residents with overdue maintenance payments" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load defaulters"
          description={error?.message || 'Failed to load defaulters'}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  const exportColumns = [
    { header: 'Unit', accessor: 'unitNumber' },
    { header: 'Resident', accessor: 'residentName' },
    { header: 'Bill No', accessor: 'billNumber' },
    { header: 'Amount', accessor: 'totalAmount', format: 'currency' },
    { header: 'Due Date', accessor: 'dueDate', format: 'date' },
    { header: 'Overdue Days', accessor: (r: OverdueBill) => String(calcOverdueDays(r.dueDate)) },
    { header: 'Status', accessor: 'status' },
  ] satisfies ExportColumn<OverdueBill>[];

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Defaulters"
        description="View residents with overdue maintenance payments"
        action={<ExportButton data={bills} columns={exportColumns} filename="defaulters" />}
      />
      {bills.length === 0 ? (
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-muted-foreground" />}
          message="No defaulters"
          description="Residents with overdue maintenance payments will be listed here."
        />
      ) : (
        <div className="rounded-lg border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50 border-b">
                <th className="text-left p-3 font-medium">Unit</th>
                <th className="text-left p-3 font-medium">Resident</th>
                <th className="text-left p-3 font-medium">Bill No</th>
                <th className="text-right p-3 font-medium">Amount</th>
                <th className="text-left p-3 font-medium">Due Date</th>
                <th className="text-right p-3 font-medium">Overdue Days</th>
                <th className="text-left p-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {bills.map((b) => {
                const overdueDays = calcOverdueDays(b.dueDate);
                return (
                  <tr key={b.id} className="border-b last:border-b-0 hover:bg-muted/30">
                    <td className="p-3 font-medium">{b.unitNumber}</td>
                    <td className="p-3">{b.residentName}</td>
                    <td className="p-3 font-mono">{b.billNumber}</td>
                    <td className="p-3 text-right tabular-nums font-medium">{formatINR(Number(b.totalAmount))}</td>
                    <td className="p-3">{formatIST(b.dueDate)}</td>
                    <td className="p-3 text-right tabular-nums">
                      <span className={overdueDays > 30 ? 'text-red-600 font-semibold' : 'text-amber-600 font-medium'}>
                        {overdueDays}
                      </span>
                    </td>
                    <td className="p-3"><StatusBadge status={b.status} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
