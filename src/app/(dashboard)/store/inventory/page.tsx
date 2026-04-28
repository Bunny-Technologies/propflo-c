'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { useProjectStore } from '@/stores/project-store';
import {
  Warehouse,
  AlertTriangle,
  RefreshCw,
  TrendingDown,
  ShoppingCart,
  BarChart3,
} from 'lucide-react';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';

const inventoryExportColumns = [
  { header: 'Material', accessor: 'materialName' },
  { header: 'Unit', accessor: 'unit' },
  { header: 'Current Stock', accessor: 'currentStock', format: 'number' },
  { header: 'BOQ Quantity', accessor: 'boqQuantity', format: 'number' },
  { header: 'Issued (30d)', accessor: 'totalIssued30d', format: 'number' },
  { header: 'Daily Usage', accessor: 'dailyConsumptionRate', format: 'number' },
  { header: 'Days Remaining', accessor: (r) => r.daysRemaining ?? 'N/A' },
  { header: 'Predicted Need (30d)', accessor: 'predictedNeed30d', format: 'number' },
  { header: 'Recommended Order Qty', accessor: 'recommendedOrderQty', format: 'number' },
  { header: 'Alert', accessor: (r) => r.alert ?? '' },
] satisfies ExportColumn<ForecastItem>[];

interface ForecastItem {
  materialName: string;
  unit: string;
  currentStock: number;
  boqQuantity: number;
  totalIssued30d: number;
  dailyConsumptionRate: number;
  daysRemaining: number | null;
  predictedNeed30d: number;
  recommendedOrderQty: number;
  alert: string | null;
}

export default function InventoryPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);

  const url = projectId ? `/api/store/forecast?projectId=${projectId}` : null;
  const { data: forecastData, isLoading: loading, error, mutate } = useSWRFetch<ForecastItem[]>(url);
  const forecast = forecastData ?? [];

  if (!projectId) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<Warehouse className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to view inventory."
        />
      </div>
    );
  }

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader
          title="Inventory"
          description="View current stock levels and material availability"
        />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-red-500" />}
          message="Failed to load inventory"
          description={error?.message ?? 'Unknown error'}
          action={
            <Button variant="outline" onClick={() => mutate()}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Retry
            </Button>
          }
        />
      </div>
    );
  }

  const alerts = forecast.filter((f) => f.alert);
  const criticalCount = forecast.filter(
    (f) => f.daysRemaining !== null && f.daysRemaining <= 3
  ).length;
  const lowCount = forecast.filter(
    (f) =>
      f.daysRemaining !== null &&
      f.daysRemaining > 3 &&
      f.daysRemaining <= 7
  ).length;

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Inventory"
        description="View current stock levels and material availability"
        action={<ExportButton data={forecast} columns={inventoryExportColumns} filename="inventory-forecast" />}
      />

      {forecast.length === 0 ? (
        <EmptyState
          icon={<Warehouse className="h-8 w-8 text-muted-foreground" />}
          message="No inventory data"
          description="Inventory levels will update automatically as goods are received and issued."
        />
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border bg-card p-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                <BarChart3 className="h-4 w-4" />
                Total Materials
              </div>
              <p className="text-2xl font-bold">{forecast.length}</p>
            </div>
            <div className="rounded-xl border bg-card p-4">
              <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 mb-1">
                <AlertTriangle className="h-4 w-4" />
                Critical (≤3 days)
              </div>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                {criticalCount}
              </p>
            </div>
            <div className="rounded-xl border bg-card p-4">
              <div className="flex items-center gap-2 text-sm text-amber-600 dark:text-amber-400 mb-1">
                <TrendingDown className="h-4 w-4" />
                Low Stock (≤7 days)
              </div>
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                {lowCount}
              </p>
            </div>
          </div>

          {/* Alerts */}
          {alerts.length > 0 && (
            <div className="space-y-2">
              {alerts.map((item) => (
                <div
                  key={item.materialName}
                  className="flex items-start gap-3 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-3"
                >
                  <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-red-700 dark:text-red-300">
                    {item.alert}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Forecast Table */}
          <div>
            <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Forecast — Predicted Requirements (Next 30 Days)
            </h2>
            <div className="rounded-lg border">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="px-4 py-3 text-left font-medium">
                        Material
                      </th>
                      <th className="px-4 py-3 text-right font-medium">
                        Current Stock
                      </th>
                      <th className="px-4 py-3 text-right font-medium">
                        Daily Usage
                      </th>
                      <th className="px-4 py-3 text-right font-medium">
                        Predicted Need (30d)
                      </th>
                      <th className="px-4 py-3 text-right font-medium">
                        Days Remaining
                      </th>
                      <th className="px-4 py-3 text-right font-medium">
                        Recommended Order
                      </th>
                      <th className="px-4 py-3 text-center font-medium">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {forecast.map((item) => {
                      const isCritical =
                        item.daysRemaining !== null &&
                        item.daysRemaining <= 3;
                      const isLow =
                        item.daysRemaining !== null &&
                        item.daysRemaining <= 7;
                      return (
                        <tr
                          key={item.materialName}
                          className={`border-b last:border-b-0 transition-colors ${
                            isCritical
                              ? 'bg-red-50/50 dark:bg-red-950/20'
                              : isLow
                              ? 'bg-amber-50/50 dark:bg-amber-950/20'
                              : 'hover:bg-muted/30'
                          }`}
                        >
                          <td className="px-4 py-3 font-medium">
                            {item.materialName}
                          </td>
                          <td className="px-4 py-3 text-right tabular-nums">
                            {item.currentStock} {item.unit}
                          </td>
                          <td className="px-4 py-3 text-right tabular-nums">
                            {item.dailyConsumptionRate} {item.unit}/day
                          </td>
                          <td className="px-4 py-3 text-right tabular-nums">
                            {item.predictedNeed30d} {item.unit}
                          </td>
                          <td className="px-4 py-3 text-right">
                            {item.daysRemaining !== null ? (
                              <span
                                className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                                  isCritical
                                    ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                                    : isLow
                                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                                    : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                }`}
                              >
                                {item.daysRemaining} days
                              </span>
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                No usage
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right tabular-nums font-medium">
                            {item.recommendedOrderQty > 0
                              ? `${item.recommendedOrderQty} ${item.unit}`
                              : '—'}
                          </td>
                          <td className="px-4 py-3 text-center">
                            {item.recommendedOrderQty > 0 && (
                              <Button variant="outline" size="sm">
                                <ShoppingCart className="mr-1 h-3.5 w-3.5" />
                                Auto PR
                              </Button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
