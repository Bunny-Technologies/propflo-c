'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, ClipboardList } from 'lucide-react';

export default function ConstructionTasksPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Construction Tasks"
        description="Manage and track construction activities"
        action={<Button><Plus className="mr-2 h-4 w-4" />Add Task</Button>}
      />
      <EmptyState
        icon={<ClipboardList className="h-8 w-8 text-muted-foreground" />}
        message="No construction tasks created"
        description="Create tasks to track construction activities, milestones, and progress."
      />
    </div>
  );
}
