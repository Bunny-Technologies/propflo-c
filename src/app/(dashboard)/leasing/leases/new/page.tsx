'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { FileText } from 'lucide-react';

export default function NewLeasePage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="New Lease"
        description="Create a new lease agreement"
      />
      <EmptyState
        icon={<FileText className="h-8 w-8 text-muted-foreground" />}
        message="Lease form coming soon"
        description="The lease creation form will be available here."
      />
    </div>
  );
}
