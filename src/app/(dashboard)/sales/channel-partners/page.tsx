'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { CreateDialog } from '@/components/shared/create-dialog';
import { useProjectStore } from '@/stores/project-store';
import { Button } from '@/components/ui/button';
import { Plus, Users } from 'lucide-react';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';

interface ChannelPartner {
  id: string;
  name: string;
  companyName: string | null;
  phone: string | null;
  email: string | null;
  commissionRate: number | null;
  totalLeadsReferred: number;
  isActive: boolean;
}

interface ApiResponse {
  data: ChannelPartner[];
}

const exportColumns = [
  { header: 'Name', accessor: 'name' },
  { header: 'Company', accessor: 'companyName' },
  { header: 'Phone', accessor: 'phone' },
  { header: 'Email', accessor: 'email' },
  { header: 'Commission %', accessor: 'commissionRate', format: 'number' },
  { header: 'Leads Referred', accessor: 'totalLeadsReferred', format: 'number' },
  { header: 'Status', accessor: (r) => r.isActive ? 'ACTIVE' : 'CLOSED' },
] satisfies ExportColumn<ChannelPartner>[];

export default function ChannelPartnersPage() {
  const { currentProject } = useProjectStore();
  const orgId = currentProject?.orgId;

  const cpParams = new URLSearchParams();
  if (orgId) cpParams.set('orgId', orgId);
  const url = `/api/sales/channel-partners?${cpParams}`;
  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<ApiResponse>(url);
  const partners = response?.data ?? [];

  const addPartnerAction = orgId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Add Partner</Button>}
      title="Add Channel Partner"
      description="Onboard a new broker or referral partner"
      submitLabel="Add partner"
      successMessage="Channel partner added"
      endpoint="/api/sales/channel-partners"
      onSuccess={() => mutate()}
      fields={[
        { name: 'name', label: 'Contact Name', type: 'text', required: true, span: 2 },
        { name: 'companyName', label: 'Company / Agency', type: 'text' },
        { name: 'reraNumber', label: 'RERA Number', type: 'text' },
        { name: 'phone', label: 'Phone (10 digits)', type: 'tel', required: true, placeholder: '9876543210', helperText: 'Saved as +91XXXXXXXXXX' },
        { name: 'email', label: 'Email', type: 'email' },
        { name: 'commissionPercent', label: 'Commission %', type: 'number', step: '0.1', min: '0', max: '100', defaultValue: 2, helperText: 'Percent of booking value' },
      ]}
      validate={(form) => {
        const digits = form.phone.replace(/\D/g, '');
        if (digits.length !== 10) return 'Phone must be 10 digits';
        return null;
      }}
      buildPayload={(form) => {
        const digits = form.phone.replace(/\D/g, '');
        return {
          orgId,
          name: form.name,
          companyName: form.companyName || null,
          reraNumber: form.reraNumber || null,
          phone: `+91${digits}`,
          email: form.email || null,
          commissionPercent: form.commissionPercent ? parseFloat(form.commissionPercent) : 2,
        };
      }}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Channel Partners"
        description="Manage broker and referral partners"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={partners} columns={exportColumns} filename="channel-partners" />
            {addPartnerAction}
          </div>
        }
      />

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
          {error?.message ?? 'Something went wrong'}
          <button onClick={() => mutate()} className="ml-2 underline">Retry</button>
        </div>
      )}

      {!error && partners.length === 0 && (
        <EmptyState
          icon={<Users className="h-8 w-8 text-muted-foreground" />}
          message="No channel partners"
          description="Add your broker and referral partners"
          action={addPartnerAction ?? undefined}
        />
      )}

      {partners.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-800">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50 text-left">
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Company</th>
                <th className="px-4 py-3 font-medium">Phone</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium text-right">Commission %</th>
                <th className="px-4 py-3 font-medium text-right">Leads Referred</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {partners.map((p) => (
                <tr key={p.id} className="border-t border-gray-100 hover:bg-muted/30 dark:border-slate-700">
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.companyName ?? '—'}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.phone ?? '—'}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.email ?? '—'}</td>
                  <td className="px-4 py-3 text-right">{p.commissionRate != null ? `${p.commissionRate}%` : '—'}</td>
                  <td className="px-4 py-3 text-right">{p.totalLeadsReferred}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={p.isActive ? 'ACTIVE' : 'CLOSED'} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
