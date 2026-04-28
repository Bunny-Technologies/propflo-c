'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { formatIST } from '@/utils/format-date';
import { ENTITY_CONFIGS, type EntityName } from '@/lib/report-entities';
import {
  Plus,
  FileBarChart,
  Trash2,
  ExternalLink,
  Calendar,
  Columns3,
} from 'lucide-react';

interface SavedReport {
  id: string;
  name: string;
  entity: string;
  columns: string[];
  filters: unknown;
  groupBy: string | null;
  aggregates: unknown;
  sortField: string | null;
  sortDirection: string;
  createdAt: string;
  updatedAt: string;
}

export default function SavedReportsPage() {
  const router = useRouter();
  const [reports, setReports] = useState<SavedReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/reports/saved');
      const json = await res.json();
      if (res.ok) {
        setReports(json.data || []);
      } else {
        setError(json.error || 'Failed to load reports');
      }
    } catch {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/reports/saved?id=${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setReports((prev) => prev.filter((r) => r.id !== id));
        toast.success('Report deleted');
      }
    } catch {
      setError('Failed to delete report');
      toast.error('Failed to delete report');
    }
  };

  const openInBuilder = (report: SavedReport) => {
    const params = new URLSearchParams();
    params.set('entity', report.entity);
    params.set('columns', report.columns.join(','));
    if (report.filters) {
      params.set('filters', encodeURIComponent(JSON.stringify(report.filters)));
    }
    if (report.groupBy) {
      params.set('groupBy', report.groupBy);
    }
    if (report.aggregates) {
      params.set(
        'aggregates',
        encodeURIComponent(JSON.stringify(report.aggregates))
      );
    }
    if (report.sortField) {
      params.set('sortField', report.sortField);
      params.set('sortDirection', report.sortDirection);
    }
    router.push(`/reports/builder?${params.toString()}`);
  };

  const getEntityLabel = (entity: string): string => {
    if (entity in ENTITY_CONFIGS) {
      return ENTITY_CONFIGS[entity as EntityName].label;
    }
    return entity;
  };

  if (loading) {
    return <PageSkeleton />;
  }

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="Saved Reports"
        description="View, reload, or delete your custom reports"
        action={
          <Button onClick={() => router.push('/reports/builder')}>
            <Plus className="mr-2 h-4 w-4" />
            New Report
          </Button>
        }
      />

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      {reports.length === 0 ? (
        <EmptyState
          icon={<FileBarChart className="h-8 w-8 text-muted-foreground" />}
          message="No saved reports"
          description="Create a custom report in the Report Builder and save it for quick access later."
          action={
            <Button onClick={() => router.push('/reports/builder')}>
              <Plus className="mr-2 h-4 w-4" />
              Create Report
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reports.map((report) => (
            <div
              key={report.id}
              className="rounded-xl border bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:bg-zinc-900"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold truncate">{report.name}</h3>
                  <span className="mt-1 inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                    {getEntityLabel(report.entity)}
                  </span>
                </div>
                <ConfirmDialog
                  trigger={
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-500 hover:text-red-700 ml-2"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  }
                  title="Delete Report"
                  description={`Are you sure you want to delete "${report.name}"? This action cannot be undone.`}
                  onConfirm={() => handleDelete(report.id)}
                  confirmText="Delete"
                  destructive
                />
              </div>

              <div className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Columns3 className="h-3.5 w-3.5" />
                  {report.columns.length} column{report.columns.length !== 1 && 's'}
                  {report.groupBy && (
                    <span className="text-xs">&middot; Grouped by {report.groupBy}</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatIST(report.createdAt)}
                </div>
              </div>

              <Button
                className="mt-4 w-full"
                variant="outline"
                onClick={() => openInBuilder(report)}
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                Open in Builder
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
