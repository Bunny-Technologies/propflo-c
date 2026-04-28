'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { useProjectStore } from '@/stores/project-store';
import { formatINR } from '@/utils/format-currency';
import { Building2, ChevronDown, ChevronRight, Layers, DoorOpen, RefreshCw } from 'lucide-react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';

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

interface FloorGroup {
  floor: number;
  units: Unit[];
}

interface TowerGroup {
  name: string;
  floors: FloorGroup[];
  unitCount: number;
  floorCount: number;
}

export default function ProjectHierarchyPage() {
  const currentProject = useProjectStore((s) => s.currentProject);
  const [expandedTowers, setExpandedTowers] = useState<Set<string>>(new Set());
  const [expandedFloors, setExpandedFloors] = useState<Set<string>>(new Set());
  const hasAutoExpanded = useRef(false);

  const unitUrl = currentProject?.id ? `/api/sales/units?projectId=${currentProject.id}&limit=500` : null;
  const { data: response, isLoading: loading, error: fetchError, mutate } = useSWRFetch<{ data: Unit[] }>(unitUrl);

  const towers = useMemo(() => {
    const units = response?.data ?? [];
    if (units.length === 0) return [];

    const towerMap = new Map<string, Unit[]>();
    for (const u of units) {
      const name = u.tower?.name ?? 'Unassigned';
      if (!towerMap.has(name)) towerMap.set(name, []);
      towerMap.get(name)!.push(u);
    }

    return Array.from(towerMap.entries()).map(([name, tUnits]) => {
      const floorMap = new Map<number, Unit[]>();
      for (const u of tUnits) {
        if (!floorMap.has(u.floor)) floorMap.set(u.floor, []);
        floorMap.get(u.floor)!.push(u);
      }
      const floors: FloorGroup[] = Array.from(floorMap.entries())
        .sort(([a], [b]) => b - a)
        .map(([floor, fUnits]) => ({
          floor,
          units: fUnits.sort((a, b) => a.unitNumber.localeCompare(b.unitNumber)),
        }));

      return { name, floors, unitCount: tUnits.length, floorCount: floors.length };
    });
  }, [response]);

  useEffect(() => {
    if (!hasAutoExpanded.current && towers.length > 0) {
      setExpandedTowers(new Set([towers[0].name]));
      hasAutoExpanded.current = true;
    }
  }, [towers]);

  const toggleTower = (name: string) => {
    setExpandedTowers((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const toggleFloor = (key: string) => {
    setExpandedFloors((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  if (loading) return <PageSkeleton />;

  if (fetchError) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Project Hierarchy" description="Towers, floors, and units structure" />
        <EmptyState
          icon={<Building2 className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load hierarchy"
          description={fetchError.message}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  const totalUnits = towers.reduce((sum, t) => sum + t.unitCount, 0);
  const totalFloors = towers.reduce((sum, t) => sum + t.floorCount, 0);

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Project Hierarchy"
        description="Tower, floor, and unit structure for the active project"
      />

      {towers.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-8 w-8 text-muted-foreground" />}
          message="No project hierarchy defined"
          description="Units will appear here once towers are configured for this project."
        />
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border bg-card p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-950">
                  <Building2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Towers / Zones</p>
                  <p className="text-2xl font-semibold">{towers.length}</p>
                </div>
              </div>
            </div>
            <div className="rounded-xl border bg-card p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-950">
                  <Layers className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Floors</p>
                  <p className="text-2xl font-semibold">{totalFloors}</p>
                </div>
              </div>
            </div>
            <div className="rounded-xl border bg-card p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950">
                  <DoorOpen className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Units</p>
                  <p className="text-2xl font-semibold">{totalUnits}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Hierarchy tree */}
          <div className="space-y-3">
            {towers.map((tower) => {
              const isExpanded = expandedTowers.has(tower.name);
              return (
                <div key={tower.name} className="rounded-xl border bg-card overflow-hidden">
                  <button
                    onClick={() => toggleTower(tower.name)}
                    className="flex w-full items-center gap-3 px-5 py-4 text-left hover:bg-muted/50 transition-colors"
                  >
                    {isExpanded ? (
                      <ChevronDown className="h-5 w-5 text-muted-foreground shrink-0" />
                    ) : (
                      <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" />
                    )}
                    <Building2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <span className="font-semibold text-sm">{tower.name}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {tower.floorCount} floor{tower.floorCount !== 1 ? 's' : ''} &middot; {tower.unitCount} unit{tower.unitCount !== 1 ? 's' : ''}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="border-t">
                      {tower.floors.map((floorGroup) => {
                        const floorKey = `${tower.name}-F${floorGroup.floor}`;
                        const floorExpanded = expandedFloors.has(floorKey);
                        return (
                          <div key={floorKey}>
                            <button
                              onClick={() => toggleFloor(floorKey)}
                              className="flex w-full items-center gap-3 pl-12 pr-5 py-3 text-left hover:bg-muted/30 transition-colors border-b border-dashed last:border-b-0"
                            >
                              {floorExpanded ? (
                                <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                              ) : (
                                <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                              )}
                              <Layers className="h-4 w-4 text-amber-500 shrink-0" />
                              <span className="text-sm font-medium">Floor {floorGroup.floor}</span>
                              <span className="text-xs text-muted-foreground ml-auto">
                                {floorGroup.units.length} unit{floorGroup.units.length !== 1 ? 's' : ''}
                              </span>
                            </button>
                            {floorExpanded && (
                              <div className="pl-20 pr-5 pb-3 pt-1">
                                <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                                  {floorGroup.units.map((unit) => (
                                    <div
                                      key={unit.id}
                                      className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm bg-muted/30"
                                    >
                                      <div className="min-w-0">
                                        <p className="font-medium truncate">{unit.unitNumber}</p>
                                        <p className="text-xs text-muted-foreground">
                                          {unit.superArea ? `${unit.superArea} sqft` : '—'}
                                          {unit.bhk ? ` · ${unit.bhk}` : ''}
                                        </p>
                                      </div>
                                      <div className="flex flex-col items-end gap-1 shrink-0 ml-2">
                                        <StatusBadge status={unit.status} />
                                        <span className="text-xs text-muted-foreground">
                                          {formatINR(unit.currentPrice)}
                                        </span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
