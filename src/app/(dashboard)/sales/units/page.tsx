'use client';

import { useState, useMemo, useEffect } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { useCurrentProject } from '@/hooks/use-current-project';
import { formatINR, formatCompactINR } from '@/utils/format-currency';
import { cn } from '@/lib/utils';
import { Building2 } from 'lucide-react';
import { BHK_LABELS } from '@/types/enums';
import Link from 'next/link';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';

interface Unit {
  id: string;
  unitNumber: string;
  floor: number;
  bhk: string | null;
  superArea: number | null;
  carpetArea: number | null;
  currentPrice: number;
  status: string;
  facing: string | null;
  tower?: { name: string };
}

interface TowerData {
  id: string;
  name: string;
  units: Unit[];
  floors: number;
}

const exportColumns = [
  { header: 'Unit Number', accessor: 'unitNumber' },
  { header: 'Tower', accessor: (r) => r.tower?.name || '' },
  { header: 'Floor', accessor: 'floor', format: 'number' },
  { header: 'BHK', accessor: (r) => r.bhk || '' },
  { header: 'Super Area', accessor: (r) => r.superArea || 0, format: 'number' },
  { header: 'Price', accessor: 'currentPrice', format: 'currency' },
  { header: 'Status', accessor: 'status' },
] satisfies ExportColumn<Unit>[];

const STATUS_COLORS: Record<string, string> = {
  AVAILABLE: 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200',
  BOOKED: 'bg-blue-100 hover:bg-blue-200 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  SOLD: 'bg-purple-100 hover:bg-purple-200 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
  BLOCKED: 'bg-amber-100 hover:bg-amber-200 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
  LEASED: 'bg-cyan-100 hover:bg-cyan-200 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200',
  OCCUPIED: 'bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200',
};

const STATUS_DOT_COLORS: Record<string, string> = {
  AVAILABLE: 'bg-emerald-500',
  BOOKED: 'bg-blue-500',
  SOLD: 'bg-purple-500',
  BLOCKED: 'bg-amber-500',
  LEASED: 'bg-cyan-500',
  OCCUPIED: 'bg-slate-500',
};

export default function UnitsPage() {
  const { currentProject } = useCurrentProject();
  const [selectedTower, setSelectedTower] = useState<string>('');
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [page, setPage] = useState(1);

  const url = currentProject?.id ? `/api/sales/units?projectId=${currentProject.id}&page=${page}&limit=20` : null;
  const { data: response, isLoading: loading } = useSWRFetch<{ data: Unit[]; pagination: { page: number; limit: number; total: number; totalPages: number } }>(url);
  const units = response?.data ?? [];
  const paginationInfo = response?.pagination ?? null;

  const towers = useMemo(() => {
    const towerMap = new Map<string, { name: string; units: Unit[] }>();
    for (const u of units) {
      const tName = u.tower?.name ?? 'Unknown';
      if (!towerMap.has(tName)) towerMap.set(tName, { name: tName, units: [] });
      towerMap.get(tName)!.units.push(u);
    }
    return Array.from(towerMap.entries()).map(([key, val]) => ({
      id: key,
      name: val.name,
      units: val.units.sort((a, b) => a.floor - b.floor || a.unitNumber.localeCompare(b.unitNumber)),
      floors: val.units.length > 0 ? Math.max(...val.units.map((u) => u.floor)) + 1 : 0,
    }));
  }, [units]);

  useEffect(() => {
    if (towers.length > 0 && !selectedTower) {
      setSelectedTower(towers[0].id);
    }
  }, [towers, selectedTower]);

  if (loading) return <PageSkeleton />;

  if (towers.length === 0) {
    return (
      <div className="p-6">
        <PageHeader title="Unit Inventory" description="Interactive floor-plan view" />
        <EmptyState icon={<Building2 className="h-10 w-10" />} message="No units found" description="Units will appear here once towers are set up" />
      </div>
    );
  }

  const tower = towers.find((t) => t.id === selectedTower) ?? towers[0];
  const allStatuses = ['AVAILABLE', 'BOOKED', 'SOLD', 'BLOCKED', 'LEASED', 'OCCUPIED'];
  const statusCounts = Object.fromEntries(
    allStatuses.map((s) => [s, tower.units.filter((u) => u.status === s).length])
  );
  const totalInTower = tower.units.length;

  const summaryBar = allStatuses
    .filter((s) => statusCounts[s] > 0)
    .map((s) => ({
      status: s,
      count: statusCounts[s],
      pct: totalInTower > 0 ? Math.round((statusCounts[s] / totalInTower) * 100) : 0,
    }));

  return (
    <div className="p-6 space-y-5">
      <PageHeader title="Unit Inventory" description="Interactive floor-plan view of all units" action={<ExportButton data={towers.flatMap(t => t.units)} columns={exportColumns} filename="units" />} />

      {/* Tower tabs */}
      <div className="flex gap-2 flex-wrap">
        {towers.map((t) => (
          <button
            key={t.id}
            onClick={() => { setSelectedTower(t.id); setSelectedUnit(null); }}
            className={cn(
              'rounded-lg px-4 py-2 text-sm font-medium transition-colors',
              selectedTower === t.id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            {t.name}
          </button>
        ))}
      </div>

      {/* Legend + Summary bar */}
      <div className="flex flex-wrap items-center gap-4 text-sm">
        {summaryBar.map(({ status, count, pct }) => (
          <div key={status} className="flex items-center gap-1.5">
            <div className={cn('h-2.5 w-2.5 rounded-full', STATUS_DOT_COLORS[status])} />
            <span className="text-muted-foreground">{status} ({count})</span>
          </div>
        ))}
        <div className="ml-auto text-muted-foreground">
          Total: <span className="font-semibold text-foreground">{totalInTower} units</span>
          {' | Available: '}
          <span className="font-semibold text-emerald-600">{statusCounts.AVAILABLE} ({totalInTower > 0 ? Math.round((statusCounts.AVAILABLE / totalInTower) * 100) : 0}%)</span>
        </div>
      </div>

      {/* Grid */}
      <div className="overflow-x-auto rounded-xl border bg-card p-4">
        <div className="min-w-[600px]">
          {Array.from({ length: tower.floors }, (_, i) => tower.floors - 1 - i).map((floor) => {
            const floorUnits = tower.units.filter((u) => u.floor === floor);
            if (floorUnits.length === 0) return null;
            return (
              <div key={floor} className="flex items-center gap-2 mb-1">
                <span className="w-12 text-right text-xs text-muted-foreground font-mono shrink-0">
                  {floor}F
                </span>
                <div className="flex gap-1 flex-1">
                  {floorUnits.map((unit) => (
                    <button
                      key={unit.id}
                      onClick={() => setSelectedUnit(unit)}
                      className={cn(
                        'flex-1 min-w-[48px] h-12 rounded-lg text-[10px] font-medium transition-all flex flex-col items-center justify-center border',
                        STATUS_COLORS[unit.status] ?? 'bg-gray-100',
                        selectedUnit?.id === unit.id && 'ring-2 ring-indigo-600 scale-105 shadow-md',
                      )}
                      title={`${unit.unitNumber} | ${unit.bhk ? BHK_LABELS[unit.bhk] || unit.bhk : ''} | ${formatINR(unit.currentPrice)}`}
                    >
                      <span className="font-semibold leading-tight">{unit.unitNumber.split('-').pop() ?? unit.unitNumber}</span>
                      {unit.bhk && <span className="text-[8px] opacity-70">{(BHK_LABELS[unit.bhk] || unit.bhk).replace('BHK', 'B')}</span>}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pagination */}
      {paginationInfo && paginationInfo.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Showing {(paginationInfo.page - 1) * paginationInfo.limit + 1}–
            {Math.min(paginationInfo.page * paginationInfo.limit, paginationInfo.total)} of {paginationInfo.total} units
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="rounded-md border px-3 py-1.5 hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(paginationInfo.totalPages, p + 1))}
              disabled={page >= paginationInfo.totalPages}
              className="rounded-md border px-3 py-1.5 hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Selected unit detail */}
      {selectedUnit && (
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-medium">Unit {selectedUnit.unitNumber}</h3>
              <div className="mt-1 flex gap-2">
                <StatusBadge status={selectedUnit.status} />
                {selectedUnit.bhk && <StatusBadge status={BHK_LABELS[selectedUnit.bhk] || selectedUnit.bhk} />}
              </div>
            </div>
            <p className="text-xl font-semibold">{formatINR(selectedUnit.currentPrice)}</p>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
            <div><span className="text-muted-foreground">Floor</span><p className="font-medium">{selectedUnit.floor}</p></div>
            <div><span className="text-muted-foreground">Super Area</span><p className="font-medium">{selectedUnit.superArea ? `${selectedUnit.superArea} sqft` : '—'}</p></div>
            <div><span className="text-muted-foreground">Facing</span><p className="font-medium">{selectedUnit.facing ?? '—'}</p></div>
            <div>
              <span className="text-muted-foreground">Price/sqft</span>
              <p className="font-medium">{selectedUnit.superArea ? formatINR(Math.round(selectedUnit.currentPrice / selectedUnit.superArea)) : '—'}</p>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <Link href={`/sales/units/${selectedUnit.id}`} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700">
              View Details
            </Link>
            {selectedUnit.status === 'AVAILABLE' && (
              <Link href="/sales/bookings/new" className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted">
                Create Booking
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
