'use client';

import { useProjectStore } from '@/stores/project-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Gauge } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { useSWRFetch } from '@/hooks/use-swr-fetch';

interface AreaEntry {
  id: string;
  zoneName: string;
  carpetArea: number | null;
  builtUpArea: number | null;
  superBuiltUpArea: number | null;
  commonArea: number | null;
  loadingFactor: number | null;
}

export default function AreaStatementPage() {
  const { currentProjectId } = useProjectStore();

  const url = currentProjectId ? `/api/design/areas?projectId=${currentProjectId}` : null;
  const { data: response, isLoading: loading, error: fetchError, mutate } = useSWRFetch<{ data: AreaEntry[] }>(url);
  const data = response?.data ?? [];
  const error = fetchError?.message ?? null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Area Statement" description="Track carpet, built-up, and super built-up areas" />
        <EmptyState
          icon={<Gauge className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view area statements."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Area Statement" description="Track carpet, built-up, and super built-up areas" />
        <EmptyState
          icon={<Gauge className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load area data"
          description={error}
          action={<Button onClick={() => mutate()}>Retry</Button>}
        />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Area Statement" description="Track carpet, built-up, and super built-up areas" />
        <EmptyState
          icon={<Gauge className="h-8 w-8 text-muted-foreground" />}
          message="No area statements defined"
          description="Define area breakdowns for units, common areas, and amenities."
        />
      </div>
    );
  }

  const exportColumns = [
    { header: 'Zone', accessor: 'zoneName' as const },
    { header: 'Carpet Area', accessor: 'carpetArea' as const, format: 'number' as const },
    { header: 'Built-Up Area', accessor: 'builtUpArea' as const, format: 'number' as const },
    { header: 'Super Built-Up', accessor: 'superBuiltUpArea' as const, format: 'number' as const },
    { header: 'Common Area', accessor: 'commonArea' as const, format: 'number' as const },
    { header: 'Loading %', accessor: 'loadingFactor' as const, format: 'number' as const },
  ] satisfies ExportColumn<AreaEntry>[];

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Area Statement"
        description="Track carpet, built-up, and super built-up areas"
        action={<ExportButton data={data} columns={exportColumns} filename="area-statement" />}
      />
      <div className="rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium">Zone / Tower</th>
                <th className="px-4 py-3 text-right font-medium">Carpet Area (sqft)</th>
                <th className="px-4 py-3 text-right font-medium">Built-Up (sqft)</th>
                <th className="px-4 py-3 text-right font-medium">Super Built-Up (sqft)</th>
                <th className="px-4 py-3 text-right font-medium">Common (sqft)</th>
                <th className="px-4 py-3 text-right font-medium">Loading %</th>
              </tr>
            </thead>
            <tbody>
              {data.map((a) => (
                <tr key={a.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{a.zoneName}</td>
                  <td className="px-4 py-3 text-right">{a.carpetArea != null ? a.carpetArea.toLocaleString('en-IN') : '—'}</td>
                  <td className="px-4 py-3 text-right">{a.builtUpArea != null ? a.builtUpArea.toLocaleString('en-IN') : '—'}</td>
                  <td className="px-4 py-3 text-right">{a.superBuiltUpArea != null ? a.superBuiltUpArea.toLocaleString('en-IN') : '—'}</td>
                  <td className="px-4 py-3 text-right">{a.commonArea != null ? a.commonArea.toLocaleString('en-IN') : '—'}</td>
                  <td className="px-4 py-3 text-right">{a.loadingFactor != null ? `${a.loadingFactor}%` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
