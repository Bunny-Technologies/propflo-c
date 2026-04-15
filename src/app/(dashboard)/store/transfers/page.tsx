'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Truck } from 'lucide-react';

export default function StockTransfersPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Stock Transfers"
        description="Transfer materials between stores or sites"
        action={<Button><Plus className="mr-2 h-4 w-4" />New Transfer</Button>}
      />
      <EmptyState
        icon={<Truck className="h-8 w-8 text-muted-foreground" />}
        message="No stock transfers"
        description="Transfer materials between stores or project sites."
      />
    </div>
  );
}
