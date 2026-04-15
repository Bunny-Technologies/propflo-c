'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, CreditCard } from 'lucide-react';

export default function BillPaymentsPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Bill Payments"
        description="Track maintenance bill payments from residents"
        action={<Button><Plus className="mr-2 h-4 w-4" />Record Payment</Button>}
      />
      <EmptyState
        icon={<CreditCard className="h-8 w-8 text-muted-foreground" />}
        message="No bill payments recorded"
        description="Record payments received from residents against their maintenance bills."
      />
    </div>
  );
}
