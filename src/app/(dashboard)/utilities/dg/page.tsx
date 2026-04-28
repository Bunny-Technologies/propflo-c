'use client';

import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { Plus, Fuel, BarChart3, TrendingUp, Calendar } from 'lucide-react';

export default function DGFuelLogsPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="DG Fuel Logs"
        description="Track diesel generator fuel consumption and run hours"
        action={<Button><Plus className="mr-2 h-4 w-4" />Log Fuel Entry</Button>}
      />

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 dark:bg-orange-950">
              <Fuel className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white">Fuel Tracking</h3>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Log each diesel fill with litres purchased, cost per litre, vendor details, and total cost. All amounts are tracked in paise for precision.
          </p>
        </div>

        <div className="rounded-xl border bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950">
              <BarChart3 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white">Run Hours</h3>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Track DG running hours per fill cycle. Monitor generator utilization to plan maintenance schedules and optimize fuel consumption.
          </p>
        </div>

        <div className="rounded-xl border bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950">
              <TrendingUp className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white">Cost Analysis</h3>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Analyse fuel cost trends over time. Compare per-litre costs across vendors and track monthly DG operating expenses.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-dashed border-gray-200 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-800/50">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-50 dark:bg-slate-700">
          <Calendar className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="mt-5 text-lg font-semibold text-gray-800 dark:text-gray-200">DG Fuel Management</h3>
        <p className="mt-2 mx-auto max-w-md text-sm text-gray-500 dark:text-gray-400">
          DG fuel log data has been seeded. The dedicated fuel log listing API is being built. Fields tracked include fill date, litres, cost per litre, total cost, running hours, vendor, and remarks.
        </p>
      </div>
    </div>
  );
}
