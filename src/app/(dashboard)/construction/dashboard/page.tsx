'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { HardHat } from 'lucide-react';

export default function ConstructionDashboardPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Construction Dashboard"
        description="Overview of construction progress and key metrics"
      />
      <EmptyState
        icon={<HardHat className="h-8 w-8 text-muted-foreground" />}
        message="No construction data yet"
        description="Construction metrics will appear here once tasks and progress reports are added."
      />
    </div>
  );
}
