'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { formatINR } from '@/utils/format-currency';
import { formatIST } from '@/utils/format-date';
import { Globe, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { CreateDialog } from '@/components/shared/create-dialog';

interface LandParcelOwner {
  name: string;
}

interface LandParcel {
  id: string;
  surveyNumber: string;
  extent: number;
  extentUnit: string;
  landCost: string;
  zoningType: string;
  registrationDate: string | null;
  owners: LandParcelOwner[];
}

export default function LandParcelsPage() {
  const { currentProjectId } = useProjectStore();

  const url = currentProjectId ? `/api/legal/land-parcels?projectId=${currentProjectId}` : null;
  const { data: response, isLoading: loading, error: fetchError, mutate } = useSWRFetch<{ data: LandParcel[] }>(url);
  const data = response?.data ?? [];
  const error = fetchError?.message ?? null;

  const createParcelAction = currentProjectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Add Land Parcel</Button>}
      title="Add Land Parcel"
      description="Register a new land parcel with survey and ownership details"
      submitLabel="Create parcel"
      successMessage="Land parcel added"
      endpoint="/api/legal/land-parcels"
      onSuccess={() => mutate()}
      size="lg"
      fields={[
        { name: 'surveyNumber', label: 'Survey Number', type: 'text', required: true, placeholder: 'e.g. 123/4' },
        { name: 'extent', label: 'Extent', type: 'number', required: true, step: 'any' },
        { name: 'extentUnit', label: 'Extent Unit', type: 'select', defaultValue: 'sqyds', options: [
          { value: 'sqyds', label: 'Square Yards' },
          { value: 'sqft', label: 'Square Feet' },
          { value: 'acres', label: 'Acres' },
          { value: 'hectares', label: 'Hectares' },
          { value: 'guntas', label: 'Guntas' },
        ] },
        { name: 'zoning', label: 'Zoning', type: 'text', placeholder: 'e.g. Residential, Commercial' },
        { name: 'village', label: 'Village', type: 'text' },
        { name: 'mandal', label: 'Mandal', type: 'text' },
        { name: 'district', label: 'District', type: 'text' },
        { name: 'state', label: 'State', type: 'text', defaultValue: 'Telangana' },
        { name: 'landCost', label: 'Land Cost (₹)', type: 'currency' },
        { name: 'stampDutyPaid', label: 'Stamp Duty Paid (₹)', type: 'currency' },
        { name: 'registrationDate', label: 'Registration Date', type: 'date' },
      ]}
      buildPayload={(form) => ({
        projectId: currentProjectId,
        surveyNumber: form.surveyNumber.trim(),
        extent: parseFloat(form.extent),
        extentUnit: form.extentUnit || 'sqyds',
        zoning: form.zoning || null,
        village: form.village || null,
        mandal: form.mandal || null,
        district: form.district || null,
        state: form.state || 'Telangana',
        landCost: form.landCost ? Math.round(parseFloat(form.landCost) * 100) : null,
        stampDutyPaid: form.stampDutyPaid ? Math.round(parseFloat(form.stampDutyPaid) * 100) : null,
        registrationDate: form.registrationDate || null,
      })}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Land Parcels" description="Manage land parcels and survey details" />
        <EmptyState
          icon={<Globe className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view land parcels."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Land Parcels" description="Manage land parcels and survey details" />
        <EmptyState
          icon={<Globe className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load land parcels"
          description={error}
          action={<Button onClick={() => mutate()}>Retry</Button>}
        />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader
          title="Land Parcels"
          description="Manage land parcels and survey details"
          action={createParcelAction}
        />
        <EmptyState
          icon={<Globe className="h-8 w-8 text-muted-foreground" />}
          message="No land parcels yet"
          description="Add your first land parcel to start tracking survey numbers, ownership, and area details."
          action={createParcelAction ?? undefined}
        />
      </div>
    );
  }

  const exportColumns = [
    { header: 'Survey No', accessor: 'surveyNumber' },
    { header: 'Extent', accessor: (r: LandParcel) => `${r.extent} ${r.extentUnit}` },
    { header: 'Zoning', accessor: 'zoningType' },
    { header: 'Land Cost', accessor: 'landCost', format: 'currency' },
    { header: 'Registration Date', accessor: 'registrationDate', format: 'date' },
    { header: 'Owners', accessor: (r: LandParcel) => r.owners.map((o) => o.name).join(', ') },
  ] satisfies ExportColumn<LandParcel>[];

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Land Parcels"
        description="Manage land parcels and survey details"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={data} columns={exportColumns} filename="land-parcels" />
            {createParcelAction}
          </div>
        }
      />
      <div className="rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium">Survey No</th>
                <th className="px-4 py-3 text-left font-medium">Extent</th>
                <th className="px-4 py-3 text-left font-medium">Zoning</th>
                <th className="px-4 py-3 text-right font-medium">Land Cost</th>
                <th className="px-4 py-3 text-left font-medium">Registration Date</th>
                <th className="px-4 py-3 text-left font-medium">Owners</th>
              </tr>
            </thead>
            <tbody>
              {data.map((p) => (
                <tr key={p.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{p.surveyNumber}</td>
                  <td className="px-4 py-3">{p.extent} {p.extentUnit}</td>
                  <td className="px-4 py-3">{p.zoningType}</td>
                  <td className="px-4 py-3 text-right">{formatINR(Number(p.landCost) / 100)}</td>
                  <td className="px-4 py-3">{formatIST(p.registrationDate)}</td>
                  <td className="px-4 py-3">{p.owners.map((o) => o.name).join(', ') || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
