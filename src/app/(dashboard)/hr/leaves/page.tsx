'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Calendar } from 'lucide-react';

export default function LeaveRequestsPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Leave Requests"
        description="Manage employee leave applications and balances"
        action={<Button><Plus className="mr-2 h-4 w-4" />Apply Leave</Button>}
      />
      <EmptyState
        icon={<Calendar className="h-8 w-8 text-muted-foreground" />}
        message="No leave requests"
        description="Employee leave applications and approval history will appear here."
      />
    </div>
  );
}
