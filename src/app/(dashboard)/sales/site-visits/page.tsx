'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Calendar } from 'lucide-react';

export default function SiteVisitsPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Site Visits" description="Schedule and track site visits" action={<Button><Plus className="mr-2 h-4 w-4" />Schedule Visit</Button>} />
      <EmptyState icon={<Calendar className="h-8 w-8 text-muted-foreground" />} message="No site visits scheduled" description="Schedule a visit for your leads" action={<Button><Plus className="mr-2 h-4 w-4" />Schedule Visit</Button>} />
    </div>
  );
}
