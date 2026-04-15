'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Truck } from 'lucide-react';

export default function MaterialIssuesPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Material Issues"
        description="Issue materials from store to site"
        action={<Button><Plus className="mr-2 h-4 w-4" />New Issue</Button>}
      />
      <EmptyState
        icon={<Truck className="h-8 w-8 text-muted-foreground" />}
        message="No material issues recorded"
        description="Issue materials from the store to track consumption on site."
      />
    </div>
  );
}
