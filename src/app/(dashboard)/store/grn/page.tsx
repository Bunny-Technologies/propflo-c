'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Package } from 'lucide-react';

export default function GRNPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Goods Received Notes"
        description="Record and manage material receipts"
        action={<Button><Plus className="mr-2 h-4 w-4" />New GRN</Button>}
      />
      <EmptyState
        icon={<Package className="h-8 w-8 text-muted-foreground" />}
        message="No goods received notes"
        description="Record material receipts against purchase orders to update inventory."
      />
    </div>
  );
}
