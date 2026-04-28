'use client';

import { useState } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { CreateDialog } from '@/components/shared/create-dialog';
import { useCurrentProject } from '@/hooks/use-current-project';
import { Plus, KeyRound, FileDown, Loader2, RefreshCw } from 'lucide-react';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';

interface PossessionLetterRow {
  id: string;
  bookingId: string;
  unitId: string;
  letterDate: string;
  letterUrl: string | null;
  possessionDate: string;
  isHandedOver: boolean;
  handoverDate: string | null;
  createdAt: string;
}

const exportColumns = [
  { header: 'Booking ID', accessor: 'bookingId' },
  { header: 'Unit ID', accessor: 'unitId' },
  { header: 'Letter Date', accessor: 'letterDate', format: 'date' },
  { header: 'Possession Date', accessor: 'possessionDate', format: 'date' },
  { header: 'Status', accessor: (r: PossessionLetterRow) => r.isHandedOver ? 'COMPLETED' : 'PENDING' },
  { header: 'Handover Date', accessor: 'handoverDate', format: 'date' },
  { header: 'Created At', accessor: 'createdAt', format: 'date' },
] satisfies ExportColumn<PossessionLetterRow>[];

function formatDateIST(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

export default function PossessionLettersPage() {
  const { currentProject } = useCurrentProject();
  const [generatingId, setGeneratingId] = useState<string | null>(null);

  const possessionUrl = currentProject?.id ? `/api/handover/possession?projectId=${currentProject.id}` : null;
  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<{ data: PossessionLetterRow[] }>(possessionUrl);
  const letters = response?.data ?? [];

  const issueLetterAction = currentProject?.id ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Issue Letter</Button>}
      title="Issue Possession Letter"
      description="Generate a possession letter for a confirmed booking"
      submitLabel="Issue letter"
      successMessage="Possession letter issued"
      endpoint="/api/handover/possession"
      onSuccess={() => mutate()}
      fields={[
        { name: 'bookingId', label: 'Booking ID', type: 'text', required: true, placeholder: 'cuid of confirmed booking' },
        { name: 'unitId', label: 'Unit ID', type: 'text', required: true, placeholder: 'cuid of the unit' },
        { name: 'letterDate', label: 'Letter Date', type: 'date', required: true, defaultValue: new Date().toISOString().slice(0, 10) },
        { name: 'possessionDate', label: 'Possession Date', type: 'date', required: true, helperText: 'When buyer can take possession' },
        { name: 'handoverDate', label: 'Handover Date', type: 'date', helperText: 'Optional — set when keys handed over' },
        { name: 'letterUrl', label: 'Letter URL', type: 'text', span: 2, placeholder: 'Optional uploaded PDF link' },
      ]}
      buildPayload={(form) => ({
        bookingId: form.bookingId.trim(),
        unitId: form.unitId.trim(),
        letterDate: form.letterDate,
        possessionDate: form.possessionDate,
        handoverDate: form.handoverDate || null,
        letterUrl: form.letterUrl.trim() || null,
        isHandedOver: Boolean(form.handoverDate),
      })}
    />
  ) : null;

  const handleDownload = async (letterId: string) => {
    setGeneratingId(letterId);
    try {
      const res = await fetch(`/api/handover/possession/${letterId}/letter`);
      if (!res.ok) throw new Error('PDF generation failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `possession-letter-${letterId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      // silent — could show toast in future
    } finally {
      setGeneratingId(null);
    }
  };

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Possession Letters" description="Generate and track possession letters for buyers" action={issueLetterAction} />
        <EmptyState
          icon={<KeyRound className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load possession letters"
          description={error?.message || 'Failed to load possession letters'}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Possession Letters"
        description="Generate and track possession letters for buyers"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={letters} columns={exportColumns} filename="possession-letters" />
            {issueLetterAction}
          </div>
        }
      />

      {letters.length === 0 ? (
        <EmptyState
          icon={<KeyRound className="h-8 w-8 text-muted-foreground" />}
          message="No possession letters issued"
          description="Issue possession letters to buyers after handover completion."
          action={issueLetterAction ?? undefined}
        />
      ) : (
        <div className="rounded-lg border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-left p-3 font-medium">Booking ID</th>
                <th className="text-left p-3 font-medium">Letter Date</th>
                <th className="text-left p-3 font-medium">Possession Date</th>
                <th className="text-left p-3 font-medium">Status</th>
                <th className="text-left p-3 font-medium">Handover Date</th>
                <th className="text-left p-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {letters.map((l) => (
                <tr key={l.id} className="border-b last:border-b-0">
                  <td className="p-3 font-mono text-xs">{l.bookingId.slice(0, 12)}…</td>
                  <td className="p-3">{formatDateIST(l.letterDate)}</td>
                  <td className="p-3">{formatDateIST(l.possessionDate)}</td>
                  <td className="p-3">
                    <StatusBadge status={l.isHandedOver ? 'COMPLETED' : 'PENDING'} />
                  </td>
                  <td className="p-3">
                    {l.handoverDate ? formatDateIST(l.handoverDate) : '—'}
                  </td>
                  <td className="p-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDownload(l.id)}
                      disabled={generatingId === l.id}
                    >
                      {generatingId === l.id ? (
                        <><Loader2 className="mr-1 h-3 w-3 animate-spin" />Generating…</>
                      ) : (
                        <><FileDown className="mr-1 h-3 w-3" />Download PDF</>
                      )}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
