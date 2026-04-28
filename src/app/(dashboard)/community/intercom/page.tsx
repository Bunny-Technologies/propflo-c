'use client';

import { useState, useMemo } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useProjectStore } from '@/stores/project-store';
import { Phone, Printer, Search, RefreshCw } from 'lucide-react';

interface Resident {
  id: string;
  name: string;
  phone: string;
  unitId: string;
  unit: {
    unitNumber: string;
    tower: { name: string } | null;
  };
}

function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 10) return phone;
  const last10 = digits.slice(-10);
  return `+91 ${last10.slice(0, 2)}XXX XXXX${last10.slice(8)}`;
}

function generateIntercom(unitNumber: string): string {
  const digits = unitNumber.replace(/\D/g, '');
  if (digits.length >= 3) return digits.slice(-4).padStart(4, '0');
  return digits.padStart(3, '0');
}

export default function IntercomPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const [search, setSearch] = useState('');

  const residentsUrl = projectId ? `/api/community/residents?projectId=${projectId}&limit=500` : null;
  const { data: residentsResponse, isLoading: loading, error, mutate } = useSWRFetch<{ data: Resident[] }>(residentsUrl);
  const residents = residentsResponse?.data ?? [];

  const filtered = useMemo(() => {
    if (!search.trim()) return residents;
    const q = search.toLowerCase();
    return residents.filter((r) =>
      r.name.toLowerCase().includes(q) ||
      r.unit.unitNumber.toLowerCase().includes(q) ||
      (r.unit.tower?.name || '').toLowerCase().includes(q)
    );
  }, [residents, search]);

  const handlePrint = () => {
    window.print();
  };

  if (!projectId) return <div className="p-6"><EmptyState icon={<Phone className="h-8 w-8 text-muted-foreground" />} message="Select a project" description="Choose a project to view the intercom directory." /></div>;
  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Intercom Directory" description="Community intercom and contact directory" />
        <EmptyState
          icon={<Phone className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load residents"
          description={error?.message || 'Failed to load residents'}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Intercom Directory"
        description="Community intercom and contact directory"
        action={
          <Button variant="outline" onClick={handlePrint} className="print:hidden">
            <Printer className="mr-2 h-4 w-4" /> Print
          </Button>
        }
      />

      <div className="relative print:hidden">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by unit number or name…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 max-w-sm"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Phone className="h-8 w-8 text-muted-foreground" />}
          message={residents.length === 0 ? 'No residents found' : 'No results'}
          description={residents.length === 0 ? 'Add residents to populate the intercom directory.' : 'Try a different search term.'}
        />
      ) : (
        <div className="rounded-lg border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Unit</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Tower</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Resident</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Intercom Ext.</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Phone</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} className="border-b transition-colors hover:bg-gray-50/50 dark:hover:bg-zinc-800/50 last:border-0">
                    <td className="px-4 py-3 text-sm font-medium">{r.unit.unitNumber}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{r.unit.tower?.name ?? '—'}</td>
                    <td className="px-4 py-3 text-sm">{r.name}</td>
                    <td className="px-4 py-3 text-sm font-mono">{generateIntercom(r.unit.unitNumber)}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{maskPhone(r.phone)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <style>{`
        @media print {
          body * { visibility: hidden; }
          .p-6, .p-6 * { visibility: visible; }
          .p-6 { position: absolute; left: 0; top: 0; width: 100%; }
          .print\\:hidden { display: none !important; }
        }
      `}</style>
    </div>
  );
}
