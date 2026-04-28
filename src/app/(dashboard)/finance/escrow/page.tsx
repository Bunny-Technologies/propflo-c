'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCurrentProject } from '@/hooks/use-current-project';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { formatINR } from '@/utils/format-currency';
import { Shield, Plus, X, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';

const escrowExportColumns = [
  { header: 'Date', accessor: 'transactionDate', format: 'date' },
  { header: 'Type', accessor: 'type' },
  { header: 'Amount', accessor: 'amount', format: 'currency' },
  { header: 'Reference', accessor: (r) => r.reference ?? '' },
  { header: 'Running Balance', accessor: 'runningBalance', format: 'currency' },
  { header: 'Remarks', accessor: (r) => r.remarks ?? '' },
] satisfies ExportColumn<EscrowTransaction>[];

interface EscrowTransaction {
  id: string;
  transactionDate: string;
  type: string;
  amount: string;
  reference: string | null;
  balance: string;
  runningBalance: string;
  percentCompletion: number | null;
  remarks: string | null;
}

interface EscrowSummary {
  totalCollections: string;
  target70: string;
  totalDeposits: string;
  shortfall: string;
  percentDeposited: number;
  isBelowThreshold: boolean;
}

interface DepositForm {
  transactionDate: string;
  type: 'DEPOSIT' | 'WITHDRAWAL' | 'COLLECTION';
  amount: string;
  reference: string;
  remarks: string;
}

const INITIAL_FORM: DepositForm = {
  transactionDate: new Date().toISOString().slice(0, 10),
  type: 'DEPOSIT',
  amount: '',
  reference: '',
  remarks: '',
};

function formatDateIST(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

interface EscrowResponse {
  transactions: EscrowTransaction[];
  summary: EscrowSummary | null;
}

export default function EscrowAccountPage() {
  const { currentProject } = useCurrentProject();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<DepositForm>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const url = currentProject?.id ? `/api/finance/escrow?projectId=${currentProject.id}` : null;
  const { data: response, isLoading: loading, mutate } = useSWRFetch<EscrowResponse>(url);
  const transactions = response?.transactions ?? [];
  const summary = response?.summary ?? null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProject?.id) return;
    setSubmitting(true);
    setError(null);
    try {
      const amountPaise = Math.round(parseFloat(form.amount) * 100);
      if (isNaN(amountPaise) || amountPaise <= 0) {
        throw new Error('Amount must be a positive number');
      }
      const res = await fetch('/api/finance/escrow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: currentProject.id,
          transactionDate: form.transactionDate,
          type: form.type,
          amount: amountPaise.toString(),
          reference: form.reference || undefined,
          remarks: form.remarks || undefined,
        }),
      });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'Failed to create transaction');
      }
      toast.success('Escrow transaction recorded');
      setForm(INITIAL_FORM);
      setShowForm(false);
      await mutate();
    } catch (err) {
      toast.error('Failed to record escrow transaction');
      setError(err instanceof Error ? err.message : 'Failed to create transaction');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageSkeleton />;

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="RERA Escrow Account"
        description="Monitor RERA escrow account balances and withdrawals"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={transactions} columns={escrowExportColumns} filename="escrow-transactions" />
            <Button onClick={() => setShowForm(!showForm)}>
              {showForm ? <><X className="mr-2 h-4 w-4" />Cancel</> : <><Plus className="mr-2 h-4 w-4" />Add Transaction</>}
            </Button>
          </div>
        }
      />

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Alert banner when below 70% threshold */}
      {summary?.isBelowThreshold && (
        <div className="flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 dark:border-amber-700 dark:bg-amber-950">
          <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium text-amber-800 dark:text-amber-200">
              Escrow deposits below RERA 70% threshold
            </p>
            <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
              Current deposit ratio is {summary.percentDeposited.toFixed(1)}%.
              Shortfall: {formatINR(BigInt(summary.shortfall))}.
              RERA mandates at least 70% of collections must be deposited in the escrow account.
            </p>
          </div>
        </div>
      )}

      {/* Summary cards */}
      {summary && (
        <div className="grid gap-4 md:grid-cols-4">
          <div className="rounded-xl border p-5">
            <p className="text-sm text-muted-foreground">Total Collections</p>
            <p className="text-2xl font-semibold mt-1">{formatINR(BigInt(summary.totalCollections))}</p>
          </div>
          <div className="rounded-xl border p-5">
            <p className="text-sm text-muted-foreground">70% Target</p>
            <p className="text-2xl font-semibold mt-1">{formatINR(BigInt(summary.target70))}</p>
          </div>
          <div className="rounded-xl border p-5">
            <p className="text-sm text-muted-foreground">Actual Deposits</p>
            <p className={`text-2xl font-semibold mt-1 ${summary.isBelowThreshold ? 'text-red-600' : 'text-emerald-600'}`}>
              {formatINR(BigInt(summary.totalDeposits))}
            </p>
            <p className="text-xs text-muted-foreground mt-1">{summary.percentDeposited.toFixed(1)}% of collections</p>
          </div>
          <div className="rounded-xl border p-5">
            <p className="text-sm text-muted-foreground">Shortfall</p>
            <p className={`text-2xl font-semibold mt-1 ${BigInt(summary.shortfall) > BigInt(0) ? 'text-red-600' : 'text-emerald-600'}`}>
              {formatINR(BigInt(summary.shortfall))}
            </p>
          </div>
        </div>
      )}

      {/* New transaction form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-xl border p-5 space-y-4">
          <h3 className="text-lg font-medium">Record Transaction</h3>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-sm font-medium mb-1">Date *</label>
              <Input
                type="date"
                value={form.transactionDate}
                onChange={(e) => setForm({ ...form, transactionDate: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Type *</label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as DepositForm['type'] })}
              >
                <option value="DEPOSIT">Deposit</option>
                <option value="WITHDRAWAL">Withdrawal</option>
                <option value="COLLECTION">Collection</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Amount (₹) *</label>
              <Input
                type="number"
                step="0.01"
                min="0.01"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder="Enter amount in rupees"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Reference</label>
              <Input
                value={form.reference}
                onChange={(e) => setForm({ ...form, reference: e.target.value })}
                placeholder="UTR / cheque no."
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Remarks</label>
              <Input
                value={form.remarks}
                onChange={(e) => setForm({ ...form, remarks: e.target.value })}
                placeholder="Optional notes"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : 'Record Transaction'}
            </Button>
          </div>
        </form>
      )}

      {/* Transaction log */}
      {transactions.length > 0 ? (
        <div>
          <h3 className="text-lg font-medium mb-3">Transaction Log</h3>
          <div className="rounded-lg border overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-3 font-medium">Date</th>
                  <th className="text-left p-3 font-medium">Type</th>
                  <th className="text-right p-3 font-medium">Amount</th>
                  <th className="text-left p-3 font-medium">Reference</th>
                  <th className="text-right p-3 font-medium">Running Balance</th>
                  <th className="text-left p-3 font-medium">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id} className="border-b last:border-b-0">
                    <td className="p-3">{formatDateIST(tx.transactionDate)}</td>
                    <td className="p-3">
                      <StatusBadge status={tx.type === 'DEPOSIT' ? 'ACTIVE' : tx.type === 'WITHDRAWAL' ? 'CANCELLED' : 'INITIATED'} />
                      <span className="ml-2 text-xs">{tx.type}</span>
                    </td>
                    <td className="p-3 text-right font-mono">
                      {formatINR(BigInt(tx.amount))}
                    </td>
                    <td className="p-3 font-mono text-xs">{tx.reference || '—'}</td>
                    <td className="p-3 text-right font-mono font-medium">
                      {formatINR(BigInt(tx.runningBalance))}
                    </td>
                    <td className="p-3 text-muted-foreground text-xs">{tx.remarks || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        !summary && (
          <EmptyState
            icon={<Shield className="h-8 w-8 text-muted-foreground" />}
            message="No escrow transactions"
            description="Set up your RERA escrow account to track deposits and permitted withdrawals."
          />
        )
      )}
    </div>
  );
}
