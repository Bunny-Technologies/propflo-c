'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Home } from 'lucide-react';

export default function ResidentsPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Residents"
        description="Manage resident profiles and unit occupancy"
        action={<Button><Plus className="mr-2 h-4 w-4" />Add Resident</Button>}
      />
      <EmptyState
        icon={<Home className="h-8 w-8 text-muted-foreground" />}
        message="No residents registered"
        description="Add residents to manage community profiles and unit associations."
      />
    </div>
  );
}
