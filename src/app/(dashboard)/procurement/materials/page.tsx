'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Package } from 'lucide-react';

export default function MaterialsPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Materials"
        description="Manage material master and catalogue"
        action={<Button><Plus className="mr-2 h-4 w-4" />Add Material</Button>}
      />
      <EmptyState
        icon={<Package className="h-8 w-8 text-muted-foreground" />}
        message="No materials added"
        description="Build your material catalogue to streamline procurement and inventory."
      />
    </div>
  );
}
