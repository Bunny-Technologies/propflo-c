'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Building2 } from 'lucide-react';

export default function OrganizationPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Organization"
        description="Manage organization details and branding"
      />
      <EmptyState
        icon={<Building2 className="h-8 w-8 text-muted-foreground" />}
        message="Organization settings"
        description="Configure your organization name, logo, address, and contact details."
      />
    </div>
  );
}
