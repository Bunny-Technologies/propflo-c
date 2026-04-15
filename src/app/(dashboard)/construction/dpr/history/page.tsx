'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Calendar } from 'lucide-react';

export default function DPRHistoryPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="DPR History"
        description="View past daily progress reports"
      />
      <EmptyState
        icon={<Calendar className="h-8 w-8 text-muted-foreground" />}
        message="No DPR history"
        description="Past daily progress reports will appear here once submitted."
      />
    </div>
  );
}
