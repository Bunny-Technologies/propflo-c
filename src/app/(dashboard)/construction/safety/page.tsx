'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, AlertTriangle } from 'lucide-react';

export default function SafetyIncidentsPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Safety Incidents"
        description="Report and track safety incidents on site"
        action={<Button><Plus className="mr-2 h-4 w-4" />Report Incident</Button>}
      />
      <EmptyState
        icon={<AlertTriangle className="h-8 w-8 text-muted-foreground" />}
        message="No safety incidents reported"
        description="Report safety incidents to maintain site safety records and compliance."
      />
    </div>
  );
}
