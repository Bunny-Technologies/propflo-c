'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Users } from 'lucide-react';

export default function DailyHelpPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Daily Help"
        description="Manage domestic help staff and entry permissions"
        action={<Button><Plus className="mr-2 h-4 w-4" />Register Help</Button>}
      />
      <EmptyState
        icon={<Users className="h-8 w-8 text-muted-foreground" />}
        message="No daily help registered"
        description="Register domestic help staff with entry permissions and schedules."
      />
    </div>
  );
}
