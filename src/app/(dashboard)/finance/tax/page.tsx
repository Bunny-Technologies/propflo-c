'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Receipt } from 'lucide-react';

export default function TaxCompliancePage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Tax & Compliance"
        description="Manage GST, TDS, and other tax obligations"
      />
      <EmptyState
        icon={<Receipt className="h-8 w-8 text-muted-foreground" />}
        message="No tax records"
        description="Tax and compliance records will appear here based on financial transactions."
      />
    </div>
  );
}
