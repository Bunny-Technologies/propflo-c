'use client';

import { useEffect, useState, useCallback } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { useProjectStore } from '@/stores/project-store';
import { Plus, Wrench, AlertTriangle, RefreshCw } from 'lucide-react';
import Link from 'next/link';

interface AssetRow {
  id: string;
  name: string;
  assetCode: string | null;
  category: string;
  status: string;
  location: string | null;
  make: string | null;
  model: string | null;
  nextServiceDate: string | null;
}

interface Prediction {
  assetId: string;
  assetName: string;
  category: string;
  location: string | null;
  ticketCount: number;
  predictedServiceDate: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function AssetsPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const [assets, setAssets] = useState<AssetRow[]>([]);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const fetchAssets = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ projectId, page: String(page), limit: '20' });
      const [assetsRes, predictiveRes] = await Promise.all([
        fetch(`/api/facilities/assets?${params}`),
        fetch(`/api/facilities/predictive?projectId=${projectId}`),
      ]);
      if (!assetsRes.ok) throw new Error('Failed to fetch assets');
      const assetsJson = await assetsRes.json();
      setAssets(assetsJson.data);
      setPagination(assetsJson.pagination);

      if (predictiveRes.ok) {
        const predJson = await predictiveRes.json();
        setPredictions(predJson.predictions ?? []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [projectId, page]);

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  if (!projectId) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<Wrench className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to view assets."
        />
      </div>
    );
  }

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Assets" description="Track community assets, equipment, and maintenance schedules" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-red-500" />}
          message="Failed to load assets"
          description={error}
          action={
            <Button variant="outline" onClick={fetchAssets}>
              <RefreshCw className="mr-2 h-4 w-4" />Retry
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Assets"
        description="Track community assets, equipment, and maintenance schedules"
        action={<Button><Plus className="mr-2 h-4 w-4" />Add Asset</Button>}
      />

      {/* Predictive alerts */}
      {predictions.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-amber-700 dark:text-amber-400 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            Predictive Alerts
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {predictions.map((p) => (
              <Link
                key={`${p.assetId}-${p.category}`}
                href={`/facilities/assets/${p.assetId}`}
                className="block"
              >
                <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-4 space-y-2 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-amber-900 dark:text-amber-200">
                        {p.assetName}
                        {p.location ? ` - ${p.location}` : ''}
                      </p>
                      <p className="text-xs text-amber-700 dark:text-amber-400">
                        Likely to need service within 7 days ({p.ticketCount} complaints this month)
                      </p>
                      <p className="text-xs text-amber-600 dark:text-amber-500">
                        Category: {p.category.replace(/_/g, ' ')}
                      </p>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {assets.length === 0 ? (
        <EmptyState
          icon={<Wrench className="h-8 w-8 text-muted-foreground" />}
          message="No assets registered"
          description="Register community assets like lifts, generators, pumps, and equipment."
        />
      ) : (
        <>
          <div className="rounded-lg border">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-4 py-3 text-left font-medium">Asset</th>
                    <th className="px-4 py-3 text-left font-medium">Code</th>
                    <th className="px-4 py-3 text-left font-medium">Category</th>
                    <th className="px-4 py-3 text-left font-medium">Status</th>
                    <th className="px-4 py-3 text-left font-medium">Location</th>
                    <th className="px-4 py-3 text-left font-medium">Make / Model</th>
                  </tr>
                </thead>
                <tbody>
                  {assets.map((asset) => (
                    <tr key={asset.id} className="border-b last:border-b-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium">{asset.name}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground font-mono">
                        {asset.assetCode || '—'}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {asset.category.replace(/_/g, ' ')}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={asset.status} />
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {asset.location || '—'}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {[asset.make, asset.model].filter(Boolean).join(' ') || '—'}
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
