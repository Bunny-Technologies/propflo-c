'use client';

import { useEffect, useState, useCallback } from 'react';
import { useCashSessionStore } from '@/stores/cash-session-store';
import PinEntryModal from '@/components/cash/pin-entry-modal';
import { PageHeader } from '@/components/shared/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatINR } from '@/utils/format-currency';
import { formatIST } from '@/utils/format-date';
import {
  ArrowLeft,
  Plus,
  RefreshCcw,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Wallet,
} from 'lucide-react';
import Link from 'next/link';

interface Project {
  id: string;
  name: string;
}

interface User {
  id: string;
  name: string;
}

interface Expense {
  id: string;
  date: string;
  description: string;
  amount: string;
  category: string;
  receiptUrl: string | null;
  isApproved: boolean;
  createdAt: string;
}

interface Imprest {
  id: string;
  projectId: string;
  heldById: string;
  imprestAmount: string;
  currentBalance: string;
  lastReplenishedAt: string | null;
  lastSettledAt: string | null;
  status: string;
  _count: { expenses: number };
}

const EXPENSE_CATEGORIES = [
  { value: 'TRANSPORT', label: 'Transport' },
  { value: 'FOOD', label: 'Food' },
  { value: 'STATIONERY', label: 'Stationery' },
  { value: 'MISC', label: 'Miscellaneous' },
  { value: 'LABOUR', label: 'Labour' },
  { value: 'MATERIAL', label: 'Material' },
] as const;

export default function PettyCashPage() {
  const { isVerified, isExpired } = useCashSessionStore();
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [imprests, setImprests] = useState<Imprest[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loadingExpenses, setLoadingExpenses] = useState(false);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createProjectId, setCreateProjectId] = useState('');
  const [createHeldById, setCreateHeldById] = useState('');
  const [createAmount, setCreateAmount] = useState('');
  const [creating, setCreating] = useState(false);

  const [showExpenseForm, setShowExpenseForm] = useState<string | null>(null);
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().slice(0, 10));
  const [expenseDesc, setExpenseDesc] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('');
  const [expenseReceipt, setExpenseReceipt] = useState('');
  const [addingExpense, setAddingExpense] = useState(false);

  useEffect(() => {
    if (!isVerified || isExpired()) {
      setShowPin(true);
    }
  }, [isVerified, isExpired]);

  const fetchImprests = useCallback(async () => {
    if (!isVerified || isExpired()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/cash/petty-cash');
      if (res.ok) {
        const json = await res.json();
        setImprests(json.data || []);
      }
    } catch { /* empty */ }
    setLoading(false);
  }, [isVerified, isExpired]);

  useEffect(() => {
    fetchImprests();
  }, [fetchImprests]);

  useEffect(() => {
    Promise.all([
      fetch('/api/projects').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/users').then((r) => (r.ok ? r.json() : null)),
    ]).then(([projData, userData]) => {
      if (projData?.data) setProjects(projData.data);
      else if (Array.isArray(projData)) setProjects(projData);
      if (userData?.data) setUsers(userData.data);
      else if (Array.isArray(userData)) setUsers(userData);
    }).catch(() => {});
  }, []);

  const toggleExpand = useCallback(
    async (id: string) => {
      if (expandedId === id) {
        setExpandedId(null);
        return;
      }
      setExpandedId(id);
      setLoadingExpenses(true);
      try {
        const res = await fetch(`/api/cash/petty-cash/${id}/expense`);
        if (res.ok) {
          const json = await res.json();
          setExpenses(json.data || []);
        } else {
          setExpenses([]);
        }
      } catch {
        setExpenses([]);
      }
      setLoadingExpenses(false);
    },
    [expandedId],
  );

  const handleCreateImprest = useCallback(async () => {
    if (!createProjectId || !createHeldById || !createAmount) return;
    setCreating(true);
    try {
      const res = await fetch('/api/cash/petty-cash', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: createProjectId,
          heldById: createHeldById,
          imprestAmount: parseFloat(createAmount),
        }),
      });
      if (res.ok) {
        setShowCreateForm(false);
        setCreateProjectId('');
        setCreateHeldById('');
        setCreateAmount('');
        fetchImprests();
      }
    } catch { /* empty */ }
    setCreating(false);
  }, [createProjectId, createHeldById, createAmount, fetchImprests]);

  const handleAddExpense = useCallback(
    async (imprestId: string) => {
      if (!expenseDate || !expenseDesc || !expenseAmount || !expenseCategory) return;
      setAddingExpense(true);
      try {
        const res = await fetch(`/api/cash/petty-cash/${imprestId}/expense`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            date: expenseDate,
            description: expenseDesc,
            amount: parseFloat(expenseAmount),
            category: expenseCategory,
            receiptUrl: expenseReceipt || undefined,
          }),
        });
        if (res.ok) {
          setShowExpenseForm(null);
          setExpenseDate(new Date().toISOString().slice(0, 10));
          setExpenseDesc('');
          setExpenseAmount('');
          setExpenseCategory('');
          setExpenseReceipt('');
          fetchImprests();
          toggleExpand(imprestId);
        }
      } catch { /* empty */ }
      setAddingExpense(false);
    },
    [expenseDate, expenseDesc, expenseAmount, expenseCategory, expenseReceipt, fetchImprests, toggleExpand],
  );

  const handleReplenish = useCallback(
    async (id: string) => {
      try {
        const res = await fetch(`/api/cash/petty-cash/${id}/replenish`, {
          method: 'POST',
        });
        if (res.ok) fetchImprests();
      } catch { /* empty */ }
    },
    [fetchImprests],
  );

  const handleSettle = useCallback(
    async (id: string) => {
      try {
        const res = await fetch(`/api/cash/petty-cash/${id}/settle`, {
          method: 'POST',
        });
        if (res.ok) fetchImprests();
      } catch { /* empty */ }
    },
    [fetchImprests],
  );

  const getProjectName = useCallback(
    (id: string) => projects.find((p) => p.id === id)?.name || id,
    [projects],
  );

  const getUserName = useCallback(
    (id: string) => users.find((u) => u.id === id)?.name || id,
    [users],
  );

  if (!isVerified) {
    return <PinEntryModal open={showPin} onClose={() => setShowPin(false)} />;
  }

  if (loading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/cash"
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
      </div>

      <PageHeader
        title="Petty Cash"
        description="Manage petty cash imprests and expenses"
        action={
          <Button onClick={() => setShowCreateForm(!showCreateForm)}>
            <Plus className="mr-2 h-4 w-4" />
            Create Imprest
          </Button>
        }
      />

      {/* Create Imprest Form */}
      {showCreateForm && (
        <div className="rounded-xl border bg-white p-5 dark:bg-gray-900 dark:border-gray-800 space-y-4">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
            New Imprest
          </h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
                Project
              </label>
              <select
                value={createProjectId}
                onChange={(e) => setCreateProjectId(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              >
                <option value="">Select project...</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
                Held By (Site Engineer)
              </label>
              <select
                value={createHeldById}
                onChange={(e) => setCreateHeldById(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              >
                <option value="">Select user...</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
                Sanctioned Amount (₹)
              </label>
              <Input
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={createAmount}
                onChange={(e) => setCreateAmount(e.target.value)}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowCreateForm(false)}
            >
              Cancel
            </Button>
            <Button size="sm" onClick={handleCreateImprest} disabled={creating}>
              {creating ? 'Creating...' : 'Create'}
            </Button>
          </div>
        </div>
      )}

      {/* Imprests Table */}
      {imprests.length === 0 ? (
        <EmptyState
          icon={<Wallet className="h-8 w-8 text-muted-foreground" />}
          message="No petty cash imprests"
          description="Create an imprest to get started"
          action={
            <Button onClick={() => setShowCreateForm(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Imprest
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {imprests.map((imp) => (
            <div
              key={imp.id}
              className="rounded-xl border bg-white dark:bg-gray-900 dark:border-gray-800 overflow-hidden"
            >
              {/* Row */}
              <div
                className="flex cursor-pointer items-center gap-4 p-4 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50"
                onClick={() => toggleExpand(imp.id)}
              >
                {expandedId === imp.id ? (
                  <ChevronDown className="h-4 w-4 shrink-0 text-gray-400" />
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0 text-gray-400" />
                )}
                <div className="min-w-0 flex-1 grid gap-1 sm:grid-cols-6 sm:items-center">
                  <div className="sm:col-span-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {getProjectName(imp.projectId)}
                    </p>
                  </div>
                  <div className="sm:col-span-1">
                    <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                      {getUserName(imp.heldById)}
                    </p>
                  </div>
                  <div className="sm:col-span-1 text-sm">
                    <span className="text-gray-500 dark:text-gray-400">Sanctioned: </span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {formatINR(BigInt(imp.imprestAmount))}
                    </span>
                  </div>
                  <div className="sm:col-span-1 text-sm">
                    <span className="text-gray-500 dark:text-gray-400">Balance: </span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {formatINR(BigInt(imp.currentBalance))}
                    </span>
                  </div>
                  <div className="sm:col-span-1 text-sm text-gray-500 dark:text-gray-400">
                    {imp.lastSettledAt
                      ? `Settled: ${formatIST(imp.lastSettledAt)}`
                      : imp.lastReplenishedAt
                        ? `Last repl: ${formatIST(imp.lastReplenishedAt)}`
                        : '—'}
                  </div>
                  <div className="sm:col-span-1 flex items-center gap-2 justify-end">
                    <StatusBadge status={imp.status} />
                  </div>
                </div>
              </div>

              {/* Expanded Section */}
              {expandedId === imp.id && (
                <div className="border-t bg-gray-50/50 p-4 dark:bg-gray-800/30 dark:border-gray-800">
                  {/* Action buttons */}
                  {imp.status === 'ACTIVE' && (
                    <div className="mb-4 flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowExpenseForm(
                            showExpenseForm === imp.id ? null : imp.id,
                          );
                        }}
                      >
                        <Plus className="mr-1.5 h-3.5 w-3.5" />
                        Add Expense
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleReplenish(imp.id);
                        }}
                      >
                        <RefreshCcw className="mr-1.5 h-3.5 w-3.5" />
                        Replenish
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSettle(imp.id);
                        }}
                      >
                        <CheckCircle className="mr-1.5 h-3.5 w-3.5" />
                        Settle
                      </Button>
                    </div>
                  )}

                  {/* Add Expense Form */}
                  {showExpenseForm === imp.id && (
                    <div className="mb-4 rounded-lg border bg-white p-4 dark:bg-gray-900 dark:border-gray-700 space-y-3">
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        New Expense
                      </h4>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Input
                          type="date"
                          value={expenseDate}
                          onChange={(e) => setExpenseDate(e.target.value)}
                        />
                        <select
                          value={expenseCategory}
                          onChange={(e) => setExpenseCategory(e.target.value)}
                          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                        >
                          <option value="">Category...</option>
                          {EXPENSE_CATEGORIES.map((c) => (
                            <option key={c.value} value={c.value}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                        <Input
                          placeholder="Description"
                          value={expenseDesc}
                          onChange={(e) => setExpenseDesc(e.target.value)}
                        />
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="Amount (₹)"
                          value={expenseAmount}
                          onChange={(e) => setExpenseAmount(e.target.value)}
                        />
                        <Input
                          placeholder="Receipt URL (optional)"
                          value={expenseReceipt}
                          onChange={(e) => setExpenseReceipt(e.target.value)}
                          className="sm:col-span-2"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setShowExpenseForm(null)}
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleAddExpense(imp.id)}
                          disabled={addingExpense}
                        >
                          {addingExpense ? 'Adding...' : 'Add'}
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Expenses List */}
                  {loadingExpenses ? (
                    <p className="text-sm text-gray-500">Loading expenses...</p>
                  ) : expenses.length === 0 ? (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      No expenses recorded yet
                    </p>
                  ) : (
                    <div className="rounded-lg border overflow-hidden dark:border-gray-700">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b bg-gray-100 dark:bg-gray-800 dark:border-gray-700">
                            <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">
                              Date
                            </th>
                            <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">
                              Description
                            </th>
                            <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">
                              Category
                            </th>
                            <th className="px-3 py-2 text-right text-xs font-medium uppercase text-gray-500">
                              Amount
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {expenses.map((exp) => (
                            <tr
                              key={exp.id}
                              className="border-b last:border-0 dark:border-gray-700"
                            >
                              <td className="px-3 py-2 text-sm text-gray-600 dark:text-gray-400">
                                {formatIST(exp.date)}
                              </td>
                              <td className="px-3 py-2 text-sm text-gray-900 dark:text-white">
                                {exp.description}
                              </td>
                              <td className="px-3 py-2 text-sm text-gray-600 dark:text-gray-400">
                                {exp.category}
                              </td>
                              <td className="px-3 py-2 text-right text-sm font-medium text-red-600 dark:text-red-400">
                                {formatINR(BigInt(exp.amount))}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <PinEntryModal open={showPin} onClose={() => setShowPin(false)} />
    </div>
  );
}
