'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatIST } from '@/utils/format-date';
import { Shield, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';

interface DocumentFile {
  id: string;
  name: string;
  type: string;
  entityType: string | null;
  status: string | null;
  fileUrl: string | null;
  expiryDate: string | null;
  createdAt: string;
}

export default function CompliancePage() {
  const { currentProjectId } = useProjectStore();

  const url = currentProjectId ? `/api/legal/documents?projectId=${currentProjectId}&type=COMPLIANCE&limit=50` : null;
  const { data: response, isLoading: loading, error: fetchError, mutate } = useSWRFetch<{ data: DocumentFile[] }>(url);
  const data = response?.data ?? [];
  const error = fetchError?.message ?? null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Compliance" description="Monitor regulatory compliance status" />
        <EmptyState
          icon={<Shield className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view compliance items."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Compliance" description="Monitor regulatory compliance status" />
        <EmptyState
          icon={<Shield className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load compliance data"
          description={error}
          action={<Button onClick={() => mutate()}>Retry</Button>}
        />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Compliance" description="Monitor regulatory compliance status" />

        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-950">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-600" />
            <p className="text-sm font-medium text-blue-800 dark:text-blue-300">
              Compliance documents are tracked through the Legal Documents system. Upload documents with type &quot;COMPLIANCE&quot; to see them here.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { title: 'RERA Registration', desc: 'Real Estate Regulatory Authority registration and renewal tracking' },
            { title: 'Environmental Clearance', desc: 'Environmental impact assessment and clearance certificates' },
            { title: 'Building Permits', desc: 'Construction permits, occupancy certificates, and approvals' },
            { title: 'Fire Safety NOC', desc: 'Fire department no-objection certificates and safety compliance' },
            { title: 'Labour Compliance', desc: 'BOCW registration, labour welfare cess, and worker safety' },
            { title: 'GST Registration', desc: 'GST registration certificates and filing compliance status' },
          ].map((item) => (
            <div key={item.title} className="rounded-xl border bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <div className="flex items-start gap-3">
                <FileText className="h-5 w-5 shrink-0 text-gray-400 mt-0.5" />
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white">{item.title}</h4>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{item.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const exportColumns = [
    { header: 'Document', accessor: 'name' },
    { header: 'Type', accessor: 'type' },
    { header: 'Entity', accessor: (r: DocumentFile) => r.entityType || '' },
    { header: 'Status', accessor: (r: DocumentFile) => r.status || '' },
    { header: 'Expiry', accessor: 'expiryDate', format: 'date' },
    { header: 'Uploaded', accessor: 'createdAt', format: 'date' },
  ] satisfies ExportColumn<DocumentFile>[];

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Compliance"
        description="Monitor regulatory compliance status"
        action={<ExportButton data={data} columns={exportColumns} filename="compliance" />}
      />
      <div className="rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium">Document</th>
                <th className="px-4 py-3 text-left font-medium">Type</th>
                <th className="px-4 py-3 text-left font-medium">Entity</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-left font-medium">Expiry</th>
                <th className="px-4 py-3 text-left font-medium">Uploaded</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{d.name}</td>
                  <td className="px-4 py-3">{d.type.replace(/_/g, ' ')}</td>
                  <td className="px-4 py-3">{d.entityType || '—'}</td>
                  <td className="px-4 py-3">{d.status ? <StatusBadge status={d.status} /> : '—'}</td>
                  <td className="px-4 py-3">{formatIST(d.expiryDate)}</td>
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
