'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, ClipboardList } from 'lucide-react';

export default function BOQPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Bill of Quantities"
        description="Manage BOQ items and cost estimates"
        action={<Button><Plus className="mr-2 h-4 w-4" />Add BOQ Item</Button>}
      />
      <EmptyState
        icon={<ClipboardList className="h-8 w-8 text-muted-foreground" />}
        message="No BOQ items defined"
        description="Create your bill of quantities to estimate project costs and materials."
      />
    </div>
  );
}
