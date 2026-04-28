'use client';

import { useProjectStore } from '@/stores/project-store';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { formatINR } from '@/utils/format-currency';
import { Receipt, IndianRupee, FileText, Calculator } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';

interface TaxSummary {
  gstOutward: string;
  gstInput: string;
  gstPayable: string;
  tdsDeducted: string;
  tdsDeposited: string;
  tdsPending: string;
  invoiceCount: number;
  vendorInvoiceCount: number;
}

interface TaxLine {
  id: string;
  type: string;
  description: string;
  amount: string;
  gstRate: number;
  gstAmount: string;
  tdsAmount: string;
  date: string;
}

const exportCols: ExportColumn<TaxLine>[] = [
  { header: 'Type', accessor: 'type' },
  { header: 'Description', accessor: 'description' },
  { header: 'Amount', accessor: 'amount', format: 'currency' },
  { header: 'GST Rate', accessor: 'gstRate', format: 'percent' },
  { header: 'GST Amount', accessor: 'gstAmount', format: 'currency' },
  { header: 'TDS Amount', accessor: 'tdsAmount', format: 'currency' },
  { header: 'Date', accessor: 'date', format: 'date' },
];

interface TaxResponse {
  summary: TaxSummary | null;
  lines: TaxLine[];
}

export default function TaxCompliancePage() {
  const { currentProject } = useProjectStore();
  const projectId = useProjectStore((s) => s.currentProjectId);

  const url = projectId ? `/api/finance/tax?projectId=${projectId}` : null;
  const { data: response, isLoading: loading } = useSWRFetch<TaxResponse>(url);
  const summary = response?.summary ?? null;
  const lines = response?.lines ?? [];

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Tax & Compliance"
        description={`GST, TDS, and statutory obligations${currentProject ? ` for ${currentProject.name}` : ''}`}
        action={<ExportButton data={lines} columns={exportCols} filename="tax-data" />}
      />

      {loading ? (
        <div className="flex justify-center py-12"><div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" /></div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'GST Outward', value: summary?.gstOutward || '0', icon: IndianRupee, color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/30' },
              { label: 'GST Input Credit', value: summary?.gstInput || '0', icon: Receipt, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30' },
              { label: 'Net GST Payable', value: summary?.gstPayable || '0', icon: Calculator, color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30' },
              { label: 'TDS Pending Deposit', value: summary?.tdsPending || '0', icon: FileText, color: 'text-red-600 bg-red-50 dark:bg-red-900/30' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
                <div className="flex items-center gap-3">
                  <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg', stat.color)}>
                    <stat.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">{formatINR(Number(stat.value))}</p>
                    <p className="text-xs text-slate-500">{stat.label}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">GST Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Output GST (on lease invoices)</span><span className="font-medium">{formatINR(Number(summary?.gstOutward || 0))}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Input GST (from vendor bills)</span><span className="font-medium text-emerald-600">-{formatINR(Number(summary?.gstInput || 0))}</span></div>
                <hr className="border-slate-100 dark:border-slate-700" />
                <div className="flex justify-between font-semibold"><span>Net Payable</span><span>{formatINR(Number(summary?.gstPayable || 0))}</span></div>
              </div>
              <p className="mt-3 text-xs text-slate-400">Based on {summary?.invoiceCount || 0} lease invoices and {summary?.vendorInvoiceCount || 0} vendor invoices</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">TDS Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">TDS Deducted (10% rent, 2% contractor)</span><span className="font-medium">{formatINR(Number(summary?.tdsDeducted || 0))}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">TDS Deposited</span><span className="font-medium text-emerald-600">{formatINR(Number(summary?.tdsDeposited || 0))}</span></div>
                <hr className="border-slate-100 dark:border-slate-700" />
                <div className="flex justify-between font-semibold"><span>Pending Deposit</span><span className="text-red-600">{formatINR(Number(summary?.tdsPending || 0))}</span></div>
              </div>
              <p className="mt-3 text-xs text-slate-400">Section 194-I (rent), 194C (contractor), 194J (professional)</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Compliance Calendar</h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { deadline: '11th of each month', filing: 'GSTR-1 (Outward supplies)', status: 'Due' },
                { deadline: '20th of each month', filing: 'GSTR-3B (Summary return)', status: 'Due' },
                { deadline: '7th of each month', filing: 'TDS Deposit (Challan 281)', status: 'Due' },
                { deadline: '31st Jul / 31st Jan', filing: 'TDS Return (Form 24Q/26Q)', status: 'Quarterly' },
                { deadline: '15th Jun/Sep/Dec/Mar', filing: 'Advance Tax Installment', status: 'Quarterly' },
                { deadline: '31st March', filing: 'Annual GST Return (GSTR-9)', status: 'Annual' },
              ].map((item) => (
                <div key={item.filing} className="rounded-lg border border-slate-100 p-3 dark:border-slate-600">
                  <p className="text-xs font-medium text-indigo-600">{item.deadline}</p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 mt-0.5">{item.filing}</p>
                  <p className="text-[10px] text-slate-400 mt-1">{item.status}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
