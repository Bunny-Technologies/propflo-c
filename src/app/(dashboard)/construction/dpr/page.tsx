'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Calendar } from 'lucide-react';

export default function DailyProgressReportPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Daily Progress Report"
        description="Record daily construction progress and site activities"
        action={<Button><Plus className="mr-2 h-4 w-4" />New DPR</Button>}
      />
      <EmptyState
        icon={<Calendar className="h-8 w-8 text-muted-foreground" />}
        message="No daily progress reports"
        description="Create a daily progress report to log site activities, labour, and material usage."
      />
    </div>
  );
}
