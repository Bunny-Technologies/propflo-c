'use client';

import { useEffect, useState, useCallback } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { formatINR } from '@/utils/format-currency';
import { useProjectStore } from '@/stores/project-store';
import {
  Plus,
  FileText,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  X,
} from 'lucide-react';

interface RFQResponseItem {
  id: string;
  vendorId: string;
  quotedRate: string;
  deliveryDays: number;
  remarks: string | null;
  vendor: { id: string; name: string; companyName: string | null; phone: string };
}

interface RFQ {
  id: string;
  materialName: string;
  quantity: number;
  unit: string;
  status: string;
  dueDate: string | null;
  createdAt: string;
  _count: { responses: number };
  responses?: RFQResponseItem[];
}

type SortKey = 'rate' | 'delivery';

export default function RFQPage() {
  const [rfqs, setRfqs] = useState<RFQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [responses, setResponses] = useState<Record<string, RFQResponseItem[]>>({});
  const [sortBy, setSortBy] = useState<SortKey>('rate');
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const projectId = useProjectStore((s) => s.currentProjectId);

  const [form, setForm] = useState({
    materialName: '',
    quantity: '',
    unit: 'units',
    dueDate: '',
  });

  const fetchRFQs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (projectId) params.set('projectId', projectId);
      const res = await fetch(`/api/procurement/rfq?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setRfqs(Array.isArray(data) ? data : []);
      }
    } catch {
      // network error
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => { fetchRFQs(); }, [fetchRFQs]);

  async function toggleExpand(rfqId: string) {
    if (expandedId === rfqId) {
      setExpandedId(null);
      return;
    }
    setExpandedId(rfqId);

    if (!responses[rfqId]) {
      try {
        const res = await fetch(`/api/procurement/rfq/${rfqId}`);
        if (res.ok) {
          const data = await res.json();
          setResponses((prev) => ({ ...prev, [rfqId]: data.responses ?? [] }));
        }
      } catch {
        // ignore
      }
    }
  }

  function getSortedResponses(items: RFQResponseItem[]): RFQResponseItem[] {
    return [...items].sort((a, b) => {
      if (sortBy === 'rate') return Number(a.quotedRate) - Number(b.quotedRate);
      return a.deliveryDays - b.deliveryDays;
    });
  }

  async function handleCreate() {
    if (!projectId || !form.materialName || !form.quantity) return;
    setSaving(true);
    try {
      const res = await fetch('/api/procurement/rfq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          materialName: form.materialName,
          quantity: parseFloat(form.quantity),
          unit: form.unit,
          dueDate: form.dueDate || undefined,
        }),
      });
      if (res.ok) {
        setForm({ materialName: '', quantity: '', unit: 'units', dueDate: '' });
        setShowForm(false);
        await fetchRFQs();
      }
    } catch {
      // ignore
    } finally {
      setSaving(false);
    }
  }

  async function handleSelectVendor(rfq: RFQ, response: RFQResponseItem) {
    if (!projectId) return;
    try {
      const res = await fetch('/api/procurement/purchase-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vendorId: response.vendorId,
          projectId,
          items: [
            {
              description: rfq.materialName,
              materialName: rfq.materialName,
              quantity: rfq.quantity,
              unit: rfq.unit,
              unitPrice: Number(response.quotedRate),
            },
          ],
          remarks: `Created from RFQ — ${rfq.materialName}`,
        }),
      });
      if (res.ok) {
        await fetchRFQs();
      }
    } catch {
      // network error
    }
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Request for Quotation"
        description="Create and manage RFQs for vendor comparison"
        action={
          <Button onClick={() => setShowForm(!showForm)}>
            {showForm ? <X className="mr-2 h-4 w-4" /> : <Plus className="mr-2 h-4 w-4" />}
            {showForm ? 'Cancel' : 'New RFQ'}
          </Button>
        }
      />

      {showForm && (
        <div className="rounded-lg border bg-card p-4 space-y-4">
          <h3 className="font-medium">Create RFQ</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Material Name</label>
              <input
                className="w-full rounded-md border px-3 py-2 text-sm bg-background"
                value={form.materialName}
                onChange={(e) => setForm((f) => ({ ...f, materialName: e.target.value }))}
                placeholder="e.g. TMT Steel Bars"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Quantity</label>
              <input
                type="number"
                className="w-full rounded-md border px-3 py-2 text-sm bg-background"
                value={form.quantity}
                onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
                placeholder="100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Unit</label>
              <select
                className="w-full rounded-md border px-3 py-2 text-sm bg-background"
                value={form.unit}
                onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}
              >
                <option value="units">Units</option>
                <option value="kg">Kg</option>
                <option value="tonnes">Tonnes</option>
                <option value="bags">Bags</option>
                <option value="cft">CFT</option>
                <option value="sqft">SqFt</option>
                <option value="rmt">RMT</option>
                <option value="litre">Litre</option>
                <option value="nos">Nos</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Due Date</label>
              <input
                type="date"
                className="w-full rounded-md border px-3 py-2 text-sm bg-background"
                value={form.dueDate}
                onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
              />
            </div>
          </div>
          <div className="flex justify-end">
            <Button onClick={handleCreate} disabled={saving || !form.materialName || !form.quantity}>
              {saving ? 'Creating...' : 'Create RFQ'}
            </Button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-lg border animate-pulse bg-muted" />
          ))}
        </div>
      ) : rfqs.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-8 w-8 text-muted-foreground" />}
          message="No RFQs created"
          description="Create a request for quotation to compare vendor pricing."
        />
      ) : (
        <div className="rounded-lg border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Material</th>
                <th className="text-left px-4 py-3 font-medium">Quantity</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="text-left px-4 py-3 font-medium">Due Date</th>
                <th className="text-center px-4 py-3 font-medium">Responses</th>
                <th className="text-center px-4 py-3 font-medium w-12" />
              </tr>
            </thead>
            <tbody className="divide-y">
              {rfqs.map((rfq) => {
                const isExpanded = expandedId === rfq.id;
                const rfqResponses = responses[rfq.id] ?? [];
                const sorted = getSortedResponses(rfqResponses);

                return (
                  <RFQRow
                    key={rfq.id}
                    rfq={rfq}
                    isExpanded={isExpanded}
                    sortedResponses={sorted}
                    sortBy={sortBy}
                    onToggle={() => toggleExpand(rfq.id)}
                    onSortChange={setSortBy}
                    onSelectVendor={(resp) => handleSelectVendor(rfq, resp)}
                  />
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function RFQRow({
  rfq,
  isExpanded,
  sortedResponses,
  sortBy,
  onToggle,
  onSortChange,
  onSelectVendor,
}: {
  rfq: RFQ;
  isExpanded: boolean;
  sortedResponses: RFQResponseItem[];
  sortBy: SortKey;
  onToggle: () => void;
  onSortChange: (key: SortKey) => void;
  onSelectVendor: (resp: RFQResponseItem) => void;
}) {
  return (
    <>
      <tr
        className="hover:bg-muted/30 cursor-pointer"
        onClick={onToggle}
      >
        <td className="px-4 py-3 font-medium">{rfq.materialName}</td>
        <td className="px-4 py-3">
          {rfq.quantity} {rfq.unit}
        </td>
        <td className="px-4 py-3">
          <StatusBadge status={rfq.status} />
        </td>
        <td className="px-4 py-3 text-muted-foreground">
          {rfq.dueDate
            ? new Date(rfq.dueDate).toLocaleDateString('en-IN')
            : '—'}
        </td>
        <td className="px-4 py-3 text-center">{rfq._count.responses}</td>
        <td className="px-4 py-3 text-center">
          {isExpanded ? (
            <ChevronUp className="h-4 w-4 inline" />
          ) : (
            <ChevronDown className="h-4 w-4 inline" />
          )}
        </td>
      </tr>

      {isExpanded && (
        <tr>
          <td colSpan={6} className="bg-muted/20 px-4 py-4">
            {sortedResponses.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No vendor responses yet.
              </p>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">Sort by:</span>
                  <Button
                    size="sm"
                    variant={sortBy === 'rate' ? 'default' : 'outline'}
                    onClick={(e) => { e.stopPropagation(); onSortChange('rate'); }}
                  >
                    <ArrowUpDown className="mr-1 h-3 w-3" />Rate
                  </Button>
                  <Button
                    size="sm"
                    variant={sortBy === 'delivery' ? 'default' : 'outline'}
                    onClick={(e) => { e.stopPropagation(); onSortChange('delivery'); }}
                  >
                    <ArrowUpDown className="mr-1 h-3 w-3" />Delivery
                  </Button>
                </div>
                <div className="rounded-md border bg-card overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left px-3 py-2 font-medium">Vendor</th>
                        <th className="text-right px-3 py-2 font-medium">Quoted Rate</th>
                        <th className="text-right px-3 py-2 font-medium">Delivery (days)</th>
                        <th className="text-left px-3 py-2 font-medium">Remarks</th>
                        <th className="text-center px-3 py-2 font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {sortedResponses.map((resp, idx) => (
                        <tr
                          key={resp.id}
                          className={idx === 0 && sortBy === 'rate' ? 'bg-emerald-50 dark:bg-emerald-950/30' : ''}
                        >
                          <td className="px-3 py-2">
                            <div className="font-medium">{resp.vendor.name}</div>
                            {resp.vendor.companyName && (
                              <div className="text-xs text-muted-foreground">{resp.vendor.companyName}</div>
                            )}
                          </td>
                          <td className="px-3 py-2 text-right font-mono">
                            {formatINR(BigInt(resp.quotedRate))}
                          </td>
                          <td className="px-3 py-2 text-right">{resp.deliveryDays}</td>
                          <td className="px-3 py-2 text-muted-foreground max-w-[200px] truncate">
                            {resp.remarks ?? '—'}
                          </td>
                          <td className="px-3 py-2 text-center">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectVendor(resp);
                              }}
                            >
                              Select Vendor
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </td>
        </tr>
      )}
    </>
  );
}
