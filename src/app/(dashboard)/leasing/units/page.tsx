'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Building } from 'lucide-react';

export default function LeasableUnitsPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Leasable Units"
        description="Manage commercial and retail leasable spaces"
        action={<Button><Plus className="mr-2 h-4 w-4" />Add Unit</Button>}
      />
      <EmptyState
        icon={<Building className="h-8 w-8 text-muted-foreground" />}
        message="No leasable units"
        description="Add commercial or retail units available for leasing."
      />
    </div>
  );
}
