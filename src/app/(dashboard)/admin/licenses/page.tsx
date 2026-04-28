'use client';

import { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  KeyRound, Plus, Copy, Check, ShieldAlert, Ban,
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, X,
  AlertTriangle, RefreshCw,
} from 'lucide-react';
import { useAuthStore } from '@/stores/auth-store';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';

interface LicenseRow {
  id: string;
  key: string;
  plan: string;
  issuedAt: string;
  expiresAt: string;
  isActive: boolean;
  activatedAt: string | null;
  machineId: string | null;
  org: { id: string; name: string };
}

interface OrgOption {
  id: string;
  name: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const PLANS = ['STARTER', 'GROWTH', 'PROFESSIONAL', 'ENTERPRISE'];

export default function AdminLicensesPage() {
  const [licenses, setLicenses] = useState<LicenseRow[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const userRole = useAuthStore((s) => s.user?.role ?? null);

  const [showCreate, setShowCreate] = useState(false);
  const [createOrgId, setCreateOrgId] = useState('');
  const [createPlan, setCreatePlan] = useState('STARTER');
  const [createExpiry, setCreateExpiry] = useState('');
  const [createSaving, setCreateSaving] = useState(false);
  const [createError, setCreateError] = useState('');

  const [orgs, setOrgs] = useState<OrgOption[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);


  const fetchLicenses = useCallback(async (page: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/licenses?page=${page}`);
      if (!res.ok) throw new Error('Failed to fetch licenses');
      const json = await res.json();
      setLicenses(json.licenses);
      setPagination(json.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load licenses');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchOrgs = useCallback(async () => {
    const res = await fetch('/api/admin/organizations?page=1');
    if (!res.ok) return;
    const json = await res.json();
    setOrgs(json.organizations.map((o: { id: string; name: string }) => ({ id: o.id, name: o.name })));
  }, []);

  useEffect(() => {
    fetchLicenses(1);
    fetchOrgs();
  }, [fetchLicenses, fetchOrgs]);

  const handlePageChange = (page: number) => {
    fetchLicenses(page);
  };

  const handleCreate = async () => {
    setCreateError('');
    if (!createOrgId) { setCreateError('Select an organization'); return; }
    if (!createExpiry) { setCreateError('Set an expiry date'); return; }

    setCreateSaving(true);
    try {
      const res = await fetch('/api/admin/licenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orgId: createOrgId, plan: createPlan, expiresAt: createExpiry }),
      });
      if (!res.ok) {
        const err = await res.json();
        setCreateError(err.error || 'Failed to create');
        return;
      }
      setShowCreate(false);
      setCreateOrgId('');
      setCreatePlan('STARTER');
      setCreateExpiry('');
      toast.success('License key created');
      fetchLicenses(1);
    } catch {
      setCreateError('Network error');
      toast.error('Failed to create license key');
    } finally {
      setCreateSaving(false);
    }
  };

  const handleRevoke = async (id: string) => {
    if (!confirm('Revoke this license key?')) return;
    try {
      const res = await fetch(`/api/admin/licenses/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('License key revoked');
        fetchLicenses(pagination.page);
      } else {
        toast.error('Failed to revoke license key');
      }
    } catch {
      toast.error('Failed to revoke license key');
    }
  };

  const handleCopy = async (id: string, key: string) => {
    await navigator.clipboard.writeText(key);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (userRole !== null && userRole !== 'SUPER_ADMIN') {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <ShieldAlert className="mx-auto h-12 w-12 text-red-400" />
          <h2 className="mt-4 text-xl font-semibold">Access Denied</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            You need SUPER_ADMIN privileges to access this page.
          </p>
        </div>
      </div>
    );
  }

  if (loading && licenses.length === 0) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="License Keys" description="Manage platform license keys for organizations" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-red-500" />}
          message="Failed to load licenses"
          description={error}
          action={<Button variant="outline" onClick={() => fetchLicenses(1)}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="License Keys"
        description="Manage platform license keys for organizations"
        action={
          <Button onClick={() => setShowCreate(true)}>
            <Plus className="mr-2 h-4 w-4" />Create License
          </Button>
        }
      />

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setShowCreate(false)}>
          <div
            className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl dark:bg-zinc-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Create License Key</h3>
              <button onClick={() => setShowCreate(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Organization</label>
                <select
                  value={createOrgId}
                  onChange={(e) => setCreateOrgId(e.target.value)}
                  className="mt-1 flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-gray-200"
                >
                  <option value="">Select organization…</option>
                  {orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Plan</label>
                <select
                  value={createPlan}
                  onChange={(e) => setCreatePlan(e.target.value)}
                  className="mt-1 flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-gray-200"
                >
                  {PLANS.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Expires At</label>
                <Input type="date" value={createExpiry} onChange={(e) => setCreateExpiry(e.target.value)} className="mt-1" />
              </div>
            </div>

            {createError && <p className="mt-3 text-xs text-red-600">{createError}</p>}

            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
              <Button onClick={handleCreate} disabled={createSaving}>
                {createSaving ? 'Creating…' : 'Create'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="rounded-lg border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">License Key</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Organization</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Plan</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Issued</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Expires</th>
                <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">Active</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Machine ID</th>
                <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {licenses.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-muted-foreground">
                    <KeyRound className="mx-auto h-8 w-8 mb-2 opacity-40" />
                    No license keys found
                  </td>
                </tr>
              ) : (
                licenses.map((lic) => (
                  <tr key={lic.id} className="border-b transition-colors hover:bg-gray-50/50 dark:hover:bg-zinc-800/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <code className="rounded bg-gray-100 px-2 py-0.5 text-xs font-mono dark:bg-zinc-800">
                          {lic.key.slice(0, 8)}…{lic.key.slice(-4)}
                        </code>
                        <button
                          onClick={() => handleCopy(lic.id, lic.key)}
                          className="text-gray-400 hover:text-gray-600"
                          title="Copy full key"
                        >
                          {copiedId === lic.id
                            ? <Check className="h-3.5 w-3.5 text-green-500" />
                            : <Copy className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium">{lic.org.name}</td>
                    <td className="px-4 py-3"><StatusBadge status={lic.plan} /></td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(lic.issuedAt).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(lic.expiresAt).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <StatusBadge status={lic.isActive ? 'ACTIVE' : 'EXPIRED'} />
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {lic.machineId ? (
                        <code className="text-xs">{lic.machineId.slice(0, 12)}…</code>
                      ) : '—'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {lic.isActive && (
                        <ConfirmDialog
                          trigger={<Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700"><Ban className="h-3.5 w-3.5 mr-1" />Revoke</Button>}
                          title="Revoke license key"
                          description="This will permanently deactivate this license key. The organization will lose access."
                          onConfirm={() => handleRevoke(lic.id)}
                          confirmText="Revoke License"
                          destructive
                        />
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between px-2">
          <p className="text-sm text-muted-foreground">
            Showing {((pagination.page - 1) * pagination.limit) + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
          </p>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" disabled={pagination.page <= 1} onClick={() => handlePageChange(1)}>
              <ChevronsLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" disabled={pagination.page <= 1} onClick={() => handlePageChange(pagination.page - 1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="px-3 text-sm">Page {pagination.page} of {pagination.totalPages}</span>
            <Button variant="outline" size="sm" disabled={pagination.page >= pagination.totalPages} onClick={() => handlePageChange(pagination.page + 1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" disabled={pagination.page >= pagination.totalPages} onClick={() => handlePageChange(pagination.totalPages)}>
              <ChevronsRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
