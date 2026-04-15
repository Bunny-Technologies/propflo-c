'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Shield } from 'lucide-react';

export default function GuardPatrolPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Guard Patrol"
        description="Track guard patrol routes and checkpoint scans"
        action={<Button><Plus className="mr-2 h-4 w-4" />New Patrol Route</Button>}
      />
      <EmptyState
        icon={<Shield className="h-8 w-8 text-muted-foreground" />}
        message="No patrol data"
        description="Set up patrol routes and checkpoints to monitor guard activity."
      />
    </div>
  );
}
