'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { StatusBadge } from '@/components/shared/status-badge';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { useProjectStore } from '@/stores/project-store';
import { formatINR } from '@/utils/format-currency';
import { Plus, Settings2, AlertTriangle, RefreshCw, X, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { useSWRFetch } from '@/hooks/use-swr-fetch';

interface CAMComponentRow {
  id: string;
  name: string;
  description: string | null;
  monthlyCost: string;
  annualBudget: string;
  allocationMethod: string;
  fixedAmount: string | null;
  isRecoverable: boolean;
  vendorCategory: string | null;
  sortOrder: number;
  isActive: boolean;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const ALLOCATION_LABELS: Record<string, string> = {
  BY_SQFT: 'By Sq.Ft',
  BY_UNIT: 'By Unit',
  BY_FLOOR: 'By Floor',
  FIXED: 'Fixed',
  CUSTOM_PERCENT: 'Custom %',
};

export default function CAMComponentsPage() {
  const currentProject = useProjectStore((s) => s.currentProject);
  const projectId = currentProject?.id ?? null;

  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [mutationError, setMutationError] = useState<string | null>(null);

  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formMonthlyCost, setFormMonthlyCost] = useState('');
  const [formMethod, setFormMethod] = useState('BY_SQFT');
  const [formFixedAmount, setFormFixedAmount] = useState('');
  const [formRecoverable, setFormRecoverable] = useState(true);
  const [formVendorCategory, setFormVendorCategory] = useState('');

  const url = projectId
    ? `/api/settings/cam-components?${new URLSearchParams({ projectId, page: String(page), limit: '20' })}`
    : null;
  const { data: response, isLoading: loading, error: fetchError, mutate } = useSWRFetch<{ data: CAMComponentRow[]; pagination: Pagination }>(url);
  const components = response?.data ?? [];
  const pagination = response?.pagination ?? null;
  const error = fetchError?.message || mutationError;

  const resetForm = () => {
    setFormName('');
    setFormDescription('');
    setFormMonthlyCost('');
    setFormMethod('BY_SQFT');
    setFormFixedAmount('');
    setFormRecoverable(true);
    setFormVendorCategory('');
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async () => {
    if (!projectId || !formName || !formMonthlyCost) return;
    setSubmitting(true);
    setMutationError(null);
    try {
      const costInPaise = Math.round(parseFloat(formMonthlyCost) * 100);
      const payload = {
        projectId,
        name: formName,
        description: formDescription || null,
        monthlyCost: costInPaise,
        allocationMethod: formMethod,
        fixedAmount: formFixedAmount ? Math.round(parseFloat(formFixedAmount) * 100) : null,
        isRecoverable: formRecoverable,
        vendorCategory: formVendorCategory || null,
      };

      const apiUrl = editingId
        ? `/api/settings/cam-components/${editingId}`
        : '/api/settings/cam-components';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(apiUrl, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Failed to save component');
      resetForm();
      mutate();
    } catch (err) {
      setMutationError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (comp: CAMComponentRow) => {
    setEditingId(comp.id);
    setFormName(comp.name);
    setFormDescription(comp.description || '');
    setFormMonthlyCost(String(Number(comp.monthlyCost) / 100));
    setFormMethod(comp.allocationMethod);
    setFormFixedAmount(comp.fixedAmount ? String(Number(comp.fixedAmount) / 100) : '');
    setFormRecoverable(comp.isRecoverable);
    setFormVendorCategory(comp.vendorCategory || '');
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/settings/cam-components/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      toast.success('CAM component deactivated');
      mutate();
    } catch (err) {
      toast.error('Failed to delete CAM component');
      setMutationError(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  if (!projectId) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<Settings2 className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to manage CAM components."
        />
      </div>
    );
  }

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="CAM Components" description="Configure common area maintenance cost components" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-red-500" />}
          message="Failed to load components"
          description={error}
          action={<Button variant="outline" onClick={() => { setMutationError(null); mutate(); }}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  const totalMonthlyCost = components.reduce((s, c) => s + Number(c.monthlyCost), 0);

  const exportColumns = [
    { header: 'Name', accessor: 'name' },
    { header: 'Description', accessor: (r: CAMComponentRow) => r.description || '' },
    { header: 'Monthly Cost', accessor: 'monthlyCost', format: 'currency' },
    { header: 'Annual Budget', accessor: 'annualBudget', format: 'currency' },
    { header: 'Allocation', accessor: (r: CAMComponentRow) => ALLOCATION_LABELS[r.allocationMethod] || r.allocationMethod },
    { header: 'Recoverable', accessor: (r: CAMComponentRow) => r.isRecoverable ? 'Yes' : 'No' },
    { header: 'Status', accessor: (r: CAMComponentRow) => r.isActive ? 'Active' : 'Inactive' },
  ] satisfies ExportColumn<CAMComponentRow>[];

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="CAM Components"
        description="Configure common area maintenance cost components"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={components} columns={exportColumns} filename="cam-components" />
            {!showForm && (
              <Button onClick={() => setShowForm(true)}>
                <Plus className="mr-2 h-4 w-4" />Add Component
              </Button>
            )}
          </div>
        }
      />

      {showForm && (
        <div className="rounded-lg border p-4 space-y-4 bg-muted/30">
          <div className="flex items-center justify-between">
            <h3 className="font-medium">{editingId ? 'Edit Component' : 'Add Component'}</h3>
            <Button variant="ghost" size="sm" onClick={resetForm}><X className="h-4 w-4" /></Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium block mb-1">Name *</label>
              <input
                className="w-full rounded-md border px-3 py-2 text-sm bg-background"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Housekeeping"
              />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Monthly Cost (₹) *</label>
              <input
                type="number"
                className="w-full rounded-md border px-3 py-2 text-sm bg-background"
                value={formMonthlyCost}
                onChange={(e) => setFormMonthlyCost(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Allocation Method</label>
              <select
                className="w-full rounded-md border px-3 py-2 text-sm bg-background"
                value={formMethod}
                onChange={(e) => setFormMethod(e.target.value)}
              >
                <option value="BY_SQFT">By Sq.Ft</option>
                <option value="BY_UNIT">By Unit</option>
                <option value="BY_FLOOR">By Floor</option>
                <option value="FIXED">Fixed</option>
                <option value="CUSTOM_PERCENT">Custom %</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Description</label>
              <input
                className="w-full rounded-md border px-3 py-2 text-sm bg-background"
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="Optional description"
              />
            </div>
            {formMethod === 'FIXED' && (
              <div>
                <label className="text-sm font-medium block mb-1">Fixed Amount (₹)</label>
                <input
                  type="number"
                  className="w-full rounded-md border px-3 py-2 text-sm bg-background"
                  value={formFixedAmount}
                  onChange={(e) => setFormFixedAmount(e.target.value)}
                  placeholder="0.00"
                />
              </div>
            )}
            <div>
              <label className="text-sm font-medium block mb-1">Vendor Category</label>
              <input
                className="w-full rounded-md border px-3 py-2 text-sm bg-background"
                value={formVendorCategory}
                onChange={(e) => setFormVendorCategory(e.target.value)}
                placeholder="e.g. Facilities"
              />
            </div>
            <div className="flex items-center gap-2 pt-6">
              <input
                type="checkbox"
                id="recoverable"
                checked={formRecoverable}
                onChange={(e) => setFormRecoverable(e.target.checked)}
                className="rounded"
              />
              <label htmlFor="recoverable" className="text-sm">Recoverable from tenants</label>
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <Button onClick={handleSubmit} disabled={submitting || !formName || !formMonthlyCost}>
              {submitting ? 'Saving...' : editingId ? 'Update' : 'Create'}
            </Button>
            <Button variant="outline" onClick={resetForm}>Cancel</Button>
          </div>
        </div>
      )}

      {components.length === 0 ? (
        <EmptyState
          icon={<Settings2 className="h-8 w-8 text-muted-foreground" />}
          message="No CAM components"
          description="Add common area maintenance components to track costs and allocate to tenants."
          action={!showForm ? <Button onClick={() => setShowForm(true)}><Plus className="mr-2 h-4 w-4" />Add Component</Button> : undefined}
        />
      ) : (
        <>
          <div className="rounded-lg border">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-4 py-3 text-left font-medium">Name</th>
                    <th className="px-4 py-3 text-right font-medium">Monthly Cost</th>
                    <th className="px-4 py-3 text-right font-medium">Annual Budget</th>
                    <th className="px-4 py-3 text-left font-medium">Allocation</th>
                    <th className="px-4 py-3 text-left font-medium">Recoverable</th>
                    <th className="px-4 py-3 text-left font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {components.map((comp) => (
                    <tr key={comp.id} className="border-b last:border-b-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <div>
                          <span className="font-medium">{comp.name}</span>
                          {comp.description && (
                            <p className="text-xs text-muted-foreground mt-0.5">{comp.description}</p>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono">{formatINR(Number(comp.monthlyCost))}</td>
                      <td className="px-4 py-3 text-right font-mono">{formatINR(Number(comp.annualBudget))}</td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-muted-foreground">
                          {ALLOCATION_LABELS[comp.allocationMethod] || comp.allocationMethod}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {comp.isRecoverable ? (
                          <StatusBadge status="ACTIVE" />
                        ) : (
                          <span className="text-xs text-muted-foreground">Non-recoverable</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={comp.isActive ? 'ACTIVE' : 'CLOSED'} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex gap-1 justify-end">
                          <Button variant="ghost" size="sm" onClick={() => handleEdit(comp)}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <ConfirmDialog
                            trigger={<Button variant="ghost" size="sm"><Trash2 className="h-3.5 w-3.5 text-red-500" /></Button>}
                            title="Deactivate CAM component"
                            description="This will deactivate the CAM component. Are you sure?"
                            onConfirm={() => handleDelete(comp.id)}
                            confirmText="Deactivate"
                            destructive
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-lg border p-4 bg-muted/30">
            <div className="flex flex-wrap gap-6 text-sm">
              <div>
                <span className="text-muted-foreground">Total Monthly CAM Budget:</span>
                <span className="ml-2 font-semibold">{formatINR(totalMonthlyCost)}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Total Annual CAM Budget:</span>
                <span className="ml-2 font-semibold">{formatINR(totalMonthlyCost * 12)}</span>
              </div>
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
