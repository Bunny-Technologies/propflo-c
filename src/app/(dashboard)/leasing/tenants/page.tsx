'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Users } from 'lucide-react';

export default function TenantsPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Tenants"
        description="Manage tenant profiles and lease associations"
        action={<Button><Plus className="mr-2 h-4 w-4" />Add Tenant</Button>}
      />
      <EmptyState
        icon={<Users className="h-8 w-8 text-muted-foreground" />}
        message="No tenants added"
        description="Add tenant profiles to associate with leases and track occupancy."
      />
    </div>
  );
}
