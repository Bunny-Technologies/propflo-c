'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { CreateDialog } from '@/components/shared/create-dialog';
import { Plus, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';

const HELP_TYPES = [
  { value: 'MAID', label: 'Maid' },
  { value: 'COOK', label: 'Cook' },
  { value: 'DRIVER', label: 'Driver' },
  { value: 'NANNY', label: 'Nanny / Babysitter' },
  { value: 'GARDENER', label: 'Gardener' },
  { value: 'HOUSEKEEPER', label: 'Housekeeper' },
  { value: 'CARETAKER', label: 'Caretaker' },
  { value: 'OTHER', label: 'Other' },
];

interface DailyHelpEntry {
  id: string;
  name: string;
  phone: string;
  type: string;
  aadhaarNumber: string | null;
  isActive: boolean;
  isVerified: boolean;
}

export default function DailyHelpPage() {
  const { currentProjectId } = useProjectStore();

  const url = currentProjectId ? `/api/community/daily-help?projectId=${currentProjectId}&limit=50` : null;
  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<{ data: DailyHelpEntry[] }>(url);
  const data = response?.data ?? [];

  const addHelpAction = currentProjectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Register Help</Button>}
      title="Register Daily Help"
      description="Add a new domestic help staff member"
      submitLabel="Register"
      successMessage="Daily help registered"
      endpoint="/api/community/daily-help"
      onSuccess={() => mutate()}
      fields={[
        { name: 'name', label: 'Full Name', type: 'text', required: true, span: 2 },
        { name: 'phone', label: 'Phone (10 digits)', type: 'tel', required: true, placeholder: '9876543210', helperText: 'Saved as +91XXXXXXXXXX' },
        { name: 'type', label: 'Role', type: 'select', required: true, options: HELP_TYPES },
        { name: 'aadhaarNumber', label: 'Aadhaar Number', type: 'text', placeholder: '12-digit Aadhaar' },
        { name: 'isVerified', label: 'Verified', type: 'checkbox', placeholder: 'Mark identity as verified' },
      ]}
      validate={(form) => {
        const digits = form.phone.replace(/\D/g, '');
        if (digits.length !== 10) return 'Phone must be 10 digits';
        if (form.aadhaarNumber) {
          const aadhaar = form.aadhaarNumber.replace(/\D/g, '');
          if (aadhaar.length !== 12) return 'Aadhaar must be 12 digits';
        }
        return null;
      }}
      buildPayload={(form) => {
        const digits = form.phone.replace(/\D/g, '');
        const aadhaar = form.aadhaarNumber?.replace(/\D/g, '') ?? '';
        return {
          projectId: currentProjectId,
          name: form.name,
          phone: `+91${digits}`,
          type: form.type,
          aadhaarNumber: aadhaar || null,
          isVerified: form.isVerified === 'true',
        };
      }}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Daily Help" description="Manage domestic help staff and entry permissions" />
        <EmptyState
          icon={<Users className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view daily help staff."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Daily Help" description="Manage domestic help staff and entry permissions" action={addHelpAction} />
        <EmptyState
          icon={<Users className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load daily help"
          description={error.message}
          action={<Button onClick={() => mutate()}>Retry</Button>}
        />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Daily Help" description="Manage domestic help staff and entry permissions" action={addHelpAction} />
        <EmptyState
          icon={<Users className="h-8 w-8 text-muted-foreground" />}
          message="No daily help registered"
          description="Register domestic help staff with entry permissions and schedules."
          action={addHelpAction ?? undefined}
        />
      </div>
    );
  }

  const dailyHelpExportColumns = [
    { header: 'Name', accessor: 'name' as const },
    { header: 'Phone', accessor: 'phone' as const },
    { header: 'Role', accessor: 'type' as const },
    { header: 'Aadhaar', accessor: ((r: DailyHelpEntry) => r.aadhaarNumber || '') },
    { header: 'Active', accessor: ((r: DailyHelpEntry) => r.isActive ? 'Yes' : 'No') },
  ] satisfies ExportColumn<DailyHelpEntry>[];

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Daily Help"
        description="Manage domestic help staff and entry permissions"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={data} columns={dailyHelpExportColumns} filename="daily-help" />
            {addHelpAction}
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
                <th className="px-4 py-3 text-left font-medium">Role</th>
                <th className="px-4 py-3 text-left font-medium">Aadhaar</th>
                <th className="px-4 py-3 text-center font-medium">Verified</th>
                <th className="px-4 py-3 text-center font-medium">Active</th>
              </tr>
            </thead>
            <tbody>
              {data.map((h) => (
                <tr key={h.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{h.name}</td>
                  <td className="px-4 py-3">{h.phone}</td>
                  <td className="px-4 py-3">{h.type.replace(/_/g, ' ')}</td>
                  <td className="px-4 py-3">{h.aadhaarNumber || '—'}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-xs font-medium ${h.isVerified ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                      {h.isVerified ? '✓' : '—'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-xs font-medium ${h.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                      {h.isActive ? '✓' : '✗'}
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
