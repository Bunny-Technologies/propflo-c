'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { CreateDialog } from '@/components/shared/create-dialog';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { Plus, Droplet, Waves, Gauge, BarChart3 } from 'lucide-react';

interface WaterMeter {
  id: string;
  meterNumber: string;
  meterType: string;
  location: string | null;
}

export default function WaterManagementPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);

  const metersUrl = projectId ? `/api/utilities/meters?projectId=${projectId}&meterType=WATER` : null;
  const { data: metersResponse, mutate: mutateMeters } = useSWRFetch<{ data: WaterMeter[] }>(metersUrl);
  const waterMeters = metersResponse?.data ?? [];

  const meterOptions = waterMeters.map((m) => ({
    value: m.id,
    label: m.location ? `${m.meterNumber} — ${m.location}` : m.meterNumber,
  }));

  const addReadingAction = projectId ? (
    <CreateDialog
      trigger={
        <Button disabled={waterMeters.length === 0}>
          <Plus className="mr-2 h-4 w-4" />Add Reading
        </Button>
      }
      title="Add Water Meter Reading"
      description="Record a new water meter reading"
      submitLabel="Save reading"
      successMessage="Reading recorded"
      endpoint="/api/utilities/readings"
      onSuccess={() => mutateMeters()}
      disabled={waterMeters.length === 0}
      fields={[
        { name: 'meterId', label: 'Water Meter', type: 'select', required: true, options: meterOptions, span: 2 },
        { name: 'readingDate', label: 'Reading Date', type: 'date', required: true, defaultValue: new Date().toISOString().slice(0, 10) },
        { name: 'unit', label: 'Unit', type: 'select', defaultValue: 'kL', options: [{ value: 'kL', label: 'Kilolitres (kL)' }, { value: 'L', label: 'Litres (L)' }, { value: 'm3', label: 'Cubic metres (m³)' }] },
        { name: 'previousReading', label: 'Previous Reading', type: 'number', required: true, step: 'any', helperText: 'Last recorded value on this meter' },
        { name: 'currentReading', label: 'Current Reading', type: 'number', required: true, step: 'any' },
      ]}
      validate={(form) => {
        const prev = parseFloat(form.previousReading);
        const curr = parseFloat(form.currentReading);
        if (Number.isNaN(prev) || Number.isNaN(curr)) return 'Readings must be numbers';
        if (curr < prev) return 'Current reading cannot be less than previous reading';
        return null;
      }}
      buildPayload={(form) => ({
        meterId: form.meterId,
        readingDate: form.readingDate,
        previousReading: parseFloat(form.previousReading),
        currentReading: parseFloat(form.currentReading),
        unit: form.unit || 'kL',
      })}
    />
  ) : null;

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Water Management"
        description="Monitor water supply, STP, and tank levels"
        action={addReadingAction}
      />

      {!projectId && (
        <EmptyState
          icon={<Droplet className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to manage water meter readings."
        />
      )}

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950">
              <Droplet className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white">Tanker Deliveries</h3>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Track water tanker deliveries with volume, vendor, cost, and delivery timestamps. Monitor supply adequacy across your project.
          </p>
        </div>

        <div className="rounded-xl border bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 dark:bg-teal-950">
              <Waves className="h-5 w-5 text-teal-600 dark:text-teal-400" />
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white">STP Monitoring</h3>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Monitor Sewage Treatment Plant output and recycled water volumes. Track STP efficiency and maintenance schedules.
          </p>
        </div>

        <div className="rounded-xl border bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-50 dark:bg-cyan-950">
              <Gauge className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white">Tank Levels</h3>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Record daily overhead and underground tank level readings. Set alerts for low water levels to ensure uninterrupted supply.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-dashed border-gray-200 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-800/50">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-50 dark:bg-slate-700">
          <BarChart3 className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="mt-5 text-lg font-semibold text-gray-800 dark:text-gray-200">Water Management</h3>
        <p className="mt-2 mx-auto max-w-md text-sm text-gray-500 dark:text-gray-400">
          {waterMeters.length === 0
            ? 'No water meters configured yet. Add water meters from the Meters page first, then return here to record readings.'
            : `${waterMeters.length} water meter${waterMeters.length === 1 ? '' : 's'} configured. Use “Add Reading” above to capture consumption.`}
        </p>
      </div>
    </div>
  );
}
