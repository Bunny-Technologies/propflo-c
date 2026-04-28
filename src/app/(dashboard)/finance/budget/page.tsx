'use client';

import { useProjectStore } from '@/stores/project-store';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { formatINR } from '@/utils/format-currency';
import { Button } from '@/components/ui/button';
import { Plus, BarChart3, RefreshCw } from 'lucide-react';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { CreateDialog } from '@/components/shared/create-dialog';

function getFinancialYearOptions(): { value: string; label: string }[] {
  const currentYear = new Date().getFullYear();
  const options: { value: string; label: string }[] = [];
  for (let y = currentYear + 1; y >= currentYear - 5; y--) {
    const fy = `${y}-${String(y + 1).slice(2)}`;
    options.push({ value: fy, label: `FY ${fy}` });
  }
  return options;
}

const budgetExportColumns = [
  { header: 'Category', accessor: 'category' },
  { header: 'Financial Year', accessor: 'financialYear' },
  { header: 'Project', accessor: (r) => r.project?.name ?? '' },
  { header: 'Allocated Amount', accessor: 'allocatedAmount', format: 'currency' },
  { header: 'Spent Amount', accessor: 'spentAmount', format: 'currency' },
  { header: '% Used', accessor: (r) => {
    const alloc = Number(r.allocatedAmount);
    const spent = Number(r.spentAmount);
    return alloc > 0 ? ((spent / alloc) * 100).toFixed(1) : '0.0';
  }},
] satisfies ExportColumn<Budget>[];

interface Budget {
  id: string;
  category: string;
  financialYear: string;
  allocatedAmount: string;
  spentAmount: string;
  project: { name: string } | null;
}

interface BudgetResponse {
  data: Budget[];
  pagination?: { page: number; limit: number; total: number; totalPages: number };
}

export default function BudgetPage() {
  const { currentProjectId } = useProjectStore();

  const url = currentProjectId ? `/api/finance/budget?projectId=${currentProjectId}` : null;
  const { data: response, isLoading: loading, error: fetchError, mutate } = useSWRFetch<BudgetResponse>(url);
  const budgets = response?.data ?? [];

  const currentFY = new Date().getMonth() >= 3
    ? `${new Date().getFullYear()}-${String(new Date().getFullYear() + 1).slice(2)}`
    : `${new Date().getFullYear() - 1}-${String(new Date().getFullYear()).slice(2)}`;

  const createBudgetAction = currentProjectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Create Budget</Button>}
      title="Create Budget"
      description="Allocate a budget category for the financial year"
      submitLabel="Create budget"
      successMessage="Budget created"
      endpoint="/api/finance/budget"
      onSuccess={() => mutate()}
      fields={[
        { name: 'category', label: 'Category', type: 'text', required: true, placeholder: 'e.g. Civil Works, Marketing' },
        { name: 'financialYear', label: 'Financial Year', type: 'select', required: true, defaultValue: currentFY, options: getFinancialYearOptions() },
        { name: 'allocatedAmount', label: 'Allocated Amount (₹)', type: 'currency', required: true, helperText: 'Total budget in rupees' },
        { name: 'spentAmount', label: 'Spent Amount (₹)', type: 'currency', helperText: 'Already spent (optional)' },
      ]}
      buildPayload={(form) => ({
        projectId: currentProjectId,
        category: form.category.trim(),
        financialYear: form.financialYear,
        allocatedAmount: Math.round(parseFloat(form.allocatedAmount || '0') * 100),
        spentAmount: Math.round(parseFloat(form.spentAmount || '0') * 100),
      })}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Budget" description="Plan and track project budgets against actuals" />
        <EmptyState
          icon={<BarChart3 className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view budgets."
        />
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Budget" description="Plan and track project budgets against actuals" />
        <EmptyState
          icon={<BarChart3 className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load budgets"
          description={fetchError.message}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Budget"
        description="Plan and track project budgets against actuals"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={budgets} columns={budgetExportColumns} filename="budget" />
            {createBudgetAction}
          </div>
        }
      />
      {budgets.length === 0 ? (
        <EmptyState
          icon={<BarChart3 className="h-8 w-8 text-muted-foreground" />}
          message="No budgets created"
          description="Create a project budget to track planned vs actual expenditure."
          action={createBudgetAction ?? undefined}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {budgets.map((b) => {
            const allocated = Number(b.allocatedAmount);
            const spent = Number(b.spentAmount);
            const pct = allocated > 0 ? Math.min((spent / allocated) * 100, 100) : 0;
            const barColor = pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-amber-500' : 'bg-emerald-500';

            return (
              <div key={b.id} className="rounded-lg border bg-white p-5 space-y-4 dark:bg-slate-800 dark:border-slate-700">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{b.category}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">FY {b.financialYear}</p>
                  </div>
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    {pct.toFixed(1)}% used
                  </span>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-gray-600 dark:text-gray-300">Allocated</span>
                    <span className="font-medium tabular-nums">{formatINR(allocated)}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600 dark:text-gray-300">Spent</span>
                    <span className="font-medium tabular-nums">{formatINR(spent)}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-gray-100 dark:bg-slate-700">
                    <div
                      className={`h-2 rounded-full transition-all ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
