'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Zap } from 'lucide-react';

export default function UtilityConnectionsPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Utility Connections"
        description="Track electricity, water, and gas connection applications"
        action={<Button><Plus className="mr-2 h-4 w-4" />Add Connection</Button>}
      />
      <EmptyState
        icon={<Zap className="h-8 w-8 text-muted-foreground" />}
        message="No utility connections tracked"
        description="Track utility connection applications and activation status for each unit."
      />
    </div>
  );
}
