'use client';

import { useState } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { useProjectStore } from '@/stores/project-store';
import { ShieldAlert, AlertTriangle, Clock, RefreshCw } from 'lucide-react';

interface Incident {
  id: string;
  guardId: string;
  incidentDate: string;
  type: string;
  description: string;
  location: string | null;
  actionTaken: string | null;
}

function formatIST(dateStr: string): string {
  return new Date(dateStr).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function GuardSOSPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const [sending, setSending] = useState(false);
  const [confirmation, setConfirmation] = useState<{ count: number } | null>(null);

  const sosUrl = projectId ? `/api/guard/sos?projectId=${projectId}` : null;
  const { data: incidentsData, isLoading: loading, error, mutate } = useSWRFetch<Incident[]>(sosUrl);
  const incidents = incidentsData ?? [];

  const handleSOS = async () => {
    if (!projectId || sending) return;
    setSending(true);
    setConfirmation(null);
    try {
      const res = await fetch('/api/guard/sos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          description: 'SOS Alert triggered from guard panel',
        }),
      });
      if (!res.ok) throw new Error('Failed to send SOS');
      const json = await res.json() as { incident: Incident; notifiedCount: number };
      toast.success('SOS alert sent successfully');
      setConfirmation({ count: json.notifiedCount });
      mutate();
    } catch {
      toast.error('Failed to send SOS alert');
      setConfirmation(null);
    } finally {
      setSending(false);
    }
  };

  if (loading && incidents.length === 0) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Guard SOS" description="Emergency panic button" />
        <EmptyState
          icon={<ShieldAlert className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load SOS history"
          description={error.message}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-2xl mx-auto">
      <PageHeader
        title="Guard SOS"
        description="Emergency panic button — alert all supervisors instantly"
      />

      {/* SOS Button */}
      <button
        onClick={handleSOS}
        disabled={sending || !projectId}
        className="w-full rounded-2xl border-4 border-red-600 bg-red-600 hover:bg-red-700 active:bg-red-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-2xl sm:text-3xl transition-all shadow-lg hover:shadow-xl active:shadow-md active:scale-[0.98]"
        style={{ minHeight: 200 }}
      >
        <div className="flex flex-col items-center justify-center gap-3 py-8">
          <ShieldAlert className="h-16 w-16 sm:h-20 sm:w-20" />
          <span>{sending ? 'SENDING ALERT…' : 'SOS — EMERGENCY'}</span>
          <span className="text-sm sm:text-base font-normal opacity-80">
            Tap to alert all supervisors
          </span>
        </div>
      </button>

      {/* Confirmation */}
      {confirmation && (
        <div className="rounded-xl border-2 border-emerald-500 bg-emerald-50 dark:bg-emerald-950 p-4 sm:p-6 text-center space-y-2 animate-in fade-in slide-in-from-bottom-2">
          <div className="text-lg font-semibold text-emerald-700 dark:text-emerald-300">
            SOS Alert Sent
          </div>
          <div className="text-3xl font-bold text-emerald-800 dark:text-emerald-200">
            {confirmation.count} {confirmation.count === 1 ? 'person' : 'people'} notified
          </div>
          <div className="text-sm text-emerald-600 dark:text-emerald-400">
            All supervisors and security managers have been alerted.
          </div>
        </div>
      )}

      {/* SOS History */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Clock className="h-5 w-5 text-muted-foreground" />
          SOS History
        </h2>

        {incidents.length === 0 ? (
          <EmptyState
            icon={<AlertTriangle className="h-8 w-8 text-muted-foreground" />}
            message="No SOS alerts"
            description="SOS alerts triggered from this panel will appear here."
            className="min-h-[200px]"
          />
        ) : (
          <div className="space-y-2">
            {incidents.map((inc) => (
              <div
                key={inc.id}
                className="rounded-lg border p-3 sm:p-4 flex items-start gap-3"
              >
                <div className="rounded-full bg-red-100 dark:bg-red-950 p-2 shrink-0">
                  <ShieldAlert className="h-4 w-4 text-red-600 dark:text-red-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-sm">Emergency Alert</span>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {timeAgo(inc.incidentDate)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5 truncate">
                    {inc.description}
                  </p>
                  <div className="text-xs text-muted-foreground mt-1">
                    {formatIST(inc.incidentDate)}
                    {inc.location && ` • ${inc.location}`}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
