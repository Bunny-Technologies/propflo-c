'use client';

import { useState } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { useProjectStore } from '@/stores/project-store';
import { Button } from '@/components/ui/button';
import { Plus, Users } from 'lucide-react';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { CreateDialog } from '@/components/shared/create-dialog';

interface Tenant {
  id: string;
  name: string;
  companyName: string | null;
  contactName: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  gstin: string | null;
  category: string | null;
  isActive: boolean;
  _count: { leases: number };
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface ApiResponse {
  data: Tenant[];
  pagination: Pagination;
}

const exportColumns = [
  { header: 'Company Name', accessor: (r) => r.companyName ?? r.name },
  { header: 'Contact Person', accessor: 'contactName' },
  { header: 'Phone', accessor: 'contactPhone' },
  { header: 'Email', accessor: 'contactEmail' },
  { header: 'GSTIN', accessor: 'gstin' },
  { header: 'Status', accessor: (r) => r.isActive ? 'ACTIVE' : 'CLOSED' },
] satisfies ExportColumn<Tenant>[];

export default function TenantsPage() {
  const { currentProjectId } = useProjectStore();
  const [page, setPage] = useState(1);

  const url = currentProjectId ? `/api/leasing/tenants?projectId=${currentProjectId}&page=${page}&limit=20` : null;
  const { data: response, isLoading: loading, error: swrError, mutate } = useSWRFetch<ApiResponse>(url);
  const tenants = response?.data ?? [];
  const pagination = response?.pagination ?? null;
  const error = swrError?.message ?? null;

  const createTenantAction = currentProjectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Add Tenant</Button>}
      title="Add Tenant"
      description="Register a new commercial tenant"
      submitLabel="Create tenant"
      successMessage="Tenant added"
      endpoint="/api/leasing/tenants"
      onSuccess={() => mutate()}
      size="lg"
      fields={[
        { name: 'companyName', label: 'Company Name', type: 'text', required: true, placeholder: 'Registered company name', span: 2 },
        { name: 'contactPerson', label: 'Contact Person', type: 'text', required: true, placeholder: 'Primary contact' },
        { name: 'phone', label: 'Phone (10 digits)', type: 'tel', required: true, placeholder: '9876543210', helperText: 'Will be stored as +91XXXXXXXXXX' },
        { name: 'email', label: 'Email', type: 'email', placeholder: 'contact@example.com' },
        { name: 'gstin', label: 'GSTIN', type: 'text', placeholder: '22AAAAA0000A1Z5' },
        { name: 'pan', label: 'PAN', type: 'text', placeholder: 'AAAAA0000A' },
        { name: 'address', label: 'Address', type: 'textarea', span: 2 },
      ]}
      validate={(form) => {
        const phone = form.phone.replace(/\D/g, '');
        if (phone.length < 10) return 'Phone must be at least 10 digits';
        return null;
      }}
      buildPayload={(form) => {
        const phoneDigits = form.phone.replace(/\D/g, '').slice(-10);
        return {
          companyName: form.companyName.trim(),
          contactPerson: form.contactPerson.trim(),
          phone: `+91${phoneDigits}`,
          email: form.email || null,
          gstin: form.gstin || null,
          pan: form.pan || null,
          address: form.address || null,
          projectId: currentProjectId,
        };
      }}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Tenants" description="Manage tenant profiles and lease associations" />
        <EmptyState
          icon={<Users className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view tenants."
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Tenants"
        description="Manage tenant profiles and lease associations"
        action={<div className="flex items-center gap-2"><ExportButton data={tenants} columns={exportColumns} filename="tenants" />{createTenantAction}</div>}
      />

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
          {error}
          <button onClick={() => mutate()} className="ml-2 underline">Retry</button>
        </div>
      )}

      {!error && tenants.length === 0 && (
        <EmptyState
          icon={<Users className="h-8 w-8 text-muted-foreground" />}
          message="No tenants added"
          description="Add tenant profiles to associate with leases and track occupancy."
          action={createTenantAction ?? undefined}
        />
      )}

      {tenants.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-800">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/50 text-left">
                  <th className="px-4 py-3 font-medium">Company Name</th>
                  <th className="px-4 py-3 font-medium">Contact</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">GSTIN</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium text-right">Active Leases</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {tenants.map((t) => (
                    <tr key={t.id} className="border-t border-gray-100 hover:bg-muted/30 dark:border-slate-700">
                      <td className="px-4 py-3 font-medium">{t.companyName ?? t.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{t.contactName ?? '—'}</td>
                      <td className="px-4 py-3 text-muted-foreground">{t.contactPhone ?? '—'}</td>
                      <td className="px-4 py-3 text-muted-foreground">{t.contactEmail ?? '—'}</td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{t.gstin ?? '—'}</td>
                      <td className="px-4 py-3 text-muted-foreground">{t.category ?? '—'}</td>
                      <td className="px-4 py-3 text-right">{t._count.leases}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={t.isActive ? 'ACTIVE' : 'CLOSED'} />
                      </td>
                    </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Showing {(pagination.page - 1) * pagination.limit + 1}–
                {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="rounded-md border px-3 py-1.5 hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  disabled={page >= pagination.totalPages}
                  className="rounded-md border px-3 py-1.5 hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
