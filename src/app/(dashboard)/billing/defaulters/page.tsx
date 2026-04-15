'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { AlertTriangle } from 'lucide-react';

export default function DefaultersPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Defaulters"
        description="View residents with overdue maintenance payments"
      />
      <EmptyState
        icon={<AlertTriangle className="h-8 w-8 text-muted-foreground" />}
        message="No defaulters"
        description="Residents with overdue maintenance payments will be listed here."
      />
    </div>
  );
}
