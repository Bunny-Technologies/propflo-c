'use client';

import { useState, useMemo } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { useProjectStore } from '@/stores/project-store';
import {
  FileWarning,
  AlertTriangle,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowUpDown,
  ExternalLink,
  Filter,
  RefreshCw,
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { Button } from '@/components/ui/button';
import { useSWRFetch } from '@/hooks/use-swr-fetch';

type ExpiryStatus = 'EXPIRED' | 'CRITICAL' | 'WARNING' | 'OK';

interface ExpiryItem {
  name: string;
  category: string;
  expiryDate: string;
  status: ExpiryStatus;
  daysRemaining: number;
  entityLink: string;
}

interface ExpiryData {
  items: ExpiryItem[];
  summary: {
    expired: number;
    critical: number;
    warning: number;
    ok: number;
    total: number;
  };
}

const STATUS_CONFIG: Record<
  ExpiryStatus,
  { label: string; bg: string; text: string; border: string; icon: React.ComponentType<{ className?: string }> }
> = {
  EXPIRED: {
    label: 'Expired',
    bg: 'bg-gray-900 dark:bg-gray-100',
    text: 'text-white dark:text-gray-900',
    border: 'border-gray-900 dark:border-gray-100',
    icon: XCircle,
  },
  CRITICAL: {
    label: '< 30 days',
    bg: 'bg-red-50 dark:bg-red-950',
    text: 'text-red-700 dark:text-red-300',
    border: 'border-red-200 dark:border-red-800',
    icon: AlertTriangle,
  },
  WARNING: {
    label: '30–90 days',
    bg: 'bg-amber-50 dark:bg-amber-950',
    text: 'text-amber-700 dark:text-amber-300',
    border: 'border-amber-200 dark:border-amber-800',
    icon: Clock,
  },
  OK: {
    label: '> 90 days',
    bg: 'bg-emerald-50 dark:bg-emerald-950',
    text: 'text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-200 dark:border-emerald-800',
    icon: CheckCircle2,
  },
};

const CATEGORIES = [
  'All',
  'RERA Registration',
  'Fire NOC',
  'Lift Inspection',
  'Environmental Clearance',
  'Equipment Warranty',
  'AMC Contracts',
  'Building Permit',
];

type SortField = 'expiryDate' | 'name' | 'category';
type SortDir = 'asc' | 'desc';

export default function DocumentExpiryPage() {
  const [sortField, setSortField] = useState<SortField>('expiryDate');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatus, setFilterStatus] = useState<ExpiryStatus | 'ALL'>('ALL');

  const project = useProjectStore((s) => s.currentProject);
  const projectId = project?.id ?? null;
  const orgId = project?.orgId ?? null;

  const url = orgId
    ? `/api/settings/document-expiry?${new URLSearchParams({ orgId, ...(projectId ? { projectId } : {}) })}`
    : null;
  const { data, isLoading: loading, error: fetchError, mutate } = useSWRFetch<ExpiryData>(url);
  const error = fetchError?.message ?? null;

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const filteredItems = useMemo(() => {
    if (!data) return [];
    let items = [...data.items];

    if (filterCategory !== 'All') {
      items = items.filter((i) => i.category === filterCategory);
    }
    if (filterStatus !== 'ALL') {
      items = items.filter((i) => i.status === filterStatus);
    }

    items.sort((a, b) => {
      let cmp = 0;
      if (sortField === 'expiryDate') {
        cmp = new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
      } else if (sortField === 'name') {
        cmp = a.name.localeCompare(b.name);
      } else {
        cmp = a.category.localeCompare(b.category);
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return items;
  }, [data, sortField, sortDir, filterCategory, filterStatus]);

  if (!orgId) {
    return (
      <div className="p-6">
        <PageHeader title="Document Expiry Tracker" description="Monitor expiry dates across all documents and certifications" />
        <EmptyState
          icon={<FileWarning className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view document expiry tracking."
        />
      </div>
    );
  }

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Document Expiry Tracker" description="Monitor expiry dates across certifications, warranties, and contracts" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-red-500" />}
          message="Failed to load document data"
          description={error}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  const exportColumns = [
    { header: 'Document', accessor: 'name' },
    { header: 'Category', accessor: 'category' },
    { header: 'Expiry Date', accessor: 'expiryDate', format: 'date' },
    { header: 'Status', accessor: 'status' },
    { header: 'Days Remaining', accessor: (r: ExpiryItem) => String(r.daysRemaining) },
  ] satisfies ExportColumn<ExpiryItem>[];

  const summary = data?.summary ?? { expired: 0, critical: 0, warning: 0, ok: 0, total: 0 };

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Document Expiry Tracker"
        description="Monitor expiry dates across certifications, warranties, and contracts"
        action={<ExportButton data={filteredItems} columns={exportColumns} filename="document-expiry" />}
      />

      {/* Alert summary cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <button
          onClick={() => setFilterStatus(filterStatus === 'EXPIRED' ? 'ALL' : 'EXPIRED')}
          className={cn(
            'rounded-xl border p-4 text-left transition-all hover:shadow-sm',
            filterStatus === 'EXPIRED' ? 'ring-2 ring-gray-900 dark:ring-gray-100' : '',
            'bg-gray-900 dark:bg-gray-100'
          )}
        >
          <div className="flex items-center gap-2">
            <XCircle className="h-5 w-5 text-white dark:text-gray-900" />
            <span className="text-sm font-medium text-white dark:text-gray-900">Expired</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-white dark:text-gray-900">{summary.expired}</p>
        </button>

        <button
          onClick={() => setFilterStatus(filterStatus === 'CRITICAL' ? 'ALL' : 'CRITICAL')}
          className={cn(
            'rounded-xl border p-4 text-left transition-all hover:shadow-sm',
            filterStatus === 'CRITICAL' ? 'ring-2 ring-red-500' : '',
            'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950'
          )}
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
            <span className="text-sm font-medium text-red-700 dark:text-red-300">Expiring &lt; 30 days</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-red-800 dark:text-red-200">{summary.critical}</p>
        </button>

        <button
          onClick={() => setFilterStatus(filterStatus === 'WARNING' ? 'ALL' : 'WARNING')}
          className={cn(
            'rounded-xl border p-4 text-left transition-all hover:shadow-sm',
            filterStatus === 'WARNING' ? 'ring-2 ring-amber-500' : '',
            'border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950'
          )}
        >
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            <span className="text-sm font-medium text-amber-700 dark:text-amber-300">30–90 days</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-amber-800 dark:text-amber-200">{summary.warning}</p>
        </button>

        <button
          onClick={() => setFilterStatus(filterStatus === 'OK' ? 'ALL' : 'OK')}
          className={cn(
            'rounded-xl border p-4 text-left transition-all hover:shadow-sm',
            filterStatus === 'OK' ? 'ring-2 ring-emerald-500' : '',
            'border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950'
          )}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">&gt; 90 days</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-emerald-800 dark:text-emerald-200">{summary.ok}</p>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground">Category:</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                filterCategory === cat
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'hover:bg-accent'
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {filteredItems.length === 0 && !loading ? (
        <EmptyState
          icon={<FileWarning className="h-8 w-8 text-muted-foreground" />}
          message="No documents found"
          description={
            filterCategory !== 'All' || filterStatus !== 'ALL'
              ? 'Try adjusting your filters.'
              : 'No documents with expiry dates are tracked for this project.'
          }
        />
      ) : (
        <div className="rounded-lg border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left">
                    <button
                      className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-gray-500 hover:text-gray-700"
                      onClick={() => toggleSort('name')}
                    >
                      Document
                      <ArrowUpDown className="h-3.5 w-3.5" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left">
                    <button
                      className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-gray-500 hover:text-gray-700"
                      onClick={() => toggleSort('category')}
                    >
                      Category
                      <ArrowUpDown className="h-3.5 w-3.5" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left">
                    <button
                      className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-gray-500 hover:text-gray-700"
                      onClick={() => toggleSort('expiryDate')}
                    >
                      Expiry Date
                      <ArrowUpDown className="h-3.5 w-3.5" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Days Left
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item, idx) => {
                  const cfg = STATUS_CONFIG[item.status];
                  const Icon = cfg.icon;
                  return (
                    <tr
                      key={`${item.name}-${idx}`}
                      className={cn(
                        'border-b transition-colors last:border-0',
                        item.status === 'EXPIRED' && 'bg-gray-50 dark:bg-gray-900/50',
                        item.status === 'CRITICAL' && 'bg-red-50/30 dark:bg-red-950/20'
                      )}
                    >
                      <td className="px-4 py-3 text-sm font-medium">{item.name}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{item.category}</td>
                      <td className="px-4 py-3 text-sm">{formatDate(item.expiryDate)}</td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
                            cfg.bg,
                            cfg.text,
                            cfg.border
                          )}
                        >
                          <Icon className="h-3 w-3" />
                          {cfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'text-sm font-semibold tabular-nums',
                            item.status === 'EXPIRED' && 'text-gray-900 dark:text-gray-100',
                            item.status === 'CRITICAL' && 'text-red-600 dark:text-red-400',
                            item.status === 'WARNING' && 'text-amber-600 dark:text-amber-400',
                            item.status === 'OK' && 'text-emerald-600 dark:text-emerald-400'
                          )}
                        >
                          {item.daysRemaining < 0
                            ? `${Math.abs(item.daysRemaining)}d overdue`
                            : `${item.daysRemaining}d`}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={item.entityLink}
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400"
                        >
                          View <ExternalLink className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
