'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Droplet } from 'lucide-react';

export default function WaterManagementPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Water Management"
        description="Monitor water supply, STP, and tank levels"
        action={<Button><Plus className="mr-2 h-4 w-4" />Add Reading</Button>}
      />
      <EmptyState
        icon={<Droplet className="h-8 w-8 text-muted-foreground" />}
        message="No water data recorded"
        description="Track water supply tanker deliveries, STP output, and tank levels."
      />
    </div>
  );
}
