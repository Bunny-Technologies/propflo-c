'use client';

import { useEffect, useState, useCallback } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { formatINR } from '@/utils/format-currency';
import { Plus, FileStack, X, AlertTriangle } from 'lucide-react';

interface RateContractItem {
  id: string;
  vendorId: string;
  materialName: string;
  agreedRate: string;
  validFrom: string;
  validTo: string;
  terms: string | null;
  status: string;
  vendor: { id: string; name: string; companyName: string | null };
}

function daysUntilExpiry(validTo: string): number {
  const ms = new Date(validTo).getTime() - Date.now();
  return Math.ceil(ms / (24 * 60 * 60 * 1000));
}

export default function RateContractsPage() {
  const [contracts, setContracts] = useState<RateContractItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');

  const [form, setForm] = useState({
    vendorId: '',
    materialName: '',
    agreedRate: '',
    validFrom: '',
    validTo: '',
    terms: '',
  });

  const [vendors, setVendors] = useState<{ id: string; name: string }[]>([]);

  const fetchContracts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      const res = await fetch(`/api/procurement/rate-contracts?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setContracts(Array.isArray(data) ? data : []);
      }
    } catch {
      // network error
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  const fetchVendors = useCallback(async () => {
    try {
      const res = await fetch('/api/procurement/vendors');
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.data ?? [];
        setVendors(list.map((v: { id: string; name: string }) => ({ id: v.id, name: v.name })));
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => { fetchContracts(); }, [fetchContracts]);
  useEffect(() => { fetchVendors(); }, [fetchVendors]);

  async function handleCreate() {
    if (!form.vendorId || !form.materialName || !form.agreedRate || !form.validFrom || !form.validTo) return;
    setSaving(true);
    try {
      const rateInPaise = Math.round(parseFloat(form.agreedRate) * 100);
      const res = await fetch('/api/procurement/rate-contracts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vendorId: form.vendorId,
          materialName: form.materialName,
          agreedRate: rateInPaise,
          validFrom: form.validFrom,
          validTo: form.validTo,
          terms: form.terms || undefined,
        }),
      });
      if (res.ok) {
        setForm({ vendorId: '', materialName: '', agreedRate: '', validFrom: '', validTo: '', terms: '' });
        setShowForm(false);
        await fetchContracts();
      }
    } catch {
      // ignore
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Rate Contracts"
        description="Manage negotiated rate contracts with vendors"
        action={
          <Button onClick={() => setShowForm(!showForm)}>
            {showForm ? <X className="mr-2 h-4 w-4" /> : <Plus className="mr-2 h-4 w-4" />}
            {showForm ? 'Cancel' : 'New Contract'}
          </Button>
        }
      />

      {showForm && (
        <div className="rounded-lg border bg-card p-4 space-y-4">
          <h3 className="font-medium">New Rate Contract</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Vendor</label>
              <select
                className="w-full rounded-md border px-3 py-2 text-sm bg-background"
                value={form.vendorId}
                onChange={(e) => setForm((f) => ({ ...f, vendorId: e.target.value }))}
              >
                <option value="">Select vendor...</option>
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>{v.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Material Name</label>
              <input
                className="w-full rounded-md border px-3 py-2 text-sm bg-background"
                value={form.materialName}
                onChange={(e) => setForm((f) => ({ ...f, materialName: e.target.value }))}
                placeholder="e.g. OPC 53 Grade Cement"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Agreed Rate (INR)</label>
              <input
                type="number"
                step="0.01"
                className="w-full rounded-md border px-3 py-2 text-sm bg-background"
                value={form.agreedRate}
                onChange={(e) => setForm((f) => ({ ...f, agreedRate: e.target.value }))}
                placeholder="350.00"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Valid From</label>
              <input
                type="date"
                className="w-full rounded-md border px-3 py-2 text-sm bg-background"
                value={form.validFrom}
                onChange={(e) => setForm((f) => ({ ...f, validFrom: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Valid To</label>
              <input
                type="date"
                className="w-full rounded-md border px-3 py-2 text-sm bg-background"
                value={form.validTo}
                onChange={(e) => setForm((f) => ({ ...f, validTo: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Terms</label>
              <input
                className="w-full rounded-md border px-3 py-2 text-sm bg-background"
                value={form.terms}
                onChange={(e) => setForm((f) => ({ ...f, terms: e.target.value }))}
                placeholder="Optional terms..."
              />
            </div>
          </div>
          <div className="flex justify-end">
            <Button
              onClick={handleCreate}
              disabled={saving || !form.vendorId || !form.materialName || !form.agreedRate || !form.validFrom || !form.validTo}
            >
              {saving ? 'Creating...' : 'Create Contract'}
            </Button>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">Filter:</span>
        {['', 'ACTIVE', 'EXPIRED', 'TERMINATED'].map((s) => (
          <Button
            key={s}
            size="sm"
            variant={statusFilter === s ? 'default' : 'outline'}
            onClick={() => setStatusFilter(s)}
          >
            {s || 'All'}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-lg border animate-pulse bg-muted" />
          ))}
        </div>
      ) : contracts.length === 0 ? (
        <EmptyState
          icon={<FileStack className="h-8 w-8 text-muted-foreground" />}
          message="No rate contracts"
          description="Create negotiated rate contracts to lock in pricing with vendors."
        />
      ) : (
        <div className="rounded-lg border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Vendor</th>
                <th className="text-left px-4 py-3 font-medium">Material</th>
                <th className="text-right px-4 py-3 font-medium">Rate</th>
                <th className="text-left px-4 py-3 font-medium">Valid From</th>
                <th className="text-left px-4 py-3 font-medium">Valid To</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {contracts.map((contract) => {
                const days = daysUntilExpiry(contract.validTo);
                const expiringSoon = contract.status === 'ACTIVE' && days <= 30 && days > 0;
                const expired = days <= 0;

                return (
                  <tr key={contract.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="font-medium">{contract.vendor.name}</div>
                      {contract.vendor.companyName && (
                        <div className="text-xs text-muted-foreground">{contract.vendor.companyName}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">{contract.materialName}</td>
                    <td className="px-4 py-3 text-right font-mono">
                      {formatINR(BigInt(contract.agreedRate))}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(contract.validFrom).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className={expired ? 'text-red-600 font-medium' : 'text-muted-foreground'}>
                          {new Date(contract.validTo).toLocaleDateString('en-IN')}
                        </span>
                        {expiringSoon && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 px-2 py-0.5 text-xs font-medium">
                            <AlertTriangle className="h-3 w-3" />
                            {days}d left
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={contract.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
