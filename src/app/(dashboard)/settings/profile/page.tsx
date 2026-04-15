'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { UserCog } from 'lucide-react';

export default function ProfileSettingsPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Profile Settings"
        description="Update your personal information and preferences"
      />
      <EmptyState
        icon={<UserCog className="h-8 w-8 text-muted-foreground" />}
        message="Profile settings"
        description="Your profile form will be available here to update name, email, and preferences."
      />
    </div>
  );
}
