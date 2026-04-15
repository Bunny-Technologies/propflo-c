'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Clock } from 'lucide-react';

export default function AttendancePage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Attendance"
        description="Track employee attendance and work hours"
      />
      <EmptyState
        icon={<Clock className="h-8 w-8 text-muted-foreground" />}
        message="No attendance records"
        description="Attendance records will appear here once employees start logging in."
      />
    </div>
  );
}
