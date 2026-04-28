'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatIST } from '@/utils/format-date';
import { AlertTriangle, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { CreateDialog } from '@/components/shared/create-dialog';

interface Snag {
  id: string;
  location: string;
  category: string;
  description: string;
  status: string;
  towerName: string | null;
  floor: number | null;
  assignedTo: string | null;
  identifiedDate: string;
  rectifiedDate: string | null;
  verifiedDate: string | null;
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

export default function SnagListPage() {
  const { currentProjectId } = useProjectStore();

  const snagsUrl = currentProjectId ? `/api/construction/snags?projectId=${currentProjectId}&limit=50` : null;
  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<{ data: Snag[] }>(snagsUrl);
  const data = response?.data ?? [];

  const createSnagAction = currentProjectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Add Snag</Button>}
      title="Report Snag"
      description="Capture a defect or issue identified on site"
      submitLabel="Create snag"
      successMessage="Snag reported"
      endpoint="/api/construction/snags"
      onSuccess={() => mutate()}
      fields={[
        { name: 'location', label: 'Location', type: 'text', required: true, placeholder: 'e.g. Tower A, Flat 502', span: 2 },
        { name: 'category', label: 'Category', type: 'select', required: true, options: [
          { value: 'Tile', label: 'Tile' },
          { value: 'Paint', label: 'Paint' },
          { value: 'Door', label: 'Door' },
          { value: 'AC', label: 'AC' },
          { value: 'Plumbing', label: 'Plumbing' },
          { value: 'Electrical', label: 'Electrical' },
          { value: 'Other', label: 'Other' },
        ] },
        { name: 'status', label: 'Status', type: 'select', defaultValue: 'IDENTIFIED', options: [
          { value: 'IDENTIFIED', label: 'Identified' },
          { value: 'ASSIGNED', label: 'Assigned' },
          { value: 'IN_PROGRESS', label: 'In Progress' },
          { value: 'RECTIFIED', label: 'Rectified' },
          { value: 'VERIFIED', label: 'Verified' },
          { value: 'CLOSED', label: 'Closed' },
        ] },
        { name: 'description', label: 'Description', type: 'textarea', required: true, span: 2, rows: 3 },
        { name: 'towerName', label: 'Tower', type: 'text', placeholder: 'Tower A' },
        { name: 'floor', label: 'Floor', type: 'number' },
        { name: 'assignedTo', label: 'Assigned To', type: 'text', placeholder: 'Contractor or person' },
        { name: 'identifiedDate', label: 'Identified Date', type: 'date' },
      ]}
      buildPayload={(form) => ({
        projectId: currentProjectId,
        location: form.location,
        category: form.category,
        description: form.description,
        status: form.status || 'IDENTIFIED',
        towerName: form.towerName || null,
        floor: form.floor ? parseInt(form.floor, 10) : null,
        assignedTo: form.assignedTo || null,
        identifiedDate: form.identifiedDate || null,
      })}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Snag List" description="Track construction snags and defects" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view snags."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Snag List" description="Track construction snags and defects" action={createSnagAction} />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load snags"
          description={error?.message || 'Failed to load snags'}
          action={<Button onClick={() => mutate()}>Retry</Button>}
        />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Snag List" description="Track construction snags and defects" action={createSnagAction} />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-muted-foreground" />}
          message="No snags reported"
          description="Report construction snags to track and resolve defects before handover."
          action={createSnagAction ?? undefined}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Snag List"
        description="Track construction snags and defects"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={data} columns={exportColumns} filename="snags" />
            {createSnagAction}
          </div>
        }
      />
      <div className="rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium">Location</th>
                <th className="px-4 py-3 text-left font-medium">Category</th>
                <th className="px-4 py-3 text-left font-medium">Description</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-left font-medium">Tower / Floor</th>
                <th className="px-4 py-3 text-left font-medium">Identified</th>
                <th className="px-4 py-3 text-left font-medium">Rectified</th>
              </tr>
            </thead>
            <tbody>
              {data.map((s) => (
                <tr key={s.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{s.location}</td>
                  <td className="px-4 py-3">{s.category.replace(/_/g, ' ')}</td>
                  <td className="px-4 py-3 max-w-[250px] truncate">{s.description}</td>
                  <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                  <td className="px-4 py-3">
                    {s.towerName || '—'}{s.floor != null ? ` / F${s.floor}` : ''}
                  </td>
                  <td className="px-4 py-3">{formatIST(s.identifiedDate)}</td>
                  <td className="px-4 py-3">{formatIST(s.rectifiedDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
