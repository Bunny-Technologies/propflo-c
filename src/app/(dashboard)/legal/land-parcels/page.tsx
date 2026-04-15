'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Globe } from 'lucide-react';

export default function LandParcelsPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Land Parcels"
        description="Manage land parcels and survey details"
        action={<Button><Plus className="mr-2 h-4 w-4" />Add Land Parcel</Button>}
      />
      <EmptyState
        icon={<Globe className="h-8 w-8 text-muted-foreground" />}
        message="No land parcels yet"
        description="Add your first land parcel to start tracking survey numbers, ownership, and area details."
      />
    </div>
  );
}
