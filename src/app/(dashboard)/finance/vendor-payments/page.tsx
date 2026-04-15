'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, CreditCard } from 'lucide-react';

export default function VendorPaymentsPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Vendor Payments"
        description="Process and track vendor payment disbursements"
        action={<Button><Plus className="mr-2 h-4 w-4" />New Payment</Button>}
      />
      <EmptyState
        icon={<CreditCard className="h-8 w-8 text-muted-foreground" />}
        message="No vendor payments"
        description="Record vendor payments against invoices and purchase orders."
      />
    </div>
  );
}
