'use client';

import { useState } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ClipboardList, ChevronLeft, ChevronRight, Search, X, RefreshCw } from 'lucide-react';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';

interface AuditLogEntry {
  id: string;
  userId: string;
  action: string;
  entity: string;
  entityId: string;
  oldValue: Record<string, unknown> | null;
  newValue: Record<string, unknown> | null;
  ipAddress: string | null;
  createdAt: string;
  user: { name: string | null; email: string };
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const ENTITY_TYPES = [
  'Asset', 'Booking', 'Lead', 'Lease', 'LeaseInvoice', 'MaintenanceBill',
  'Resident', 'Tenant', 'Unit', 'Vendor', 'VisitorEntry', 'HelpdeskTicket',
];

const ACTION_TYPES = ['CREATE', 'UPDATE', 'DELETE'];

function formatIST(dateStr: string): string {
  return new Date(dateStr).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function ChangeDiff({ oldValue, newValue }: { oldValue: Record<string, unknown> | null; newValue: Record<string, unknown> | null }) {
  if (!oldValue && !newValue) return <span className="text-muted-foreground">—</span>;

  if (!oldValue && newValue) {
    return (
      <div className="text-xs space-y-0.5">
        {Object.entries(newValue).slice(0, 3).map(([key, val]) => (
          <div key={key}><span className="text-muted-foreground">{key}:</span> <span className="text-green-600 dark:text-green-400">{String(val)}</span></div>
        ))}
        {Object.keys(newValue).length > 3 && <div className="text-muted-foreground">+{Object.keys(newValue).length - 3} more</div>}
      </div>
    );
  }

  const allKeys = new Set([...Object.keys(oldValue ?? {}), ...Object.keys(newValue ?? {})]);
  const changedKeys = Array.from(allKeys).filter(
    (k) => JSON.stringify((oldValue as Record<string, unknown>)?.[k]) !== JSON.stringify((newValue as Record<string, unknown>)?.[k])
  );

  if (changedKeys.length === 0) return <span className="text-muted-foreground">No changes</span>;

  return (
    <div className="text-xs space-y-0.5">
      {changedKeys.slice(0, 3).map((key) => (
        <div key={key}>
          <span className="text-muted-foreground">{key}:</span>{' '}
          <span className="text-red-500 line-through">{String((oldValue as Record<string, unknown>)?.[key] ?? '')}</span>
          {' → '}
          <span className="text-green-600 dark:text-green-400">{String((newValue as Record<string, unknown>)?.[key] ?? '')}</span>
        </div>
      ))}
      {changedKeys.length > 3 && <div className="text-muted-foreground">+{changedKeys.length - 3} more</div>}
    </div>
  );
}

export default function AuditLogPage() {
  const [page, setPage] = useState(1);

  const [entityFilter, setEntityFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const auditParams = new URLSearchParams();
  auditParams.set('page', String(page));
  auditParams.set('limit', '20');
  if (entityFilter) auditParams.set('entity', entityFilter);
  if (actionFilter) auditParams.set('action', actionFilter);
  if (searchQuery) auditParams.set('search', searchQuery);
  if (startDate) auditParams.set('startDate', startDate);
  if (endDate) auditParams.set('endDate', endDate);

  const auditUrl = `/api/settings/audit-log?${auditParams.toString()}`;
  const { data: auditResponse, isLoading, error: swrError, mutate } = useSWRFetch<{ data: AuditLogEntry[]; pagination: Pagination }>(auditUrl);
  const logs = auditResponse?.data ?? [];
  const pagination = auditResponse?.pagination ?? { page: 1, limit: 20, total: 0, totalPages: 0 };
  const loading = isLoading;
  const error = swrError?.message ?? null;

  const clearFilters = () => {
    setEntityFilter('');
    setActionFilter('');
    setSearchQuery('');
    setStartDate('');
    setEndDate('');
  };

  const hasFilters = entityFilter || actionFilter || searchQuery || startDate || endDate;

  const auditExportColumns = [
    { header: 'Timestamp', accessor: 'createdAt', format: 'date' },
    { header: 'User', accessor: (r: AuditLogEntry) => r.user.name ?? r.user.email },
    { header: 'Action', accessor: 'action' },
    { header: 'Entity', accessor: 'entity' },
    { header: 'Entity ID', accessor: 'entityId' },
    { header: 'IP Address', accessor: (r: AuditLogEntry) => r.ipAddress || '' },
  ] satisfies ExportColumn<AuditLogEntry>[];

  if (loading && logs.length === 0) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Audit Log" description="Track all changes across the platform" />
        <EmptyState
          icon={<ClipboardList className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load audit logs"
          description={error}
          action={<Button variant="outline" onClick={() => { setPage(1); mutate(); }}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Audit Log"
        description="Track all changes across the platform"
        action={<ExportButton data={logs} columns={auditExportColumns} filename="audit-log" />}
      />

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-end">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search user or entity ID…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 w-56"
          />
        </div>

        <select
          value={entityFilter}
          onChange={(e) => setEntityFilter(e.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="">All Entities</option>
          {ENTITY_TYPES.map((e) => <option key={e} value={e}>{e}</option>)}
        </select>

        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="">All Actions</option>
          {ACTION_TYPES.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>

        <Input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="w-40"
          placeholder="Start date"
        />
        <Input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="w-40"
          placeholder="End date"
        />

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            <X className="mr-1 h-4 w-4" />Clear
          </Button>
        )}
      </div>

      {/* Table */}
      {logs.length === 0 && !loading ? (
        <EmptyState
          icon={<ClipboardList className="h-8 w-8 text-muted-foreground" />}
          message="No audit logs found"
          description={hasFilters ? 'Try adjusting filters.' : 'Activity will appear here as changes are made.'}
        />
      ) : (
        <div className="rounded-lg border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Timestamp</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">User</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Action</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Entity</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Entity ID</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Changes</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">{formatIST(log.createdAt)}</td>
                  <td className="px-3 py-2 whitespace-nowrap">{log.user.name ?? log.user.email}</td>
                  <td className="px-3 py-2"><StatusBadge status={log.action} /></td>
                  <td className="px-3 py-2 font-medium">{log.entity}</td>
                  <td className="px-3 py-2 font-mono text-xs text-muted-foreground max-w-[120px] truncate">{log.entityId}</td>
                  <td className="px-3 py-2 max-w-[260px]">
                    <ChangeDiff oldValue={log.oldValue} newValue={log.newValue} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            Showing {(pagination.page - 1) * pagination.limit + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-4 w-4" />Prev
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage(p => p + 1)}
            >
              Next<ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
