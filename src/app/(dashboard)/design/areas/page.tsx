'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Gauge } from 'lucide-react';

export default function AreaStatementPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Area Statement"
        description="Track carpet, built-up, and super built-up areas"
        action={<Button><Plus className="mr-2 h-4 w-4" />Add Area Entry</Button>}
      />
      <EmptyState
        icon={<Gauge className="h-8 w-8 text-muted-foreground" />}
        message="No area statements defined"
        description="Define area breakdowns for units, common areas, and amenities."
      />
    </div>
  );
}
