'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, ClipboardList } from 'lucide-react';

export default function ApprovalsPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Approvals"
        description="Track regulatory and government approvals"
        action={<Button><Plus className="mr-2 h-4 w-4" />Add Approval</Button>}
      />
      <EmptyState
        icon={<ClipboardList className="h-8 w-8 text-muted-foreground" />}
        message="No approvals recorded"
        description="Start tracking RERA, environmental, and building approvals for your projects."
      />
    </div>
  );
}
