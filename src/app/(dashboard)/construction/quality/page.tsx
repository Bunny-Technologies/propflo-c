'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Shield } from 'lucide-react';

export default function QualityInspectionsPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Quality Inspections"
        description="Track quality checks and inspection results"
        action={<Button><Plus className="mr-2 h-4 w-4" />New Inspection</Button>}
      />
      <EmptyState
        icon={<Shield className="h-8 w-8 text-muted-foreground" />}
        message="No inspections recorded"
        description="Schedule and record quality inspections for construction activities."
      />
    </div>
  );
}
