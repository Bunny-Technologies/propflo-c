'use client';

import { useEffect, useState, useCallback, Fragment } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { useProjectStore } from '@/stores/project-store';
import { formatINR } from '@/utils/format-currency';
import { formatIST } from '@/utils/format-date';
import { Plus, Zap, Droplets, AlertTriangle, RefreshCw, Settings2, X } from 'lucide-react';

interface MeterReading {
  id: string;
  readingDate: string;
  previousReading: number;
  currentReading: number;
  consumption: number;
  unit: string;
}

interface Meter {
  id: string;
  meterNumber: string;
  meterType: string;
  location: string | null;
  ratePerUnit: string;
  tenantId: string | null;
  unitId: string | null;
  readings: MeterReading[];
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const METER_GROUPS: { key: string; label: string; icon: typeof Zap }[] = [
  { key: 'OWN_CONSUMPTION', label: 'Own Consumption', icon: Zap },
  { key: 'COMMON_AREA', label: 'Common Area', icon: Settings2 },
  { key: 'DG_BACKUP', label: 'DG Backup', icon: Zap },
  { key: 'WATER', label: 'Water', icon: Droplets },
];

const EMPTY_FORM = {
  meterNumber: '',
  meterType: 'OWN_CONSUMPTION',
  location: '',
  ratePerUnit: '',
  tenantId: '',
  unitId: '',
};

export default function TenantMetersPage() {
  const currentProject = useProjectStore((s) => s.currentProject);
  const projectId = currentProject?.id ?? null;

  const [meters, setMeters] = useState<Meter[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const [showAddForm, setShowAddForm] = useState(false);
  const [addForm, setAddForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [readingMeterId, setReadingMeterId] = useState<string | null>(null);
  const [readingForm, setReadingForm] = useState({ currentReading: '', readingDate: new Date().toISOString().slice(0, 10) });
  const [savingReading, setSavingReading] = useState(false);

  const [bulkMode, setBulkMode] = useState(false);
  const [bulkEntries, setBulkEntries] = useState<{ meterId: string; currentReading: string; readingDate: string }[]>([]);

  const fetchMeters = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ projectId, page: String(page), limit: '100' });
      const res = await fetch(`/api/utilities/tenant-meters?${params}`);
      if (!res.ok) throw new Error('Failed to fetch meters');
      const json = await res.json();
      setMeters(json.data);
      setPagination(json.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [projectId, page]);

  useEffect(() => { fetchMeters(); }, [fetchMeters]);

  const handleAddMeter = async () => {
    if (!projectId || !addForm.meterNumber || !addForm.meterType) return;
    setSaving(true);
    try {
      const res = await fetch('/api/utilities/tenant-meters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          meterNumber: addForm.meterNumber,
          meterType: addForm.meterType,
          location: addForm.location || null,
          ratePerUnit: addForm.ratePerUnit ? Math.round(parseFloat(addForm.ratePerUnit) * 100) : 0,
          tenantId: addForm.tenantId || null,
          unitId: addForm.unitId || null,
        }),
      });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error ?? 'Failed to create meter');
      }
      setShowAddForm(false);
      setAddForm(EMPTY_FORM);
      fetchMeters();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create meter');
    } finally {
      setSaving(false);
    }
  };

  const handleAddReading = async (meterId: string) => {
    if (!readingForm.currentReading) return;
    setSavingReading(true);
    try {
      const res = await fetch(`/api/utilities/tenant-meters/${meterId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentReading: parseFloat(readingForm.currentReading),
          readingDate: readingForm.readingDate,
        }),
      });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error ?? 'Failed to add reading');
      }
      setReadingMeterId(null);
      setReadingForm({ currentReading: '', readingDate: new Date().toISOString().slice(0, 10) });
      fetchMeters();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add reading');
    } finally {
      setSavingReading(false);
    }
  };

  const handleBulkSubmit = async () => {
    setSavingReading(true);
    try {
      for (const entry of bulkEntries) {
        if (!entry.currentReading) continue;
        await fetch(`/api/utilities/tenant-meters/${entry.meterId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            currentReading: parseFloat(entry.currentReading),
            readingDate: entry.readingDate,
          }),
        });
      }
      setBulkMode(false);
      setBulkEntries([]);
      fetchMeters();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bulk entry failed');
    } finally {
      setSavingReading(false);
    }
  };

  const openBulkMode = () => {
    const entries = meters.map((m) => ({
      meterId: m.id,
      currentReading: '',
      readingDate: new Date().toISOString().slice(0, 10),
    }));
    setBulkEntries(entries);
    setBulkMode(true);
  };

  if (!projectId) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<Zap className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to manage tenant meters."
        />
      </div>
    );
  }

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Tenant Sub-Meters" description="Track power, water and DG meter readings" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-red-500" />}
          message="Failed to load meters"
          description={error}
          action={<Button variant="outline" onClick={() => { setError(null); fetchMeters(); }}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  const grouped = METER_GROUPS.map((g) => ({
    ...g,
    meters: meters.filter((m) => m.meterType === g.key),
  }));

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Tenant Sub-Meters"
        description="Track power, water and DG meter readings"
        action={
          <div className="flex gap-2">
            {meters.length > 0 && (
              <Button variant="outline" onClick={openBulkMode}>Bulk Entry</Button>
            )}
            <Button onClick={() => setShowAddForm(true)}>
              <Plus className="mr-2 h-4 w-4" />Add Meter
            </Button>
          </div>
        }
      />

      {showAddForm && (
        <div className="rounded-lg border p-4 bg-muted/30 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-medium">Add New Meter</h3>
            <Button variant="ghost" size="sm" onClick={() => setShowAddForm(false)}><X className="h-4 w-4" /></Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium block mb-1">Meter Number *</label>
              <input
                className="rounded-md border px-3 py-2 text-sm bg-background w-full"
                value={addForm.meterNumber}
                onChange={(e) => setAddForm({ ...addForm, meterNumber: e.target.value })}
                placeholder="e.g. EM-101"
              />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Type *</label>
              <select
                className="rounded-md border px-3 py-2 text-sm bg-background w-full"
                value={addForm.meterType}
                onChange={(e) => setAddForm({ ...addForm, meterType: e.target.value })}
              >
                {METER_GROUPS.map((g) => (
                  <option key={g.key} value={g.key}>{g.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Location</label>
              <input
                className="rounded-md border px-3 py-2 text-sm bg-background w-full"
                value={addForm.location}
                onChange={(e) => setAddForm({ ...addForm, location: e.target.value })}
                placeholder="e.g. Floor 2, Unit 201"
              />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Rate per Unit (₹)</label>
              <input
                type="number"
                step="0.01"
                className="rounded-md border px-3 py-2 text-sm bg-background w-full"
                value={addForm.ratePerUnit}
                onChange={(e) => setAddForm({ ...addForm, ratePerUnit: e.target.value })}
                placeholder="e.g. 9.00"
              />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Tenant ID</label>
              <input
                className="rounded-md border px-3 py-2 text-sm bg-background w-full"
                value={addForm.tenantId}
                onChange={(e) => setAddForm({ ...addForm, tenantId: e.target.value })}
                placeholder="Optional"
              />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Unit ID</label>
              <input
                className="rounded-md border px-3 py-2 text-sm bg-background w-full"
                value={addForm.unitId}
                onChange={(e) => setAddForm({ ...addForm, unitId: e.target.value })}
                placeholder="Optional"
              />
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <Button onClick={handleAddMeter} disabled={saving || !addForm.meterNumber}>
              {saving ? 'Saving...' : 'Save Meter'}
            </Button>
            <Button variant="outline" onClick={() => setShowAddForm(false)}>Cancel</Button>
          </div>
        </div>
      )}

      {bulkMode && (
        <div className="rounded-lg border p-4 bg-muted/30 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-medium">Bulk Reading Entry</h3>
            <Button variant="ghost" size="sm" onClick={() => setBulkMode(false)}><X className="h-4 w-4" /></Button>
          </div>
          <div className="rounded-lg border">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-4 py-2 text-left font-medium">Meter</th>
                    <th className="px-4 py-2 text-left font-medium">Last Reading</th>
                    <th className="px-4 py-2 text-left font-medium">Current Reading</th>
                    <th className="px-4 py-2 text-left font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {bulkEntries.map((entry, idx) => {
                    const meter = meters.find((m) => m.id === entry.meterId);
                    const lastReading = meter?.readings[0]?.currentReading ?? 0;
                    return (
                      <tr key={entry.meterId} className="border-b last:border-b-0">
                        <td className="px-4 py-2 font-mono text-xs">{meter?.meterNumber ?? '—'}</td>
                        <td className="px-4 py-2 text-muted-foreground">{lastReading}</td>
                        <td className="px-4 py-2">
                          <input
                            type="number"
                            className="rounded-md border px-2 py-1 text-sm bg-background w-28"
                            value={entry.currentReading}
                            onChange={(e) => {
                              const updated = [...bulkEntries];
                              updated[idx] = { ...entry, currentReading: e.target.value };
                              setBulkEntries(updated);
                            }}
                          />
                        </td>
                        <td className="px-4 py-2">
                          <input
                            type="date"
                            className="rounded-md border px-2 py-1 text-sm bg-background"
                            value={entry.readingDate}
                            onChange={(e) => {
                              const updated = [...bulkEntries];
                              updated[idx] = { ...entry, readingDate: e.target.value };
                              setBulkEntries(updated);
                            }}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleBulkSubmit} disabled={savingReading}>
              {savingReading ? 'Saving...' : 'Submit All'}
            </Button>
            <Button variant="outline" onClick={() => setBulkMode(false)}>Cancel</Button>
          </div>
        </div>
      )}

      {meters.length === 0 ? (
        <EmptyState
          icon={<Zap className="h-8 w-8 text-muted-foreground" />}
          message="No tenant meters configured"
          description="Add sub-meters to record readings and track consumption."
        />
      ) : (
        <div className="space-y-8">
          {grouped.map((group) => {
            if (group.meters.length === 0) return null;
            const GroupIcon = group.icon;
            return (
              <Fragment key={group.key}>
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <GroupIcon className="h-5 w-5 text-muted-foreground" />
                    <h2 className="text-lg font-semibold">{group.label}</h2>
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{group.meters.length}</span>
                  </div>
                  <div className="rounded-lg border">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b bg-muted/50">
                            <th className="px-4 py-3 text-left font-medium">Meter #</th>
                            <th className="px-4 py-3 text-left font-medium">Location</th>
                            <th className="px-4 py-3 text-right font-medium">Rate</th>
                            <th className="px-4 py-3 text-right font-medium">Last Reading</th>
                            <th className="px-4 py-3 text-right font-medium">Consumption</th>
                            <th className="px-4 py-3 text-left font-medium">Read Date</th>
                            <th className="px-4 py-3 text-left font-medium">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {group.meters.map((meter) => {
                            const lastRead = meter.readings[0];
                            const isEntering = readingMeterId === meter.id;
                            return (
                              <Fragment key={meter.id}>
                                <tr className="border-b last:border-b-0 hover:bg-muted/30 transition-colors">
                                  <td className="px-4 py-3 font-mono text-xs">{meter.meterNumber}</td>
                                  <td className="px-4 py-3 text-muted-foreground">{meter.location ?? '—'}</td>
                                  <td className="px-4 py-3 text-right font-mono">{formatINR(Number(meter.ratePerUnit))}/unit</td>
                                  <td className="px-4 py-3 text-right font-mono">
                                    {lastRead ? lastRead.currentReading.toFixed(1) : '—'}
                                  </td>
                                  <td className="px-4 py-3 text-right font-mono">
                                    {lastRead ? `${lastRead.consumption.toFixed(1)} ${lastRead.unit}` : '—'}
                                  </td>
                                  <td className="px-4 py-3 text-muted-foreground">
                                    {lastRead ? formatIST(lastRead.readingDate) : '—'}
                                  </td>
                                  <td className="px-4 py-3">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => {
                                        setReadingMeterId(isEntering ? null : meter.id);
                                        setReadingForm({
                                          currentReading: '',
                                          readingDate: new Date().toISOString().slice(0, 10),
                                        });
                                      }}
                                    >
                                      {isEntering ? 'Cancel' : 'Enter Reading'}
                                    </Button>
                                  </td>
                                </tr>
                                {isEntering && (
                                  <tr className="bg-muted/20">
                                    <td colSpan={7} className="px-4 py-3">
                                      <div className="flex flex-wrap items-end gap-4">
                                        <div>
                                          <label className="text-xs font-medium block mb-1">Previous</label>
                                          <input
                                            className="rounded-md border px-2 py-1 text-sm bg-muted w-28"
                                            value={lastRead?.currentReading ?? 0}
                                            readOnly
                                          />
                                        </div>
                                        <div>
                                          <label className="text-xs font-medium block mb-1">Current *</label>
                                          <input
                                            type="number"
                                            className="rounded-md border px-2 py-1 text-sm bg-background w-28"
                                            value={readingForm.currentReading}
                                            onChange={(e) => setReadingForm({ ...readingForm, currentReading: e.target.value })}
                                          />
                                        </div>
                                        <div>
                                          <label className="text-xs font-medium block mb-1">Date</label>
                                          <input
                                            type="date"
                                            className="rounded-md border px-2 py-1 text-sm bg-background"
                                            value={readingForm.readingDate}
                                            onChange={(e) => setReadingForm({ ...readingForm, readingDate: e.target.value })}
                                          />
                                        </div>
                                        <Button
                                          size="sm"
                                          onClick={() => handleAddReading(meter.id)}
                                          disabled={savingReading || !readingForm.currentReading}
                                        >
                                          {savingReading ? 'Saving...' : 'Save'}
                                        </Button>
                                      </div>
                                    </td>
                                  </tr>
                                )}
                              </Fragment>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </Fragment>
            );
          })}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Showing {(pagination.page - 1) * pagination.limit + 1}–
            {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
          </span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
            <Button variant="outline" size="sm" disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
          </div>
        </div>
      )}
    </div>
  );
}
