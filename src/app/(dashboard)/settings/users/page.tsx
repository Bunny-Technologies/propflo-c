'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Users, Shield, X, KeyRound, Trash2, RefreshCw, AlertTriangle } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useAuthStore } from '@/stores/auth-store';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { useSWRFetch } from '@/hooks/use-swr-fetch';

interface CashGrant {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  permission: string;
  grantedByName: string;
  grantedAt: string;
  isActive: boolean;
  revokedAt: string | null;
  revokedByName: string | null;
}

interface OrgUser {
  id: string;
  name: string;
  email: string;
}

const ADMIN_ROLES = ['SUPER_ADMIN', 'ORG_ADMIN'];

const permissionBadge: Record<string, { label: string; classes: string }> = {
  FULL_ACCESS: { label: 'Full Access', classes: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
  VIEW_ONLY: { label: 'View Only', classes: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  APPROVE_ONLY: { label: 'Approve Only', classes: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
};

export default function UserManagementPage() {
  const user = useAuthStore((s) => s.user);
  const isAdmin = user ? ADMIN_ROLES.includes(user.role) : false;

  const grantsUrl = isAdmin ? '/api/cash/access' : null;
  const { data: grantsResponse, isLoading: grantsLoading, error: grantsError, mutate: mutateGrants } = useSWRFetch<{ grants: CashGrant[]; activeCount: number }>(grantsUrl);
  const grants = grantsResponse?.grants ?? [];
  const activeCount = grantsResponse?.activeCount ?? 0;

  const membersUrl = isAdmin ? '/api/org/members' : null;
  const { data: membersResponse } = useSWRFetch<{ members: OrgUser[] }>(membersUrl);
  const orgUsers = membersResponse?.members ?? [];

  const [showGrantForm, setShowGrantForm] = useState(false);
  const [grantUserId, setGrantUserId] = useState('');
  const [grantPermission, setGrantPermission] = useState('FULL_ACCESS');
  const [grantPin, setGrantPin] = useState('');
  const [grantSubmitting, setGrantSubmitting] = useState(false);
  const [grantError, setGrantError] = useState('');

  const [resetUserId, setResetUserId] = useState<string | null>(null);
  const [resetPin, setResetPin] = useState('');
  const [resetSubmitting, setResetSubmitting] = useState(false);
  const [resetError, setResetError] = useState('');

  const handleGrant = async () => {
    setGrantError('');
    if (!grantUserId) { setGrantError('Select a user'); return; }
    if (!/^\d{6}$/.test(grantPin)) { setGrantError('PIN must be exactly 6 digits'); return; }

    setGrantSubmitting(true);
    try {
      const res = await fetch('/api/cash/access/grant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: grantUserId, permission: grantPermission, pin: grantPin }),
      });
      if (!res.ok) {
        const err = await res.json();
        setGrantError(err.error || 'Failed to grant access');
        return;
      }
      toast.success('Cash access granted');
      setShowGrantForm(false);
      setGrantUserId('');
      setGrantPermission('FULL_ACCESS');
      setGrantPin('');
      await mutateGrants();
    } catch {
      toast.error('Failed to grant cash access');
      setGrantError('Network error');
    } finally {
      setGrantSubmitting(false);
    }
  };

  const handleRevoke = async (userId: string) => {
    if (!confirm('Revoke cash access for this user?')) return;
    try {
      const res = await fetch(`/api/cash/access/${userId}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Cash access revoked');
        await mutateGrants();
      }
    } catch {
      toast.error('Failed to revoke cash access');
    }
  };

  const handleResetPin = async () => {
    setResetError('');
    if (!resetUserId) return;
    if (!/^\d{6}$/.test(resetPin)) { setResetError('PIN must be exactly 6 digits'); return; }

    setResetSubmitting(true);
    try {
      const res = await fetch(`/api/cash/access/${resetUserId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPin: resetPin }),
      });
      if (!res.ok) {
        const err = await res.json();
        setResetError(err.error || 'Failed to reset PIN');
        return;
      }
      toast.success('PIN reset successfully');
      setResetUserId(null);
      setResetPin('');
    } catch {
      toast.error('Failed to reset PIN');
      setResetError('Network error');
    } finally {
      setResetSubmitting(false);
    }
  };

  const activeGrants = grants.filter((g) => g.isActive);
  const revokedGrants = grants.filter((g) => !g.isActive);

  const usersWithoutGrant = orgUsers.filter(
    (u) => !activeGrants.some((g) => g.userId === u.id),
  );

  if (isAdmin && grantsLoading) return <PageSkeleton />;

  if (grantsError) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="User Management" description="Manage team members, roles, and permissions" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-red-500" />}
          message="Failed to load data"
          description={grantsError.message}
          action={<Button variant="outline" onClick={() => mutateGrants()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="User Management"
        description="Manage team members, roles, and permissions"
        action={<Button><Plus className="mr-2 h-4 w-4" />Invite User</Button>}
      />
      <EmptyState
        icon={<Users className="h-8 w-8 text-muted-foreground" />}
        message="No additional users"
        description="Invite team members and assign roles to manage access control."
      />

      {isAdmin && (
        <div className="mt-8 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-gray-500" />
              <h2 className="text-lg font-semibold">Cash Access</h2>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                ({activeCount}/3 slots used)
              </span>
            </div>
            {activeCount < 3 && (
              <Button size="sm" onClick={() => setShowGrantForm(true)}>
                <KeyRound className="mr-2 h-4 w-4" />Grant Access
              </Button>
            )}
          </div>

          <p className="text-xs text-gray-500 dark:text-gray-400">
            Maximum 3 users can have active cash access at any time.
          </p>

          {/* Grant form */}
          {showGrantForm && (
            <div className="rounded-lg border bg-white p-4 dark:bg-zinc-900 dark:border-zinc-700">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium">Grant Cash Access</h3>
                <button onClick={() => { setShowGrantForm(false); setGrantError(''); }} className="text-gray-400 hover:text-gray-600">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400">User</label>
                  <select
                    value={grantUserId}
                    onChange={(e) => setGrantUserId(e.target.value)}
                    className="mt-1 flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-gray-200"
                  >
                    <option value="">Select user…</option>
                    {usersWithoutGrant.map((u) => (
                      <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Permission</label>
                  <select
                    value={grantPermission}
                    onChange={(e) => setGrantPermission(e.target.value)}
                    className="mt-1 flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-gray-200"
                  >
                    <option value="FULL_ACCESS">Full Access</option>
                    <option value="VIEW_ONLY">View Only</option>
                    <option value="APPROVE_ONLY">Approve Only</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400">6-digit PIN</label>
                  <Input
                    type="password"
                    maxLength={6}
                    placeholder="••••••"
                    value={grantPin}
                    onChange={(e) => setGrantPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="mt-1"
                  />
                </div>
              </div>
              {grantError && (
                <p className="mt-2 text-xs text-red-600">{grantError}</p>
              )}
              <div className="mt-4 flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => { setShowGrantForm(false); setGrantError(''); }}>
                  Cancel
                </Button>
                <Button size="sm" onClick={handleGrant} disabled={grantSubmitting}>
                  {grantSubmitting ? 'Granting…' : 'Grant'}
                </Button>
              </div>
            </div>
          )}

          {/* Active grants table */}
          {activeGrants.length > 0 ? (
            <div className="overflow-x-auto rounded-lg border dark:border-zinc-700">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-left dark:bg-zinc-800">
                  <tr>
                    <th className="px-4 py-3 font-medium text-gray-600 dark:text-gray-400">User</th>
                    <th className="px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Permission</th>
                    <th className="px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Granted By</th>
                    <th className="px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Date</th>
                    <th className="px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Status</th>
                    <th className="px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y dark:divide-zinc-700">
                  {activeGrants.map((g) => (
                    <tr key={g.id} className="bg-white dark:bg-zinc-900">
                      <td className="px-4 py-3">
                        <div className="font-medium">{g.userName}</div>
                        <div className="text-xs text-gray-500">{g.userEmail}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${permissionBadge[g.permission]?.classes ?? ''}`}>
                          {permissionBadge[g.permission]?.label ?? g.permission}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{g.grantedByName}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                        {new Date(g.grantedAt).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                          Active
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" onClick={() => { setResetUserId(g.userId); setResetPin(''); setResetError(''); }}>
                            <RefreshCw className="h-3.5 w-3.5 mr-1" />PIN
                          </Button>
                          <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleRevoke(g.userId)}>
                            <Trash2 className="h-3.5 w-3.5 mr-1" />Revoke
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed p-6 text-center text-sm text-gray-500 dark:border-zinc-700">
              No users have cash access yet.
            </div>
          )}

          {/* Revoked grants */}
          {revokedGrants.length > 0 && (
            <details className="mt-2">
              <summary className="cursor-pointer text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                {revokedGrants.length} revoked grant(s)
              </summary>
              <div className="mt-2 overflow-x-auto rounded-lg border dark:border-zinc-700">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-left dark:bg-zinc-800">
                    <tr>
                      <th className="px-4 py-2 font-medium text-gray-600 dark:text-gray-400">User</th>
                      <th className="px-4 py-2 font-medium text-gray-600 dark:text-gray-400">Permission</th>
                      <th className="px-4 py-2 font-medium text-gray-600 dark:text-gray-400">Revoked By</th>
                      <th className="px-4 py-2 font-medium text-gray-600 dark:text-gray-400">Revoked On</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y dark:divide-zinc-700">
                    {revokedGrants.map((g) => (
                      <tr key={g.id} className="bg-white opacity-60 dark:bg-zinc-900">
                        <td className="px-4 py-2">{g.userName}</td>
                        <td className="px-4 py-2">
                          <span className="text-xs text-gray-500">{permissionBadge[g.permission]?.label ?? g.permission}</span>
                        </td>
                        <td className="px-4 py-2 text-gray-500">{g.revokedByName}</td>
                        <td className="px-4 py-2 text-gray-500">
                          {g.revokedAt ? new Date(g.revokedAt).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' }) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          )}

          {/* Reset PIN modal */}
          {resetUserId && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
              <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl dark:bg-zinc-900">
                <h3 className="text-sm font-semibold mb-4">Reset PIN</h3>
                <p className="text-xs text-gray-500 mb-3">
                  Enter a new 6-digit PIN for this user.
                </p>
                <Input
                  type="password"
                  maxLength={6}
                  placeholder="••••••"
                  value={resetPin}
                  onChange={(e) => setResetPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  autoFocus
                />
                {resetError && (
                  <p className="mt-2 text-xs text-red-600">{resetError}</p>
                )}
                <div className="mt-4 flex justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => { setResetUserId(null); setResetError(''); }}>
                    Cancel
                  </Button>
                  <Button size="sm" onClick={handleResetPin} disabled={resetSubmitting}>
                    {resetSubmitting ? 'Saving…' : 'Save PIN'}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
