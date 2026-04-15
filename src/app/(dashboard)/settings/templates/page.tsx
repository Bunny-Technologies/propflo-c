'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, FileText } from 'lucide-react';

export default function TemplatesPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Templates"
        description="Manage email, SMS, and document templates"
        action={<Button><Plus className="mr-2 h-4 w-4" />New Template</Button>}
      />
      <EmptyState
        icon={<FileText className="h-8 w-8 text-muted-foreground" />}
        message="No templates created"
        description="Create reusable templates for emails, SMS notifications, and documents."
      />
    </div>
  );
}
