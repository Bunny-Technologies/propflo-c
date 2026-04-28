'use client';

import { useState } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { CreateDialog } from '@/components/shared/create-dialog';
import { useProjectStore } from '@/stores/project-store';
import {
  Plus, AlertTriangle, ChevronDown, ChevronRight, ChevronLeft,
  Clock, MapPin, Image as ImageIcon, RefreshCw,
} from 'lucide-react';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';

interface Snag {
  id: string;
  projectId: string;
  unitId: string | null;
  towerName: string | null;
  floor: number | null;
  location: string;
  category: string;
  description: string;
  status: string;
  assignedTo: string | null;
  photoUrl: string | null;
  rectifiedPhotoUrl: string | null;
  identifiedDate: string;
  rectifiedDate: string | null;
  verifiedDate: string | null;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const SNAG_CATEGORIES = [
  'Plumbing', 'Electrical', 'Civil', 'Painting', 'Carpentry',
  'Waterproofing', 'Flooring', 'Hardware', 'Glass', 'Other',
];

const SNAG_STATUSES = ['IDENTIFIED', 'ASSIGNED', 'IN_PROGRESS', 'RECTIFIED', 'VERIFIED', 'CLOSED'];

function daysSince(dateStr: string): number {
  const diff = Date.now() - new Date(dateStr).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

const exportColumns = [
  { header: 'Location', accessor: 'location' },
  { header: 'Category', accessor: 'category' },
  { header: 'Description', accessor: 'description' },
  { header: 'Status', accessor: 'status' },
  { header: 'Tower', accessor: (r: Snag) => r.towerName || '' },
  { header: 'Floor', accessor: (r: Snag) => r.floor != null ? String(r.floor) : '' },
  { header: 'Assigned To', accessor: (r: Snag) => r.assignedTo || '' },
  { header: 'Identified Date', accessor: 'identifiedDate', format: 'date' },
  { header: 'Rectified Date', accessor: 'rectifiedDate', format: 'date' },
  { header: 'Verified Date', accessor: 'verifiedDate', format: 'date' },
] satisfies ExportColumn<Snag>[];

function AgingBadge({ days }: { days: number }) {
  let color = 'text-emerald-600 bg-emerald-50 border-emerald-200';
  if (days > 30) color = 'text-red-700 bg-red-50 border-red-200';
  else if (days > 14) color = 'text-amber-700 bg-amber-50 border-amber-200';
  else if (days > 7) color = 'text-yellow-700 bg-yellow-50 border-yellow-200';

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${color}`}>
      <Clock className="h-3 w-3" />
      {days}d
    </span>
  );
}

export default function HandoverSnagsPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const [filterStatus, setFilterStatus] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterTower, setFilterTower] = useState('');

  const snagsUrl = projectId ? (() => {
    const params = new URLSearchParams({ projectId, page: String(page), limit: '20' });
    if (filterStatus) params.set('status', filterStatus);
    if (filterCategory) params.set('category', filterCategory);
    if (filterTower) params.set('towerName', filterTower);
    return `/api/construction/snags?${params}`;
  })() : null;

  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<{ data: Snag[]; pagination: Pagination }>(snagsUrl);
  const snags = response?.data || [];
  const pagination = response?.pagination || { page: 1, limit: 20, total: 0, totalPages: 0 };

  const uniqueTowers = [...new Set(snags.map((s) => s.towerName).filter(Boolean))] as string[];

  const reportSnagAction = projectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Report Snag</Button>}
      title="Report a Snag"
      description="Capture a defect identified during inspection or handover"
      submitLabel="Report snag"
      successMessage="Snag reported"
      endpoint="/api/construction/snags"
      onSuccess={() => mutate()}
      size="lg"
      fields={[
        { name: 'location', label: 'Location', type: 'text', required: true, placeholder: 'e.g. Master bedroom — west wall', span: 2 },
        { name: 'category', label: 'Category', type: 'select', required: true, options: SNAG_CATEGORIES.map((c) => ({ value: c, label: c })) },
        { name: 'status', label: 'Status', type: 'select', defaultValue: 'IDENTIFIED', options: SNAG_STATUSES.map((s) => ({ value: s, label: s.replace(/_/g, ' ') })) },
        { name: 'towerName', label: 'Tower', type: 'text', placeholder: 'e.g. Tower A' },
        { name: 'floor', label: 'Floor', type: 'number', step: '1', placeholder: 'e.g. 3' },
        { name: 'unitId', label: 'Unit ID', type: 'text', placeholder: 'Optional cuid', span: 2 },
        { name: 'assignedTo', label: 'Assigned To', type: 'text', placeholder: 'Vendor or staff member', span: 2 },
        { name: 'description', label: 'Description', type: 'textarea', required: true, span: 2, rows: 3, placeholder: 'Describe the snag…' },
        { name: 'photoUrl', label: 'Photo URL', type: 'text', span: 2, placeholder: 'Optional uploaded image link' },
        { name: 'identifiedDate', label: 'Identified Date', type: 'date', defaultValue: new Date().toISOString().slice(0, 10) },
      ]}
      buildPayload={(form) => ({
        projectId,
        unitId: form.unitId.trim() || null,
        towerName: form.towerName.trim() || null,
        floor: form.floor ? parseInt(form.floor, 10) : null,
        location: form.location.trim(),
        category: form.category,
        description: form.description.trim(),
        status: form.status || 'IDENTIFIED',
        assignedTo: form.assignedTo.trim() || null,
        photoUrl: form.photoUrl.trim() || null,
        identifiedDate: form.identifiedDate || new Date().toISOString().slice(0, 10),
      })}
    />
  ) : null;

  if (!projectId) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to view snags."
        />
      </div>
    );
  }

  if (loading && snags.length === 0) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Handover Snags" description="Track and resolve snags reported during handover" action={reportSnagAction} />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load snags"
          description={error?.message || 'Failed to load snags'}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Handover Snags"
        description="Track and resolve snags reported during handover"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={snags} columns={exportColumns} filename="handover-snags" />
            {reportSnagAction}
          </div>
        }
      />

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          value={filterStatus}
          onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
        >
          <option value="">All Statuses</option>
          {SNAG_STATUSES.map((s) => (
            <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
          ))}
        </select>

        <select
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          value={filterCategory}
          onChange={(e) => { setFilterCategory(e.target.value); setPage(1); }}
        >
          <option value="">All Categories</option>
          {SNAG_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          value={filterTower}
          onChange={(e) => { setFilterTower(e.target.value); setPage(1); }}
        >
          <option value="">All Towers</option>
          {uniqueTowers.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {SNAG_STATUSES.map((status) => {
          const count = snags.filter((s) => s.status === status).length;
          return (
            <div key={status} className="rounded-lg border p-3 text-center">
              <p className="text-xs text-muted-foreground">{status.replace(/_/g, ' ')}</p>
              <p className="mt-1 text-xl font-semibold">{count}</p>
            </div>
          );
        })}
      </div>

      {/* Table */}
      {snags.length === 0 ? (
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-muted-foreground" />}
          message="No handover snags"
          description="Snags reported by buyers during handover inspections will appear here."
          action={reportSnagAction ?? undefined}
        />
      ) : (
        <div className="rounded-lg border">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="w-8 p-3" />
                  <th className="p-3 text-left font-medium">Location</th>
                  <th className="p-3 text-left font-medium">Category</th>
                  <th className="p-3 text-left font-medium">Tower / Floor</th>
                  <th className="p-3 text-left font-medium">Status</th>
                  <th className="p-3 text-left font-medium">Assigned To</th>
                  <th className="p-3 text-left font-medium">Aging</th>
                  <th className="p-3 text-left font-medium">Identified</th>
                </tr>
              </thead>
              <tbody>
                {snags.map((snag) => {
                  const isExpanded = expandedId === snag.id;
                  const aging = daysSince(snag.identifiedDate);
                  return (
                    <SnagRow
                      key={snag.id}
                      snag={snag}
                      isExpanded={isExpanded}
                      aging={aging}
                      onToggle={() => setExpandedId(isExpanded ? null : snag.id)}
                    />
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t px-4 py-3">
              <p className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} snags)
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage(pagination.page - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage(pagination.page + 1)}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SnagRow({
  snag,
  isExpanded,
  aging,
  onToggle,
}: {
  snag: Snag;
  isExpanded: boolean;
  aging: number;
  onToggle: () => void;
}) {
  const identifiedStr = new Date(snag.identifiedDate).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });

  return (
    <>
      <tr
        className="border-b cursor-pointer hover:bg-muted/30 transition-colors"
        onClick={onToggle}
      >
        <td className="p-3 text-center">
          {isExpanded
            ? <ChevronDown className="h-4 w-4 text-muted-foreground" />
            : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
        </td>
        <td className="p-3">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <span className="font-medium">{snag.location}</span>
          </div>
        </td>
        <td className="p-3">{snag.category}</td>
        <td className="p-3 text-muted-foreground">
          {[snag.towerName, snag.floor != null ? `Floor ${snag.floor}` : null].filter(Boolean).join(', ') || '—'}
        </td>
        <td className="p-3"><StatusBadge status={snag.status} /></td>
        <td className="p-3 text-muted-foreground">{snag.assignedTo || '—'}</td>
        <td className="p-3"><AgingBadge days={aging} /></td>
        <td className="p-3 text-muted-foreground">{identifiedStr}</td>
      </tr>

      {isExpanded && (
        <tr className="border-b bg-muted/10">
          <td colSpan={8} className="p-0">
            <div className="p-5 space-y-4">
              <div>
                <h4 className="text-sm font-medium mb-1">Description</h4>
                <p className="text-sm text-muted-foreground">{snag.description}</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Identified Date</p>
                  <p className="font-medium">{identifiedStr}</p>
                </div>
                {snag.rectifiedDate && (
                  <div>
                    <p className="text-muted-foreground">Rectified Date</p>
                    <p className="font-medium">
                      {new Date(snag.rectifiedDate).toLocaleDateString('en-IN', {
                        day: '2-digit', month: 'short', year: 'numeric',
                      })}
                    </p>
                  </div>
                )}
                {snag.verifiedDate && (
                  <div>
                    <p className="text-muted-foreground">Verified Date</p>
                    <p className="font-medium">
                      {new Date(snag.verifiedDate).toLocaleDateString('en-IN', {
                        day: '2-digit', month: 'short', year: 'numeric',
                      })}
                    </p>
                  </div>
                )}
                {snag.unitId && (
                  <div>
                    <p className="text-muted-foreground">Unit ID</p>
                    <p className="font-medium">{snag.unitId}</p>
                  </div>
                )}
              </div>

              {/* Before / After photos */}
              {(snag.photoUrl || snag.rectifiedPhotoUrl) && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {snag.photoUrl && (
                    <div className="rounded-lg border p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <ImageIcon className="h-4 w-4 text-muted-foreground" />
                        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Before (Identified)</span>
                      </div>
                      <img
                        src={snag.photoUrl}
                        alt="Snag identified"
                        className="rounded-md w-full max-h-64 object-cover"
                      />
                    </div>
                  )}
                  {snag.rectifiedPhotoUrl && (
                    <div className="rounded-lg border p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <ImageIcon className="h-4 w-4 text-muted-foreground" />
                        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">After (Rectified)</span>
                      </div>
                      <img
                        src={snag.rectifiedPhotoUrl}
                        alt="Snag rectified"
                        className="rounded-md w-full max-h-64 object-cover"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
