'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, ShoppingCart } from 'lucide-react';

export default function PurchaseOrdersPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Purchase Orders"
        description="Create and manage purchase orders"
        action={<Button><Plus className="mr-2 h-4 w-4" />New Purchase Order</Button>}
      />
      <EmptyState
        icon={<ShoppingCart className="h-8 w-8 text-muted-foreground" />}
        message="No purchase orders created"
        description="Create a purchase order to formalize material procurement from vendors."
      />
    </div>
  );
}
