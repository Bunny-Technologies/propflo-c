'use client';

import { useParams } from 'next/navigation';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { FileText } from 'lucide-react';

export default function LeaseDetailPage() {
  const params = useParams();
  const id = params.id as string;

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Lease Detail"
        description={`Lease agreement ${id}`}
      />
      <EmptyState
        icon={<FileText className="h-8 w-8 text-muted-foreground" />}
        message="Lease not found"
        description={`No details available for lease ${id}.`}
      />
    </div>
  );
}
