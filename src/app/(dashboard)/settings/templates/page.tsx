'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { useProjectStore } from '@/stores/project-store';
import { formatIST } from '@/utils/format-date';
import {
  FileText,
  ClipboardCheck,
  ChevronDown,
  ChevronRight,
  ListChecks,
} from 'lucide-react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';

interface TemplateItem {
  id: string;
  category: string;
  item: string;
  sortOrder: number;
}

interface InspectionTemplate {
  id: string;
  name: string;
  assetCategory: string;
  createdAt: string;
  updatedAt: string;
  items: TemplateItem[];
}

export default function TemplatesPage() {
  const currentProject = useProjectStore((s) => s.currentProject);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const { data: response, isLoading: loading, error: fetchError } = useSWRFetch<{ data: InspectionTemplate[] }>('/api/facilities/inspection-templates');
  const templates = response?.data ?? [];
  const error = fetchError?.message ?? null;

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Inspection Templates" description="Manage inspection checklists" />
        <EmptyState
          icon={<FileText className="h-8 w-8 text-muted-foreground" />}
          message="Unable to load templates"
          description={error}
        />
      </div>
    );
  }

  const categoryCounts = templates.reduce<Record<string, number>>((acc, t) => {
    acc[t.assetCategory] = (acc[t.assetCategory] || 0) + 1;
    return acc;
  }, {});
  const categories = Object.entries(categoryCounts).sort(([a], [b]) => a.localeCompare(b));

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Inspection Templates"
        description={
          currentProject
            ? `Checklist templates for asset inspections in ${currentProject.name}`
            : 'Manage inspection checklist templates'
        }
      />

      {templates.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck className="h-8 w-8 text-muted-foreground" />}
          message="No inspection templates"
          description="Create reusable inspection checklists for asset maintenance and audits."
        />
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border bg-card p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-950">
                  <FileText className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Templates</p>
                  <p className="text-2xl font-semibold">{templates.length}</p>
                </div>
              </div>
            </div>
            <div className="rounded-xl border bg-card p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-950">
                  <ListChecks className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Checklist Items</p>
                  <p className="text-2xl font-semibold">
                    {templates.reduce((sum, t) => sum + t.items.length, 0)}
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-xl border bg-card p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950">
                  <ClipboardCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Asset Categories</p>
                  <p className="text-2xl font-semibold">{categories.length}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Category badges */}
          {categories.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {categories.map(([cat, count]) => (
                <span
                  key={cat}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium bg-muted/50"
                >
                  {cat.replace(/_/g, ' ')}
                  <span className="text-muted-foreground">({count})</span>
                </span>
              ))}
            </div>
          )}

          {/* Template list */}
          <div className="space-y-3">
            {templates.map((template) => {
              const isExpanded = expandedIds.has(template.id);
              const itemsByCategory = template.items.reduce<Record<string, TemplateItem[]>>(
                (acc, item) => {
                  const cat = item.category || 'General';
                  if (!acc[cat]) acc[cat] = [];
                  acc[cat].push(item);
                  return acc;
                },
                {}
              );

              return (
                <div
                  key={template.id}
                  className="rounded-xl border bg-card overflow-hidden"
                >
                  <button
                    onClick={() => toggleExpand(template.id)}
                    className="flex w-full items-center gap-3 px-5 py-4 text-left hover:bg-muted/50 transition-colors"
                  >
                    {isExpanded ? (
                      <ChevronDown className="h-5 w-5 text-muted-foreground shrink-0" />
                    ) : (
                      <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <span className="font-semibold text-sm">{template.name}</span>
                      <div className="flex items-center gap-2 mt-1">
                        <StatusBadge status={template.assetCategory} />
                        <span className="text-xs text-muted-foreground">
                          {template.items.length} item{template.items.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0">
                      Updated {formatIST(template.updatedAt)}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="border-t px-5 py-4 space-y-4">
                      {Object.entries(itemsByCategory).map(([cat, items]) => (
                        <div key={cat}>
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                            {cat}
                          </p>
                          <div className="grid gap-1.5 sm:grid-cols-2">
                            {items.map((item) => (
                              <div
                                key={item.id}
                                className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm bg-muted/20"
                              >
                                <ClipboardCheck className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                                <span className="truncate">{item.item}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                      <p className="text-xs text-muted-foreground">
                        Created {formatIST(template.createdAt)}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
