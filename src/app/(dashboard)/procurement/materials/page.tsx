'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Plus, Package, RefreshCw } from 'lucide-react';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { CreateDialog } from '@/components/shared/create-dialog';

const MATERIAL_UNIT_OPTIONS = [
  { value: 'units', label: 'Units' },
  { value: 'nos', label: 'Nos' },
  { value: 'kg', label: 'Kg' },
  { value: 'tonnes', label: 'Tonnes' },
  { value: 'bags', label: 'Bags' },
  { value: 'cum', label: 'Cubic Metre' },
  { value: 'cft', label: 'CFT' },
  { value: 'sqft', label: 'SqFt' },
  { value: 'sqm', label: 'SqM' },
  { value: 'rmt', label: 'RMT' },
  { value: 'litre', label: 'Litre' },
];

const materialExportColumns = [
  { header: 'Name', accessor: 'name' },
  { header: 'Category', accessor: 'category' },
  { header: 'HSN Code', accessor: (r) => r.hsnCode ?? '' },
  { header: 'Unit', accessor: 'unit' },
  { header: 'Status', accessor: (r) => (r.isActive ? 'Active' : 'Inactive') },
] satisfies ExportColumn<Material>[];

interface Material {
  id: string;
  name: string;
  category: string;
  hsnCode: string | null;
  unit: string;
  isActive: boolean;
}

interface MaterialsResponse {
  data: Material[];
  pagination?: { page: number; limit: number; total: number; totalPages: number };
}

export default function MaterialsPage() {
  const { currentProject } = useProjectStore();
  const orgId = currentProject?.orgId;

  const url = orgId ? `/api/procurement/materials?orgId=${orgId}&limit=50` : null;
  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<MaterialsResponse>(url);
  const materials = response?.data ?? [];

  const createMaterialAction = orgId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Add Material</Button>}
      title="Add Material"
      description="Create a new entry in the material catalogue"
      submitLabel="Create material"
      successMessage="Material added"
      endpoint="/api/procurement/materials"
      onSuccess={() => mutate()}
      fields={[
        { name: 'name', label: 'Material Name', type: 'text', required: true, placeholder: 'e.g. OPC 53 Grade Cement', span: 2 },
        { name: 'category', label: 'Category', type: 'text', required: true, placeholder: 'e.g. Cement, Steel, Aggregates' },
        { name: 'unit', label: 'Unit of Measure', type: 'select', required: true, options: MATERIAL_UNIT_OPTIONS },
        { name: 'hsnCode', label: 'HSN Code', type: 'text', placeholder: 'e.g. 2523' },
        { name: 'reorderLevel', label: 'Reorder Level', type: 'number', step: 'any', helperText: 'Trigger replenishment below this stock' },
        { name: 'minOrderQty', label: 'Min Order Qty', type: 'number', step: 'any', helperText: 'Minimum order quantity per PO' },
      ]}
      buildPayload={(form) => ({
        orgId,
        name: form.name,
        category: form.category,
        unit: form.unit,
        hsnCode: form.hsnCode || null,
        reorderLevel: form.reorderLevel ? parseFloat(form.reorderLevel) : null,
        minOrderQty: form.minOrderQty ? parseFloat(form.minOrderQty) : null,
      })}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!orgId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Materials" description="Manage material master and catalogue" />
        <EmptyState
          icon={<Package className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view materials."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Materials" description="Manage material master and catalogue" />
        <EmptyState
          icon={<Package className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load materials"
          description={error.message}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Materials"
        description="Manage material master and catalogue"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={materials} columns={materialExportColumns} filename="materials" />
            {createMaterialAction}
          </div>
        }
      />
      {materials.length === 0 ? (
        <EmptyState
          icon={<Package className="h-8 w-8 text-muted-foreground" />}
          message="No materials added"
          description="Build your material catalogue to streamline procurement and inventory."
          action={createMaterialAction ?? undefined}
        />
      ) : (
        <div className="rounded-lg border">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50 border-b">
                <th className="text-left p-3 font-medium">Name</th>
                <th className="text-left p-3 font-medium">Category</th>
                <th className="text-left p-3 font-medium">HSN Code</th>
                <th className="text-left p-3 font-medium">Unit</th>
                <th className="text-left p-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {materials.map((m) => (
                <tr key={m.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="p-3 font-medium">{m.name}</td>
                  <td className="p-3">{m.category}</td>
                  <td className="p-3">{m.hsnCode ?? '—'}</td>
                  <td className="p-3">{m.unit}</td>
                  <td className="p-3">
                    <StatusBadge status={m.isActive ? 'ACTIVE' : 'DECOMMISSIONED'} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
