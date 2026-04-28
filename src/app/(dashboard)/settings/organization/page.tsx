'use client';

import { useAuthStore } from '@/stores/auth-store';
import { useProjectStore } from '@/stores/project-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { Building2, User, Shield } from 'lucide-react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';

interface OrgInfo {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  gstNumber: string | null;
  panNumber: string | null;
  reraNumber: string | null;
}

function DetailRow({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="flex items-start justify-between border-b border-gray-100 py-3 last:border-b-0 dark:border-slate-700">
      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</span>
      <span className="text-sm text-gray-900 dark:text-white">{value || '—'}</span>
    </div>
  );
}

export default function OrganizationPage() {
  const { user } = useAuthStore();
  const { currentProject } = useProjectStore();

  const orgUrl = currentProject?.orgId ? `/api/organizations/${currentProject.orgId}` : null;
  const { data: orgRaw, isLoading: loading } = useSWRFetch<OrgInfo & { data?: OrgInfo }>(orgUrl);
  const org: OrgInfo | null = orgRaw?.data ?? orgRaw ?? null;

  if (loading) return <PageSkeleton />;

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Organization" description="Organization details and settings" />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950">
              <Building2 className="h-5 w-5 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Organization Details</h3>
          </div>
          {org ? (
            <div>
              <DetailRow label="Name" value={org.name} />
              <DetailRow label="Slug" value={org.slug} />
              <DetailRow label="Email" value={org.email} />
              <DetailRow label="Phone" value={org.phone} />
              <DetailRow label="Website" value={org.website} />
              <DetailRow label="Address" value={org.address} />
              <DetailRow label="GST Number" value={org.gstNumber} />
              <DetailRow label="PAN Number" value={org.panNumber} />
              <DetailRow label="RERA Number" value={org.reraNumber} />
            </div>
          ) : (
            <EmptyState
              icon={<Building2 className="h-8 w-8 text-muted-foreground" />}
              message="Organization details unavailable"
              description="Organization info will appear once a project is selected."
              className="min-h-[200px]"
            />
          )}
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950">
                <User className="h-5 w-5 text-emerald-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Your Account</h3>
            </div>
            {user ? (
              <div>
                <DetailRow label="Name" value={user.name} />
                <DetailRow label="Email" value={user.email} />
                <div className="flex items-start justify-between border-b border-gray-100 py-3 last:border-b-0 dark:border-slate-700">
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Role</span>
                  <StatusBadge status={user.role} />
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">Not signed in.</p>
            )}
          </div>

          {currentProject && (
            <div className="rounded-xl border bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50 dark:bg-purple-950">
                  <Shield className="h-5 w-5 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Active Project</h3>
              </div>
              <DetailRow label="Name" value={currentProject.name} />
              <DetailRow label="Type" value={currentProject.type} />
              <DetailRow label="Status" value={currentProject.status} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
