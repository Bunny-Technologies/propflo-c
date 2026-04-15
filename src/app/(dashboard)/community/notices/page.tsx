'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Bell } from 'lucide-react';

export default function NoticesPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Notices"
        description="Publish and manage community notices"
        action={<Button><Plus className="mr-2 h-4 w-4" />Post Notice</Button>}
      />
      <EmptyState
        icon={<Bell className="h-8 w-8 text-muted-foreground" />}
        message="No notices posted"
        description="Post notices to keep residents informed about community updates."
      />
    </div>
  );
}
