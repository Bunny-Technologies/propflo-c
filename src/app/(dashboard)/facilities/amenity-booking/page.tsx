'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Calendar } from 'lucide-react';

export default function AmenityBookingPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Amenity Booking"
        description="Reserve clubhouse, sports, and community amenities"
        action={<Button><Plus className="mr-2 h-4 w-4" />New Booking</Button>}
      />
      <EmptyState
        icon={<Calendar className="h-8 w-8 text-muted-foreground" />}
        message="No amenity bookings"
        description="Book amenities like clubhouse, swimming pool, and sports facilities."
      />
    </div>
  );
}
