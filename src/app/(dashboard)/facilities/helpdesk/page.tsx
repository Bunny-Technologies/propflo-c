'use client';

import { useEffect, useState, useCallback } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { StatusBadge } from '@/components/shared/status-badge';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { SlaCountdown } from '@/components/shared/sla-countdown';
import { Button } from '@/components/ui/button';
import { useProjectStore } from '@/stores/project-store';
import { Plus, Ticket, AlertTriangle, RefreshCw } from 'lucide-react';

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
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const fetchTickets = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ projectId, page: String(page), limit: '20' });
      const res = await fetch(`/api/facilities/helpdesk?${params}`);
      if (!res.ok) throw new Error('Failed to fetch tickets');
      const json = await res.json();
      setTickets(json.data);
      setPagination(json.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [projectId, page]);

  useEffect(() => { fetchTickets(); }, [fetchTickets]);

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
          action={<Button variant="outline" onClick={fetchTickets}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Helpdesk Tickets"
        description="Manage maintenance and service requests"
        action={<Button><Plus className="mr-2 h-4 w-4" />New Ticket</Button>}
      />

      {tickets.length === 0 ? (
        <EmptyState
          icon={<Ticket className="h-8 w-8 text-muted-foreground" />}
          message="No helpdesk tickets"
          description="Create helpdesk tickets to track maintenance requests and service issues."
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
