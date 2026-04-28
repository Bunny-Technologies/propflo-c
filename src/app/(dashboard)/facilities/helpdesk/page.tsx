'use client';

import { useState } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { StatusBadge } from '@/components/shared/status-badge';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { SlaCountdown } from '@/components/shared/sla-countdown';
import { TableFilters, useTableFilters, type FilterConfig } from '@/components/shared/table-filters';
import { Button } from '@/components/ui/button';
import { useProjectStore } from '@/stores/project-store';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { Plus, Ticket, AlertTriangle, RefreshCw } from 'lucide-react';
import { useRealtime } from '@/hooks/use-realtime';
import { CreateDialog } from '@/components/shared/create-dialog';
import { useAuthStore } from '@/stores/auth-store';

const TICKET_CATEGORY_OPTIONS = [
  { value: 'PLUMBING', label: 'Plumbing' },
  { value: 'ELECTRICAL', label: 'Electrical' },
  { value: 'CIVIL', label: 'Civil' },
  { value: 'CARPENTRY', label: 'Carpentry' },
  { value: 'PEST_CONTROL', label: 'Pest Control' },
  { value: 'ELEVATOR', label: 'Elevator' },
  { value: 'SECURITY', label: 'Security' },
  { value: 'HOUSEKEEPING', label: 'Housekeeping' },
  { value: 'LANDSCAPING', label: 'Landscaping' },
  { value: 'PAINTING', label: 'Painting' },
];

const TICKET_PRIORITY_OPTIONS = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
  { value: 'URGENT', label: 'Urgent' },
];

const HELPDESK_FILTERS: FilterConfig[] = [
  {
    key: 'status',
    label: 'Status',
    options: [
      { label: 'Open', value: 'OPEN' },
      { label: 'Assigned', value: 'ASSIGNED' },
      { label: 'In Progress', value: 'IN_PROGRESS' },
      { label: 'Resolved', value: 'RESOLVED' },
      { label: 'Closed', value: 'CLOSED' },
      { label: 'Reopened', value: 'REOPENED' },
    ],
  },
  {
    key: 'priority',
    label: 'Priority',
    options: [
      { label: 'Low', value: 'LOW' },
      { label: 'Medium', value: 'MEDIUM' },
      { label: 'High', value: 'HIGH' },
      { label: 'Urgent', value: 'URGENT' },
    ],
  },
  {
    key: 'category',
    label: 'Category',
    options: [
      { label: 'Plumbing', value: 'PLUMBING' },
      { label: 'Electrical', value: 'ELECTRICAL' },
      { label: 'Civil', value: 'CIVIL' },
      { label: 'Carpentry', value: 'CARPENTRY' },
      { label: 'Pest Control', value: 'PEST_CONTROL' },
      { label: 'Elevator', value: 'ELEVATOR' },
      { label: 'Security', value: 'SECURITY' },
      { label: 'Housekeeping', value: 'HOUSEKEEPING' },
      { label: 'Landscaping', value: 'LANDSCAPING' },
      { label: 'Painting', value: 'PAINTING' },
    ],
  },
];

const ticketExportColumns = [
  { header: 'Ticket #', accessor: 'ticketNumber' },
  { header: 'Subject', accessor: 'subject' },
  { header: 'Category', accessor: 'category' },
  { header: 'Priority', accessor: 'priority' },
  { header: 'Status', accessor: 'status' },
  { header: 'SLA Due', accessor: 'slaDueAt', format: 'date' },
  { header: 'SLA Breached', accessor: (r: TicketRow) => r.slaBreached ? 'Yes' : 'No' },
  { header: 'Location', accessor: (r: TicketRow) => r.location || '' },
  { header: 'Unit', accessor: (r: TicketRow) => r.resident?.unit?.unitNumber || '' },
  { header: 'Resident', accessor: (r: TicketRow) => r.resident?.name || '' },
  { header: 'Assigned To', accessor: (r: TicketRow) => r.assignedTo?.name || '' },
  { header: 'Recurring', accessor: (r: TicketRow) => r.isRecurring ? 'Yes' : 'No' },
  { header: 'Created', accessor: 'createdAt', format: 'date' },
] satisfies ExportColumn<TicketRow>[];

interface TicketRow {
  id: string;
  ticketNumber: string;
  subject: string;
  category: string;
  priority: string;
  status: string;
  slaDueAt: string | null;
  slaBreached: boolean;
  location: string | null;
  createdAt: string;
  isRecurring: boolean;
  resident: { name: string; unitId: string; unit: { unitNumber: string } } | null;
  assignedTo: { name: string } | null;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function HelpdeskPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const userId = useAuthStore((s) => s.user?.id);
  const [page, setPage] = useState(1);
  const { search, setSearch, filters, updateFilter, clearFilters, buildQueryString } = useTableFilters();

  const qs = buildQueryString();
  const ticketsUrl = projectId ? `/api/facilities/helpdesk?projectId=${projectId}&page=${page}&limit=20&${qs}` : null;
  const { data: ticketsResponse, isLoading: loading, error: swrError, mutate } = useSWRFetch<{ data: TicketRow[]; pagination: Pagination }>(ticketsUrl);
  const tickets = ticketsResponse?.data ?? [];
  const pagination = ticketsResponse?.pagination ?? null;
  const error = swrError?.message ?? null;

  useRealtime('ticket_updated', () => { mutate(); });
  useRealtime('ticket_created', () => { mutate(); });

  const createTicketAction = projectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />New Ticket</Button>}
      title="New Helpdesk Ticket"
      description="Log a maintenance or service request"
      submitLabel="Create ticket"
      successMessage="Ticket created"
      endpoint="/api/facilities/helpdesk"
      size="lg"
      disabled={!userId}
      onSuccess={() => mutate()}
      fields={[
        { name: 'subject', label: 'Subject', type: 'text', required: true, placeholder: 'Short summary of the issue', span: 2 },
        { name: 'description', label: 'Description', type: 'textarea', required: true, span: 2, placeholder: 'Describe the issue in detail' },
        { name: 'category', label: 'Category', type: 'select', required: true, options: TICKET_CATEGORY_OPTIONS },
        { name: 'priority', label: 'Priority', type: 'select', options: TICKET_PRIORITY_OPTIONS, defaultValue: 'MEDIUM' },
        { name: 'location', label: 'Location', type: 'text', placeholder: 'e.g. Tower A, Lobby' },
        { name: 'photoUrl', label: 'Photo URL', type: 'text', placeholder: 'Optional image link' },
      ]}
      buildPayload={(form) => ({
        projectId,
        createdById: userId,
        category: form.category,
        priority: form.priority || 'MEDIUM',
        subject: form.subject,
        description: form.description,
        location: form.location || null,
        photoUrl: form.photoUrl || null,
      })}
    />
  ) : null;

  if (!projectId) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<Ticket className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to view helpdesk tickets."
        />
      </div>
    );
  }

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Helpdesk Tickets" description="Manage maintenance and service requests" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-red-500" />}
          message="Failed to load tickets"
          description={error}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Helpdesk Tickets"
        description="Manage maintenance and service requests"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={tickets} columns={ticketExportColumns} filename="helpdesk-tickets" />
            {createTicketAction}
          </div>
        }
      />

      <TableFilters
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search tickets..."
        filters={HELPDESK_FILTERS}
        activeFilters={filters}
        onFilterChange={updateFilter}
        onClearFilters={clearFilters}
      />

      {tickets.length === 0 ? (
        <EmptyState
          icon={<Ticket className="h-8 w-8 text-muted-foreground" />}
          message="No helpdesk tickets"
          description="Create helpdesk tickets to track maintenance requests and service issues."
          action={createTicketAction ?? undefined}
        />
      ) : (
        <>
          <div className="rounded-lg border">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-4 py-3 text-left font-medium">Ticket</th>
                    <th className="px-4 py-3 text-left font-medium">Subject</th>
                    <th className="px-4 py-3 text-left font-medium">Category</th>
                    <th className="px-4 py-3 text-left font-medium">Priority</th>
                    <th className="px-4 py-3 text-left font-medium">Status</th>
                    <th className="px-4 py-3 text-left font-medium">SLA</th>
                    <th className="px-4 py-3 text-left font-medium">Unit</th>
                    <th className="px-4 py-3 text-left font-medium">Assigned To</th>
                  </tr>
                </thead>
                <tbody>
                  {tickets.map((ticket) => (
                    <tr key={ticket.id} className="border-b last:border-b-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-muted-foreground">{ticket.ticketNumber}</span>
                          {ticket.isRecurring && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 dark:bg-orange-950 border border-orange-300 dark:border-orange-800 px-2 py-0.5 text-[10px] font-semibold text-orange-700 dark:text-orange-300">
                              <RefreshCw className="h-2.5 w-2.5" />
                              Recurring
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 max-w-[200px] truncate font-medium">{ticket.subject}</td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-muted-foreground">{ticket.category.replace(/_/g, ' ')}</span>
                      </td>
                      <td className="px-4 py-3"><StatusBadge status={ticket.priority} /></td>
                      <td className="px-4 py-3"><StatusBadge status={ticket.status} /></td>
                      <td className="px-4 py-3">
                        <SlaCountdown slaDueAt={ticket.slaDueAt} slaBreached={ticket.slaBreached} />
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {ticket.resident?.unit?.unitNumber ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {ticket.assignedTo?.name ?? 'Unassigned'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Showing {(pagination.page - 1) * pagination.limit + 1}–
                {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
