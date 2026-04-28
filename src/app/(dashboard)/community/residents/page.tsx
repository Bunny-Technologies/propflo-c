'use client';

import { useProjectStore } from '@/stores/project-store';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { CreateDialog } from '@/components/shared/create-dialog';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { Home, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

const residentExportColumns = [
  { header: 'Name', accessor: 'name' },
  { header: 'Phone', accessor: 'phone' },
  { header: 'Email', accessor: (r: Resident) => r.email || '' },
  { header: 'Unit', accessor: (r: Resident) => r.unit?.unitNumber || '' },
  { header: 'Tower', accessor: (r: Resident) => r.unit?.tower?.name || '' },
  { header: 'Type', accessor: 'type' },
  { header: 'Active', accessor: (r: Resident) => r.isActive ? 'Yes' : 'No' },
] satisfies ExportColumn<Resident>[];

interface Resident {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  type: string;
  isActive: boolean;
  unit: { unitNumber: string; tower: { name: string } | null } | null;
}

interface UnitOption {
  id: string;
  unitNumber: string;
  tower?: { name: string } | null;
}

export default function ResidentsPage() {
  const { currentProjectId } = useProjectStore();

  const url = currentProjectId ? `/api/community/residents?projectId=${currentProjectId}&limit=50` : null;
  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<{ data: Resident[] }>(url);
  const data = response?.data ?? [];

  const unitsUrl = currentProjectId ? `/api/sales/units?projectId=${currentProjectId}&limit=500` : null;
  const { data: unitsResponse } = useSWRFetch<{ data: UnitOption[] }>(unitsUrl);
  const unitOptions = (unitsResponse?.data ?? []).map((u) => ({
    value: u.id,
    label: u.tower?.name ? `${u.tower.name} – ${u.unitNumber}` : u.unitNumber,
  }));

  const addResidentAction = currentProjectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Add Resident</Button>}
      title="Add Resident"
      description="Register a new resident and link them to a unit"
      submitLabel="Add resident"
      successMessage="Resident added"
      endpoint="/api/community/residents"
      onSuccess={() => mutate()}
      fields={[
        { name: 'name', label: 'Full Name', type: 'text', required: true, span: 2 },
        { name: 'phone', label: 'Phone (10 digits)', type: 'tel', required: true, placeholder: '9876543210', helperText: 'Will be saved as +91XXXXXXXXXX' },
        { name: 'email', label: 'Email', type: 'email' },
        { name: 'unitId', label: 'Unit', type: 'select', required: true, options: unitOptions, helperText: unitOptions.length === 0 ? 'No units found for this project' : undefined },
        { name: 'type', label: 'Resident Type', type: 'select', required: true, defaultValue: 'OWNER', options: [
          { value: 'OWNER', label: 'Owner' },
          { value: 'TENANT', label: 'Tenant' },
          { value: 'FAMILY_MEMBER', label: 'Family Member' },
        ]},
        { name: 'emergencyName', label: 'Emergency Contact Name', type: 'text' },
        { name: 'emergencyPhone', label: 'Emergency Contact Phone', type: 'tel', placeholder: '9876543210' },
      ]}
      validate={(form) => {
        const digits = form.phone.replace(/\D/g, '');
        if (digits.length !== 10) return 'Phone must be 10 digits';
        if (form.emergencyPhone) {
          const eDigits = form.emergencyPhone.replace(/\D/g, '');
          if (eDigits.length !== 10) return 'Emergency phone must be 10 digits';
        }
        return null;
      }}
      buildPayload={(form) => {
        const digits = form.phone.replace(/\D/g, '');
        const emergencyDigits = form.emergencyPhone?.replace(/\D/g, '') ?? '';
        return {
          projectId: currentProjectId,
          name: form.name,
          phone: `+91${digits}`,
          email: form.email || null,
          unitId: form.unitId,
          type: form.type,
          emergencyName: form.emergencyName || null,
          emergencyPhone: emergencyDigits ? `+91${emergencyDigits}` : null,
        };
      }}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Residents" description="Manage resident profiles and unit occupancy" />
        <EmptyState
          icon={<Home className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view residents."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Residents" description="Manage resident profiles and unit occupancy" action={addResidentAction} />
        <EmptyState
          icon={<Home className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load residents"
          description={error?.message ?? 'Unknown error'}
          action={<Button onClick={() => mutate()}>Retry</Button>}
        />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Residents" description="Manage resident profiles and unit occupancy" action={addResidentAction} />
        <EmptyState
          icon={<Home className="h-8 w-8 text-muted-foreground" />}
          message="No residents registered"
          description="Add residents to manage community profiles and unit associations."
          action={addResidentAction ?? undefined}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Residents"
        description="Manage resident profiles and unit occupancy"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={data} columns={residentExportColumns} filename="residents" />
            {addResidentAction}
          </div>
        }
      />
      <div className="rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium">Name</th>
                <th className="px-4 py-3 text-left font-medium">Phone</th>
                <th className="px-4 py-3 text-left font-medium">Email</th>
                <th className="px-4 py-3 text-left font-medium">Unit</th>
                <th className="px-4 py-3 text-left font-medium">Type</th>
                <th className="px-4 py-3 text-center font-medium">Active</th>
              </tr>
            </thead>
            <tbody>
              {data.map((r) => (
                <tr key={r.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{r.name}</td>
                  <td className="px-4 py-3">{r.phone}</td>
                  <td className="px-4 py-3">{r.email || '—'}</td>
                  <td className="px-4 py-3">
                    {r.unit ? `${r.unit.tower?.name ? r.unit.tower.name + ' – ' : ''}${r.unit.unitNumber}` : '—'}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={r.type} /></td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-xs font-medium ${r.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                      {r.isActive ? '✓' : '✗'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
