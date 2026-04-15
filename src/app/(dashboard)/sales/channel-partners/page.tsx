'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Users } from 'lucide-react';

export default function ChannelPartnersPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Channel Partners" description="Manage broker and referral partners" action={<Button><Plus className="mr-2 h-4 w-4" />Add Partner</Button>} />
      <EmptyState icon={<Users className="h-8 w-8 text-muted-foreground" />} message="No channel partners" description="Add your broker and referral partners" action={<Button><Plus className="mr-2 h-4 w-4" />Add Partner</Button>} />
    </div>
  );
}
