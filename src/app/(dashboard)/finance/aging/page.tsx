'use client';

import { useState, useMemo } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { DataTable } from '@/components/shared/data-table';
import { StatCard } from '@/components/shared/stat-card';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { useProjectStore } from '@/stores/project-store';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { formatINR } from '@/utils/format-currency';
import { Clock, Download, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';

const agingExportColumns = [
  { header: 'Party Name', accessor: 'partyName' },
  { header: 'Total Due', accessor: 'totalDue', format: 'currency' },
  { header: '0-30 Days', accessor: 'bucket0_30', format: 'currency' },
  { header: '31-60 Days', accessor: 'bucket31_60', format: 'currency' },
  { header: '61-90 Days', accessor: 'bucket61_90', format: 'currency' },
  { header: '90+ Days', accessor: 'bucket90Plus', format: 'currency' },
] satisfies ExportColumn<AgingRow>[];

interface AgingRow {
  partyName: string;
  totalDue: string;
  bucket0_30: string;
  bucket31_60: string;
  bucket61_90: string;
  bucket90Plus: string;
}

interface AgingResponse {
  data: AgingRow[];
  totalOutstanding: string;
  totalOverdue: string;
}

type TabType = 'receivables' | 'payables';

function bucketCell(value: string, color: string) {
  const num = Number(value);
  if (num === 0) return <span className="text-muted-foreground tabular-nums">-</span>;
  return <span className={cn('tabular-nums font-medium', color)}>{formatINR(num)}</span>;
}

function exportToExcel(data: AgingRow[], type: TabType) {
  import('xlsx').then((XLSX) => {
    const rows = data.map((r) => ({
      'Party Name': r.partyName,
      'Total Due': Number(r.totalDue) / 100,
      '0-30 Days': Number(r.bucket0_30) / 100,
      '31-60 Days': Number(r.bucket31_60) / 100,
      '61-90 Days': Number(r.bucket61_90) / 100,
      '90+ Days': Number(r.bucket90Plus) / 100,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, type === 'receivables' ? 'Receivables' : 'Payables');
    XLSX.writeFile(wb, `aging-${type}-${new Date().toISOString().slice(0, 10)}.xlsx`);
  });
}

export default function AgingPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const [tab, setTab] = useState<TabType>('receivables');

  const url = projectId ? `/api/finance/aging?type=${tab}&projectId=${projectId}` : null;
  const { data: response, isLoading: loading, error: fetchError } = useSWRFetch<AgingResponse>(url);
  const data = response?.data ?? [];
  const totalOutstanding = response?.totalOutstanding ?? '0';
  const totalOverdue = response?.totalOverdue ?? '0';

  const columns: ColumnDef<AgingRow>[] = useMemo(
    () => [
      {
        accessorKey: 'partyName',
        header: 'Party Name',
        cell: ({ row }) => <span className="font-medium">{row.original.partyName}</span>,
      },
      {
        accessorKey: 'totalDue',
        header: 'Total Due',
        cell: ({ row }) => (
          <span className="font-semibold tabular-nums">{formatINR(Number(row.original.totalDue))}</span>
        ),
      },
      {
        accessorKey: 'bucket0_30',
        header: '0-30 Days',
        cell: ({ row }) => bucketCell(row.original.bucket0_30, 'text-emerald-700 dark:text-emerald-400'),
      },
      {
        accessorKey: 'bucket31_60',
        header: '31-60 Days',
        cell: ({ row }) => bucketCell(row.original.bucket31_60, 'text-amber-700 dark:text-amber-400'),
      },
      {
        accessorKey: 'bucket61_90',
        header: '61-90 Days',
        cell: ({ row }) => bucketCell(row.original.bucket61_90, 'text-orange-700 dark:text-orange-400'),
      },
      {
        accessorKey: 'bucket90Plus',
        header: '90+ Days',
        cell: ({ row }) => bucketCell(row.original.bucket90Plus, 'text-red-700 dark:text-red-400'),
      },
    ],
    [],
  );

  if (!projectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Aging Reports" description="Receivables and payables aging analysis" />
        <EmptyState
          icon={<Clock className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to view aging reports."
        />
      </div>
    );
  }

  if (loading) return <PageSkeleton />;

  if (fetchError) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Aging Reports" description="Receivables and payables aging analysis" />
        <div className="rounded-lg border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30 p-4 flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-red-600" />
          <p className="text-sm text-red-700 dark:text-red-400">{fetchError.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Aging Reports"
        description="Receivables and payables aging analysis"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={data} columns={agingExportColumns} filename={`aging-${tab}`} />
            <Button variant="outline" onClick={() => exportToExcel(data, tab)}>
              <Download className="mr-2 h-4 w-4" />
              Export to Excel
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        <StatCard
          label="Total Outstanding"
          value={Math.round(Number(totalOutstanding) / 100)}
          prefix="₹"
          accentColor="blue"
          description={tab === 'receivables' ? 'Amount due to you' : 'Amount you owe'}
        />
        <StatCard
          label="Total Overdue (>30 Days)"
          value={Math.round(Number(totalOverdue) / 100)}
          prefix="₹"
          accentColor="red"
          description="Amounts past 30-day aging"
        />
      </div>

      <div className="flex gap-1 rounded-lg bg-muted/50 p-1 w-fit">
        <button
          onClick={() => setTab('receivables')}
          className={cn(
            'rounded-md px-4 py-2 text-sm font-medium transition-colors',
            tab === 'receivables'
              ? 'bg-white shadow-sm text-foreground dark:bg-zinc-800'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          Receivables
        </button>
        <button
          onClick={() => setTab('payables')}
          className={cn(
            'rounded-md px-4 py-2 text-sm font-medium transition-colors',
            tab === 'payables'
              ? 'bg-white shadow-sm text-foreground dark:bg-zinc-800'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          Payables
        </button>
      </div>

      {data.length === 0 ? (
        <EmptyState
          icon={<Clock className="h-8 w-8 text-muted-foreground" />}
          message={`No ${tab} data`}
          description={
            tab === 'receivables'
              ? 'No outstanding receivables found for this project.'
              : 'No outstanding payables found for this project.'
          }
        />
      ) : (
        <DataTable columns={columns} data={data} searchKey="partyName" searchPlaceholder="Search by party name..." />
      )}
    </div>
  );
}
