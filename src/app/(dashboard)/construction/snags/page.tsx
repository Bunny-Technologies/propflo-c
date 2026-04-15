'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, AlertTriangle } from 'lucide-react';

export default function SnagListPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Snag List"
        description="Track construction snags and defects"
        action={<Button><Plus className="mr-2 h-4 w-4" />Report Snag</Button>}
      />
      <EmptyState
        icon={<AlertTriangle className="h-8 w-8 text-muted-foreground" />}
        message="No snags reported"
        description="Report construction snags to track and resolve defects before handover."
      />
    </div>
  );
}
