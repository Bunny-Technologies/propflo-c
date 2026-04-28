'use client';

import { useProjectStore } from '@/stores/project-store';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Briefcase, Star, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { CreateDialog } from '@/components/shared/create-dialog';

interface ContractorCounts {
  workOrders: number;
  raBills: number;
}

interface Contractor {
  id: string;
  name: string;
  companyName: string | null;
  trade: string;
  phone: string | null;
  gstin: string | null;
  rating: number | null;
  isActive: boolean;
  _count: ContractorCounts;
}

function StarRating({ rating }: { rating: number | null }) {
  if (rating === null || rating === undefined) return <span className="text-muted-foreground">—</span>;
  return (
    <span className="inline-flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${i < rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`}
        />
      ))}
    </span>
  );
}

const exportColumns = [
  { header: 'Name', accessor: 'name' },
  { header: 'Company', accessor: (r: Contractor) => r.companyName || '' },
  { header: 'Trade', accessor: 'trade' },
  { header: 'Phone', accessor: (r: Contractor) => r.phone || '' },
  { header: 'GSTIN', accessor: (r: Contractor) => r.gstin || '' },
  { header: 'Rating', accessor: (r: Contractor) => r.rating != null ? String(r.rating) : '' },
  { header: 'Work Orders', accessor: (r: Contractor) => r._count.workOrders },
  { header: 'RA Bills', accessor: (r: Contractor) => r._count.raBills },
] satisfies ExportColumn<Contractor>[];

export default function ContractorsPage() {
  const { currentProject } = useProjectStore();
  const orgId = currentProject?.orgId;

  const url = orgId ? `/api/construction/contractors?orgId=${orgId}` : null;
  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<{ data: Contractor[] }>(url);
  const data = response?.data ?? [];

  const createContractorAction = orgId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Add Contractor</Button>}
      title="Add Contractor"
      description="Onboard a new contractor or vendor partner"
      submitLabel="Create contractor"
      successMessage="Contractor added"
      endpoint="/api/construction/contractors"
      size="lg"
      onSuccess={() => mutate()}
      fields={[
        { name: 'name', label: 'Contact Name', type: 'text', required: true, placeholder: 'Primary contact' },
        { name: 'companyName', label: 'Company Name', type: 'text', placeholder: 'Firm / company' },
        { name: 'trade', label: 'Trade', type: 'select', required: true, options: [
          { value: 'Civil', label: 'Civil' },
          { value: 'Electrical', label: 'Electrical' },
          { value: 'Plumbing', label: 'Plumbing' },
          { value: 'HVAC', label: 'HVAC' },
          { value: 'Painting', label: 'Painting' },
          { value: 'Tiling', label: 'Tiling' },
          { value: 'Carpentry', label: 'Carpentry' },
          { value: 'Steel', label: 'Steel & Fabrication' },
          { value: 'Waterproofing', label: 'Waterproofing' },
          { value: 'Other', label: 'Other' },
        ] },
        { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+91…' },
        { name: 'email', label: 'Email', type: 'email' },
        { name: 'gstin', label: 'GSTIN', type: 'text' },
        { name: 'pan', label: 'PAN', type: 'text' },
        { name: 'licenseNumber', label: 'License #', type: 'text' },
        { name: 'rating', label: 'Rating', type: 'number', min: '0', max: '5', step: '0.5', helperText: '0–5 stars' },
        { name: 'address', label: 'Address', type: 'textarea', span: 2, rows: 2 },
        { name: 'bankName', label: 'Bank Name', type: 'text' },
        { name: 'bankAccount', label: 'Bank Account', type: 'text' },
        { name: 'bankIfsc', label: 'IFSC', type: 'text' },
      ]}
      buildPayload={(form) => ({
        orgId,
        name: form.name,
        companyName: form.companyName || null,
        trade: form.trade,
        phone: form.phone,
        email: form.email || null,
        gstin: form.gstin || null,
        pan: form.pan || null,
        licenseNumber: form.licenseNumber || null,
        rating: form.rating ? parseFloat(form.rating) : null,
        address: form.address || null,
        bankName: form.bankName || null,
        bankAccount: form.bankAccount || null,
        bankIfsc: form.bankIfsc || null,
      })}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!orgId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Contractors" description="Manage contractors and work orders" />
        <EmptyState
          icon={<Briefcase className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view contractors."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Contractors" description="Manage contractors and work orders" action={createContractorAction} />
        <EmptyState
          icon={<Briefcase className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load contractors"
          description={error?.message ?? 'Unknown error'}
          action={<Button onClick={() => mutate()}>Retry</Button>}
        />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Contractors" description="Manage contractors and work orders" action={createContractorAction} />
        <EmptyState
          icon={<Briefcase className="h-8 w-8 text-muted-foreground" />}
          message="No contractors added"
          description="Add contractors to manage work orders, agreements, and payment tracking."
          action={createContractorAction ?? undefined}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Contractors"
        description="Manage contractors and work orders"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={data} columns={exportColumns} filename="contractors" />
            {createContractorAction}
          </div>
        }
      />
      <div className="rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium">Name</th>
                <th className="px-4 py-3 text-left font-medium">Company</th>
                <th className="px-4 py-3 text-left font-medium">Trade</th>
                <th className="px-4 py-3 text-left font-medium">Phone</th>
                <th className="px-4 py-3 text-left font-medium">GSTIN</th>
                <th className="px-4 py-3 text-center font-medium">Rating</th>
                <th className="px-4 py-3 text-right font-medium">Work Orders</th>
                <th className="px-4 py-3 text-right font-medium">RA Bills</th>
              </tr>
            </thead>
            <tbody>
              {data.map((c) => (
                <tr key={c.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{c.name}</td>
                  <td className="px-4 py-3">{c.companyName || '—'}</td>
                  <td className="px-4 py-3">{c.trade}</td>
                  <td className="px-4 py-3">{c.phone || '—'}</td>
                  <td className="px-4 py-3 font-mono text-xs">{c.gstin || '—'}</td>
                  <td className="px-4 py-3 text-center"><StarRating rating={c.rating} /></td>
                  <td className="px-4 py-3 text-right">{c._count.workOrders}</td>
                  <td className="px-4 py-3 text-right">{c._count.raBills}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
