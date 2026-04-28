'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { useAuthStore } from '@/stores/auth-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatIST } from '@/utils/format-date';
import { FileText, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FileUpload } from '@/components/shared/file-upload';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { CreateDialog } from '@/components/shared/create-dialog';

const DOCUMENT_TYPE_OPTIONS = [
  { value: 'AGREEMENT', label: 'Agreement' },
  { value: 'SALE_DEED', label: 'Sale Deed' },
  { value: 'LEGAL_OPINION', label: 'Legal Opinion' },
  { value: 'NOC', label: 'No Objection Certificate' },
  { value: 'POSSESSION_LETTER', label: 'Possession Letter' },
  { value: 'ALLOTMENT_LETTER', label: 'Allotment Letter' },
  { value: 'PAN_CARD', label: 'PAN Card' },
  { value: 'AADHAAR', label: 'Aadhaar' },
  { value: 'ADDRESS_PROOF', label: 'Address Proof' },
  { value: 'BANK_STATEMENT', label: 'Bank Statement' },
  { value: 'INVOICE', label: 'Invoice' },
  { value: 'RECEIPT', label: 'Receipt' },
  { value: 'DRAWING', label: 'Drawing' },
  { value: 'OTHER', label: 'Other' },
];

interface LegalDocument {
  id: string;
  name: string;
  type: string;
  fileUrl: string | null;
  entityType: string | null;
  entityId: string | null;
  createdAt: string;
}

export default function LegalDocumentsPage() {
  const { currentProjectId } = useProjectStore();
  const userId = useAuthStore((s) => s.user?.id);

  const url = currentProjectId ? `/api/legal/documents?projectId=${currentProjectId}` : null;
  const { data: response, isLoading: loading, error: fetchError, mutate } = useSWRFetch<{ data: LegalDocument[] }>(url);
  const data = response?.data ?? [];
  const error = fetchError?.message ?? null;

  const createDocAction = currentProjectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Add Document</Button>}
      title="Add Document Reference"
      description="Register a legal document by URL (use Upload below for file uploads)"
      submitLabel="Add document"
      successMessage="Document added"
      endpoint="/api/legal/documents"
      onSuccess={() => mutate()}
      fields={[
        { name: 'name', label: 'Document Name', type: 'text', required: true, placeholder: 'e.g. Sale Deed Plot 12', span: 2 },
        { name: 'type', label: 'Type', type: 'select', required: true, options: DOCUMENT_TYPE_OPTIONS },
        { name: 'fileUrl', label: 'File URL', type: 'text', required: true, placeholder: 'https://…' },
        { name: 'entityType', label: 'Entity Type', type: 'text', placeholder: 'e.g. Project, Land Parcel' },
        { name: 'entityId', label: 'Entity ID', type: 'text', placeholder: 'cuid…' },
      ]}
      buildPayload={(form) => ({
        projectId: currentProjectId,
        uploadedById: userId,
        name: form.name.trim(),
        type: form.type,
        fileUrl: form.fileUrl.trim(),
        entityType: form.entityType || null,
        entityId: form.entityId || null,
      })}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Documents" description="Manage legal documents and agreements" />
        <EmptyState
          icon={<FileText className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view documents."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Documents" description="Manage legal documents and agreements" />
        <EmptyState
          icon={<FileText className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load documents"
          description={error}
          action={<Button onClick={() => mutate()}>Retry</Button>}
        />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader
          title="Documents"
          description="Manage legal documents and agreements"
          action={createDocAction}
        />
        <FileUpload
          category="LEGAL"
          projectId={currentProjectId}
          onUpload={() => { mutate(); }}
        />
        <EmptyState
          icon={<FileText className="h-8 w-8 text-muted-foreground" />}
          message="No documents uploaded"
          description="Upload title deeds, agreements, and other legal documents for your projects."
          action={createDocAction ?? undefined}
        />
      </div>
    );
  }

  const exportColumns = [
    { header: 'Name', accessor: 'name' },
    { header: 'Type', accessor: 'type' },
    { header: 'Entity', accessor: (r: LegalDocument) => r.entityType || '' },
    { header: 'Created', accessor: 'createdAt', format: 'date' },
  ] satisfies ExportColumn<LegalDocument>[];

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Documents"
        description="Manage legal documents and agreements"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={data} columns={exportColumns} filename="legal-documents" />
            {createDocAction}
          </div>
        }
      />

      <FileUpload
        category="LEGAL"
        projectId={currentProjectId}
        onUpload={() => { mutate(); }}
      />

      <div className="rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium">Name</th>
                <th className="px-4 py-3 text-left font-medium">Type</th>
                <th className="px-4 py-3 text-left font-medium">Entity</th>
                <th className="px-4 py-3 text-left font-medium">Created</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">
                    {d.fileUrl ? (
                      <a href={d.fileUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                        {d.name}
                      </a>
                    ) : d.name}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={d.type} /></td>
                  <td className="px-4 py-3">{d.entityType || '—'}</td>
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
