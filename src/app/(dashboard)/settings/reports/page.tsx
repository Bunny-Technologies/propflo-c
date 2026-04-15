'use client';

import { useState, useEffect, useCallback } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { StatusBadge } from '@/components/shared/status-badge';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, CalendarClock, X, Trash2, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ScheduledReport {
  id: string;
  name: string;
  reportType: string;
  frequency: string;
  recipients: string[];
  projectId: string | null;
  isActive: boolean;
  lastSentAt: string | null;
  nextSendAt: string | null;
  createdAt: string;
}

const REPORT_TYPE_LABELS: Record<string, string> = {
  SALES_SUMMARY: 'Sales Summary',
  COLLECTION_SUMMARY: 'Collection Summary',
  TICKET_SUMMARY: 'Ticket Summary',
  CONSTRUCTION_PROGRESS: 'Construction Progress',
};

const REPORT_TYPES = Object.keys(REPORT_TYPE_LABELS);
const FREQUENCIES = ['DAILY', 'WEEKLY', 'MONTHLY'] as const;

function formatDateTime(iso: string | null): string {
  if (!iso) return '-';
  return new Date(iso).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ScheduledReportsPage() {
  const [reports, setReports] = useState<ScheduledReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form state
  const [formName, setFormName] = useState('');
  const [formType, setFormType] = useState(REPORT_TYPES[0]);
  const [formFrequency, setFormFrequency] = useState<string>(FREQUENCIES[0]);
  const [formRecipients, setFormRecipients] = useState('');
  const [formProjectId, setFormProjectId] = useState('');

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/reports/schedule');
      if (!res.ok) throw new Error('Failed to load scheduled reports');
      const json = await res.json();
      setReports(json.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  async function handleCreate() {
    const emails = formRecipients
      .split(',')
      .map((e) => e.trim())
      .filter(Boolean);

    if (!formName.trim() || emails.length === 0) return;

    setSaving(true);
    try {
      const res = await fetch('/api/reports/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formName.trim(),
          reportType: formType,
          frequency: formFrequency,
          recipients: emails,
          projectId: formProjectId || undefined,
        }),
      });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'Failed to create');
      }
      setShowForm(false);
      resetForm();
      fetchReports();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(id: string, isActive: boolean) {
    try {
      await fetch('/api/reports/schedule', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, isActive: !isActive }),
      });
      setReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, isActive: !isActive } : r)),
      );
    } catch {
      // toast error in production
    }
  }

  async function handleDelete(id: string) {
    try {
      await fetch('/api/reports/schedule', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, isActive: false }),
      });
      setReports((prev) => prev.filter((r) => r.id !== id));
    } catch {
      // toast error in production
    }
  }

  function resetForm() {
    setFormName('');
    setFormType(REPORT_TYPES[0]);
    setFormFrequency(FREQUENCIES[0]);
    setFormRecipients('');
    setFormProjectId('');
  }

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Scheduled Reports" description="Automate recurring report delivery" />
        <div className="rounded-lg border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30 p-4 flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-red-600" />
          <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Scheduled Reports"
        description="Automate recurring report delivery"
        action={
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Report
          </Button>
        }
      />

      {showForm && (
        <div className="rounded-xl border bg-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">New Scheduled Report</h3>
            <button onClick={() => { setShowForm(false); resetForm(); }}>
              <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Report Name</label>
              <Input
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Weekly Sales Summary"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Report Type</label>
              <select
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                value={formType}
                onChange={(e) => setFormType(e.target.value)}
              >
                {REPORT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {REPORT_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Frequency</label>
              <select
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                value={formFrequency}
                onChange={(e) => setFormFrequency(e.target.value)}
              >
                {FREQUENCIES.map((f) => (
                  <option key={f} value={f}>
                    {f.charAt(0) + f.slice(1).toLowerCase()}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">
                Recipients (comma-separated emails)
              </label>
              <Input
                value={formRecipients}
                onChange={(e) => setFormRecipients(e.target.value)}
                placeholder="alice@example.com, bob@example.com"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">
                Project Filter (optional ID)
              </label>
              <Input
                value={formProjectId}
                onChange={(e) => setFormProjectId(e.target.value)}
                placeholder="Leave empty for all projects"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => { setShowForm(false); resetForm(); }}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={saving || !formName.trim() || !formRecipients.trim()}>
              {saving ? 'Creating...' : 'Create Report'}
            </Button>
          </div>
        </div>
      )}

      {reports.length === 0 ? (
        <EmptyState
          icon={<CalendarClock className="h-8 w-8 text-muted-foreground" />}
          message="No scheduled reports"
          description="Create a scheduled report to automate recurring email delivery."
          action={
            <Button onClick={() => setShowForm(true)}>
              <Plus className="mr-2 h-4 w-4" />
              New Report
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {reports.map((r) => (
            <div
              key={r.id}
              className={cn(
                'rounded-xl border bg-card p-4 transition-colors',
                !r.isActive && 'opacity-60',
              )}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-medium">{r.name}</h4>
                    <StatusBadge status={r.reportType} />
                    <StatusBadge status={r.frequency} />
                    {!r.isActive && <StatusBadge status="DECOMMISSIONED" />}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {r.recipients.map((email) => (
                      <span
                        key={email}
                        className="inline-flex items-center rounded-full bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 px-2.5 py-0.5 text-xs text-blue-700 dark:text-blue-300"
                      >
                        {email}
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-4 text-xs text-muted-foreground">
                    <span>Last sent: {formatDateTime(r.lastSentAt)}</span>
                    <span>Next: {formatDateTime(r.nextSendAt)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => toggleActive(r.id, r.isActive)}
                    className={cn(
                      'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors',
                      r.isActive ? 'bg-emerald-500' : 'bg-gray-200 dark:bg-zinc-700',
                    )}
                    role="switch"
                    aria-checked={r.isActive}
                  >
                    <span
                      className={cn(
                        'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition-transform',
                        r.isActive ? 'translate-x-5' : 'translate-x-0',
                      )}
                    />
                  </button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(r.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
