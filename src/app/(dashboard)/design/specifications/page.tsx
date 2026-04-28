'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { useProjectStore } from '@/stores/project-store';
import { PageHeader } from '@/components/shared/page-header';
import { formatINR } from '@/utils/format-currency';
import { FileText, Layers, ChevronDown, ChevronRight, Package, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { useSWRFetch } from '@/hooks/use-swr-fetch';

interface BOQItem {
  id: string;
  itemCode: string;
  description: string;
  category: string;
  unit: string;
  quantity: number;
  unitRate: string;
  totalAmount: string;
  specifications: string | null;
}

const exportCols: ExportColumn<BOQItem>[] = [
  { header: 'Code', accessor: 'itemCode' },
  { header: 'Description', accessor: 'description' },
  { header: 'Category', accessor: 'category' },
  { header: 'Unit', accessor: 'unit' },
  { header: 'Quantity', accessor: 'quantity', format: 'number' },
  { header: 'Rate', accessor: 'unitRate', format: 'currency' },
  { header: 'Amount', accessor: 'totalAmount', format: 'currency' },
  { header: 'Specifications', accessor: (r) => r.specifications || '' },
];

export default function SpecificationsPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const currentProject = useProjectStore((s) => s.currentProject);
  const [expandedCats, setExpandedCats] = useState<Set<string>>(new Set());
  const hasInitializedCats = useRef(false);

  const url = projectId ? `/api/design/boq?projectId=${projectId}&limit=200` : null;
  const { data: response, isLoading: loading, error: fetchError, mutate } = useSWRFetch<{ data: BOQItem[] }>(url);
  const items = useMemo(() => response?.data ?? [], [response]);

  useEffect(() => {
    if (!hasInitializedCats.current && items.length > 0) {
      setExpandedCats(new Set(items.map((i) => i.category)));
      hasInitializedCats.current = true;
    }
  }, [items]);

  const categories = [...new Set(items.map((i) => i.category))];
  const toggleCat = (cat: string) => {
    setExpandedCats((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat); else next.add(cat);
      return next;
    });
  };

  if (loading) return <PageSkeleton />;

  if (fetchError) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Material Specifications" description="BOQ specifications and material details" />
        <EmptyState
          icon={<FileText className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load specifications"
          description={fetchError.message}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Specifications & BOQ"
        description={`Material specifications and quantities${currentProject ? ` for ${currentProject.name}` : ''}`}
        action={<ExportButton data={items} columns={exportCols} filename="specifications" />}
      />

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 p-10 text-center dark:border-slate-700">
          <Layers className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm text-slate-500">No specifications found for this project</p>
        </div>
      ) : (
        <div className="space-y-3">
          {categories.map((cat) => {
            const catItems = items.filter((i) => i.category === cat);
            const catTotal = catItems.reduce((s, i) => s + Number(i.totalAmount || 0), 0);
            const expanded = expandedCats.has(cat);
            return (
              <div key={cat} className="rounded-xl border border-slate-200 bg-white overflow-hidden dark:border-slate-700 dark:bg-slate-800">
                <button
                  onClick={() => toggleCat(cat)}
                  className="flex w-full items-center justify-between px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-700/50"
                >
                  <div className="flex items-center gap-3">
                    {expanded ? <ChevronDown className="h-4 w-4 text-slate-400" /> : <ChevronRight className="h-4 w-4 text-slate-400" />}
                    <Package className="h-4 w-4 text-indigo-600" />
                    <span className="font-semibold text-slate-900 dark:text-white">{cat}</span>
                    <span className="text-xs text-slate-400">{catItems.length} items</span>
                  </div>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{formatINR(catTotal)}</span>
                </button>
                {expanded && (
                  <div className="border-t border-slate-100 dark:border-slate-700">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-50 dark:bg-slate-800/80">
                        <tr>
                          <th className="px-5 py-2 text-left font-medium text-slate-500 text-xs">Code</th>
                          <th className="px-5 py-2 text-left font-medium text-slate-500 text-xs">Description</th>
                          <th className="px-5 py-2 text-right font-medium text-slate-500 text-xs">Qty</th>
                          <th className="px-5 py-2 text-center font-medium text-slate-500 text-xs">Unit</th>
                          <th className="px-5 py-2 text-right font-medium text-slate-500 text-xs">Rate</th>
                          <th className="px-5 py-2 text-right font-medium text-slate-500 text-xs">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
                        {catItems.map((item) => (
                          <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30">
                            <td className="px-5 py-2.5 font-mono text-xs text-indigo-600">{item.itemCode}</td>
                            <td className="px-5 py-2.5">
                              <div className="text-slate-900 dark:text-white">{item.description}</div>
                              {item.specifications && <div className="text-xs text-slate-400 mt-0.5">{item.specifications}</div>}
                            </td>
                            <td className="px-5 py-2.5 text-right text-slate-700 dark:text-slate-300">{item.quantity.toLocaleString('en-IN')}</td>
                            <td className="px-5 py-2.5 text-center text-slate-500">{item.unit}</td>
                            <td className="px-5 py-2.5 text-right text-slate-700 dark:text-slate-300">{formatINR(Number(item.unitRate))}</td>
                            <td className="px-5 py-2.5 text-right font-medium text-slate-900 dark:text-white">{formatINR(Number(item.totalAmount))}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
