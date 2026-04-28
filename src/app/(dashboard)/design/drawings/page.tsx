'use client';

import { useProjectStore } from '@/stores/project-store';
import { useAuthStore } from '@/stores/auth-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatIST } from '@/utils/format-date';
import { Ruler, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { CreateDialog } from '@/components/shared/create-dialog';

interface Drawing {
  id: string;
  title: string;
  category: string;
  status: string;
  version: number;
  fileUrl: string | null;
  createdAt: string;
}

export default function DrawingsPage() {
  const { currentProjectId } = useProjectStore();
  const userId = useAuthStore((s) => s.user?.id);

  const url = currentProjectId ? `/api/design/drawings?projectId=${currentProjectId}` : null;
  const { data: response, isLoading: loading, error: fetchError, mutate } = useSWRFetch<{ data: Drawing[] }>(url);
  const data = response?.data ?? [];
  const error = fetchError?.message ?? null;

  const createDrawingAction = currentProjectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Add Drawing</Button>}
      title="Upload Drawing"
      description="Register a new architectural, structural or MEP drawing"
      submitLabel="Create drawing"
      successMessage="Drawing uploaded"
      endpoint="/api/design/drawings"
      onSuccess={() => mutate()}
      fields={[
        { name: 'title', label: 'Title', type: 'text', required: true, span: 2, placeholder: 'e.g. Tower A — L5 Floor Plan' },
        { name: 'category', label: 'Category', type: 'select', required: true, options: [
          { value: 'Architectural', label: 'Architectural' },
          { value: 'Structural', label: 'Structural' },
          { value: 'MEP', label: 'MEP' },
          { value: 'Electrical', label: 'Electrical' },
          { value: 'Plumbing', label: 'Plumbing' },
          { value: 'HVAC', label: 'HVAC' },
          { value: 'Fire', label: 'Fire' },
          { value: 'Interior', label: 'Interior' },
          { value: 'Landscape', label: 'Landscape' },
          { value: 'Other', label: 'Other' },
        ] },
        { name: 'version', label: 'Version', type: 'number', defaultValue: 1, min: '1' },
        { name: 'fileUrl', label: 'File URL', type: 'text', required: true, span: 2, placeholder: 'https://…' },
        { name: 'description', label: 'Description', type: 'textarea', span: 2, rows: 2 },
        { name: 'status', label: 'Status', type: 'select', defaultValue: 'PENDING', options: [
          { value: 'PENDING', label: 'Pending' },
          { value: 'SUBMITTED', label: 'Submitted' },
          { value: 'IN_REVIEW', label: 'In Review' },
          { value: 'APPROVED', label: 'Approved' },
          { value: 'REJECTED', label: 'Rejected' },
          { value: 'EXPIRED', label: 'Expired' },
        ] },
      ]}
      buildPayload={(form) => ({
        projectId: currentProjectId,
        uploadedById: userId,
        title: form.title,
        category: form.category,
        fileUrl: form.fileUrl,
        version: form.version ? parseInt(form.version, 10) : 1,
        description: form.description || null,
        status: form.status || 'PENDING',
      })}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Drawings" description="Manage architectural and structural drawings" />
        <EmptyState
          icon={<Ruler className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view drawings."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Drawings" description="Manage architectural and structural drawings" action={createDrawingAction} />
        <EmptyState
          icon={<Ruler className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load drawings"
          description={error}
          action={<Button onClick={() => mutate()}>Retry</Button>}
        />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Drawings" description="Manage architectural and structural drawings" action={createDrawingAction} />
        <EmptyState
          icon={<Ruler className="h-8 w-8 text-muted-foreground" />}
          message="No drawings uploaded"
          description="Upload architectural, structural, and MEP drawings for your project."
          action={createDrawingAction ?? undefined}
        />
      </div>
    );
  }

  const exportColumns = [
    { header: 'Title', accessor: 'title' as const },
    { header: 'Category', accessor: 'category' as const },
    { header: 'Status', accessor: 'status' as const },
    { header: 'Version', accessor: 'version' as const, format: 'number' as const },
    { header: 'Created', accessor: 'createdAt' as const, format: 'date' as const },
  ] satisfies ExportColumn<Drawing>[];

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Drawings"
        description="Manage architectural and structural drawings"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={data} columns={exportColumns} filename="drawings" />
            {createDrawingAction}
          </div>
        }
      />
      <div className="rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium">Title</th>
                <th className="px-4 py-3 text-left font-medium">Category</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-center font-medium">Version</th>
                <th className="px-4 py-3 text-left font-medium">Created</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">
                    {d.fileUrl ? (
                      <a href={d.fileUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                        {d.title}
                      </a>
                    ) : d.title}
                  </td>
                  <td className="px-4 py-3">{d.category}</td>
                  <td className="px-4 py-3"><StatusBadge status={d.status} /></td>
                  <td className="px-4 py-3 text-center">v{d.version}</td>
                  <td className="px-4 py-3">{formatIST(d.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
