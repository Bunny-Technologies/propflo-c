'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Ruler } from 'lucide-react';

export default function DrawingsPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Drawings"
        description="Manage architectural and structural drawings"
        action={<Button><Plus className="mr-2 h-4 w-4" />Upload Drawing</Button>}
      />
      <EmptyState
        icon={<Ruler className="h-8 w-8 text-muted-foreground" />}
        message="No drawings uploaded"
        description="Upload architectural, structural, and MEP drawings for your project."
      />
    </div>
  );
}
