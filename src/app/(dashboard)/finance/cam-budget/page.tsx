'use client';

import { useEffect, useState, useCallback } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { useProjectStore } from '@/stores/project-store';
import { formatINR } from '@/utils/format-currency';
import { BarChart3, AlertTriangle, RefreshCw } from 'lucide-react';

interface MonthData {
  actual: number;
  budget: number;
}

interface BudgetComponent {
  id: string;
  name: string;
  annualBudget: number;
  monthlyBudget: number;
  monthly: Record<string, MonthData>;
  totalActual: number;
  variance: number;
}

interface BudgetData {
  components: BudgetComponent[];
  months: string[];
}

function getFinancialYearOptions(): string[] {
  const currentYear = new Date().getFullYear();
  const years: string[] = [];
  for (let y = currentYear + 1; y >= currentYear - 5; y--) {
    years.push(`${y}-${String(y + 1).slice(2)}`);
  }
  return years;
}

export default function CAMBudgetPage() {
  const currentProject = useProjectStore((s) => s.currentProject);
  const projectId = currentProject?.id ?? null;

  const currentFY = new Date().getMonth() >= 3
    ? `${new Date().getFullYear()}-${String(new Date().getFullYear() + 1).slice(2)}`
    : `${new Date().getFullYear() - 1}-${String(new Date().getFullYear()).slice(2)}`;

  const [financialYear, setFinancialYear] = useState(currentFY);
  const [data, setData] = useState<BudgetData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ projectId, financialYear });
      const res = await fetch(`/api/finance/cam-budget?${params}`);
      if (!res.ok) throw new Error('Failed to fetch CAM budget');
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [projectId, financialYear]);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (!projectId) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<BarChart3 className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to view CAM budget tracking."
        />
      </div>
    );
  }

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="CAM Budget Tracker" description="Monthly budget vs actual tracking" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-red-500" />}
          message="Failed to load budget data"
          description={error}
          action={<Button variant="outline" onClick={fetchData}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  const months = data?.months || [];
  const components = data?.components || [];

  const grandBudget = components.reduce((s, c) => s + c.annualBudget, 0);
  const grandActual = components.reduce((s, c) => s + c.totalActual, 0);

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="CAM Budget Tracker"
        description={`Monthly budget vs actual — FY ${financialYear}`}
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
      </div>

      {components.length === 0 ? (
        <EmptyState
          icon={<BarChart3 className="h-8 w-8 text-muted-foreground" />}
          message="No CAM components"
          description="Add CAM components in Settings to start tracking budgets."
        />
      ) : (
        <>
          <div className="rounded-lg border">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-3 py-3 text-left font-medium sticky left-0 bg-muted/50 min-w-[140px]">Component</th>
                    <th className="px-3 py-3 text-right font-medium min-w-[100px]">Annual Budget</th>
                    {months.map((m) => (
                      <th key={m} className="px-3 py-3 text-right font-medium min-w-[85px]">{m}</th>
                    ))}
                    <th className="px-3 py-3 text-right font-medium min-w-[100px]">Total Actual</th>
                    <th className="px-3 py-3 text-right font-medium min-w-[100px]">Variance</th>
                  </tr>
                </thead>
                <tbody>
                  {components.map((comp) => {
                    const progress = comp.annualBudget > 0
                      ? Math.min(100, Math.round((comp.totalActual / comp.annualBudget) * 100))
                      : 0;
                    const isOver = comp.variance < 0;

                    return (
                      <tr key={comp.id} className="border-b last:border-b-0 hover:bg-muted/30 transition-colors">
                        <td className="px-3 py-3 sticky left-0 bg-background">
                          <div className="space-y-1">
                            <span className="font-medium text-xs">{comp.name}</span>
                            <div className="w-full bg-muted rounded-full h-1.5">
                              <div
                                className={`h-1.5 rounded-full ${isOver ? 'bg-red-500' : 'bg-emerald-500'}`}
                                style={{ width: `${Math.min(progress, 100)}%` }}
                              />
                            </div>
                            <span className="text-[10px] text-muted-foreground">{progress}% utilized</span>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-right font-mono text-xs">{formatINR(comp.annualBudget)}</td>
                        {months.map((m) => {
                          const md = comp.monthly[m];
                          const actual = md?.actual || 0;
                          const budget = md?.budget || 0;
                          const overMonth = actual > budget && budget > 0;
                          return (
                            <td key={m} className="px-3 py-3 text-right">
                              <span className={`font-mono text-xs ${
                                actual === 0
                                  ? 'text-muted-foreground'
                                  : overMonth
                                    ? 'text-red-600'
                                    : 'text-emerald-600'
                              }`}>
                                {actual === 0 ? '—' : formatINR(actual)}
                              </span>
                            </td>
                          );
                        })}
                        <td className="px-3 py-3 text-right font-mono text-xs font-semibold">
                          {formatINR(comp.totalActual)}
                        </td>
                        <td className="px-3 py-3 text-right">
                          <span className={`font-mono text-xs font-semibold ${comp.variance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                            {comp.variance >= 0 ? '+' : ''}{formatINR(Math.abs(comp.variance))}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-muted/50 font-semibold">
                    <td className="px-3 py-3 sticky left-0 bg-muted/50">Total</td>
                    <td className="px-3 py-3 text-right font-mono text-xs">{formatINR(grandBudget)}</td>
                    {months.map((m) => {
                      const monthTotal = components.reduce((s, c) => s + (c.monthly[m]?.actual || 0), 0);
                      return (
                        <td key={m} className="px-3 py-3 text-right font-mono text-xs">
                          {monthTotal === 0 ? '—' : formatINR(monthTotal)}
                        </td>
                      );
                    })}
                    <td className="px-3 py-3 text-right font-mono text-xs">{formatINR(grandActual)}</td>
                    <td className="px-3 py-3 text-right">
                      <span className={`font-mono text-xs ${grandBudget - grandActual >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                        {grandBudget - grandActual >= 0 ? '+' : ''}{formatINR(Math.abs(grandBudget - grandActual))}
                      </span>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
