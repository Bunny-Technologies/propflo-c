'use client';

import { useState } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { CreateDialog } from '@/components/shared/create-dialog';
import { useProjectStore } from '@/stores/project-store';
import { useAuthStore } from '@/stores/auth-store';
import { formatINR } from '@/utils/format-currency';
import { formatDateRange } from '@/utils/format-date';
import { Button } from '@/components/ui/button';
import { Plus, Calendar, MapPin, Users, IndianRupee } from 'lucide-react';

interface CommunityEvent {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  startDate: string;
  endDate: string | null;
  registrationFee: string | null;
  maxAttendees: number | null;
  isActive: boolean;
  createdAt: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface ApiResponse {
  data: CommunityEvent[];
  pagination: Pagination;
}

export default function EventsPage() {
  const { currentProjectId } = useProjectStore();
  const userId = useAuthStore((s) => s.user?.id);
  const [page, setPage] = useState(1);

  const url = currentProjectId
    ? `/api/community/events?projectId=${currentProjectId}&page=${page}&limit=20`
    : null;
  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<ApiResponse>(url);
  const events = response?.data || [];
  const pagination = response?.pagination ?? null;

  const createEventAction = currentProjectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Create Event</Button>}
      title="Create Event"
      description="Schedule a community event"
      submitLabel="Create event"
      successMessage="Event created"
      endpoint="/api/community/events"
      onSuccess={() => mutate()}
      fields={[
        { name: 'title', label: 'Title', type: 'text', required: true, span: 2, placeholder: 'e.g. Diwali celebration' },
        { name: 'description', label: 'Description', type: 'textarea', span: 2, rows: 3 },
        { name: 'location', label: 'Location', type: 'text', span: 2, placeholder: 'e.g. Clubhouse lawn' },
        { name: 'startDate', label: 'Start Date & Time', type: 'datetime-local', required: true },
        { name: 'endDate', label: 'End Date & Time', type: 'datetime-local' },
        { name: 'fee', label: 'Registration Fee (₹)', type: 'currency', helperText: 'Leave 0 for free events' },
        { name: 'maxParticipants', label: 'Max Participants', type: 'number', min: '0', step: '1' },
      ]}
      validate={(form) => {
        if (form.endDate && form.startDate && new Date(form.endDate) < new Date(form.startDate)) {
          return 'End date must be after start date';
        }
        return null;
      }}
      buildPayload={(form) => ({
        projectId: currentProjectId,
        createdById: userId,
        title: form.title,
        description: form.description || null,
        location: form.location || null,
        startDate: new Date(form.startDate).toISOString(),
        endDate: form.endDate ? new Date(form.endDate).toISOString() : null,
        fee: form.fee ? Math.round(parseFloat(form.fee) * 100) : 0,
        maxParticipants: form.maxParticipants ? parseInt(form.maxParticipants, 10) : null,
      })}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Events" description="Organize and manage community events" />
        <EmptyState
          icon={<Calendar className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view events."
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Events"
        description="Organize and manage community events"
        action={createEventAction}
      />

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
          {error.message}
          <button onClick={() => mutate()} className="ml-2 underline">Retry</button>
        </div>
      )}

      {!error && events.length === 0 && (
        <EmptyState
          icon={<Calendar className="h-8 w-8 text-muted-foreground" />}
          message="No events scheduled"
          description="Create events to engage the community with activities and gatherings."
          action={createEventAction ?? undefined}
        />
      )}

      {events.length > 0 && (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {events.map((e) => (
              <div
                key={e.id}
                className="rounded-lg border border-gray-200 bg-white p-5 space-y-3 hover:shadow-sm transition-shadow dark:border-slate-700 dark:bg-slate-800"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-2">
                    {e.title}
                  </h3>
                  <StatusBadge status={e.isActive ? 'ACTIVE' : 'CLOSED'} />
                </div>

                {e.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                    {e.description}
                  </p>
                )}

                <div className="space-y-1.5 text-sm text-muted-foreground">
                  {e.location && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{e.location}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    <span>{formatDateRange(e.startDate, e.endDate)}</span>
                  </div>

                  {e.registrationFee != null && (
                    <div className="flex items-center gap-1.5">
                      <IndianRupee className="h-3.5 w-3.5 shrink-0" />
                      <span>{formatINR(Number(e.registrationFee))}</span>
                    </div>
                  )}

                  {e.maxAttendees != null && (
                    <div className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 shrink-0" />
                      <span>Max {e.maxAttendees} attendees</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Showing {(pagination.page - 1) * pagination.limit + 1}–
                {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="rounded-md border px-3 py-1.5 hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  disabled={page >= pagination.totalPages}
                  className="rounded-md border px-3 py-1.5 hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
