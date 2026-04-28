'use client';

import { memo } from 'react';
import { formatCompactINR } from '@/utils/format-currency';

interface FinanceSummaryProps {
  totalSalesValue: number;
  totalCollected: number;
  overdueAmount: number;
  thisMonthCollected: number;
  collectionTarget?: number;
}

export const FinancialSummary = memo(function FinancialSummary({
  totalSalesValue,
  totalCollected,
  overdueAmount,
  thisMonthCollected,
  collectionTarget,
}: FinanceSummaryProps) {
  const outstanding = totalSalesValue - totalCollected;
  const collectionPercent = totalSalesValue > 0
    ? Math.round((totalCollected / totalSalesValue) * 100)
    : 0;
  const target = collectionTarget || totalSalesValue * 0.05;
  const targetPercent = target > 0 ? Math.min(Math.round((thisMonthCollected / target) * 100), 100) : 0;

  const rows = [
    { label: 'Total Sales Value', value: formatCompactINR(totalSalesValue), danger: false },
    { label: 'Total Collected', value: formatCompactINR(totalCollected), danger: false },
    { label: 'Outstanding', value: formatCompactINR(outstanding), danger: false },
    { label: 'Overdue (>30 days)', value: formatCompactINR(overdueAmount), danger: overdueAmount > 0 },
    { label: 'This Month Collection', value: formatCompactINR(thisMonthCollected), danger: false },
  ];

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <h3 className="text-base font-medium">Financial Health</h3>
      <p className="text-xs text-muted-foreground mt-0.5">Sales collection overview</p>

      <div className="mt-5 space-y-3">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{row.label}</span>
            <span className={row.danger ? 'font-semibold text-red-600 dark:text-red-400' : 'font-semibold'}>
              {row.value}
              {row.danger && ' ●'}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
          <span>Collection Progress</span>
          <span className="font-medium text-foreground">{collectionPercent}% collected</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-indigo-500 transition-all duration-700"
            style={{ width: `${collectionPercent}%` }}
          />
        </div>
      </div>

      {target > 0 && (
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
            <span>Monthly Target</span>
            <span className="font-medium text-foreground">
              {formatCompactINR(thisMonthCollected)} of {formatCompactINR(target)} ({targetPercent}%)
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full rounded-full transition-all duration-700 ${targetPercent >= 75 ? 'bg-emerald-500' : targetPercent >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
              style={{ width: `${targetPercent}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
});
