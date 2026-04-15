'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Building2 } from 'lucide-react';

export default function ProjectHierarchyPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Project Hierarchy"
        description="Define towers, floors, and unit structure"
        action={<Button><Plus className="mr-2 h-4 w-4" />Add Block</Button>}
      />
      <EmptyState
        icon={<Building2 className="h-8 w-8 text-muted-foreground" />}
        message="No project hierarchy defined"
        description="Set up the tower, floor, and unit structure for your project."
      />
    </div>
  );
}
