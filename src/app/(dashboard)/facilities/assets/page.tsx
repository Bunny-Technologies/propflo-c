'use client';

import { useState } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { useProjectStore } from '@/stores/project-store';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { Plus, Wrench, AlertTriangle, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { CreateDialog } from '@/components/shared/create-dialog';

const ASSET_CATEGORY_OPTIONS = [
  { value: 'ELEVATOR', label: 'Elevator' },
  { value: 'GENERATOR', label: 'Generator / DG Set' },
  { value: 'PUMP', label: 'Pump' },
  { value: 'STP', label: 'Sewage Treatment Plant' },
  { value: 'WTP', label: 'Water Treatment Plant' },
  { value: 'TRANSFORMER', label: 'Transformer' },
  { value: 'CCTV', label: 'CCTV' },
  { value: 'FIRE_SYSTEM', label: 'Fire Safety System' },
  { value: 'GYM_EQUIPMENT', label: 'Gym Equipment' },
  { value: 'POOL_EQUIPMENT', label: 'Pool Equipment' },
  { value: 'SOLAR_PANEL', label: 'Solar Panel' },
  { value: 'INTERCOM', label: 'Intercom' },
  { value: 'ACCESS_CONTROL', label: 'Access Control' },
  { value: 'BOOM_BARRIER', label: 'Boom Barrier' },
  { value: 'WATER_HEATER', label: 'Water Heater' },
  { value: 'AC_SYSTEM', label: 'HVAC / AC System' },
  { value: 'LANDSCAPE_EQUIPMENT', label: 'Landscape Equipment' },
];

const assetExportColumns = [
  { header: 'Name', accessor: 'name' },
  { header: 'Asset Code', accessor: (r: AssetRow) => r.assetCode || '' },
  { header: 'Category', accessor: 'category' },
  { header: 'Status', accessor: 'status' },
  { header: 'Location', accessor: (r: AssetRow) => r.location || '' },
  { header: 'Make', accessor: (r: AssetRow) => r.make || '' },
  { header: 'Model', accessor: (r: AssetRow) => r.model || '' },
  { header: 'Next Service Date', accessor: 'nextServiceDate', format: 'date' },
] satisfies ExportColumn<AssetRow>[];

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
  const [page, setPage] = useState(1);

  const assetsUrl = projectId
    ? `/api/facilities/assets?projectId=${projectId}&page=${page}&limit=20`
    : null;
  const predictiveUrl = projectId
    ? `/api/facilities/predictive?projectId=${projectId}`
    : null;

  const { data: assetsResponse, isLoading: assetsLoading, error, mutate } = useSWRFetch<{ data: AssetRow[]; pagination: Pagination }>(assetsUrl);
  const { data: predictiveResponse, isLoading: predictiveLoading } = useSWRFetch<{ predictions: Prediction[] }>(predictiveUrl);

  const assets = assetsResponse?.data ?? [];
  const pagination = assetsResponse?.pagination ?? null;
  const predictions = predictiveResponse?.predictions ?? [];
  const loading = assetsLoading || predictiveLoading;

  const createAssetAction = projectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Add Asset</Button>}
      title="Add Asset"
      description="Register equipment, machinery, or community asset"
      submitLabel="Create asset"
      successMessage="Asset added"
      endpoint="/api/facilities/assets"
      size="lg"
      onSuccess={() => mutate()}
      fields={[
        { name: 'name', label: 'Asset Name', type: 'text', required: true, placeholder: 'e.g. Lift A1', span: 2 },
        { name: 'assetCode', label: 'Asset Code', type: 'text', placeholder: 'Optional unique identifier' },
        { name: 'category', label: 'Category', type: 'select', required: true, options: ASSET_CATEGORY_OPTIONS },
        { name: 'location', label: 'Location', type: 'text', placeholder: 'e.g. Tower B - Basement' },
        { name: 'make', label: 'Make', type: 'text', placeholder: 'Manufacturer' },
        { name: 'model', label: 'Model', type: 'text' },
        { name: 'serialNumber', label: 'Serial Number', type: 'text' },
        { name: 'purchaseDate', label: 'Purchase Date', type: 'date' },
        { name: 'purchaseCost', label: 'Purchase Cost (₹)', type: 'currency', helperText: 'In rupees, stored as paise' },
      ]}
      buildPayload={(form) => {
        const cost = parseFloat(form.purchaseCost || '0');
        return {
          projectId,
          name: form.name,
          assetCode: form.assetCode || null,
          category: form.category,
          location: form.location || null,
          make: form.make || null,
          model: form.model || null,
          serialNumber: form.serialNumber || null,
          purchaseDate: form.purchaseDate ? new Date(form.purchaseDate).toISOString() : null,
          purchaseCost: form.purchaseCost ? Math.round(cost * 100) : null,
        };
      }}
    />
  ) : null;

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
          description={error?.message ?? 'Unknown error'}
          action={
            <Button variant="outline" onClick={() => mutate()}>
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
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={assets} columns={assetExportColumns} filename="assets" />
            {createAssetAction}
          </div>
        }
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
          action={createAssetAction ?? undefined}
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
