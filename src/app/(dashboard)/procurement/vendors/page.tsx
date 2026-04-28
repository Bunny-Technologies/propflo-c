'use client';

import { useProjectStore } from '@/stores/project-store';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Plus, Truck, RefreshCw } from 'lucide-react';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { CreateDialog } from '@/components/shared/create-dialog';

const VENDOR_CATEGORY_OPTIONS = [
  { value: 'CIVIL', label: 'Civil' },
  { value: 'ELECTRICAL', label: 'Electrical' },
  { value: 'PLUMBING', label: 'Plumbing' },
  { value: 'PAINTING', label: 'Painting' },
  { value: 'FLOORING', label: 'Flooring' },
  { value: 'ELEVATOR', label: 'Elevator' },
  { value: 'HVAC', label: 'HVAC' },
  { value: 'SECURITY', label: 'Security' },
  { value: 'LANDSCAPING', label: 'Landscaping' },
  { value: 'INTERIORS', label: 'Interiors' },
];

const vendorExportColumns = [
  { header: 'Name', accessor: 'name' },
  { header: 'Company', accessor: (r) => r.companyName ?? '' },
  { header: 'Category', accessor: (r) => r.category ?? '' },
  { header: 'Phone', accessor: (r) => r.phone ?? '' },
  { header: 'Email', accessor: (r) => r.email ?? '' },
  { header: 'GSTIN', accessor: (r) => r.gstin ?? '' },
  { header: 'Rating', accessor: (r) => (r.rating != null ? `${r.rating}/5` : '') },
  { header: 'Status', accessor: (r) => (r.isActive ? 'Active' : 'Inactive') },
] satisfies ExportColumn<Vendor>[];

interface Vendor {
  id: string;
  name: string;
  companyName: string | null;
  category: string | null;
  phone: string | null;
  email: string | null;
  gstin: string | null;
  rating: number | null;
  isActive: boolean;
}

interface VendorsResponse {
  data: Vendor[];
  pagination?: { page: number; limit: number; total: number; totalPages: number };
}

export default function VendorsPage() {
  const { currentProject } = useProjectStore();
  const orgId = currentProject?.orgId;

  const url = orgId ? `/api/procurement/vendors?orgId=${orgId}&limit=50` : null;
  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<VendorsResponse>(url);
  const vendors = response?.data ?? [];

  const createVendorAction = orgId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Add Vendor</Button>}
      title="Add Vendor"
      description="Register a new vendor in the procurement directory"
      submitLabel="Create vendor"
      successMessage="Vendor added"
      endpoint="/api/procurement/vendors"
      onSuccess={() => mutate()}
      size="lg"
      fields={[
        { name: 'name', label: 'Vendor Name', type: 'text', required: true, placeholder: 'Contact person or trade name' },
        { name: 'companyName', label: 'Company Name', type: 'text', placeholder: 'Registered company name' },
        { name: 'category', label: 'Category', type: 'select', required: true, options: VENDOR_CATEGORY_OPTIONS },
        { name: 'phone', label: 'Phone (10 digits)', type: 'tel', required: true, placeholder: '9876543210', helperText: 'Will be stored as +91XXXXXXXXXX' },
        { name: 'email', label: 'Email', type: 'email', placeholder: 'vendor@example.com' },
        { name: 'gstin', label: 'GSTIN', type: 'text', placeholder: '22AAAAA0000A1Z5' },
        { name: 'pan', label: 'PAN', type: 'text', placeholder: 'AAAAA0000A' },
        { name: 'address', label: 'Address', type: 'textarea', span: 2, placeholder: 'Full address' },
      ]}
      validate={(form) => {
        const phone = form.phone.replace(/\D/g, '');
        if (phone.length < 10) return 'Phone must be at least 10 digits';
        return null;
      }}
      buildPayload={(form) => {
        const phoneDigits = form.phone.replace(/\D/g, '').slice(-10);
        return {
          orgId,
          name: form.name,
          companyName: form.companyName || null,
          category: form.category,
          phone: `+91${phoneDigits}`,
          email: form.email || null,
          gstin: form.gstin || null,
          pan: form.pan || null,
          address: form.address || null,
        };
      }}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!orgId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Vendors" description="Manage vendor directory and performance" />
        <EmptyState
          icon={<Truck className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view vendors."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Vendors" description="Manage vendor directory and performance" />
        <EmptyState
          icon={<Truck className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load vendors"
          description={error?.message ?? 'Unknown error'}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Vendors"
        description="Manage vendor directory and performance"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={vendors} columns={vendorExportColumns} filename="vendors" />
            {createVendorAction}
          </div>
        }
      />
      {vendors.length === 0 ? (
        <EmptyState
          icon={<Truck className="h-8 w-8 text-muted-foreground" />}
          message="No vendors added"
          description="Add vendors to manage procurement relationships and track performance."
          action={createVendorAction ?? undefined}
        />
      ) : (
        <div className="rounded-lg border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50 border-b">
                <th className="text-left p-3 font-medium">Name</th>
                <th className="text-left p-3 font-medium">Company</th>
                <th className="text-left p-3 font-medium">Category</th>
                <th className="text-left p-3 font-medium">Phone</th>
                <th className="text-left p-3 font-medium">GSTIN</th>
                <th className="text-left p-3 font-medium">Rating</th>
                <th className="text-left p-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {vendors.map((v) => (
                <tr key={v.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="p-3 font-medium">{v.name}</td>
                  <td className="p-3">{v.companyName ?? '—'}</td>
                  <td className="p-3">{v.category ?? '—'}</td>
                  <td className="p-3">{v.phone ?? '—'}</td>
                  <td className="p-3 font-mono text-xs">{v.gstin ?? '—'}</td>
                  <td className="p-3">{v.rating != null ? `${v.rating}/5` : '—'}</td>
                  <td className="p-3">
                    <StatusBadge status={v.isActive ? 'ACTIVE' : 'DECOMMISSIONED'} />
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
