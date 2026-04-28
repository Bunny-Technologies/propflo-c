'use client';

import { useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/shared/page-header';
import { formatINR } from '@/utils/format-currency';
import { formatIST } from '@/utils/format-date';
import {
  ENTITY_CONFIGS,
  ENTITY_NAMES,
  getNumericFields,
  type EntityName,
  type ReportFilter,
  type ReportAggregate,
  type ReportSort,
  type FilterOperator,
  type FieldConfig,
} from '@/lib/report-entities';
import {
  ChevronRight,
  ChevronLeft,
  Download,
  Save,
  Play,
  Plus,
  Trash2,
  FileText,
  CheckSquare,
  Filter,
  Group,
  Calculator,
  ArrowUpDown,
  Eye,
  Loader2,
} from 'lucide-react';

const STEPS = [
  { label: 'Entity', icon: FileText },
  { label: 'Columns', icon: CheckSquare },
  { label: 'Filters', icon: Filter },
  { label: 'Group By', icon: Group },
  { label: 'Aggregates', icon: Calculator },
  { label: 'Sort', icon: ArrowUpDown },
  { label: 'Preview', icon: Eye },
] as const;

const OPERATORS: { value: FilterOperator; label: string }[] = [
  { value: 'equals', label: 'Equals' },
  { value: 'contains', label: 'Contains' },
  { value: 'gt', label: 'Greater than' },
  { value: 'lt', label: 'Less than' },
  { value: 'between', label: 'Between' },
];

interface PreviewRow {
  [key: string]: unknown;
}

interface GroupedRow {
  _count: number;
  _sum?: Record<string, unknown>;
  _avg?: Record<string, unknown>;
  [key: string]: unknown;
}

function formatCellValue(value: unknown, fieldConfig: FieldConfig | undefined): string {
  if (value === null || value === undefined) return '—';
  if (fieldConfig?.isMoney) return formatINR(Number(value));
  if (fieldConfig?.type === 'date') return formatIST(value as string);
  if (fieldConfig?.type === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
}

function generateCSV(data: PreviewRow[], columns: string[]): string {
  const header = columns.join(',');
  const rows = data.map((row) =>
    columns
      .map((col) => {
        const val = row[col];
        if (val === null || val === undefined) return '';
        const s = String(val);
        return s.includes(',') || s.includes('"') || s.includes('\n')
          ? `"${s.replace(/"/g, '""')}"`
          : s;
      })
      .join(',')
  );
  return [header, ...rows].join('\n');
}

function downloadCSV(csv: string, filename: string) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function openPDFPreview(
  data: PreviewRow[],
  columns: string[],
  entity: EntityName,
  fieldConfigs: Record<string, FieldConfig>
) {
  const labels = columns.map((c) => fieldConfigs[c]?.label || c);
  const html = `<!DOCTYPE html>
<html><head><title>Report - ${entity}</title>
<style>
  body { font-family: Arial, sans-serif; padding: 24px; }
  h1 { font-size: 18px; margin-bottom: 16px; }
  table { border-collapse: collapse; width: 100%; font-size: 12px; }
  th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
  th { background: #f5f5f5; font-weight: 600; }
  tr:nth-child(even) { background: #fafafa; }
  @media print { body { padding: 0; } }
</style></head>
<body>
<h1>${entity} Report</h1>
<table>
  <thead><tr>${labels.map((l) => `<th>${l}</th>`).join('')}</tr></thead>
  <tbody>${data
    .map(
      (row) =>
        `<tr>${columns
          .map(
            (col) =>
              `<td>${formatCellValue(row[col], fieldConfigs[col])}</td>`
          )
          .join('')}</tr>`
    )
    .join('')}</tbody>
</table>
<script>window.print();</script>
</body></html>`;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}

export default function ReportBuilderPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [step, setStep] = useState(0);
  const [entity, setEntity] = useState<EntityName | ''>(() => {
    const e = searchParams.get('entity');
    return e && ENTITY_NAMES.includes(e as EntityName) ? (e as EntityName) : '';
  });
  const [columns, setColumns] = useState<string[]>(() => {
    const c = searchParams.get('columns');
    return c ? c.split(',') : [];
  });
  const [filters, setFilters] = useState<ReportFilter[]>(() => {
    const f = searchParams.get('filters');
    if (f) {
      try { return JSON.parse(decodeURIComponent(f)); } catch { return []; }
    }
    return [];
  });
  const [groupBy, setGroupBy] = useState<string>(
    searchParams.get('groupBy') || ''
  );
  const [aggregates, setAggregates] = useState<ReportAggregate[]>(() => {
    const a = searchParams.get('aggregates');
    if (a) {
      try { return JSON.parse(decodeURIComponent(a)); } catch { return []; }
    }
    return [];
  });
  const [sort, setSort] = useState<ReportSort>(() => {
    const sf = searchParams.get('sortField');
    const sd = searchParams.get('sortDirection');
    return { field: sf || '', direction: (sd as 'ASC' | 'DESC') || 'ASC' };
  });

  const [previewData, setPreviewData] = useState<PreviewRow[]>([]);
  const [isGrouped, setIsGrouped] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [reportName, setReportName] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState('');

  const entityConfig = entity ? ENTITY_CONFIGS[entity] : null;
  const fields = entityConfig?.fields || {};
  const numericFields = entity ? getNumericFields(entity) : [];

  const fetchPreview = useCallback(async () => {
    if (!entity || columns.length === 0) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/reports/builder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity,
          columns,
          filters: filters.filter((f) => f.field && f.value),
          groupBy: groupBy || undefined,
          aggregates: aggregates.filter((a) => a.field && a.function),
          sort: sort.field ? sort : undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Failed to fetch preview');
        toast.error('Failed to fetch report preview');
        return;
      }
      setPreviewData(json.data || []);
      setIsGrouped(json.grouped || false);
      toast.success('Report preview loaded');
    } catch {
      setError('Network error');
      toast.error('Failed to fetch report preview');
    } finally {
      setLoading(false);
    }
  }, [entity, columns, filters, groupBy, aggregates, sort]);

  const handleSave = async () => {
    if (!reportName.trim() || !entity) return;
    setSaving(true);
    setSaveSuccess(false);
    try {
      const res = await fetch('/api/reports/saved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: reportName.trim(),
          entity,
          columns,
          filters: filters.filter((f) => f.field && f.value),
          groupBy: groupBy || undefined,
          aggregates: aggregates.filter((a) => a.field && a.function),
          sort: sort.field ? sort : undefined,
        }),
      });
      if (res.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        toast.success('Report saved');
      }
    } catch {
      setError('Failed to save report');
      toast.error('Failed to save report');
    } finally {
      setSaving(false);
    }
  };

  const handleExportCSV = () => {
    if (previewData.length === 0) return;
    const csvColumns = isGrouped
      ? Object.keys(previewData[0])
      : columns;
    const csv = generateCSV(previewData, csvColumns);
    downloadCSV(csv, `${entity || 'report'}-${Date.now()}.csv`);
  };

  const handleExportPDF = () => {
    if (previewData.length === 0 || !entity) return;
    if (isGrouped) {
      const groupedCols = Object.keys(previewData[0]);
      const labelMap: Record<string, FieldConfig> = {};
      for (const c of groupedCols) {
        labelMap[c] = { label: c, type: 'string' };
      }
      openPDFPreview(previewData, groupedCols, entity, labelMap);
    } else {
      openPDFPreview(previewData, columns, entity, fields);
    }
  };

  const toggleColumn = (col: string) => {
    setColumns((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col]
    );
  };

  const addFilter = () => {
    setFilters((prev) => [
      ...prev,
      { field: '', operator: 'equals' as FilterOperator, value: '' },
    ]);
  };

  const updateFilter = (
    index: number,
    key: keyof ReportFilter,
    value: string
  ) => {
    setFilters((prev) =>
      prev.map((f, i) => (i === index ? { ...f, [key]: value } : f))
    );
  };

  const removeFilter = (index: number) => {
    setFilters((prev) => prev.filter((_, i) => i !== index));
  };

  const addAggregate = () => {
    setAggregates((prev) => [...prev, { field: '', function: 'count' }]);
  };

  const updateAggregate = (
    index: number,
    key: keyof ReportAggregate,
    value: string
  ) => {
    setAggregates((prev) =>
      prev.map((a, i) =>
        i === index ? { ...a, [key]: value } : a
      )
    );
  };

  const removeAggregate = (index: number) => {
    setAggregates((prev) => prev.filter((_, i) => i !== index));
  };

  const canProceed = (): boolean => {
    switch (step) {
      case 0:
        return entity !== '';
      case 1:
        return columns.length > 0;
      default:
        return true;
    }
  };

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <div className="space-y-4">
            <h2 className="text-lg font-medium">Select Entity</h2>
            <p className="text-sm text-muted-foreground">
              Choose the data source for your report
            </p>
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
              {ENTITY_NAMES.map((e) => (
                <button
                  key={e}
                  onClick={() => {
                    if (entity !== e) {
                      setColumns([]);
                      setFilters([]);
                      setGroupBy('');
                      setAggregates([]);
                      setSort({ field: '', direction: 'ASC' });
                      setPreviewData([]);
                    }
                    setEntity(e);
                  }}
                  className={`rounded-lg border p-4 text-left transition-all hover:border-blue-300 hover:shadow-sm ${
                    entity === e
                      ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500 dark:bg-blue-950'
                      : 'border-gray-200 dark:border-zinc-700'
                  }`}
                >
                  <div className="font-medium">{ENTITY_CONFIGS[e].label}</div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {Object.keys(ENTITY_CONFIGS[e].fields).length} fields
                  </div>
                </button>
              ))}
            </div>
          </div>
        );

      case 1:
        return (
          <div className="space-y-4">
            <h2 className="text-lg font-medium">Select Columns</h2>
            <p className="text-sm text-muted-foreground">
              Choose which fields to include in your report
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setColumns(Object.keys(fields))
                }
              >
                Select All
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setColumns([])}
              >
                Clear All
              </Button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
              {Object.entries(fields).map(([key, config]) => (
                <label
                  key={key}
                  className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={columns.includes(key)}
                    onChange={() => toggleColumn(key)}
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  <div>
                    <div className="text-sm font-medium">{config.label}</div>
                    <div className="text-xs text-muted-foreground capitalize">
                      {config.type}
                      {config.isMoney ? ' (₹)' : ''}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-medium">Add Filters</h2>
                <p className="text-sm text-muted-foreground">
                  Narrow down your results (optional)
                </p>
              </div>
              <Button size="sm" onClick={addFilter}>
                <Plus className="mr-1 h-4 w-4" />
                Add Filter
              </Button>
            </div>
            {filters.length === 0 ? (
              <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                No filters added. Click &quot;Add Filter&quot; to narrow results.
              </div>
            ) : (
              <div className="space-y-3">
                {filters.map((filter, i) => {
                  const filterFieldConfig = filter.field
                    ? fields[filter.field]
                    : undefined;
                  return (
                    <div
                      key={i}
                      className="flex flex-wrap items-end gap-2 rounded-lg border p-3"
                    >
                      <div className="flex-1 min-w-[140px]">
                        <label className="text-xs font-medium text-muted-foreground">
                          Field
                        </label>
                        <select
                          value={filter.field}
                          onChange={(e) =>
                            updateFilter(i, 'field', e.target.value)
                          }
                          className="mt-1 w-full rounded-md border bg-white px-3 py-2 text-sm dark:bg-zinc-900"
                        >
                          <option value="">Select field</option>
                          {Object.entries(fields).map(([key, cfg]) => (
                            <option key={key} value={key}>
                              {cfg.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex-1 min-w-[120px]">
                        <label className="text-xs font-medium text-muted-foreground">
                          Operator
                        </label>
                        <select
                          value={filter.operator}
                          onChange={(e) =>
                            updateFilter(i, 'operator', e.target.value)
                          }
                          className="mt-1 w-full rounded-md border bg-white px-3 py-2 text-sm dark:bg-zinc-900"
                        >
                          {OPERATORS.filter((op) => {
                            if (!filterFieldConfig) return true;
                            if (
                              filterFieldConfig.type === 'enum' ||
                              filterFieldConfig.type === 'boolean'
                            )
                              return op.value === 'equals';
                            if (filterFieldConfig.type === 'string')
                              return (
                                op.value === 'equals' ||
                                op.value === 'contains'
                              );
                            return true;
                          }).map((op) => (
                            <option key={op.value} value={op.value}>
                              {op.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex-1 min-w-[140px]">
                        <label className="text-xs font-medium text-muted-foreground">
                          Value
                        </label>
                        {filterFieldConfig?.type === 'enum' ? (
                          <select
                            value={filter.value}
                            onChange={(e) =>
                              updateFilter(i, 'value', e.target.value)
                            }
                            className="mt-1 w-full rounded-md border bg-white px-3 py-2 text-sm dark:bg-zinc-900"
                          >
                            <option value="">Select value</option>
                            {filterFieldConfig.enumValues?.map((v) => (
                              <option key={v} value={v}>
                                {v.replace(/_/g, ' ')}
                              </option>
                            ))}
                          </select>
                        ) : filterFieldConfig?.type === 'boolean' ? (
                          <select
                            value={filter.value}
                            onChange={(e) =>
                              updateFilter(i, 'value', e.target.value)
                            }
                            className="mt-1 w-full rounded-md border bg-white px-3 py-2 text-sm dark:bg-zinc-900"
                          >
                            <option value="">Select</option>
                            <option value="true">Yes</option>
                            <option value="false">No</option>
                          </select>
                        ) : filterFieldConfig?.type === 'date' ? (
                          <Input
                            type="date"
                            value={filter.value}
                            onChange={(e) =>
                              updateFilter(i, 'value', e.target.value)
                            }
                            className="mt-1"
                          />
                        ) : (
                          <Input
                            type={
                              filterFieldConfig?.type === 'number'
                                ? 'number'
                                : 'text'
                            }
                            value={filter.value}
                            onChange={(e) =>
                              updateFilter(i, 'value', e.target.value)
                            }
                            placeholder="Enter value"
                            className="mt-1"
                          />
                        )}
                      </div>
                      {filter.operator === 'between' && (
                        <div className="flex-1 min-w-[140px]">
                          <label className="text-xs font-medium text-muted-foreground">
                            To
                          </label>
                          {filterFieldConfig?.type === 'date' ? (
                            <Input
                              type="date"
                              value={filter.valueTo || ''}
                              onChange={(e) =>
                                updateFilter(i, 'valueTo', e.target.value)
                              }
                              className="mt-1"
                            />
                          ) : (
                            <Input
                              type="number"
                              value={filter.valueTo || ''}
                              onChange={(e) =>
                                updateFilter(i, 'valueTo', e.target.value)
                              }
                              placeholder="To value"
                              className="mt-1"
                            />
                          )}
                        </div>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeFilter(i)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <h2 className="text-lg font-medium">Group By (Optional)</h2>
            <p className="text-sm text-muted-foreground">
              Group results by a field to see aggregated data
            </p>
            <select
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value)}
              className="w-full max-w-sm rounded-md border bg-white px-3 py-2 text-sm dark:bg-zinc-900"
            >
              <option value="">No grouping</option>
              {Object.entries(fields)
                .filter(
                  ([, cfg]) =>
                    cfg.type === 'enum' || cfg.type === 'string'
                )
                .map(([key, cfg]) => (
                  <option key={key} value={key}>
                    {cfg.label}
                  </option>
                ))}
            </select>
            {groupBy && (
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-300">
                Results will be grouped by{' '}
                <strong>{fields[groupBy]?.label}</strong>. You can add
                aggregates in the next step.
              </div>
            )}
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-medium">
                  Aggregates (Optional)
                </h2>
                <p className="text-sm text-muted-foreground">
                  Add sum, average, or count on numeric fields
                </p>
              </div>
              {numericFields.length > 0 && (
                <Button size="sm" onClick={addAggregate}>
                  <Plus className="mr-1 h-4 w-4" />
                  Add Aggregate
                </Button>
              )}
            </div>
            {numericFields.length === 0 ? (
              <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                No numeric fields available for this entity.
              </div>
            ) : aggregates.length === 0 ? (
              <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                No aggregates added. Click &quot;Add Aggregate&quot; to compute
                summaries.
              </div>
            ) : (
              <div className="space-y-3">
                {aggregates.map((agg, i) => (
                  <div
                    key={i}
                    className="flex items-end gap-3 rounded-lg border p-3"
                  >
                    <div className="flex-1">
                      <label className="text-xs font-medium text-muted-foreground">
                        Function
                      </label>
                      <select
                        value={agg.function}
                        onChange={(e) =>
                          updateAggregate(i, 'function', e.target.value)
                        }
                        className="mt-1 w-full rounded-md border bg-white px-3 py-2 text-sm dark:bg-zinc-900"
                      >
                        <option value="count">Count</option>
                        <option value="sum">Sum</option>
                        <option value="average">Average</option>
                      </select>
                    </div>
                    <div className="flex-1">
                      <label className="text-xs font-medium text-muted-foreground">
                        Field
                      </label>
                      <select
                        value={agg.field}
                        onChange={(e) =>
                          updateAggregate(i, 'field', e.target.value)
                        }
                        className="mt-1 w-full rounded-md border bg-white px-3 py-2 text-sm dark:bg-zinc-900"
                      >
                        <option value="">Select field</option>
                        {numericFields.map((nf) => (
                          <option key={nf} value={nf}>
                            {fields[nf]?.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeAggregate(i)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 5:
        return (
          <div className="space-y-4">
            <h2 className="text-lg font-medium">Sort</h2>
            <p className="text-sm text-muted-foreground">
              Choose how to order the results
            </p>
            <div className="flex gap-3 max-w-lg">
              <div className="flex-1">
                <label className="text-xs font-medium text-muted-foreground">
                  Sort by
                </label>
                <select
                  value={sort.field}
                  onChange={(e) =>
                    setSort((prev) => ({ ...prev, field: e.target.value }))
                  }
                  className="mt-1 w-full rounded-md border bg-white px-3 py-2 text-sm dark:bg-zinc-900"
                >
                  <option value="">Default order</option>
                  {columns.map((col) => (
                    <option key={col} value={col}>
                      {fields[col]?.label || col}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <label className="text-xs font-medium text-muted-foreground">
                  Direction
                </label>
                <select
                  value={sort.direction}
                  onChange={(e) =>
                    setSort((prev) => ({
                      ...prev,
                      direction: e.target.value as 'ASC' | 'DESC',
                    }))
                  }
                  className="mt-1 w-full rounded-md border bg-white px-3 py-2 text-sm dark:bg-zinc-900"
                >
                  <option value="ASC">Ascending (A → Z, Low → High)</option>
                  <option value="DESC">
                    Descending (Z → A, High → Low)
                  </option>
                </select>
              </div>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-medium">Preview</h2>
                <p className="text-sm text-muted-foreground">
                  First 20 rows of your report
                </p>
              </div>
              <div className="flex gap-2">
                <Button onClick={fetchPreview} disabled={loading}>
                  {loading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Play className="mr-2 h-4 w-4" />
                  )}
                  Run Query
                </Button>
                <Button
                  variant="outline"
                  onClick={handleExportCSV}
                  disabled={previewData.length === 0}
                >
                  <Download className="mr-2 h-4 w-4" />
                  CSV
                </Button>
                <Button
                  variant="outline"
                  onClick={handleExportPDF}
                  disabled={previewData.length === 0}
                >
                  <FileText className="mr-2 h-4 w-4" />
                  PDF
                </Button>
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
                {error}
              </div>
            )}

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : previewData.length === 0 ? (
              <div className="rounded-lg border border-dashed p-12 text-center text-sm text-muted-foreground">
                Click &quot;Run Query&quot; to see a preview of your report
              </div>
            ) : isGrouped ? (
              <div className="rounded-lg border overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        {Object.keys(previewData[0]).map((key) => (
                          <th
                            key={key}
                            className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
                          >
                            {key === '_count'
                              ? 'Count'
                              : key === '_sum'
                              ? 'Sum'
                              : key === '_avg'
                              ? 'Average'
                              : fields[key]?.label || key}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {previewData.map((row, i) => (
                        <tr
                          key={i}
                          className="border-b hover:bg-gray-50/50 dark:hover:bg-zinc-800/50 last:border-0"
                        >
                          {Object.entries(row).map(([key, val]) => (
                            <td
                              key={key}
                              className="px-4 py-3 text-sm"
                            >
                              {typeof val === 'object' && val !== null
                                ? Object.entries(
                                    val as Record<string, unknown>
                                  )
                                    .map(
                                      ([k, v]) =>
                                        `${fields[k]?.label || k}: ${
                                          fields[k]?.isMoney
                                            ? formatINR(Number(v))
                                            : String(v ?? '—')
                                        }`
                                    )
                                    .join(', ')
                                : formatCellValue(
                                    val,
                                    fields[key]
                                  )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="rounded-lg border overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        {columns.map((col) => (
                          <th
                            key={col}
                            className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
                          >
                            {fields[col]?.label || col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {previewData.map((row, i) => (
                        <tr
                          key={i}
                          className="border-b hover:bg-gray-50/50 dark:hover:bg-zinc-800/50 last:border-0"
                        >
                          {columns.map((col) => (
                            <td
                              key={col}
                              className="px-4 py-3 text-sm"
                            >
                              {formatCellValue(
                                row[col],
                                fields[col]
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="rounded-lg border p-4 space-y-3">
              <h3 className="text-sm font-medium">Save Report</h3>
              <div className="flex gap-2">
                <Input
                  value={reportName}
                  onChange={(e) => setReportName(e.target.value)}
                  placeholder="Report name"
                  className="max-w-xs"
                />
                <Button
                  onClick={handleSave}
                  disabled={!reportName.trim() || saving}
                >
                  {saving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  Save Report
                </Button>
              </div>
              {saveSuccess && (
                <p className="text-sm text-green-600">
                  Report saved successfully!{' '}
                  <button
                    onClick={() => router.push('/reports/saved')}
                    className="underline hover:no-underline"
                  >
                    View saved reports
                  </button>
                </p>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="Report Builder"
        description="Create custom reports by selecting entity, columns, filters, and more"
        action={
          <Button variant="outline" onClick={() => router.push('/reports/saved')}>
            View Saved Reports
          </Button>
        }
      />

      <div className="flex items-center gap-1 overflow-x-auto pb-2">
        {STEPS.map((s, i) => {
          const Icon = s.icon;
          const isActive = step === i;
          const isComplete = step > i;
          return (
            <div key={i} className="flex items-center">
              <button
                onClick={() => {
                  if (i <= step || canProceed()) setStep(i);
                }}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                    : isComplete
                    ? 'text-green-700 dark:text-green-400'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="h-4 w-4" />
                {s.label}
              </button>
              {i < STEPS.length - 1 && (
                <ChevronRight className="h-4 w-4 text-muted-foreground mx-1" />
              )}
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border bg-white p-6 dark:bg-zinc-900">
        {renderStep()}
      </div>

      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
        >
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        {step < STEPS.length - 1 && (
          <Button
            onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            disabled={!canProceed()}
          >
            Next
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
