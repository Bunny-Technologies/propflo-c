'use client';

import { useState } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { StatusBadge } from '@/components/shared/status-badge';
import { DataTable } from '@/components/shared/data-table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useProjectStore } from '@/stores/project-store';
import { formatINR } from '@/utils/format-currency';
import { toPaise } from '@/utils/format-currency';
import { ColumnDef } from '@tanstack/react-table';
import {
  Plus,
  FileText,
  X,
  CheckCircle,
} from 'lucide-react';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { toast } from 'sonner';

interface VendorOption {
  id: string;
  name: string;
  companyName: string | null;
}

interface DebitCreditNote {
  id: string;
  noteNumber: string;
  type: string;
  vendorId: string;
  invoiceId: string | null;
  reason: string;
  amount: string;
  gstAmount: string;
  totalAmount: string;
  status: string;
  createdAt: string;
  vendor: { name: string; companyName: string | null };
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface NotesResponse {
  data: DebitCreditNote[];
  pagination: Pagination;
}

interface VendorsResponse {
  data: VendorOption[];
}

const columns: ColumnDef<DebitCreditNote, unknown>[] = [
  {
    accessorKey: 'noteNumber',
    header: 'Note #',
    cell: ({ row }) => (
      <span className="font-medium">{row.original.noteNumber}</span>
    ),
  },
  {
    accessorKey: 'type',
    header: 'Type',
    cell: ({ row }) => {
      const t = row.original.type;
      return (
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
            t === 'DEBIT'
              ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800'
              : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800'
          }`}
        >
          {t}
        </span>
      );
    },
  },
  {
    accessorKey: 'vendor',
    header: 'Vendor',
    cell: ({ row }) => row.original.vendor.companyName || row.original.vendor.name,
  },
  {
    accessorKey: 'reason',
    header: 'Reason',
    cell: ({ row }) => (
      <span className="truncate max-w-[200px] block">{row.original.reason}</span>
    ),
  },
  {
    accessorKey: 'totalAmount',
    header: 'Amount',
    cell: ({ row }) => formatINR(BigInt(row.original.totalAmount)),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
  {
    accessorKey: 'createdAt',
    header: 'Date',
    cell: ({ row }) =>
      new Date(row.original.createdAt).toLocaleDateString('en-IN', {
        timeZone: 'Asia/Kolkata',
      }),
  },
];

export default function DebitCreditNotesPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [approving, setApproving] = useState<string | null>(null);
  const [mutationError, setMutationError] = useState('');

  const [form, setForm] = useState({
    type: 'DEBIT' as 'DEBIT' | 'CREDIT',
    vendorId: '',
    invoiceId: '',
    reason: '',
    amountRupees: '',
    gstRupees: '',
  });

  const notesQs = new URLSearchParams({ page: String(page), limit: '20' });
  if (projectId) notesQs.set('projectId', projectId);
  const notesUrl = `/api/procurement/debit-credit-notes?${notesQs}`;
  const { data: notesResponse, isLoading: loading, mutate } = useSWRFetch<NotesResponse>(notesUrl);
  const notes = notesResponse?.data ?? [];
  const pagination = notesResponse?.pagination ?? { page: 1, limit: 20, total: 0, totalPages: 0 };

  const { data: vendorsResponse } = useSWRFetch<VendorsResponse>(
    showForm ? '/api/procurement/vendors?limit=100' : null
  );
  const vendors = vendorsResponse?.data ?? [];

  const handleSubmit = async () => {
    if (!form.vendorId || !form.reason || !form.amountRupees) return;
    setSaving(true);
    try {
      const res = await fetch('/api/procurement/debit-credit-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: form.type,
          vendorId: form.vendorId,
          invoiceId: form.invoiceId || null,
          projectId,
          reason: form.reason,
          amount: toPaise(Number(form.amountRupees)).toString(),
          gstAmount: form.gstRupees ? toPaise(Number(form.gstRupees)).toString() : '0',
        }),
      });
      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.error || 'Failed to create note');
      }
      toast.success('Debit/credit note created');
      setShowForm(false);
      setForm({ type: 'DEBIT', vendorId: '', invoiceId: '', reason: '', amountRupees: '', gstRupees: '' });
      await mutate();
    } catch (err) {
      toast.error('Failed to create note');
      setMutationError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleApprove = async (noteId: string) => {
    setApproving(noteId);
    try {
      const res = await fetch('/api/procurement/debit-credit-notes', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: noteId, action: 'APPROVE' }),
      });
      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.error || 'Failed to approve');
      }
      toast.success('Note approved');
      await mutate();
    } catch (err) {
      toast.error('Failed to approve note');
      setMutationError(err instanceof Error ? err.message : 'Failed to approve');
    } finally {
      setApproving(null);
    }
  };

  const columnsWithActions: ColumnDef<DebitCreditNote, unknown>[] = [
    ...columns,
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const note = row.original;
        if (note.status !== 'DRAFT') return null;
        return (
          <Button
            variant="outline"
            size="sm"
            disabled={approving === note.id}
            onClick={() => handleApprove(note.id)}
          >
            <CheckCircle className="h-4 w-4 mr-1" />
            {approving === note.id ? 'Approving…' : 'Approve'}
          </Button>
        );
      },
    },
  ];

  const exportColumns = [
    { header: 'Note #', accessor: 'noteNumber' },
    { header: 'Type', accessor: 'type' },
    { header: 'Vendor', accessor: (r: DebitCreditNote) => r.vendor.companyName || r.vendor.name },
    { header: 'Reason', accessor: 'reason' },
    { header: 'Amount', accessor: 'amount', format: 'currency' },
    { header: 'GST', accessor: 'gstAmount', format: 'currency' },
    { header: 'Total', accessor: 'totalAmount', format: 'currency' },
    { header: 'Status', accessor: 'status' },
    { header: 'Date', accessor: 'createdAt', format: 'date' },
  ] satisfies ExportColumn<DebitCreditNote>[];

  if (loading && notes.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Debit / Credit Notes"
        description="Issue debit or credit notes against vendors"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={notes} columns={exportColumns} filename="debit-credit-notes" />
            <Button onClick={() => setShowForm(!showForm)}>
              {showForm ? <X className="mr-2 h-4 w-4" /> : <Plus className="mr-2 h-4 w-4" />}
              {showForm ? 'Cancel' : 'New Note'}
            </Button>
          </div>
        }
      />

      {mutationError && (
        <div className="rounded-lg border border-red-200 bg-red-50 dark:bg-red-950 dark:border-red-800 p-4 text-sm text-red-700 dark:text-red-300">
          {mutationError}
          <Button variant="ghost" size="sm" className="ml-2" onClick={() => setMutationError('')}>Dismiss</Button>
        </div>
      )}

      {showForm && (
        <div className="rounded-lg border p-5 space-y-4">
          <h3 className="font-semibold">Create Note</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="text-sm text-muted-foreground">Type</label>
              <div className="flex gap-2 mt-1">
                <Button
                  variant={form.type === 'DEBIT' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setForm({ ...form, type: 'DEBIT' })}
                  className={form.type === 'DEBIT' ? 'bg-red-600 hover:bg-red-700' : ''}
                >
                  Debit Note
                </Button>
                <Button
                  variant={form.type === 'CREDIT' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setForm({ ...form, type: 'CREDIT' })}
                  className={form.type === 'CREDIT' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
                >
                  Credit Note
                </Button>
              </div>
            </div>

            <div>
              <label className="text-sm text-muted-foreground">Vendor</label>
              <select
                className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm"
                value={form.vendorId}
                onChange={(e) => setForm({ ...form, vendorId: e.target.value })}
              >
                <option value="">Select vendor…</option>
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>{v.companyName || v.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm text-muted-foreground">Linked Invoice ID (optional)</label>
              <Input
                placeholder="Invoice ID"
                value={form.invoiceId}
                onChange={(e) => setForm({ ...form, invoiceId: e.target.value })}
                className="mt-1"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="text-sm text-muted-foreground">Reason</label>
              <Input
                placeholder="Reason for this note"
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-sm text-muted-foreground">Amount (₹)</label>
              <Input
                type="number"
                placeholder="Amount in rupees"
                value={form.amountRupees}
                onChange={(e) => setForm({ ...form, amountRupees: e.target.value })}
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-sm text-muted-foreground">GST (₹)</label>
              <Input
                type="number"
                placeholder="GST amount"
                value={form.gstRupees}
                onChange={(e) => setForm({ ...form, gstRupees: e.target.value })}
                className="mt-1"
              />
            </div>

            <div className="flex items-end">
              <Button onClick={handleSubmit} disabled={saving || !form.vendorId || !form.reason || !form.amountRupees}>
                {saving ? 'Creating…' : 'Create Note'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {notes.length === 0 && !loading ? (
        <EmptyState
          icon={<FileText className="h-8 w-8 text-muted-foreground" />}
          message="No debit or credit notes"
          description="Create a debit or credit note to adjust vendor balances."
          action={
            !showForm ? (
              <Button onClick={() => setShowForm(true)}>
                <Plus className="mr-2 h-4 w-4" /> Create Note
              </Button>
            ) : undefined
          }
        />
      ) : (
        <DataTable
          columns={columnsWithActions}
          data={notes}
          searchKey="noteNumber"
          searchPlaceholder="Search by note number…"
          pagination={pagination}
          onPageChange={(p) => setPage(p)}
          loading={loading}
        />
      )}
    </div>
  );
}
