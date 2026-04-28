'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatINR } from '@/utils/format-currency';
import { Button } from '@/components/ui/button';
import { Calendar, RefreshCw, Users, Clock, MapPin } from 'lucide-react';
import { CreateDialog } from '@/components/shared/create-dialog';

interface ResidentOption {
  id: string;
  name: string;
  unit: { unitNumber: string } | null;
}

interface Amenity {
  id: string;
  name: string;
  description: string | null;
  maxCapacity: number | null;
  bookingCharge: string;
  isBookable: boolean;
  isActive: boolean;
  opensAt: string | null;
  closesAt: string | null;
  slotDurationMinutes: number;
  advanceBookingDays: number;
  _count?: { bookings: number };
}

interface AmenityResponse {
  data: Amenity[];
}

export default function AmenityBookingPage() {
  const { currentProjectId } = useProjectStore();

  const url = currentProjectId ? `/api/facilities/amenities?projectId=${currentProjectId}` : null;
  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<AmenityResponse>(url);
  const data = response?.data ?? [];

  const residentsUrl = currentProjectId ? `/api/community/residents?projectId=${currentProjectId}&limit=200` : null;
  const { data: residentsResponse } = useSWRFetch<{ data: ResidentOption[] }>(residentsUrl);
  const residentOptions = (residentsResponse?.data ?? []).map((r) => ({
    value: r.id,
    label: r.unit?.unitNumber ? `${r.name} (${r.unit.unitNumber})` : r.name,
  }));

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Amenity Booking" description="Reserve clubhouse, sports, and community amenities" />
        <EmptyState
          icon={<Calendar className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to view amenities."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Amenity Booking" description="Reserve clubhouse, sports, and community amenities" />
        <EmptyState
          icon={<Calendar className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load amenities"
          description={error.message}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Amenity Booking" description="Reserve clubhouse, sports, and community amenities" />
        <EmptyState
          icon={<Calendar className="h-8 w-8 text-muted-foreground" />}
          message="No amenities available"
          description="Add amenities like clubhouse, swimming pool, and sports facilities to enable bookings."
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Amenity Booking"
        description={`${data.length} amenit${data.length !== 1 ? 'ies' : 'y'} available for booking`}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((amenity) => (
          <div key={amenity.id} className="rounded-xl border bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-start justify-between mb-3">
              <h3 className="font-semibold text-gray-900 dark:text-white">{amenity.name}</h3>
              <StatusBadge status={amenity.isBookable ? 'ACTIVE' : 'BLOCKED'} />
            </div>
            {amenity.description && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{amenity.description}</p>
            )}
            <div className="space-y-2 text-sm">
              {amenity.maxCapacity && (
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>Capacity: {amenity.maxCapacity}</span>
                </div>
              )}
              {(amenity.opensAt || amenity.closesAt) && (
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{amenity.opensAt ?? '—'} – {amenity.closesAt ?? '—'}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{amenity.slotDurationMinutes} min slots, book {amenity.advanceBookingDays} days ahead</span>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between border-t pt-4 dark:border-slate-700">
              <span className="text-lg font-semibold text-gray-900 dark:text-white">
                {Number(amenity.bookingCharge) > 0 ? `${formatINR(Number(amenity.bookingCharge))}/hr` : 'Free'}
              </span>
              {amenity.isBookable ? (
                <CreateDialog
                  trigger={<Button size="sm">Book Now</Button>}
                  title={`Book ${amenity.name}`}
                  description="Reserve a slot for this amenity"
                  submitLabel="Book slot"
                  successMessage="Booking confirmed"
                  endpoint={`/api/facilities/amenities/${amenity.id}/book`}
                  disabled={residentOptions.length === 0}
                  onSuccess={() => mutate()}
                  fields={[
                    { name: 'residentId', label: 'Resident', type: 'select', required: true, options: residentOptions, span: 2 },
                    { name: 'bookingDate', label: 'Booking Date', type: 'date', required: true },
                    { name: 'startTime', label: 'Start Time', type: 'text', required: true, placeholder: 'HH:MM (e.g. 10:00)' },
                    { name: 'endTime', label: 'End Time', type: 'text', required: true, placeholder: 'HH:MM (e.g. 11:00)' },
                    { name: 'remarks', label: 'Remarks', type: 'textarea', span: 2 },
                  ]}
                  buildPayload={(form) => ({
                    residentId: form.residentId,
                    bookingDate: form.bookingDate,
                    startTime: form.startTime,
                    endTime: form.endTime,
                    remarks: form.remarks || null,
                  })}
                />
              ) : (
                <Button size="sm" disabled>Unavailable</Button>
              )}
            </div>
            {amenity._count && amenity._count.bookings > 0 && (
              <p className="mt-2 text-xs text-muted-foreground">{amenity._count.bookings} booking{amenity._count.bookings !== 1 ? 's' : ''} made</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
