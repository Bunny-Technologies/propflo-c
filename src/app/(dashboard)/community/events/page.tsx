'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Calendar } from 'lucide-react';

export default function EventsPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Events"
        description="Organize and manage community events"
        action={<Button><Plus className="mr-2 h-4 w-4" />Create Event</Button>}
      />
      <EmptyState
        icon={<Calendar className="h-8 w-8 text-muted-foreground" />}
        message="No events scheduled"
        description="Create events to engage the community with activities and gatherings."
      />
    </div>
  );
}
