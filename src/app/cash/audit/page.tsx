'use client';

import { useEffect, useState, useCallback } from 'react';
import { useCashSessionStore } from '@/stores/cash-session-store';
import PinEntryModal from '@/components/cash/pin-entry-modal';
import { DataTable } from '@/components/shared/data-table';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHeader } from '@/components/shared/page-header';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Input } from '@/components/ui/input';
import { formatISTWithTime } from '@/utils/format-date';
import { ArrowLeft, FileText } from 'lucide-react';
import Link from 'next/link';
import { ColumnDef } from '@tanstack/react-table';

interface AuditEntry {
  id: string;
  userId: string;
  action: string;
  entityId: string | null;
  details: string | null;
  ipAddress: string | null;
  createdAt: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const ACTION_COLORS: Record<string, string> = {
  PIN_FAILED: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  ENTRY_DELETED: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  ENTRY_CREATED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  ENTRY_APPROVED: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  EXPORT_DOWNLOADED: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  MODULE_OPENED: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  MODULE_CLOSED: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  IMPREST_CREATED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  IMPREST_REPLENISHED: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  IMPREST_SETTLED: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  PETTY_EXPENSE_ADDED: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
};

const DEFAULT_ACTION_COLOR = 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400';

function parseDetails(raw: string | null): string {
  if (!raw) return '—';
  try {
    const obj = JSON.parse(raw) as Record<string, unknown>;
    return Object.entries(obj)
      .map(([k, v]) => `${k}: ${v}`)
      .join(', ');
  } catch {
    return raw;
  }
}

const columns: ColumnDef<AuditEntry, unknown>[] = [
  {
    accessorKey: 'createdAt',
    header: 'Timestamp',
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-gray-600 dark:text-gray-400">
        {formatISTWithTime(row.original.createdAt)}
      </span>
    ),
  },
  {
    accessorKey: 'userId',
    header: 'User',
    cell: ({ row }) => (
      <span className="font-mono text-xs text-gray-600 dark:text-gray-400">
        {row.original.userId.slice(0, 8)}…
      </span>
    ),
  },
  {
    accessorKey: 'action',
    header: 'Action',
    cell: ({ row }) => {
      const action = row.original.action;
      const colorClass = ACTION_COLORS[action] || DEFAULT_ACTION_COLOR;
      return (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${colorClass}`}
        >
          {action.replace(/_/g, ' ')}
        </span>
      );
    },
  },
  {
    accessorKey: 'details',
    header: 'Details',
    cell: ({ row }) => (
      <span className="max-w-xs truncate text-sm text-gray-600 dark:text-gray-400">
        {parseDetails(row.original.details)}
      </span>
    ),
  },
];

export default function CashAuditPage() {
  const { isVerified, isExpired } = useCashSessionStore();
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [page, setPage] = useState(1);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    if (!isVerified || isExpired()) {
      setShowPin(true);
    }
  }, [isVerified, isExpired]);

  const fetchData = useCallback(async () => {
    if (!isVerified || isExpired()) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '25',
      });
      if (startDate) params.set('startDate', startDate);
      if (endDate) params.set('endDate', endDate);

      const res = await fetch(`/api/cash/audit-log?${params}`);
      if (res.ok) {
        const json = await res.json();
        setEntries(json.data || []);
        setPagination(json.pagination || null);
      }
    } catch { /* empty */ }
    setLoading(false);
  }, [isVerified, isExpired, page, startDate, endDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (!isVerified) {
    return <PinEntryModal open={showPin} onClose={() => setShowPin(false)} />;
  }

  if (loading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/cash"
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
      </div>

      <PageHeader
        title="Cash Audit Trail"
        description="Complete log of all cash module actions"
      />

      {/* Date Range Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600 dark:text-gray-400">
            From:
          </label>
          <Input
            type="date"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setPage(1);
            }}
            className="w-auto"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600 dark:text-gray-400">
            To:
          </label>
          <Input
            type="date"
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              setPage(1);
            }}
            className="w-auto"
          />
        </div>
        {(startDate || endDate) && (
          <button
            onClick={() => {
              setStartDate('');
              setEndDate('');
              setPage(1);
            }}
            className="text-sm text-blue-600 hover:underline dark:text-blue-400"
          >
            Clear
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-8 w-8 text-muted-foreground" />}
          message="No audit entries"
          description="Actions in the cash module will appear here"
        />
      ) : (
        <DataTable
          columns={columns}
          data={entries}
          pagination={pagination ?? undefined}
          onPageChange={setPage}
        />
      )}

      <PinEntryModal open={showPin} onClose={() => setShowPin(false)} />
    </div>
  );
}
