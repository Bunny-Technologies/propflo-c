'use client';

import { useEffect, useState, useCallback } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useProjectStore } from '@/stores/project-store';
import {
  Plus, Eye, UserPlus, ChevronDown, ChevronUp,
  QrCode, MessageCircle, X, ChevronLeft, ChevronRight,
  Package, Car,
} from 'lucide-react';

interface VisitorEntry {
  id: string;
  visitorName: string;
  visitorPhone: string | null;
  visitorCompany: string | null;
  purpose: string;
  status: string;
  preApproved: boolean;
  expectedAt: string | null;
  checkIn: string | null;
  checkOut: string | null;
  qrCode: string | null;
  vehicleNumber: string | null;
  deliveryProvider: string | null;
  cabProvider: string | null;
  remarks: string | null;
  createdAt: string;
  resident: { name: string; unit: { unitNumber: string } | null } | null;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const PURPOSES = ['GUEST', 'DELIVERY', 'SERVICE', 'CAB', 'FOOD_DELIVERY', 'COURIER', 'AGENT', 'OTHER'];
const DELIVERY_PROVIDERS = ['AMAZON', 'FLIPKART', 'SWIGGY', 'ZOMATO', 'DUNZO', 'BIGBASKET', 'BLINKIT', 'OTHER'];
const CAB_PROVIDERS = ['OLA', 'UBER', 'RAPIDO'];

function formatIST(dateStr: string | null): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

interface FormData {
  visitorName: string;
  visitorPhone: string;
  expectedAt: string;
  purpose: string;
  deliveryProvider: string;
  cabProvider: string;
  vehicleNumber: string;
}

const INITIAL_FORM: FormData = {
  visitorName: '',
  visitorPhone: '',
  expectedAt: '',
  purpose: 'GUEST',
  deliveryProvider: '',
  cabProvider: '',
  vehicleNumber: '',
};

export default function VisitorsPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const [visitors, setVisitors] = useState<VisitorEntry[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);

  const fetchVisitors = useCallback(async (page: number) => {
    if (!projectId) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({ projectId, page: String(page), limit: '20' });
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);

      const res = await fetch(`/api/community/visitors?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch');
      const json = await res.json() as { data: VisitorEntry[]; pagination: Pagination };
      setVisitors(json.data);
      setPagination(json.pagination);
    } catch {
      setVisitors([]);
    } finally {
      setLoading(false);
    }
  }, [projectId, search, statusFilter]);

  useEffect(() => {
    fetchVisitors(1);
  }, [fetchVisitors]);

  const handlePurposeChange = (newPurpose: string) => {
    setFormData(p => ({
      ...p,
      purpose: newPurpose,
      deliveryProvider: newPurpose === 'DELIVERY' ? p.deliveryProvider : '',
      cabProvider: newPurpose === 'CAB' ? p.cabProvider : '',
      vehicleNumber: newPurpose === 'CAB' ? p.vehicleNumber : '',
    }));
  };

  const handlePreApprove = async () => {
    if (!projectId || !formData.visitorName) return;
    setSubmitting(true);
    try {
      const body: Record<string, unknown> = {
        projectId,
        visitorName: formData.visitorName,
        visitorPhone: formData.visitorPhone || null,
        expectedAt: formData.expectedAt ? new Date(formData.expectedAt).toISOString() : null,
        purpose: formData.purpose,
        preApproved: true,
        status: 'EXPECTED',
      };

      if (formData.purpose === 'DELIVERY' && formData.deliveryProvider) {
        body.deliveryProvider = formData.deliveryProvider;
      }

      if (formData.purpose === 'CAB') {
        body.cabProvider = formData.cabProvider || null;
        body.vehicleNumber = formData.vehicleNumber || null;
      }

      const res = await fetch('/api/community/visitors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        setShowForm(false);
        setFormData(INITIAL_FORM);
        fetchVisitors(1);
      }
    } catch {
      // user sees no change
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsAppShare = (visitor: VisitorEntry) => {
    const message = `Visitor pass for ${visitor.visitorName}. Expected: ${formatIST(visitor.expectedAt)}. ID: ${visitor.id}`;
    const url = `https://wa.me/${visitor.visitorPhone?.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  if (loading && visitors.length === 0) return <PageSkeleton />;

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Visitors"
        description="Track visitor entries and approvals"
        action={
          <Button onClick={() => setShowForm(true)}>
            <UserPlus className="mr-2 h-4 w-4" />Pre-approve Visitor
          </Button>
        }
      />

      {/* Pre-approve form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-background rounded-xl border p-6 w-full max-w-md space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Pre-approve Visitor</h2>
              <Button variant="ghost" size="sm" onClick={() => setShowForm(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium mb-1 block">Visitor Name *</label>
                <Input
                  value={formData.visitorName}
                  onChange={(e) => setFormData((p) => ({ ...p, visitorName: e.target.value }))}
                  placeholder="Full name"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Phone</label>
                <Input
                  value={formData.visitorPhone}
                  onChange={(e) => setFormData((p) => ({ ...p, visitorPhone: e.target.value }))}
                  placeholder="+91XXXXXXXXXX"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Expected Date &amp; Time</label>
                <Input
                  type="datetime-local"
                  value={formData.expectedAt}
                  onChange={(e) => setFormData((p) => ({ ...p, expectedAt: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Purpose</label>
                <select
                  value={formData.purpose}
                  onChange={(e) => handlePurposeChange(e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  {PURPOSES.map((p) => <option key={p} value={p}>{p.replace(/_/g, ' ')}</option>)}
                </select>
              </div>

              {/* Delivery provider dropdown */}
              {formData.purpose === 'DELIVERY' && (
                <div>
                  <label className="text-sm font-medium mb-1 block">Delivery Provider</label>
                  <select
                    value={formData.deliveryProvider}
                    onChange={(e) => setFormData((p) => ({ ...p, deliveryProvider: e.target.value }))}
                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="">Select provider</option>
                    {DELIVERY_PROVIDERS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              )}

              {/* Cab fields */}
              {formData.purpose === 'CAB' && (
                <>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Cab Provider</label>
                    <select
                      value={formData.cabProvider}
                      onChange={(e) => setFormData((p) => ({ ...p, cabProvider: e.target.value }))}
                      className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="">Select provider</option>
                      {CAB_PROVIDERS.map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Vehicle Number</label>
                    <Input
                      value={formData.vehicleNumber}
                      onChange={(e) => setFormData((p) => ({ ...p, vehicleNumber: e.target.value }))}
                      placeholder="e.g. TS 09 AB 1234"
                    />
                  </div>
                  <div className="rounded-md bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 p-3 text-xs text-amber-700 dark:text-amber-300 flex items-start gap-2">
                    <Car className="h-4 w-4 mt-0.5 shrink-0" />
                    <span>Cab visitors are auto-approved with a 30-minute entry window.</span>
                  </div>
                </>
              )}
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button onClick={handlePreApprove} disabled={!formData.visitorName || submitting}>
                {submitting ? 'Creating…' : formData.purpose === 'CAB' ? 'Auto-approve' : 'Pre-approve'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative">
          <Eye className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search name or phone…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 w-56"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="EXPECTED">Expected</option>
          <option value="APPROVED">Approved</option>
          <option value="CHECKED_IN">Checked In</option>
          <option value="CHECKED_OUT">Checked Out</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {/* Table */}
      {visitors.length === 0 && !loading ? (
        <EmptyState
          icon={<Eye className="h-8 w-8 text-muted-foreground" />}
          message="No visitor records"
          description="Log visitor entries to maintain a secure record of community access."
        />
      ) : (
        <div className="rounded-lg border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-3 py-2 text-left font-medium text-muted-foreground w-8" />
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Visitor</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Phone</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Purpose</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Status</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Expected</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Check In</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visitors.map((v) => (
                <VisitorRow
                  key={v.id}
                  visitor={v}
                  expanded={expandedId === v.id}
                  onToggle={() => setExpandedId(expandedId === v.id ? null : v.id)}
                  onWhatsAppShare={handleWhatsAppShare}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            Showing {(pagination.page - 1) * pagination.limit + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
          </span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={pagination.page <= 1} onClick={() => fetchVisitors(pagination.page - 1)}>
              <ChevronLeft className="h-4 w-4" />Prev
            </Button>
            <Button variant="outline" size="sm" disabled={pagination.page >= pagination.totalPages} onClick={() => fetchVisitors(pagination.page + 1)}>
              Next<ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function PurposeLabel({ visitor }: { visitor: VisitorEntry }) {
  const label = visitor.purpose.replace(/_/g, ' ');

  if (visitor.purpose === 'DELIVERY') {
    return (
      <div className="flex items-center gap-1.5">
        <Package className="h-3.5 w-3.5 text-orange-500" />
        <span>{label}</span>
        {visitor.deliveryProvider && (
          <span className="text-xs text-muted-foreground">({visitor.deliveryProvider})</span>
        )}
      </div>
    );
  }

  if (visitor.purpose === 'CAB') {
    return (
      <div className="space-y-0.5">
        <div className="flex items-center gap-1.5">
          <Car className="h-3.5 w-3.5 text-blue-500" />
          <span>{label}</span>
          {visitor.cabProvider && (
            <span className="text-xs text-muted-foreground">({visitor.cabProvider})</span>
          )}
        </div>
        {visitor.status === 'APPROVED' && (
          <span className="inline-flex items-center rounded-full bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 text-[10px] font-medium">
            CAB — Auto Approved
          </span>
        )}
      </div>
    );
  }

  return <span>{label}</span>;
}

function VisitorRow({
  visitor,
  expanded,
  onToggle,
  onWhatsAppShare,
}: {
  visitor: VisitorEntry;
  expanded: boolean;
  onToggle: () => void;
  onWhatsAppShare: (v: VisitorEntry) => void;
}) {
  return (
    <>
      <tr className="border-b hover:bg-muted/30 cursor-pointer" onClick={onToggle}>
        <td className="px-3 py-2">
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </td>
        <td className="px-3 py-2">
          <div className="font-medium">{visitor.visitorName}</div>
          {visitor.preApproved && <span className="text-xs text-green-600 dark:text-green-400">Pre-approved</span>}
        </td>
        <td className="px-3 py-2 whitespace-nowrap">{visitor.visitorPhone ?? '—'}</td>
        <td className="px-3 py-2"><PurposeLabel visitor={visitor} /></td>
        <td className="px-3 py-2"><StatusBadge status={visitor.status} /></td>
        <td className="px-3 py-2 whitespace-nowrap">{formatIST(visitor.expectedAt)}</td>
        <td className="px-3 py-2 whitespace-nowrap">{formatIST(visitor.checkIn)}</td>
        <td className="px-3 py-2">
          <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
            {visitor.visitorPhone && (
              <Button variant="ghost" size="sm" title="Share via WhatsApp" onClick={() => onWhatsAppShare(visitor)}>
                <MessageCircle className="h-4 w-4 text-green-600" />
              </Button>
            )}
          </div>
        </td>
      </tr>
      {expanded && (
        <tr className="border-b bg-muted/10">
          <td colSpan={8} className="px-6 py-4">
            <div className="flex flex-wrap gap-8">
              {visitor.qrCode && (
                <div className="flex flex-col items-center gap-2">
                  <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                    <QrCode className="h-3.5 w-3.5" />Visitor QR Code
                  </span>
                  <img
                    src={visitor.qrCode}
                    alt={`QR code for ${visitor.visitorName}`}
                    className="w-32 h-32 rounded border"
                  />
                </div>
              )}

              <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                {visitor.visitorCompany && (
                  <>
                    <dt className="text-muted-foreground">Company</dt>
                    <dd>{visitor.visitorCompany}</dd>
                  </>
                )}
                {visitor.vehicleNumber && (
                  <>
                    <dt className="text-muted-foreground">Vehicle</dt>
                    <dd>{visitor.vehicleNumber}</dd>
                  </>
                )}
                {visitor.deliveryProvider && (
                  <>
                    <dt className="text-muted-foreground">Delivery Provider</dt>
                    <dd className="flex items-center gap-1.5">
                      <Package className="h-3.5 w-3.5 text-orange-500" />
                      {visitor.deliveryProvider}
                    </dd>
                  </>
                )}
                {visitor.cabProvider && (
                  <>
                    <dt className="text-muted-foreground">Cab Provider</dt>
                    <dd className="flex items-center gap-1.5">
                      <Car className="h-3.5 w-3.5 text-blue-500" />
                      {visitor.cabProvider}
                    </dd>
                  </>
                )}
                {visitor.resident && (
                  <>
                    <dt className="text-muted-foreground">Visiting</dt>
                    <dd>{visitor.resident.name}{visitor.resident.unit ? ` (${visitor.resident.unit.unitNumber})` : ''}</dd>
                  </>
                )}
                {visitor.checkOut && (
                  <>
                    <dt className="text-muted-foreground">Check Out</dt>
                    <dd>{formatIST(visitor.checkOut)}</dd>
                  </>
                )}
                {visitor.remarks && (
                  <>
                    <dt className="text-muted-foreground">Remarks</dt>
                    <dd>{visitor.remarks}</dd>
                  </>
                )}
              </dl>

              {visitor.visitorPhone && (
                <div className="flex flex-col gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onWhatsAppShare(visitor)}
                    className="text-green-600"
                  >
                    <MessageCircle className="mr-1 h-4 w-4" />Share via WhatsApp
                  </Button>
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
