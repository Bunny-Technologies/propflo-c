'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Receipt } from 'lucide-react';

export default function RABillsPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="RA Bills"
        description="Running account bills for contractors"
        action={<Button><Plus className="mr-2 h-4 w-4" />Create RA Bill</Button>}
      />
      <EmptyState
        icon={<Receipt className="h-8 w-8 text-muted-foreground" />}
        message="No RA bills created"
        description="Create running account bills to track contractor payment milestones."
      />
    </div>
  );
}
