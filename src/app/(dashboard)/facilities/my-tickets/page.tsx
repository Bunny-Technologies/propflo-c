'use client';

import { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { SlaCountdown } from '@/components/shared/sla-countdown';
import { Button } from '@/components/ui/button';
import { Wrench, Play, CheckCircle2, MapPin, RefreshCw } from 'lucide-react';
import { useProjectStore } from '@/stores/project-store';
import { useAuthStore } from '@/stores/auth-store';

interface Ticket {
  id: string;
  ticketNumber: string;
  subject: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  location: string | null;
  slaDueAt: string | null;
  slaBreached: boolean;
  createdAt: string;
  resident: {
    name: string;
    unitId: string;
    unit: { unitNumber: string };
  } | null;
}

export default function MyTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const currentUserId = useAuthStore((s) => s.user?.id ?? null);
  const projectId = useProjectStore((s) => s.currentProjectId);

  const fetchTickets = useCallback(async () => {
    if (!currentUserId) return;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (projectId) params.set('projectId', projectId);
      params.set('assignedToId', currentUserId);
      const res = await fetch(`/api/facilities/helpdesk?${params.toString()}`);
      const json = await res.json();
      if (res.ok) {
        const all: Ticket[] = json.data ?? [];
        setTickets(all.filter((t) => !['RESOLVED', 'CLOSED'].includes(t.status)));
      }
    } catch {
      // network error
    } finally {
      setLoading(false);
    }
  }, [projectId, currentUserId]);

  useEffect(() => { fetchTickets(); }, [fetchTickets]);

  async function updateStatus(ticketId: string, newStatus: 'IN_PROGRESS' | 'RESOLVED') {
    setUpdating(ticketId);
    try {
      const body: Record<string, unknown> = { status: newStatus };
      if (newStatus === 'RESOLVED') {
        body.resolvedAt = new Date().toISOString();
      }
      const res = await fetch(`/api/facilities/helpdesk/${ticketId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error('Failed to update');
      toast.success(`Ticket ${newStatus === 'RESOLVED' ? 'resolved' : 'started'}`);
      await fetchTickets();
    } catch {
      toast.error('Failed to update ticket status');
    } finally {
      setUpdating(null);
    }
  }

  return (
    <div className="p-4 sm:p-6 space-y-4">
      <PageHeader
        title="My Tickets"
        description="Assigned helpdesk tickets for field work"
        action={
          <Button variant="outline" size="sm" onClick={fetchTickets} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        }
      />

      {loading && tickets.length === 0 ? (
        <div className="grid gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-lg border p-4 animate-pulse">
              <div className="h-4 w-1/3 bg-muted rounded mb-3" />
              <div className="h-3 w-2/3 bg-muted rounded mb-2" />
              <div className="h-3 w-1/2 bg-muted rounded" />
            </div>
          ))}
        </div>
      ) : tickets.length === 0 ? (
        <EmptyState
          icon={<Wrench className="h-8 w-8 text-muted-foreground" />}
          message="No assigned tickets"
          description="You have no open tickets assigned to you right now."
        />
      ) : (
        <div className="grid gap-3">
          {tickets.map((ticket) => (
            <div
              key={ticket.id}
              className="rounded-lg border bg-card p-4 shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm font-medium">
                      {ticket.ticketNumber}
                    </span>
                    <StatusBadge status={ticket.priority} />
                    <StatusBadge status={ticket.status} />
                  </div>
                  <h3 className="mt-1 font-medium text-sm leading-snug truncate">
                    {ticket.subject}
                  </h3>
                </div>
                <div className="shrink-0">
                  <SlaCountdown
                    slaDueAt={ticket.slaDueAt}
                    slaBreached={ticket.slaBreached}
                  />
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {ticket.location ??
                    (ticket.resident
                      ? `Unit ${ticket.resident.unit.unitNumber}`
                      : 'No location')}
                </span>
                <span>{ticket.category.replace(/_/g, ' ')}</span>
                {ticket.resident && (
                  <span>{ticket.resident.name}</span>
                )}
              </div>

              <div className="flex gap-2 pt-1">
                {ticket.status !== 'IN_PROGRESS' && ticket.status !== 'RESOLVED' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateStatus(ticket.id, 'IN_PROGRESS')}
                    disabled={updating === ticket.id}
                  >
                    <Play className="mr-1.5 h-3.5 w-3.5" />
                    Start Work
                  </Button>
                )}
                {ticket.status !== 'RESOLVED' && (
                  <Button
                    size="sm"
                    onClick={() => updateStatus(ticket.id, 'RESOLVED')}
                    disabled={updating === ticket.id}
                  >
                    <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                    Complete
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
