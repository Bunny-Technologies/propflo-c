'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, UserCog } from 'lucide-react';

export default function SecurityStaffPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Security Staff"
        description="Manage security personnel and shift assignments"
        action={<Button><Plus className="mr-2 h-4 w-4" />Add Staff</Button>}
      />
      <EmptyState
        icon={<UserCog className="h-8 w-8 text-muted-foreground" />}
        message="No security staff added"
        description="Add security personnel and assign shifts and gate duties."
      />
    </div>
  );
}
