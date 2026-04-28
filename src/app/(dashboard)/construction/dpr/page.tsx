'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { useAuthStore } from '@/stores/auth-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { TableFilters, useTableFilters } from '@/components/shared/table-filters';
import { formatIST } from '@/utils/format-date';
import { Calendar, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { CreateDialog } from '@/components/shared/create-dialog';

interface DPRCreator {
  name: string;
}

interface DPREntry {
  id: string;
}

interface DPRPhoto {
  id: string;
}

interface DailyProgressReport {
  id: string;
  reportDate: string;
  towerName: string | null;
  weather: string | null;
  skilledLabour: number;
  unskilledLabour: number;
  remarks: string | null;
  createdBy: DPRCreator | null;
  entries: DPREntry[];
  photos: DPRPhoto[];
}

const exportColumns = [
  { header: 'Date', accessor: 'reportDate', format: 'date' },
  { header: 'Tower', accessor: (r: DailyProgressReport) => r.towerName || '' },
  { header: 'Weather', accessor: (r: DailyProgressReport) => r.weather || '' },
  { header: 'Skilled Labour', accessor: 'skilledLabour', format: 'number' },
  { header: 'Unskilled Labour', accessor: 'unskilledLabour', format: 'number' },
  { header: 'Entries', accessor: (r: DailyProgressReport) => r.entries.length },
  { header: 'Photos', accessor: (r: DailyProgressReport) => r.photos.length },
  { header: 'Submitted By', accessor: (r: DailyProgressReport) => r.createdBy?.name || '' },
] satisfies ExportColumn<DailyProgressReport>[];

export default function DailyProgressReportPage() {
  const { currentProjectId } = useProjectStore();
  const userId = useAuthStore((s) => s.user?.id);
  const { search, setSearch, dateRange, setDateRange, buildQueryString, filters, updateFilter, clearFilters } = useTableFilters();

  const qs = buildQueryString();
  const dprUrl = currentProjectId ? `/api/construction/dpr?projectId=${currentProjectId}&${qs}` : null;
  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<{ data: DailyProgressReport[] }>(dprUrl);
  const data = response?.data || [];

  const createDPRAction = currentProjectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />New Report</Button>}
      title="Create Daily Progress Report"
      description="Log a day's site activity summary"
      submitLabel="Create report"
      successMessage="DPR created"
      endpoint="/api/construction/dpr"
      onSuccess={() => mutate()}
      fields={[
        { name: 'reportDate', label: 'Report Date', type: 'date', required: true },
        { name: 'towerName', label: 'Tower', type: 'text', placeholder: 'Tower A' },
        { name: 'weatherCondition', label: 'Weather', type: 'select', options: [
          { value: 'Clear', label: 'Clear' },
          { value: 'Partly Cloudy', label: 'Partly Cloudy' },
          { value: 'Overcast', label: 'Overcast' },
          { value: 'Rain', label: 'Rain' },
          { value: 'Hot', label: 'Hot' },
        ] },
        { name: 'labourSkilled', label: 'Skilled Labour', type: 'number', defaultValue: 0, min: '0' },
        { name: 'labourUnskilled', label: 'Unskilled Labour', type: 'number', defaultValue: 0, min: '0' },
        { name: 'remarks', label: 'Remarks', type: 'textarea', span: 2, rows: 3 },
      ]}
      buildPayload={(form) => ({
        projectId: currentProjectId,
        createdById: userId,
        reportDate: form.reportDate,
        towerName: form.towerName || null,
        weatherCondition: form.weatherCondition || null,
        labourSkilled: form.labourSkilled ? parseInt(form.labourSkilled, 10) : 0,
        labourUnskilled: form.labourUnskilled ? parseInt(form.labourUnskilled, 10) : 0,
        remarks: form.remarks || null,
      })}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Daily Progress Report" description="Record daily construction progress and site activities" />
        <EmptyState
          icon={<Calendar className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view daily progress reports."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Daily Progress Report" description="Record daily construction progress and site activities" action={createDPRAction} />
        <EmptyState
          icon={<Calendar className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load reports"
          description={error?.message || 'Failed to load reports'}
          action={<Button onClick={() => mutate()}>Retry</Button>}
        />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Daily Progress Report" description="Record daily construction progress and site activities" action={createDPRAction} />
        <EmptyState
          icon={<Calendar className="h-8 w-8 text-muted-foreground" />}
          message="No daily progress reports"
          description="Create a daily progress report to log site activities, labour, and material usage."
          action={createDPRAction ?? undefined}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Daily Progress Report"
        description="Record daily construction progress and site activities"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={data} columns={exportColumns} filename="daily-progress-reports" />
            {createDPRAction}
          </div>
        }
      />
      <TableFilters
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search reports..."
        filters={[]}
        activeFilters={filters}
        onFilterChange={updateFilter}
        onClearFilters={clearFilters}
        showDateRange={true}
        dateRange={dateRange}
        onDateRangeChange={(from, to) => setDateRange({ from, to })}
      />

      <div className="rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium">Date</th>
                <th className="px-4 py-3 text-left font-medium">Tower</th>
                <th className="px-4 py-3 text-left font-medium">Weather</th>
                <th className="px-4 py-3 text-right font-medium">Skilled Labour</th>
                <th className="px-4 py-3 text-right font-medium">Unskilled Labour</th>
                <th className="px-4 py-3 text-center font-medium">Entries</th>
                <th className="px-4 py-3 text-center font-medium">Photos</th>
                <th className="px-4 py-3 text-left font-medium">Submitted By</th>
              </tr>
            </thead>
            <tbody>
              {data.map((r) => (
                <tr key={r.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{formatIST(r.reportDate)}</td>
                  <td className="px-4 py-3">{r.towerName || '—'}</td>
                  <td className="px-4 py-3">{r.weather || '—'}</td>
                  <td className="px-4 py-3 text-right">{r.skilledLabour}</td>
                  <td className="px-4 py-3 text-right">{r.unskilledLabour}</td>
                  <td className="px-4 py-3 text-center">{r.entries.length}</td>
                  <td className="px-4 py-3 text-center">{r.photos.length}</td>
                  <td className="px-4 py-3">{r.createdBy?.name || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
