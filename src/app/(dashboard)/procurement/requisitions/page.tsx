'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, ClipboardList } from 'lucide-react';

export default function PurchaseRequisitionsPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Purchase Requisitions"
        description="Raise and manage purchase requisitions"
        action={<Button><Plus className="mr-2 h-4 w-4" />New Requisition</Button>}
      />
      <EmptyState
        icon={<ClipboardList className="h-8 w-8 text-muted-foreground" />}
        message="No purchase requisitions"
        description="Raise a purchase requisition to initiate material procurement."
      />
    </div>
  );
}
