'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Briefcase } from 'lucide-react';

export default function ContractorsPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Contractors"
        description="Manage contractors and work orders"
        action={<Button><Plus className="mr-2 h-4 w-4" />Add Contractor</Button>}
      />
      <EmptyState
        icon={<Briefcase className="h-8 w-8 text-muted-foreground" />}
        message="No contractors added"
        description="Add contractors to manage work orders, agreements, and payment tracking."
      />
    </div>
  );
}
