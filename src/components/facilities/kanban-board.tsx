'use client';

import { useState, DragEvent, useCallback } from 'react';
import { StatusBadge } from '@/components/shared/status-badge';
import { SlaCountdown } from '@/components/shared/sla-countdown';

const COLUMNS = ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as const;
type ColumnStatus = (typeof COLUMNS)[number];

const COLUMN_COLORS: Record<ColumnStatus, { header: string; border: string }> = {
  OPEN: {
    header: 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    border: 'border-blue-200 dark:border-blue-800',
  },
  ASSIGNED: {
    header: 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
    border: 'border-indigo-200 dark:border-indigo-800',
  },
  IN_PROGRESS: {
    header: 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    border: 'border-amber-200 dark:border-amber-800',
  },
  RESOLVED: {
    header: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    border: 'border-emerald-200 dark:border-emerald-800',
  },
  CLOSED: {
    header: 'bg-gray-50 dark:bg-gray-900 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700',
    border: 'border-gray-200 dark:border-gray-700',
  },
};

const COLUMN_LABELS: Record<ColumnStatus, string> = {
  OPEN: 'Open',
  ASSIGNED: 'Assigned',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
};

export interface KanbanTicket {
  id: string;
  ticketNumber: string;
  subject: string;
  priority: string;
  status: string;
  category: string;
  slaDueAt: string | null;
  slaBreached: boolean;
  assignedTo: { name: string } | null;
}

interface KanbanBoardProps {
  tickets: KanbanTicket[];
  onStatusChange: (ticketId: string, newStatus: string) => Promise<void>;
}

export function KanbanBoard({ tickets, onStatusChange }: KanbanBoardProps) {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const ticketsByColumn = useCallback(
    (status: ColumnStatus) =>
      tickets.filter((t) => t.status === status),
    [tickets]
  );

  const handleDragStart = (e: DragEvent<HTMLDivElement>, ticketId: string) => {
    e.dataTransfer.setData('text/plain', ticketId);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedId(ticketId);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>, column: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverColumn(column);
  };

  const handleDragLeave = () => {
    setDragOverColumn(null);
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>, newStatus: string) => {
    e.preventDefault();
    setDragOverColumn(null);
    const ticketId = e.dataTransfer.getData('text/plain');
    if (!ticketId) return;

    const ticket = tickets.find((t) => t.id === ticketId);
    if (!ticket || ticket.status === newStatus) {
      setDraggedId(null);
      return;
    }

    setUpdatingId(ticketId);
    try {
      await onStatusChange(ticketId, newStatus);
    } finally {
      setUpdatingId(null);
      setDraggedId(null);
    }
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setDragOverColumn(null);
  };

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {COLUMNS.map((col) => {
        const colTickets = ticketsByColumn(col);
        const colors = COLUMN_COLORS[col];
        const isOver = dragOverColumn === col;

        return (
          <div
            key={col}
            className={`flex-shrink-0 w-[280px] rounded-lg border ${colors.border} ${
              isOver ? 'ring-2 ring-ring bg-muted/30' : ''
            } transition-all`}
            onDragOver={(e) => handleDragOver(e, col)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, col)}
          >
            {/* Column Header */}
            <div
              className={`flex items-center justify-between px-3 py-2.5 rounded-t-lg border-b ${colors.header}`}
            >
              <span className="text-sm font-semibold">
                {COLUMN_LABELS[col]}
              </span>
              <span className="text-xs font-medium rounded-full bg-white/70 dark:bg-black/30 px-2 py-0.5">
                {colTickets.length}
              </span>
            </div>

            {/* Cards */}
            <div className="p-2 space-y-2 min-h-[200px]">
              {colTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, ticket.id)}
                  onDragEnd={handleDragEnd}
                  className={`rounded-lg border bg-card p-3 cursor-grab active:cursor-grabbing shadow-sm hover:shadow-md transition-all ${
                    draggedId === ticket.id ? 'opacity-40 scale-95' : ''
                  } ${updatingId === ticket.id ? 'animate-pulse' : ''}`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {ticket.ticketNumber}
                    </span>
                    <StatusBadge status={ticket.priority} />
                  </div>
                  <p className="text-sm font-medium line-clamp-2 mb-2">
                    {ticket.subject}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-muted-foreground truncate max-w-[140px]">
                      {ticket.assignedTo?.name ?? 'Unassigned'}
                    </span>
                    <SlaCountdown
                      slaDueAt={ticket.slaDueAt}
                      slaBreached={ticket.slaBreached}
                    />
                  </div>
                </div>
              ))}
              {colTickets.length === 0 && (
                <div className="flex items-center justify-center h-24 text-xs text-muted-foreground">
                  Drop tickets here
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
