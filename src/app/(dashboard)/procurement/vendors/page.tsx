'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Truck } from 'lucide-react';

export default function VendorsPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Vendors"
        description="Manage vendor directory and performance"
        action={<Button><Plus className="mr-2 h-4 w-4" />Add Vendor</Button>}
      />
      <EmptyState
        icon={<Truck className="h-8 w-8 text-muted-foreground" />}
        message="No vendors added"
        description="Add vendors to manage procurement relationships and track performance."
      />
    </div>
  );
}
