'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, BarChart3 } from 'lucide-react';

export default function BudgetPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Budget"
        description="Plan and track project budgets against actuals"
        action={<Button><Plus className="mr-2 h-4 w-4" />Create Budget</Button>}
      />
      <EmptyState
        icon={<BarChart3 className="h-8 w-8 text-muted-foreground" />}
        message="No budgets created"
        description="Create a project budget to track planned vs actual expenditure."
      />
    </div>
  );
}
