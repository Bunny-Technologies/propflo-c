'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { CreateDialog } from '@/components/shared/create-dialog';
import { Plus, Zap, RefreshCw } from 'lucide-react';

interface UtilityMeter {
  id: string;
  meterNumber: string;
  meterType: string;
  location: string | null;
  ratePerUnit: string;
}

interface MetersResponse {
  data: UtilityMeter[];
}

const METER_TYPE_OPTIONS = [
  { value: 'ELECTRICITY', label: 'Electricity' },
  { value: 'WATER', label: 'Water' },
  { value: 'GAS', label: 'Gas' },
  { value: 'DG', label: 'DG' },
];

export default function UtilityMetersPage() {
  const { currentProjectId } = useProjectStore();

  const url = currentProjectId ? `/api/utilities/meters?projectId=${currentProjectId}` : null;
  const { data: response, isLoading: loading, error: fetchError, mutate } = useSWRFetch<MetersResponse>(url);
  const data = response?.data ?? [];
  const error = fetchError?.message ?? null;

  const addMeterAction = currentProjectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Add Meter</Button>}
      title="Add Utility Meter"
      description="Register a new electricity, water, gas or DG meter"
      submitLabel="Create meter"
      successMessage="Meter created"
      endpoint="/api/utilities/meters"
      onSuccess={() => mutate()}
      fields={[
        { name: 'meterNumber', label: 'Meter Number', type: 'text', required: true, placeholder: 'e.g. MTR-ELE-001' },
        { name: 'meterType', label: 'Meter Type', type: 'select', required: true, options: METER_TYPE_OPTIONS },
        { name: 'location', label: 'Location', type: 'text', placeholder: 'e.g. Tower A · Common Area', span: 2 },
        { name: 'ratePerUnit', label: 'Rate per Unit (₹)', type: 'currency', helperText: 'Per kWh / kL — stored in paise' },
      ]}
      buildPayload={(form) => {
        const rateRupees = parseFloat(form.ratePerUnit || '0');
        return {
          projectId: currentProjectId,
          meterNumber: form.meterNumber.trim(),
          meterType: form.meterType,
          location: form.location.trim() || null,
          ratePerUnit: Math.round(rateRupees * 100),
        };
      }}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Utility Meters" description="Track electricity, water, and gas meter readings" />
        <EmptyState
          icon={<Zap className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to view utility meters."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Utility Meters" description="Track electricity, water, and gas meter readings" action={addMeterAction} />
        <EmptyState
          icon={<Zap className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load meters"
          description={error}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader
          title="Utility Meters"
          description="Track electricity, water, and gas meter readings"
          action={addMeterAction}
        />
        <EmptyState
          icon={<Zap className="h-8 w-8 text-muted-foreground" />}
          message="No meters configured"
          description="Add utility meters to record readings and track consumption."
          action={addMeterAction ?? undefined}
        />
      </div>
    );
  }

  const meterTypeLabel: Record<string, string> = {
    ELECTRICITY: 'Electricity',
    WATER: 'Water',
    GAS: 'Gas',
    DG: 'DG',
  };

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Utility Meters"
        description={`${data.length} meter${data.length !== 1 ? 's' : ''} configured`}
        action={addMeterAction}
      />
      <div className="rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Meter Number</th>
              <th className="px-4 py-3 text-left font-medium">Type</th>
              <th className="px-4 py-3 text-left font-medium">Location</th>
              <th className="px-4 py-3 text-left font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {data.map((meter) => (
              <tr key={meter.id} className="border-t hover:bg-muted/30">
                <td className="px-4 py-3 font-medium font-mono">{meter.meterNumber}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={meter.meterType} />
                  <span className="ml-2 text-muted-foreground">{meterTypeLabel[meter.meterType] ?? meter.meterType}</span>
                </td>
                <td className="px-4 py-3">{meter.location ?? '—'}</td>
                <td className="px-4 py-3"><StatusBadge status="ACTIVE" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
