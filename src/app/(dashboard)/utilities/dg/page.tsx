'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Zap } from 'lucide-react';

export default function DGFuelLogsPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="DG Fuel Logs"
        description="Track diesel generator fuel consumption and run hours"
        action={<Button><Plus className="mr-2 h-4 w-4" />Log Fuel Entry</Button>}
      />
      <EmptyState
        icon={<Zap className="h-8 w-8 text-muted-foreground" />}
        message="No fuel logs recorded"
        description="Log DG fuel purchases and consumption to monitor running costs."
      />
    </div>
  );
}
