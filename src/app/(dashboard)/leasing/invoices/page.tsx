'use client';

import { useEffect, useState, useCallback } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { StatusBadge } from '@/components/shared/status-badge';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { useProjectStore } from '@/stores/project-store';
import { formatINR } from '@/utils/format-currency';
import { formatIST } from '@/utils/format-date';
import { Receipt, AlertTriangle, RefreshCw, Plus } from 'lucide-react';
import Link from 'next/link';

interface InvoiceRow {
  id: string;
  invoiceNumber: string;
  month: number;
  year: number;
  rentAmount: string;
  camAmount: string;
  netPayable: string;
  dueDate: string;
  status: string;
  tenant: { companyName: string };
  lease: { leaseNumber: string };
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const MONTH_SHORT = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function LeaseInvoicesPage() {
  const currentProject = useProjectStore((s) => s.currentProject);
  const projectId = currentProject?.id ?? null;

  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [generating, setGenerating] = useState(false);
  const [genMonth, setGenMonth] = useState(new Date().getMonth() + 1);
  const [genYear, setGenYear] = useState(new Date().getFullYear());
  const [showGenForm, setShowGenForm] = useState(false);

  const fetchInvoices = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      const res = await fetch(`/api/leasing/invoices?${params}`);
      if (!res.ok) throw new Error('Failed to fetch invoices');
      const json = await res.json();
      setInvoices(json.data);
      setPagination(json.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [projectId, page]);

  useEffect(() => { fetchInvoices(); }, [fetchInvoices]);

  const handleGenerate = async () => {
    if (!projectId) return;
    setGenerating(true);
    try {
      const res = await fetch('/api/leasing/invoices/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, month: genMonth, year: genYear }),
      });
      if (!res.ok) throw new Error('Failed to generate invoices');
      const json = await res.json();
      alert(`Generated ${json.generated} invoice(s)`);
      setShowGenForm(false);
      fetchInvoices();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation failed');
    } finally {
      setGenerating(false);
    }
  };

  if (!projectId) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<Receipt className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to view lease invoices."
        />
      </div>
    );
  }

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Lease Invoices" description="Generate and track lease rental invoices" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-red-500" />}
          message="Failed to load invoices"
          description={error}
          action={<Button variant="outline" onClick={fetchInvoices}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Lease Invoices"
        description="Generate and track lease rental invoices"
        action={
          <Button onClick={() => setShowGenForm(!showGenForm)}>
            <Plus className="mr-2 h-4 w-4" />Generate Invoice
          </Button>
        }
      />

      {showGenForm && (
        <div className="rounded-lg border p-4 bg-muted/30 flex flex-wrap gap-4 items-end">
          <div>
            <label className="text-sm font-medium block mb-1">Month</label>
            <select
              className="rounded-md border px-3 py-2 text-sm bg-background"
              value={genMonth}
              onChange={(e) => setGenMonth(parseInt(e.target.value))}
            >
              {MONTH_SHORT.slice(1).map((m, i) => (
                <option key={i + 1} value={i + 1}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">Year</label>
            <input
              type="number"
              className="rounded-md border px-3 py-2 text-sm bg-background w-24"
              value={genYear}
              onChange={(e) => setGenYear(parseInt(e.target.value))}
            />
          </div>
          <Button onClick={handleGenerate} disabled={generating}>
            {generating ? 'Generating...' : 'Generate'}
          </Button>
          <Button variant="outline" onClick={() => setShowGenForm(false)}>Cancel</Button>
        </div>
      )}

      {invoices.length === 0 ? (
        <EmptyState
          icon={<Receipt className="h-8 w-8 text-muted-foreground" />}
          message="No lease invoices"
          description="Invoices will be generated based on active lease agreements."
        />
      ) : (
        <>
          <div className="rounded-lg border">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-4 py-3 text-left font-medium">Invoice #</th>
                    <th className="px-4 py-3 text-left font-medium">Tenant</th>
                    <th className="px-4 py-3 text-left font-medium">Period</th>
                    <th className="px-4 py-3 text-right font-medium">Rent</th>
                    <th className="px-4 py-3 text-right font-medium">CAM</th>
                    <th className="px-4 py-3 text-right font-medium">Net Payable</th>
                    <th className="px-4 py-3 text-left font-medium">Due Date</th>
                    <th className="px-4 py-3 text-left font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="border-b last:border-b-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <Link href={`/leasing/invoices/${inv.id}`} className="font-mono text-xs text-blue-600 hover:underline">
                          {inv.invoiceNumber}
                        </Link>
                      </td>
                      <td className="px-4 py-3 font-medium">{inv.tenant.companyName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{MONTH_SHORT[inv.month]} {inv.year}</td>
                      <td className="px-4 py-3 text-right font-mono">{formatINR(Number(inv.rentAmount))}</td>
                      <td className="px-4 py-3 text-right font-mono">{formatINR(Number(inv.camAmount))}</td>
                      <td className="px-4 py-3 text-right font-mono font-semibold">{formatINR(Number(inv.netPayable))}</td>
                      <td className="px-4 py-3 text-muted-foreground">{formatIST(inv.dueDate)}</td>
                      <td className="px-4 py-3"><StatusBadge status={inv.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Showing {(pagination.page - 1) * pagination.limit + 1}–
                {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  Previous
                </Button>
                <Button variant="outline" size="sm" disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)}>
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
