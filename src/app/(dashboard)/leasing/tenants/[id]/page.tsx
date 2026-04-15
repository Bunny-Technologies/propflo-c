'use client';

import { useParams } from 'next/navigation';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Users } from 'lucide-react';

export default function TenantDetailPage() {
  const params = useParams();
  const id = params.id as string;

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Tenant Detail"
        description={`Tenant profile ${id}`}
      />
      <EmptyState
        icon={<Users className="h-8 w-8 text-muted-foreground" />}
        message="Tenant not found"
        description={`No details available for tenant ${id}.`}
      />
    </div>
  );
}
