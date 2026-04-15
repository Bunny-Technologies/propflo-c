'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Shield } from 'lucide-react';

export default function CompliancePage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Compliance"
        description="Monitor regulatory compliance status"
        action={<Button><Plus className="mr-2 h-4 w-4" />Add Compliance Item</Button>}
      />
      <EmptyState
        icon={<Shield className="h-8 w-8 text-muted-foreground" />}
        message="No compliance items tracked"
        description="Add compliance requirements to monitor deadlines and regulatory obligations."
      />
    </div>
  );
}
