'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { formatINR } from '@/utils/format-currency';
import { formatIST } from '@/utils/format-date';
import { ExportButton } from '@/components/shared/export-button';
import { CreateDialog } from '@/components/shared/create-dialog';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import type { ExportColumn } from '@/lib/export-utils';
import { Plus, Recycle, AlertTriangle, RefreshCw } from 'lucide-react';

interface WasteEntry {
  id: string;
  date: string;
  wasteType: string;
  quantity: number;
  unit: string;
  vendorName: string | null;
  vehicleNumber: string | null;
  cost: string;
  remarks: string | null;
}

const WASTE_TYPE_OPTIONS = [
  { value: 'DRY', label: 'Dry' },
  { value: 'WET', label: 'Wet' },
  { value: 'E_WASTE', label: 'E-Waste' },
  { value: 'CONSTRUCTION', label: 'Construction' },
  { value: 'BIOMEDICAL', label: 'Biomedical' },
];

const wasteLabel: Record<string, string> = {
  DRY: 'Dry',
  WET: 'Wet',
  E_WASTE: 'E-Waste',
  CONSTRUCTION: 'Construction',
  BIOMEDICAL: 'Biomedical',
};

const wasteColor: Record<string, string> = {
  DRY: 'bg-yellow-100 text-yellow-800',
  WET: 'bg-green-100 text-green-800',
  E_WASTE: 'bg-purple-100 text-purple-800',
  CONSTRUCTION: 'bg-orange-100 text-orange-800',
  BIOMEDICAL: 'bg-red-100 text-red-800',
};

export default function WasteManagementPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const today = new Date().toISOString().split('T')[0];

  const entriesUrl = projectId ? `/api/facilities/waste?projectId=${projectId}&limit=50` : null;
  const { data: entriesResponse, isLoading: loading, error, mutate } = useSWRFetch<{ data: WasteEntry[] }>(entriesUrl);
  const entries = entriesResponse?.data ?? [];

  const wasteExportColumns: ExportColumn<WasteEntry>[] = [
    { header: 'Date', accessor: 'date', format: 'date' },
    { header: 'Waste Type', accessor: 'wasteType' },
    { header: 'Quantity', accessor: (r) => String(r.quantity) },
    { header: 'Unit', accessor: 'unit' },
    { header: 'Vendor', accessor: (r) => r.vendorName || '' },
    { header: 'Vehicle', accessor: (r) => r.vehicleNumber || '' },
    { header: 'Cost', accessor: 'cost', format: 'currency' },
    { header: 'Remarks', accessor: (r) => r.remarks || '' },
  ];

  const totalDry = entries.filter((e) => e.wasteType === 'DRY').reduce((s, e) => s + e.quantity, 0);
  const totalWet = entries.filter((e) => e.wasteType === 'WET').reduce((s, e) => s + e.quantity, 0);
  const totalCost = entries.reduce((s, e) => s + Number(e.cost || 0), 0);

  const createEntryAction = projectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Log Entry</Button>}
      title="Log Waste Entry"
      description="Record waste disposal collection"
      submitLabel="Save entry"
      successMessage="Waste entry logged"
      endpoint="/api/facilities/waste"
      size="lg"
      onSuccess={() => mutate()}
      fields={[
        { name: 'date', label: 'Date', type: 'date', required: true, defaultValue: today },
        { name: 'wasteType', label: 'Waste Type', type: 'select', required: true, options: WASTE_TYPE_OPTIONS, defaultValue: 'DRY' },
        { name: 'quantity', label: 'Quantity (kg)', type: 'number', required: true, step: '0.1', placeholder: 'e.g. 25.5' },
        { name: 'cost', label: 'Disposal Cost (₹)', type: 'currency', helperText: 'In rupees, stored as paise' },
        { name: 'vendorName', label: 'Vendor Name', type: 'text', placeholder: 'Disposal vendor' },
        { name: 'vehicleNumber', label: 'Vehicle Number', type: 'text', placeholder: 'e.g. KA-01-AB-1234' },
        { name: 'remarks', label: 'Remarks', type: 'textarea', span: 2 },
      ]}
      buildPayload={(form) => ({
        projectId,
        date: form.date,
        wasteType: form.wasteType,
        quantity: parseFloat(form.quantity || '0'),
        vendorName: form.vendorName || null,
        vehicleNumber: form.vehicleNumber || null,
        cost: form.cost ? Math.round(parseFloat(form.cost) * 100) : 0,
        remarks: form.remarks || null,
      })}
    />
  ) : null;

  if (!projectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Waste Management" description="Track waste segregation and disposal" />
        <EmptyState
          icon={<Recycle className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to view waste logs."
        />
      </div>
    );
  }

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Waste Management" description="Track waste segregation and disposal" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-red-500" />}
          message="Failed to load waste entries"
          description={error.message}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Waste Management"
        description="Track waste segregation and disposal"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={entries} columns={wasteExportColumns} filename="waste-management" />
            {createEntryAction}
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-lg border bg-white p-4 dark:bg-gray-800">
          <p className="text-sm text-gray-500">Total Dry Waste</p>
          <p className="text-xl font-bold">{totalDry.toFixed(1)} kg</p>
        </div>
        <div className="rounded-lg border bg-white p-4 dark:bg-gray-800">
          <p className="text-sm text-gray-500">Total Wet Waste</p>
          <p className="text-xl font-bold">{totalWet.toFixed(1)} kg</p>
        </div>
        <div className="rounded-lg border bg-white p-4 dark:bg-gray-800">
          <p className="text-sm text-gray-500">Total Disposal Cost</p>
          <p className="text-xl font-bold">{formatINR(totalCost)}</p>
        </div>
      </div>

      {entries.length === 0 ? (
        <EmptyState
          icon={<Recycle className="h-8 w-8 text-muted-foreground" />}
          message="No waste entries logged"
          description="Log daily waste collection to track segregation and disposal cost."
          action={createEntryAction ?? undefined}
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-white dark:bg-gray-800">
          <table className="w-full text-sm">
            <thead className="border-b bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Date</th>
                <th className="px-4 py-3 text-left font-medium">Type</th>
                <th className="px-4 py-3 text-right font-medium">Quantity</th>
                <th className="px-4 py-3 text-left font-medium">Vendor</th>
                <th className="px-4 py-3 text-left font-medium">Vehicle</th>
                <th className="px-4 py-3 text-right font-medium">Cost</th>
                <th className="px-4 py-3 text-left font-medium">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {entries.map((e) => (
                <tr key={e.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-4 py-3">{formatIST(e.date)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${wasteColor[e.wasteType] || ''}`}>
                      {wasteLabel[e.wasteType] || e.wasteType}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">{e.quantity} {e.unit}</td>
                  <td className="px-4 py-3">{e.vendorName || '—'}</td>
                  <td className="px-4 py-3">{e.vehicleNumber || '—'}</td>
                  <td className="px-4 py-3 text-right">{formatINR(Number(e.cost))}</td>
                  <td className="px-4 py-3 text-gray-500">{e.remarks || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
