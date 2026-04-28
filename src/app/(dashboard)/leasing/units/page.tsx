'use client';

import { useEffect, useState, useCallback } from 'react';
import { useProjectStore } from '@/stores/project-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatINR } from '@/utils/format-currency';
import { Building } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';

interface LeasableUnit {
  id: string;
  unitNumber: string;
  floor: number;
  unitType: string | null;
  bhk: string | null;
  status: string;
  carpetArea: number | null;
  basePrice: string | number;
  tower: { name: string } | null;
}

const exportColumns = [
  { header: 'Unit No', accessor: 'unitNumber' },
  { header: 'Tower', accessor: (r) => r.tower?.name || '' },
  { header: 'Floor', accessor: 'floor', format: 'number' },
  { header: 'Type', accessor: (r) => r.unitType || r.bhk || '' },
  { header: 'Status', accessor: 'status' },
  { header: 'Carpet Area (sqft)', accessor: 'carpetArea', format: 'number' },
  { header: 'Base Price', accessor: (r) => Number(r.basePrice), format: 'currency' },
] satisfies ExportColumn<LeasableUnit>[];

export default function LeasableUnitsPage() {
  const { currentProjectId } = useProjectStore();
  const [data, setData] = useState<LeasableUnit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!currentProjectId) { setLoading(false); return; }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/sales/units?projectId=${currentProjectId}&limit=200`);
      if (!res.ok) throw new Error(`Failed to fetch (${res.status})`);
      const json = await res.json();
      setData(json.data ?? []);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [currentProjectId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Leasable Units" description="Manage commercial and retail leasable spaces" />
        <EmptyState
          icon={<Building className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view leasable units."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Leasable Units" description="Manage commercial and retail leasable spaces" />
        <EmptyState
          icon={<Building className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load units"
          description={error}
          action={<Button onClick={fetchData}>Retry</Button>}
        />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Leasable Units" description="Manage commercial and retail leasable spaces" />
        <EmptyState
          icon={<Building className="h-8 w-8 text-muted-foreground" />}
          message="No leasable units"
          description="Add commercial or retail units available for leasing."
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Leasable Units" description="Manage commercial and retail leasable spaces" action={<ExportButton data={data} columns={exportColumns} filename="leasable-units" />} />
      <div className="rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium">Unit No</th>
                <th className="px-4 py-3 text-left font-medium">Tower</th>
                <th className="px-4 py-3 text-right font-medium">Floor</th>
                <th className="px-4 py-3 text-left font-medium">Type</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Carpet Area (sqft)</th>
                <th className="px-4 py-3 text-right font-medium">Base Price</th>
              </tr>
            </thead>
            <tbody>
              {data.map((u) => (
                <tr key={u.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{u.unitNumber}</td>
                  <td className="px-4 py-3">{u.tower?.name || '—'}</td>
                  <td className="px-4 py-3 text-right">{u.floor}</td>
                  <td className="px-4 py-3">{u.unitType || u.bhk || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={u.status} /></td>
                  <td className="px-4 py-3 text-right">{u.carpetArea != null ? `${u.carpetArea}` : '—'}</td>
                  <td className="px-4 py-3 text-right">{formatINR(Number(u.basePrice))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
