'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, FileText } from 'lucide-react';

export default function LegalDocumentsPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Documents"
        description="Manage legal documents and agreements"
        action={<Button><Plus className="mr-2 h-4 w-4" />Upload Document</Button>}
      />
      <EmptyState
        icon={<FileText className="h-8 w-8 text-muted-foreground" />}
        message="No documents uploaded"
        description="Upload title deeds, agreements, and other legal documents for your projects."
      />
    </div>
  );
}
