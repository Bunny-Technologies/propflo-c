'use client';

import { useState } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable } from '@/components/shared/data-table';
import { StatusBadge } from '@/components/shared/status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { TableFilters, useTableFilters, type FilterConfig } from '@/components/shared/table-filters';
import { Button } from '@/components/ui/button';
import { useCurrentProject } from '@/hooks/use-current-project';
import { formatIST } from '@/utils/format-date';
import { formatPhone } from '@/utils/format-phone';
import { Plus, Users, Phone, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import { ColumnDef } from '@tanstack/react-table';
import { LEAD_SOURCE_LABELS } from '@/types/enums';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { CreateDialog } from '@/components/shared/create-dialog';
import { useAuthStore } from '@/stores/auth-store';

const LEAD_FILTERS: FilterConfig[] = [
  {
    key: 'status',
    label: 'Status',
    options: [
      { label: 'New', value: 'NEW' },
      { label: 'Contacted', value: 'CONTACTED' },
      { label: 'Site Visit Scheduled', value: 'SITE_VISIT_SCHEDULED' },
      { label: 'Site Visit Done', value: 'SITE_VISIT_DONE' },
      { label: 'Negotiation', value: 'NEGOTIATION' },
      { label: 'Booking Initiated', value: 'BOOKING_INITIATED' },
      { label: 'Converted', value: 'CONVERTED' },
      { label: 'Lost', value: 'LOST' },
    ],
  },
  {
    key: 'source',
    label: 'Source',
    options: [
      { label: 'Walk-in', value: 'WALK_IN' },
      { label: 'Referral', value: 'REFERRAL' },
      { label: 'Cold Call', value: 'COLD_CALL' },
      { label: 'Google Ads', value: 'GOOGLE_ADS' },
      { label: 'Facebook', value: 'FACEBOOK' },
      { label: 'MagicBricks', value: 'MAGICBRICKS' },
      { label: '99acres', value: 'NINETY_NINE_ACRES' },
      { label: 'Housing', value: 'HOUSING' },
      { label: 'JustDial', value: 'JUST_DIAL' },
      { label: 'Newspaper', value: 'NEWSPAPER' },
    ],
  },
];

interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  source: string;
  status: string;
  interestedBHK: string | null;
  score: number;
  assignedTo: { name: string } | null;
  createdAt: string;
}

const columns: ColumnDef<Lead, unknown>[] = [
  { accessorKey: 'name', header: 'Name', cell: ({ row }) => (
    <Link href={`/sales/leads/${row.original.id}`} className="font-medium text-blue-600 hover:underline">{row.original.name}</Link>
  )},
  { accessorKey: 'phone', header: 'Phone', cell: ({ row }) => formatPhone(row.original.phone) },
  { accessorKey: 'source', header: 'Source', cell: ({ row }) => LEAD_SOURCE_LABELS[row.original.source] || row.original.source },
  { accessorKey: 'status', header: 'Status', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
  { accessorKey: 'score', header: 'Score', cell: ({ row }) => (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 rounded-full bg-muted overflow-hidden">
        <div className="h-full rounded-full bg-blue-500" style={{ width: `${row.original.score}%` }} />
      </div>
      <span className="text-xs">{row.original.score}</span>
    </div>
  )},
  { accessorKey: 'assignedTo', header: 'Assigned To', cell: ({ row }) => row.original.assignedTo?.name || '-' },
  { accessorKey: 'createdAt', header: 'Created', cell: ({ row }) => formatIST(row.original.createdAt) },
  { id: 'actions', header: '', cell: ({ row }) => {
    const phone = (row.original.phone || '').replace(/[^0-9]/g, '');
    const cleanPhone = phone.startsWith('91') ? phone : `91${phone}`;
    return (
      <div className="flex gap-0.5">
        <button onClick={() => window.open(`tel:${row.original.phone}`)} className="rounded-md p-1.5 text-gray-400 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/30" title="Call">
          <Phone className="h-3.5 w-3.5" />
        </button>
        <button onClick={() => window.open(`https://wa.me/${cleanPhone}`)} className="rounded-md p-1.5 text-gray-400 hover:bg-green-50 hover:text-green-600 dark:hover:bg-green-900/30" title="WhatsApp">
          <MessageSquare className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }},
];

export default function LeadsPage() {
  const { currentProject } = useCurrentProject();
  const userId = useAuthStore((s) => s.user?.id);
  const [page, setPage] = useState(1);
  const { search, setSearch, filters, updateFilter, clearFilters, dateRange, setDateRange, buildQueryString } = useTableFilters();

  const qs = buildQueryString();
  const url = currentProject?.id ? `/api/sales/leads?projectId=${currentProject.id}&page=${page}&limit=20&${qs}` : null;
  const { data: response, isLoading: loading, mutate } = useSWRFetch<{ data: Lead[]; pagination: { page: number; limit: number; total: number; totalPages: number } }>(url);
  const leads = response?.data ?? [];
  const pagination = response?.pagination ?? null;

  const addLeadButton = currentProject?.id && userId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Add Lead</Button>}
      title="Add Lead"
      description="Create a new sales lead"
      submitLabel="Create lead"
      successMessage="Lead created"
      endpoint="/api/sales/leads"
      onSuccess={() => mutate()}
      fields={[
        { name: 'name', label: 'Full Name', type: 'text', required: true },
        { name: 'phone', label: 'Phone (10 digits)', type: 'tel', required: true, placeholder: '9876543210', helperText: 'Will be saved as +91XXXXXXXXXX' },
        { name: 'email', label: 'Email', type: 'email' },
        { name: 'source', label: 'Source', type: 'select', required: true, options: [
          { value: 'WALK_IN', label: 'Walk-in' },
          { value: 'REFERRAL', label: 'Referral' },
          { value: 'COLD_CALL', label: 'Cold Call' },
          { value: 'GOOGLE_ADS', label: 'Google Ads' },
          { value: 'FACEBOOK', label: 'Facebook' },
          { value: 'MAGICBRICKS', label: 'MagicBricks' },
          { value: 'NINETY_NINE_ACRES', label: '99acres' },
          { value: 'HOUSING', label: 'Housing' },
          { value: 'JUST_DIAL', label: 'JustDial' },
          { value: 'NEWSPAPER', label: 'Newspaper' },
        ]},
        { name: 'interestedBHK', label: 'Interested BHK', type: 'select', options: [
          { value: 'STUDIO', label: 'Studio' },
          { value: 'ONE_BHK', label: '1 BHK' },
          { value: 'TWO_BHK', label: '2 BHK' },
          { value: 'THREE_BHK', label: '3 BHK' },
          { value: 'FOUR_BHK', label: '4 BHK' },
          { value: 'FIVE_BHK_PLUS', label: '5+ BHK' },
        ]},
        { name: 'budget', label: 'Budget (₹)', type: 'currency', helperText: 'Maximum budget in rupees' },
        { name: 'remarks', label: 'Remarks', type: 'textarea', span: 2 },
      ]}
      validate={(form) => {
        const digits = form.phone.replace(/\D/g, '');
        if (digits.length !== 10) return 'Phone must be 10 digits';
        return null;
      }}
      buildPayload={(form) => {
        const digits = form.phone.replace(/\D/g, '');
        return {
          name: form.name,
          phone: `+91${digits}`,
          email: form.email || null,
          source: form.source,
          projectId: currentProject.id,
          createdById: userId,
          interestedBHK: form.interestedBHK || null,
          budget: form.budget ? Math.round(parseFloat(form.budget) * 100) : null,
          remarks: form.remarks || null,
        };
      }}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Leads" description="Manage your sales pipeline"
        action={
          <div className="flex items-center gap-2">
            <ExportButton
              data={leads}
              columns={[
                { header: 'Name', accessor: 'name' },
                { header: 'Phone', accessor: 'phone' },
                { header: 'Email', accessor: (r: Lead) => r.email || '' },
                { header: 'Source', accessor: 'source' },
                { header: 'Status', accessor: 'status' },
                { header: 'Score', accessor: 'score', format: 'number' },
                { header: 'Assigned To', accessor: (r: Lead) => r.assignedTo?.name || '' },
                { header: 'Created', accessor: 'createdAt', format: 'date' },
              ] satisfies ExportColumn<Lead>[]}
              filename="leads"
            />
            {addLeadButton}
          </div>
        } />
      <TableFilters
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search leads..."
        filters={LEAD_FILTERS}
        activeFilters={filters}
        onFilterChange={updateFilter}
        onClearFilters={clearFilters}
        showDateRange={true}
        dateRange={dateRange}
        onDateRangeChange={(from, to) => setDateRange({ from, to })}
      />
      {leads.length === 0 ? (
        <EmptyState icon={<Users className="h-8 w-8 text-muted-foreground" />} message="No leads yet" description="Start by adding your first lead" action={addLeadButton ?? undefined} />
      ) : (
        <DataTable columns={columns} data={leads}
          pagination={pagination || undefined}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
