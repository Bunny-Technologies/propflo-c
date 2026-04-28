'use client';

import { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import dynamic from 'next/dynamic';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { useProjectStore } from '@/stores/project-store';
import {
  Ticket,
  AlertTriangle,
  RefreshCw,
  LayoutGrid,
  List,
  Filter,
  X,
} from 'lucide-react';
import type { KanbanTicket } from '@/components/facilities/kanban-board';

const KanbanBoard = dynamic(
  () =>
    import('@/components/facilities/kanban-board').then(
      (mod) => mod.KanbanBoard
    ),
  {
    loading: () => <PageSkeleton />,
    ssr: false,
  }
);

const CATEGORIES = [
  'PLUMBING', 'ELECTRICAL', 'CIVIL', 'CARPENTRY', 'PEST_CONTROL',
  'ELEVATOR', 'SECURITY', 'HOUSEKEEPING', 'LANDSCAPING', 'PAINTING',
  'WATERPROOFING', 'AC_HVAC', 'INTERCOM', 'PARKING', 'OTHER',
] as const;

const PRIORITIES = ['URGENT', 'HIGH', 'MEDIUM', 'LOW'] as const;

export default function HelpdeskBoardPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const [tickets, setTickets] = useState<KanbanTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filterCategory, setFilterCategory] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterAssignee, setFilterAssignee] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const fetchTickets = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ projectId, limit: '200' });
      const res = await fetch(`/api/facilities/helpdesk?${params}`);
      if (!res.ok) throw new Error('Failed to fetch tickets');
      const json = await res.json();
      setTickets(
        json.data.map(
          (t: Record<string, unknown> & { assignedTo: { name: string } | null; slaDueAt: string | null; slaBreached: boolean }) => ({
            id: t.id as string,
            ticketNumber: t.ticketNumber as string,
            subject: t.subject as string,
            priority: t.priority as string,
            status: t.status as string,
            category: t.category as string,
            slaDueAt: t.slaDueAt,
            slaBreached: t.slaBreached,
            assignedTo: t.assignedTo,
          })
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const handleStatusChange = async (ticketId: string, newStatus: string) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status: newStatus } : t))
    );
    try {
      const res = await fetch(`/api/facilities/helpdesk/${ticketId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) {
        await fetchTickets();
        throw new Error('Failed to update ticket');
      }
      toast.success('Ticket status updated');
    } catch {
      toast.error('Failed to update ticket status');
      await fetchTickets();
    }
  };

  const filteredTickets = tickets.filter((t) => {
    if (filterCategory && t.category !== filterCategory) return false;
    if (filterPriority && t.priority !== filterPriority) return false;
    if (filterAssignee) {
      const name = t.assignedTo?.name?.toLowerCase() ?? '';
      if (!name.includes(filterAssignee.toLowerCase())) return false;
    }
    return true;
  });

  const clearFilters = () => {
    setFilterCategory('');
    setFilterPriority('');
    setFilterAssignee('');
  };

  const hasFilters = !!(filterCategory || filterPriority || filterAssignee);

  if (!projectId) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<Ticket className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to view the Kanban board."
        />
      </div>
    );
  }

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader
          title="Helpdesk Board"
          description="Drag and drop to update ticket status"
        />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-red-500" />}
          message="Failed to load tickets"
          description={error}
          action={
            <Button variant="outline" onClick={fetchTickets}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Retry
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4">
      <PageHeader
        title="Helpdesk Board"
        description="Drag and drop to update ticket status"
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              asChild
            >
              <a href="/facilities/helpdesk">
                <List className="mr-1.5 h-4 w-4" />
                List View
              </a>
            </Button>
            <Button
              variant={showFilters ? 'default' : 'outline'}
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="mr-1.5 h-4 w-4" />
              Filters
              {hasFilters && (
                <span className="ml-1.5 rounded-full bg-white/20 px-1.5 text-[10px]">
                  !
                </span>
              )}
            </Button>
          </div>
        }
      />

      {/* Filters */}
      {showFilters && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border bg-card p-3">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="rounded-md border bg-background px-3 py-1.5 text-sm"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c.replace(/_/g, ' ')}
              </option>
            ))}
          </select>

          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="rounded-md border bg-background px-3 py-1.5 text-sm"
          >
            <option value="">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={filterAssignee}
            onChange={(e) => setFilterAssignee(e.target.value)}
            placeholder="Filter by assignee…"
            className="rounded-md border bg-background px-3 py-1.5 text-sm w-48"
          />

          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="mr-1 h-3.5 w-3.5" />
              Clear
            </Button>
          )}

          <span className="text-xs text-muted-foreground ml-auto">
            {filteredTickets.length} of {tickets.length} tickets
          </span>
        </div>
      )}

      {tickets.length === 0 ? (
        <EmptyState
          icon={<LayoutGrid className="h-8 w-8 text-muted-foreground" />}
          message="No helpdesk tickets"
          description="Create tickets from the list view to see them on the board."
        />
      ) : (
        <KanbanBoard
          tickets={filteredTickets}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
}
