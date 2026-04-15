'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Zap } from 'lucide-react';

export default function UtilityMetersPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Utility Meters"
        description="Track electricity, water, and gas meter readings"
        action={<Button><Plus className="mr-2 h-4 w-4" />Add Meter</Button>}
      />
      <EmptyState
        icon={<Zap className="h-8 w-8 text-muted-foreground" />}
        message="No meters configured"
        description="Add utility meters to record readings and track consumption."
      />
    </div>
  );
}
