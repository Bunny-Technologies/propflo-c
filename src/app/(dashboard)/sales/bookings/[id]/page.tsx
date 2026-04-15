'use client';

import { useParams } from 'next/navigation';
import { PageHeader } from '@/components/shared/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';

export default function BookingDetailPage() {
  const { id } = useParams();
  return (
    <div className="p-6 space-y-6">
      <PageHeader title={`Booking Details`} description={`Booking ID: ${id}`}
        action={<div className="flex gap-2"><Button variant="outline">Edit</Button><Button variant="destructive">Cancel</Button></div>} />
      <div className="rounded-xl border bg-card p-5">
        <p className="text-muted-foreground text-sm">Booking details will load from the API.</p>
      </div>
    </div>
  );
}
