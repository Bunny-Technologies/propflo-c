'use client';

import { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatINR } from '@/utils/format-currency';
import {
  Search, Building2, ChevronLeft, ChevronRight,
  ChevronsLeft, ChevronsRight, X, ShieldAlert,
  AlertTriangle, RefreshCw,
} from 'lucide-react';
import { useAuthStore } from '@/stores/auth-store';

interface OrgRow {
  id: string;
  name: string;
  slug: string;
  plan: string;
  subscriptionStatus: string;
  billingCycle: string;
  unitCount: number;
  maxUnits: number;
  maxProjects: number;
  maxUsers: number;
  monthlyRate: string;
  trialEndsAt: string | null;
  subscriptionEndsAt: string | null;
  createdAt: string;
  _count: { users: number; projects: number };
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const PLANS = ['STARTER', 'GROWTH', 'PROFESSIONAL', 'ENTERPRISE'];
const STATUSES = ['TRIAL', 'ACTIVE', 'PAST_DUE', 'CANCELLED', 'EXPIRED'];

export default function AdminOrganizationsPage() {
  const [orgs, setOrgs] = useState<OrgRow[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const userRole = useAuthStore((s) => s.user?.role ?? null);

  const [editingOrg, setEditingOrg] = useState<OrgRow | null>(null);
  const [editPlan, setEditPlan] = useState('');
  const [editStatus, setEditStatus] = useState('');
  const [editMaxUnits, setEditMaxUnits] = useState('');
  const [editMaxProjects, setEditMaxProjects] = useState('');
  const [editMaxUsers, setEditMaxUsers] = useState('');
  const [editTrialEndsAt, setEditTrialEndsAt] = useState('');
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState('');

  const [expandedId, setExpandedId] = useState<string | null>(null);


  const fetchOrgs = useCallback(async (page: number, searchTerm: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page) });
      if (searchTerm) params.set('search', searchTerm);
      const res = await fetch(`/api/admin/organizations?${params}`);
      if (!res.ok) throw new Error('Failed to fetch organizations');
      const json = await res.json();
      setOrgs(json.organizations);
      setPagination(json.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load organizations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrgs(1, '');
  }, [fetchOrgs]);

  const handleSearch = () => {
    setSearch(searchInput);
    fetchOrgs(1, searchInput);
  };

  const handlePageChange = (page: number) => {
    fetchOrgs(page, search);
  };

  const openEditModal = (org: OrgRow) => {
    setEditingOrg(org);
    setEditPlan(org.plan);
    setEditStatus(org.subscriptionStatus);
    setEditMaxUnits(String(org.maxUnits));
    setEditMaxProjects(String(org.maxProjects));
    setEditMaxUsers(String(org.maxUsers));
    setEditTrialEndsAt(org.trialEndsAt ? org.trialEndsAt.split('T')[0] : '');
    setEditError('');
  };

  const handleSaveEdit = async () => {
    if (!editingOrg) return;
    setEditSaving(true);
    setEditError('');
    try {
      const body: Record<string, unknown> = {};
      if (editPlan !== editingOrg.plan) body.plan = editPlan;
      if (editStatus !== editingOrg.subscriptionStatus) body.subscriptionStatus = editStatus;
      if (Number(editMaxUnits) !== editingOrg.maxUnits) body.maxUnits = Number(editMaxUnits);
      if (Number(editMaxProjects) !== editingOrg.maxProjects) body.maxProjects = Number(editMaxProjects);
      if (Number(editMaxUsers) !== editingOrg.maxUsers) body.maxUsers = Number(editMaxUsers);

      const origTrial = editingOrg.trialEndsAt ? editingOrg.trialEndsAt.split('T')[0] : '';
      if (editTrialEndsAt !== origTrial) {
        body.trialEndsAt = editTrialEndsAt || null;
      }

      if (Object.keys(body).length === 0) {
        setEditingOrg(null);
        return;
      }

      const res = await fetch(`/api/admin/organizations/${editingOrg.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json();
        setEditError(err.error || 'Failed to update');
        return;
      }

      toast.success('Organization updated');
      setEditingOrg(null);
      fetchOrgs(pagination.page, search);
    } catch {
      toast.error('Failed to update organization');
      setEditError('Network error');
    } finally {
      setEditSaving(false);
    }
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

  if (loading && orgs.length === 0) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Organizations" description="Manage all platform organizations" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-red-500" />}
          message="Failed to load organizations"
          description={error}
          action={<Button variant="outline" onClick={() => fetchOrgs(1, '')}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Organizations"
        description="Manage all platform organizations"
      />

      {/* Search */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search organizations..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="pl-9"
          />
        </div>
        <Button onClick={handleSearch} size="sm">Search</Button>
        {search && (
          <Button variant="ghost" size="sm" onClick={() => { setSearchInput(''); setSearch(''); fetchOrgs(1, ''); }}>
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Table */}
      <div className="rounded-lg border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Name</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Plan</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Status</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Units</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Users</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">MRR</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Created</th>
                <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orgs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-muted-foreground">
                    <Building2 className="mx-auto h-8 w-8 mb-2 opacity-40" />
                    No organizations found
                  </td>
                </tr>
              ) : (
                orgs.map((org) => (
                  <>
                    <tr
                      key={org.id}
                      className="border-b transition-colors hover:bg-gray-50/50 dark:hover:bg-zinc-800/50 cursor-pointer"
                      onClick={() => setExpandedId(expandedId === org.id ? null : org.id)}
                    >
                      <td className="px-4 py-3 font-medium">{org.name}</td>
                      <td className="px-4 py-3"><StatusBadge status={org.plan} /></td>
                      <td className="px-4 py-3"><StatusBadge status={org.subscriptionStatus} /></td>
                      <td className="px-4 py-3 text-right">{org.unitCount} / {org.maxUnits}</td>
                      <td className="px-4 py-3 text-right">{org._count.users}</td>
                      <td className="px-4 py-3 text-right font-medium">
                        {formatINR(BigInt(org.monthlyRate) * BigInt(org.unitCount))}
                      </td>
                      <td className="px-4 py-3 text-right text-muted-foreground">
                        {new Date(org.createdAt).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => { e.stopPropagation(); openEditModal(org); }}
                        >
                          Edit
                        </Button>
                      </td>
                    </tr>
                    {expandedId === org.id && (
                      <tr key={`${org.id}-details`} className="border-b bg-gray-50/50 dark:bg-zinc-800/30">
                        <td colSpan={8} className="px-6 py-4">
                          <div className="grid gap-3 text-sm md:grid-cols-4">
                            <div>
                              <span className="text-muted-foreground">Slug:</span>{' '}
                              <span className="font-mono text-xs">{org.slug}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Billing Cycle:</span>{' '}
                              {org.billingCycle}
                            </div>
                            <div>
                              <span className="text-muted-foreground">Max Projects:</span>{' '}
                              {org.maxProjects}
                            </div>
                            <div>
                              <span className="text-muted-foreground">Max Users:</span>{' '}
                              {org.maxUsers}
                            </div>
                            <div>
                              <span className="text-muted-foreground">Projects:</span>{' '}
                              {org._count.projects}
                            </div>
                            <div>
                              <span className="text-muted-foreground">Trial Ends:</span>{' '}
                              {org.trialEndsAt
                                ? new Date(org.trialEndsAt).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })
                                : '—'}
                            </div>
                            <div>
                              <span className="text-muted-foreground">Sub Ends:</span>{' '}
                              {org.subscriptionEndsAt
                                ? new Date(org.subscriptionEndsAt).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })
                                : '—'}
                            </div>
                            <div>
                              <span className="text-muted-foreground">Rate/Unit:</span>{' '}
                              {formatINR(BigInt(org.monthlyRate))}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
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

      {/* Edit Modal */}
      {editingOrg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setEditingOrg(null)}>
          <div
            className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl dark:bg-zinc-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Edit Organization</h3>
              <button onClick={() => setEditingOrg(null)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm text-muted-foreground mb-4">{editingOrg.name}</p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Plan</label>
                <select
                  value={editPlan}
                  onChange={(e) => setEditPlan(e.target.value)}
                  className="mt-1 flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-gray-200"
                >
                  {PLANS.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="mt-1 flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-gray-200"
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Max Units</label>
                <Input type="number" value={editMaxUnits} onChange={(e) => setEditMaxUnits(e.target.value)} className="mt-1" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Max Projects</label>
                <Input type="number" value={editMaxProjects} onChange={(e) => setEditMaxProjects(e.target.value)} className="mt-1" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Max Users</label>
                <Input type="number" value={editMaxUsers} onChange={(e) => setEditMaxUsers(e.target.value)} className="mt-1" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Trial Ends At</label>
                <Input type="date" value={editTrialEndsAt} onChange={(e) => setEditTrialEndsAt(e.target.value)} className="mt-1" />
              </div>
            </div>

            {editError && <p className="mt-3 text-xs text-red-600">{editError}</p>}

            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditingOrg(null)}>Cancel</Button>
              <Button onClick={handleSaveEdit} disabled={editSaving}>
                {editSaving ? 'Saving…' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
