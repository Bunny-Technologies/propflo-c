'use client';

import { useState } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable } from '@/components/shared/data-table';
import { StatusBadge } from '@/components/shared/status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { useCurrentProject } from '@/hooks/use-current-project';
import { formatINR } from '@/utils/format-currency';
import { formatIST } from '@/utils/format-date';
import { Plus, Ticket } from 'lucide-react';
import Link from 'next/link';
import { ColumnDef } from '@tanstack/react-table';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';

interface Booking { id: string; bookingNumber: string; customerName: string; customerPhone: string; status: string; totalValue: number; unit: { unitNumber: string }; createdAt: string; }

const exportColumns = [
  { header: 'Booking #', accessor: 'bookingNumber' },
  { header: 'Customer', accessor: 'customerName' },
  { header: 'Unit', accessor: (r) => r.unit.unitNumber },
  { header: 'Total Value', accessor: 'totalValue', format: 'currency' },
  { header: 'Status', accessor: 'status' },
  { header: 'Date', accessor: 'createdAt', format: 'date' },
] satisfies ExportColumn<Booking>[];

const columns: ColumnDef<Booking, unknown>[] = [
  { accessorKey: 'bookingNumber', header: 'Booking #', cell: ({ row }) => <Link href={`/sales/bookings/${row.original.id}`} className="font-medium text-blue-600 hover:underline">{row.original.bookingNumber}</Link> },
  { accessorKey: 'customerName', header: 'Customer' },
  { accessorKey: 'unit', header: 'Unit', cell: ({ row }) => row.original.unit.unitNumber },
  { accessorKey: 'totalValue', header: 'Value', cell: ({ row }) => <span className="text-right tabular-nums">{formatINR(row.original.totalValue)}</span> },
  { accessorKey: 'status', header: 'Status', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
  { accessorKey: 'createdAt', header: 'Date', cell: ({ row }) => formatIST(row.original.createdAt) },
];

export default function BookingsPage() {
  const { currentProject } = useCurrentProject();
  const [page, setPage] = useState(1);

  const url = currentProject?.id ? `/api/sales/bookings?projectId=${currentProject.id}&page=${page}&limit=20` : null;
  const { data: response, isLoading: loading } = useSWRFetch<{ data: Booking[]; pagination: { page: number; limit: number; total: number; totalPages: number } }>(url);
  const bookings = response?.data ?? [];
  const pagination = response?.pagination ?? null;

  if (loading) return <PageSkeleton />;

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Bookings" description="All property bookings" action={<div className="flex items-center gap-2"><ExportButton data={bookings} columns={exportColumns} filename="bookings" /><Button asChild><Link href="/sales/bookings/new"><Plus className="mr-2 h-4 w-4" />New Booking</Link></Button></div>} />
      {bookings.length === 0 ? (
        <EmptyState icon={<Ticket className="h-8 w-8 text-muted-foreground" />} message="No bookings yet" description="Create a booking when a lead is ready" action={<Button asChild><Link href="/sales/bookings/new"><Plus className="mr-2 h-4 w-4" />New Booking</Link></Button>} />
      ) : (
        <DataTable columns={columns} data={bookings} searchKey="customerName" searchPlaceholder="Search bookings..."
          pagination={pagination || undefined}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
