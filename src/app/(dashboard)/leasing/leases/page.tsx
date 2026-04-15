'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, FileText, RefreshCw } from 'lucide-react';

export default function LeasesPage() {
  const [escalating, setEscalating] = useState(false);
  const [escalationResult, setEscalationResult] = useState<string | null>(null);

  async function handleEscalation() {
    setEscalating(true);
    setEscalationResult(null);
    try {
      const res = await fetch('/api/leasing/leases/escalate', { method: 'POST' });
      const data = (await res.json()) as { escalated?: number; message?: string; error?: string };
      if (!res.ok) {
        setEscalationResult(data.error ?? 'Escalation failed');
      } else {
        setEscalationResult(data.message ?? `${data.escalated} lease(s) escalated`);
      }
    } catch {
      setEscalationResult('Network error during escalation');
    } finally {
      setEscalating(false);
    }
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Leases"
        description="Manage lease agreements and renewals"
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleEscalation} disabled={escalating}>
              <RefreshCw className={`mr-2 h-4 w-4 ${escalating ? 'animate-spin' : ''}`} />
              {escalating ? 'Running…' : 'Run Escalation Check'}
            </Button>
            <Button><Plus className="mr-2 h-4 w-4" />New Lease</Button>
          </div>
        }
      />
      {escalationResult && (
        <div className="rounded-md border px-4 py-3 text-sm bg-muted">
          {escalationResult}
        </div>
      )}
      <EmptyState
        icon={<FileText className="h-8 w-8 text-muted-foreground" />}
        message="No leases created"
        description="Create lease agreements to track tenancy, rent, and renewal schedules."
      />
    </div>
  );
}
