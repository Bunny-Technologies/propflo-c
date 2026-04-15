'use client';

import { useEffect, useState, useCallback } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { useCurrentProject } from '@/hooks/use-current-project';
import { Plus, KeyRound, FileDown, Loader2 } from 'lucide-react';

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
  const [letters, setLetters] = useState<PossessionLetterRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [generatingId, setGeneratingId] = useState<string | null>(null);

  const fetchLetters = useCallback(async () => {
    if (!currentProject?.id) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/handover/possession?projectId=${currentProject.id}`);
      const json = await res.json();
      setLetters(json.data ?? []);
    } catch {
      // handled by empty state
    } finally {
      setLoading(false);
    }
  }, [currentProject?.id]);

  useEffect(() => { fetchLetters(); }, [fetchLetters]);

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

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Possession Letters"
        description="Generate and track possession letters for buyers"
        action={<Button><Plus className="mr-2 h-4 w-4" />Issue Letter</Button>}
      />

      {letters.length === 0 ? (
        <EmptyState
          icon={<KeyRound className="h-8 w-8 text-muted-foreground" />}
          message="No possession letters issued"
          description="Issue possession letters to buyers after handover completion."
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
