'use client';

import { useEffect, useState } from 'react';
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

interface Booking { id: string; bookingNumber: string; customerName: string; customerPhone: string; status: string; totalValue: number; unit: { unitNumber: string }; createdAt: string; }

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
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetch_() { try { const res = await fetch(`/api/sales/bookings?projectId=${currentProject?.id || ''}`); if (res.ok) { const json = await res.json(); setBookings(json.data || []); } } catch {} setLoading(false); }
    fetch_();
  }, [currentProject]);

  if (loading) return <PageSkeleton />;

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Bookings" description="All property bookings" action={<Button asChild><Link href="/sales/bookings/new"><Plus className="mr-2 h-4 w-4" />New Booking</Link></Button>} />
      {bookings.length === 0 ? (
        <EmptyState icon={<Ticket className="h-8 w-8 text-muted-foreground" />} message="No bookings yet" description="Create a booking when a lead is ready" action={<Button asChild><Link href="/sales/bookings/new"><Plus className="mr-2 h-4 w-4" />New Booking</Link></Button>} />
      ) : (
        <DataTable columns={columns} data={bookings} searchKey="customerName" searchPlaceholder="Search bookings..." />
      )}
    </div>
  );
}
