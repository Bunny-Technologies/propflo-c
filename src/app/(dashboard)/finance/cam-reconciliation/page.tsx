'use client';

import { useEffect, useState, useCallback } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { useProjectStore } from '@/stores/project-store';
import { formatINR } from '@/utils/format-currency';
import { Scale, AlertTriangle, RefreshCw, Download } from 'lucide-react';

interface ReconciliationComponent {
  id: string;
  name: string;
  allocationMethod: string;
  isRecoverable: boolean;
  estimated: number;
  actual: number;
  variance: number;
}

interface ReconciliationData {
  reconciliation: {
    id: string;
    status: string;
    generatedAt: string | null;
  } | null;
  components: ReconciliationComponent[];
  summary: {
    totalEstimated: number;
    totalActual: number;
    variance: number;
  };
}

function getFinancialYearOptions(): string[] {
  const currentYear = new Date().getFullYear();
  const years: string[] = [];
  for (let y = currentYear + 1; y >= currentYear - 5; y--) {
    years.push(`${y}-${String(y + 1).slice(2)}`);
  }
  return years;
}

export default function CAMReconciliationPage() {
  const currentProject = useProjectStore((s) => s.currentProject);
  const projectId = currentProject?.id ?? null;

  const currentFY = new Date().getMonth() >= 3
    ? `${new Date().getFullYear()}-${String(new Date().getFullYear() + 1).slice(2)}`
    : `${new Date().getFullYear() - 1}-${String(new Date().getFullYear()).slice(2)}`;

  const [financialYear, setFinancialYear] = useState(currentFY);
  const [data, setData] = useState<ReconciliationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ projectId, financialYear });
      const res = await fetch(`/api/finance/cam-reconciliation?${params}`);
      if (!res.ok) throw new Error('Failed to fetch reconciliation');
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [projectId, financialYear]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleGenerate = async () => {
    if (!projectId) return;
    setGenerating(true);
    try {
      const res = await fetch('/api/finance/cam-reconciliation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, financialYear }),
      });
      if (!res.ok) throw new Error('Failed to generate reconciliation');
      fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation failed');
    } finally {
      setGenerating(false);
    }
  };

  const handleExport = () => {
    console.log('Export reconciliation data', { projectId, financialYear, data });
  };

  if (!projectId) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<Scale className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to view CAM reconciliation."
        />
      </div>
    );
  }

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="CAM Reconciliation" description="Compare estimated vs actual CAM expenses" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-red-500" />}
          message="Failed to load reconciliation"
          description={error}
          action={<Button variant="outline" onClick={fetchData}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="CAM Reconciliation"
        description={`Estimated vs actual CAM expenses — FY ${financialYear}`}
      />

      <div className="flex flex-wrap gap-4 items-end">
        <div>
          <label className="text-sm font-medium block mb-1">Financial Year</label>
          <select
            className="rounded-md border px-3 py-2 text-sm bg-background"
            value={financialYear}
            onChange={(e) => setFinancialYear(e.target.value)}
          >
            {getFinancialYearOptions().map((fy) => (
              <option key={fy} value={fy}>FY {fy}</option>
            ))}
          </select>
        </div>
        <Button onClick={handleGenerate} disabled={generating}>
          {generating ? 'Generating...' : 'Generate Reconciliation'}
        </Button>
        <Button variant="outline" onClick={handleExport}>
          <Download className="mr-2 h-4 w-4" />Export
        </Button>
      </div>

      {data && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border p-5 space-y-1">
              <p className="text-sm text-muted-foreground">Total Estimated</p>
              <p className="text-2xl font-semibold">{formatINR(data.summary.totalEstimated)}</p>
            </div>
            <div className="rounded-xl border p-5 space-y-1">
              <p className="text-sm text-muted-foreground">Total Actual</p>
              <p className="text-2xl font-semibold">{formatINR(data.summary.totalActual)}</p>
            </div>
            <div className="rounded-xl border p-5 space-y-1">
              <p className="text-sm text-muted-foreground">Net Variance</p>
              <p className={`text-2xl font-semibold ${data.summary.variance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {data.summary.variance >= 0 ? '+' : ''}{formatINR(Math.abs(data.summary.variance))}
              </p>
              <p className="text-xs text-muted-foreground">
                {data.summary.variance >= 0 ? 'Under budget' : 'Over budget'}
              </p>
            </div>
          </div>

          {data.components.length === 0 ? (
            <EmptyState
              icon={<Scale className="h-8 w-8 text-muted-foreground" />}
              message="No CAM components"
              description="Add CAM components in Settings to start reconciliation."
            />
          ) : (
            <div className="rounded-lg border">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="px-4 py-3 text-left font-medium">Component</th>
                      <th className="px-4 py-3 text-right font-medium">Annual Budget</th>
                      <th className="px-4 py-3 text-right font-medium">Actual Spent</th>
                      <th className="px-4 py-3 text-right font-medium">Variance</th>
                      <th className="px-4 py-3 text-left font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.components.map((comp) => (
                      <tr key={comp.id} className="border-b last:border-b-0 hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3">
                          <div>
                            <span className="font-medium">{comp.name}</span>
                            {comp.isRecoverable && (
                              <span className="ml-2 text-[10px] text-muted-foreground">(Recoverable)</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right font-mono">{formatINR(comp.estimated)}</td>
                        <td className="px-4 py-3 text-right font-mono">{formatINR(comp.actual)}</td>
                        <td className="px-4 py-3 text-right">
                          <span className={`font-mono ${comp.variance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                            {comp.variance >= 0 ? '+' : ''}{formatINR(Math.abs(comp.variance))}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            comp.variance >= 0
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800'
                              : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800'
                          }`}>
                            {comp.variance >= 0 ? 'Under Budget' : 'Over Budget'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
