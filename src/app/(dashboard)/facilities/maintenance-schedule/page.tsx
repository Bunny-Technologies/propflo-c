'use client';

import { useState } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { StatusBadge } from '@/components/shared/status-badge';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { useProjectStore } from '@/stores/project-store';
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  AlertTriangle,
  RefreshCw,
  Droplets,
  Zap,
  Cog,
  Flame,
  PaintBucket,
  Bug,
  TreePine,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { cn } from '@/lib/utils';
import { CreateDialog } from '@/components/shared/create-dialog';
import { Plus } from 'lucide-react';

const MAINTENANCE_TYPE_OPTIONS = [
  { value: 'PREVENTIVE', label: 'Preventive' },
  { value: 'CORRECTIVE', label: 'Corrective' },
  { value: 'BREAKDOWN', label: 'Breakdown' },
  { value: 'AMC', label: 'AMC' },
];

interface AssetOption {
  id: string;
  name: string;
  assetCode: string | null;
}

const maintenanceExportColumns = [
  { header: 'Asset', accessor: (r: MaintenanceEntry) => r.asset.name },
  { header: 'Asset Code', accessor: (r: MaintenanceEntry) => r.asset.assetCode || '' },
  { header: 'Category', accessor: (r: MaintenanceEntry) => r.asset.category },
  { header: 'Type', accessor: 'type' },
  { header: 'Description', accessor: 'description' },
  { header: 'Cost', accessor: 'cost', format: 'currency' },
  { header: 'Performed By', accessor: 'performedBy' },
  { header: 'Performed Date', accessor: 'performedDate', format: 'date' },
  { header: 'Next Due Date', accessor: 'nextDueDate', format: 'date' },
  { header: 'Location', accessor: (r: MaintenanceEntry) => r.asset.location || '' },
  { header: 'Remarks', accessor: (r: MaintenanceEntry) => r.remarks || '' },
] satisfies ExportColumn<MaintenanceEntry>[];

const SCHEDULE_TYPE_CONFIG: Record<string, { label: string; icon: React.ComponentType<{ className?: string }>; color: string }> = {
  HOUSEKEEPING: { label: 'Housekeeping', icon: Droplets, color: 'text-blue-600 dark:text-blue-400' },
  PEST_CONTROL: { label: 'Pest Control', icon: Bug, color: 'text-amber-600 dark:text-amber-400' },
  LANDSCAPING: { label: 'Garden/Landscape', icon: TreePine, color: 'text-green-600 dark:text-green-400' },
  GENERATOR: { label: 'Generator', icon: Zap, color: 'text-yellow-600 dark:text-yellow-400' },
  PUMP: { label: 'Pump', icon: Cog, color: 'text-cyan-600 dark:text-cyan-400' },
  ELEVATOR: { label: 'Elevator', icon: Cog, color: 'text-indigo-600 dark:text-indigo-400' },
  FIRE_SYSTEM: { label: 'Fire Safety', icon: Flame, color: 'text-red-600 dark:text-red-400' },
  STP: { label: 'STP/WTP', icon: Droplets, color: 'text-teal-600 dark:text-teal-400' },
  WTP: { label: 'Water Treatment', icon: Droplets, color: 'text-teal-500 dark:text-teal-400' },
  PAINTING: { label: 'Painting', icon: PaintBucket, color: 'text-purple-600 dark:text-purple-400' },
  CCTV: { label: 'CCTV', icon: ShieldCheck, color: 'text-gray-600 dark:text-gray-400' },
  AC_SYSTEM: { label: 'HVAC/AC', icon: Cog, color: 'text-sky-600 dark:text-sky-400' },
};

function getScheduleConfig(category: string) {
  return SCHEDULE_TYPE_CONFIG[category] ?? {
    label: category.replace(/_/g, ' '),
    icon: Wrench,
    color: 'text-gray-600 dark:text-gray-400',
  };
}

interface MaintenanceEntry {
  id: string;
  assetId: string;
  type: string;
  description: string;
  cost: string;
  performedBy: string;
  performedDate: string;
  nextDueDate: string | null;
  remarks: string | null;
  asset: {
    id: string;
    name: string;
    assetCode: string | null;
    category: string;
    location: string | null;
    projectId: string;
  };
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

function getFirstDayOfWeek(year: number, month: number): number {
  return new Date(year, month - 1, 1).getDay();
}

function isOverdue(dateStr: string): boolean {
  return new Date(dateStr).getTime() < Date.now();
}

function isDueThisWeek(dateStr: string): boolean {
  const due = new Date(dateStr).getTime();
  const now = Date.now();
  const weekFromNow = now + 7 * 24 * 60 * 60 * 1000;
  return due >= now && due <= weekFromNow;
}

export default function MaintenanceSchedulePage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);

  const scheduleUrl = projectId
    ? `/api/facilities/maintenance-schedule?${new URLSearchParams({ projectId, year: String(year), month: String(month) })}`
    : null;
  const { data: response, isLoading: loading, error: fetchError, mutate } = useSWRFetch<{ data: MaintenanceEntry[] }>(scheduleUrl);
  const entries = response?.data ?? [];
  const error = fetchError?.message ?? null;

  const assetsUrl = projectId ? `/api/facilities/assets?projectId=${projectId}&limit=200` : null;
  const { data: assetsResponse } = useSWRFetch<{ data: AssetOption[] }>(assetsUrl);
  const assetOptions = (assetsResponse?.data ?? []).map((a) => ({
    value: a.id,
    label: a.assetCode ? `${a.name} (${a.assetCode})` : a.name,
  }));

  const createScheduleAction = projectId ? (
    <CreateDialog
      trigger={<Button size="sm"><Plus className="mr-2 h-4 w-4" />Schedule Maintenance</Button>}
      title="Schedule Maintenance"
      description="Log a maintenance activity and set the next due date"
      submitLabel="Schedule"
      successMessage="Maintenance scheduled"
      endpoint="/api/facilities/maintenance-schedule"
      size="lg"
      disabled={assetOptions.length === 0}
      onSuccess={() => mutate()}
      fields={[
        { name: 'assetId', label: 'Asset', type: 'select', required: true, options: assetOptions, span: 2 },
        { name: 'type', label: 'Type', type: 'select', required: true, options: MAINTENANCE_TYPE_OPTIONS },
        { name: 'performedBy', label: 'Performed By', type: 'text', required: true, placeholder: 'Technician or vendor' },
        { name: 'description', label: 'Description', type: 'textarea', required: true, span: 2, placeholder: 'Work performed or to be performed' },
        { name: 'performedDate', label: 'Performed Date', type: 'date' },
        { name: 'nextDueDate', label: 'Next Due Date', type: 'date' },
        { name: 'cost', label: 'Cost (₹)', type: 'currency', helperText: 'In rupees, stored as paise' },
        { name: 'remarks', label: 'Remarks', type: 'textarea', span: 2 },
      ]}
      buildPayload={(form) => {
        const cost = parseFloat(form.cost || '0');
        return {
          assetId: form.assetId,
          type: form.type,
          description: form.description,
          performedBy: form.performedBy,
          performedDate: form.performedDate ? new Date(form.performedDate).toISOString() : undefined,
          nextDueDate: form.nextDueDate ? new Date(form.nextDueDate).toISOString() : undefined,
          cost: form.cost ? Math.round(cost * 100) : 0,
          remarks: form.remarks || null,
        };
      }}
    />
  ) : null;

  function prevMonth() {
    if (month === 1) { setMonth(12); setYear((y) => y - 1); }
    else setMonth((m) => m - 1);
  }

  function nextMonth() {
    if (month === 12) { setMonth(1); setYear((y) => y + 1); }
    else setMonth((m) => m + 1);
  }

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfWeek(year, month);

  const entriesByDay = new Map<number, MaintenanceEntry[]>();
  for (const entry of entries) {
    if (!entry.nextDueDate) continue;
    const day = new Date(entry.nextDueDate).getDate();
    const existing = entriesByDay.get(day) ?? [];
    existing.push(entry);
    entriesByDay.set(day, existing);
  }

  if (!projectId) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<CalendarDays className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to view maintenance schedules."
        />
      </div>
    );
  }

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Maintenance Schedule" description="Preventive maintenance calendar" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-red-500" />}
          message="Failed to load schedule"
          description={error}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Maintenance Schedule"
        description="Preventive maintenance calendar and scheduling"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={entries} columns={maintenanceExportColumns} filename="maintenance-schedule" />
            {createScheduleAction}
          </div>
        }
      />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={prevMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h2 className="text-lg font-semibold min-w-[180px] text-center">
            {MONTH_NAMES[month - 1]} {year}
          </h2>
          <Button variant="outline" size="sm" onClick={nextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-red-500" /> Overdue</span>
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Due This Week</span>
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Scheduled</span>
        </div>
      </div>

      {entries.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-8 w-8 text-muted-foreground" />}
          message="No scheduled maintenance"
          description={`No maintenance tasks scheduled for ${MONTH_NAMES[month - 1]} ${year}.`}
          action={createScheduleAction ?? undefined}
        />
      ) : (
        <div className="rounded-lg border">
          <div className="grid grid-cols-7 border-b bg-muted/50">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="px-2 py-2 text-center text-xs font-medium text-muted-foreground">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} className="min-h-[100px] border-b border-r bg-muted/20" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dayEntries = entriesByDay.get(day) ?? [];
              const isToday = day === now.getDate() && month === now.getMonth() + 1 && year === now.getFullYear();

              return (
                <div
                  key={day}
                  className={cn(
                    'min-h-[100px] border-b border-r p-1.5 transition-colors',
                    isToday && 'bg-blue-50/50 dark:bg-blue-950/30',
                  )}
                >
                  <div className={cn(
                    'text-xs font-medium mb-1',
                    isToday ? 'text-blue-600 dark:text-blue-400 font-bold' : 'text-muted-foreground',
                  )}>
                    {day}
                  </div>
                  <div className="space-y-0.5">
                    {dayEntries.slice(0, 3).map((entry) => {
                      const config = getScheduleConfig(entry.asset.category);
                      const IconComp = config.icon;
                      const overdue = entry.nextDueDate ? isOverdue(entry.nextDueDate) : false;
                      const dueThisWeek = entry.nextDueDate ? isDueThisWeek(entry.nextDueDate) : false;

                      return (
                        <div
                          key={entry.id}
                          className={cn(
                            'flex items-center gap-1 rounded px-1 py-0.5 text-[10px] leading-tight truncate',
                            overdue
                              ? 'bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300'
                              : dueThisWeek
                                ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                                : 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300',
                          )}
                          title={`${entry.asset.name} — ${entry.description}`}
                        >
                          <IconComp className={cn('h-2.5 w-2.5 shrink-0', config.color)} />
                          <span className="truncate">{entry.asset.name}</span>
                        </div>
                      );
                    })}
                    {dayEntries.length > 3 && (
                      <div className="text-[10px] text-muted-foreground pl-1">
                        +{dayEntries.length - 3} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {entries.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold">Schedule Details</h3>
          <div className="rounded-lg border">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-4 py-3 text-left font-medium">Asset</th>
                    <th className="px-4 py-3 text-left font-medium">Category</th>
                    <th className="px-4 py-3 text-left font-medium">Type</th>
                    <th className="px-4 py-3 text-left font-medium">Description</th>
                    <th className="px-4 py-3 text-left font-medium">Next Due</th>
                    <th className="px-4 py-3 text-left font-medium">Performed By</th>
                    <th className="px-4 py-3 text-left font-medium">Location</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((entry) => {
                    const config = getScheduleConfig(entry.asset.category);
                    const IconComp = config.icon;
                    const overdue = entry.nextDueDate ? isOverdue(entry.nextDueDate) : false;

                    return (
                      <tr key={entry.id} className="border-b last:border-b-0 hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <IconComp className={cn('h-4 w-4 shrink-0', config.color)} />
                            <div>
                              <div className="font-medium">{entry.asset.name}</div>
                              {entry.asset.assetCode && (
                                <div className="text-xs text-muted-foreground">{entry.asset.assetCode}</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{config.label}</td>
                        <td className="px-4 py-3"><StatusBadge status={entry.type} /></td>
                        <td className="px-4 py-3 max-w-[200px] truncate text-muted-foreground text-xs">
                          {entry.description}
                        </td>
                        <td className="px-4 py-3">
                          {entry.nextDueDate ? (
                            <span className={cn(
                              'text-xs font-medium',
                              overdue ? 'text-red-600 dark:text-red-400' : 'text-foreground',
                            )}>
                              {new Date(entry.nextDueDate).toLocaleDateString('en-IN', {
                                day: '2-digit', month: 'short', year: 'numeric',
                              })}
                              {overdue && (
                                <span className="ml-1 text-[10px] text-red-500 font-semibold">OVERDUE</span>
                              )}
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{entry.performedBy}</td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{entry.asset.location ?? '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
