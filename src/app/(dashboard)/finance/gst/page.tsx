'use client';

import { useState, useEffect, useCallback } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable } from '@/components/shared/data-table';
import { EmptyState } from '@/components/shared/empty-state';
import { useProjectStore } from '@/stores/project-store';
import { formatINR } from '@/utils/format-currency';
import { Button } from '@/components/ui/button';
import {
  Download,
  FileSpreadsheet,
  Receipt,
  ArrowRightLeft,
  Landmark,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ── Types ────────────────────────────────────────────────────

interface GSTR1Row {
  source: string;
  invoiceNumber: string;
  invoiceDate: string;
  partyName: string;
  gstin: string | null;
  classification: 'B2B' | 'B2C';
  taxableAmount: number;
  cgstRate: number;
  sgstRate: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalAmount: number;
}

interface GSTR1Data {
  invoices: GSTR1Row[];
  b2bCount: number;
  b2cCount: number;
  summary: {
    totalTaxable: number;
    totalCGST: number;
    totalSGST: number;
    totalIGST: number;
    grandTotal: number;
  };
}

interface GSTR3BBreakdown {
  count: number;
  taxable: number;
  cgst: number;
  sgst: number;
  rate: number;
}

interface GSTR3BData {
  outputTax: {
    bookings: GSTR3BBreakdown;
    leases: GSTR3BBreakdown;
    maintenance: GSTR3BBreakdown;
    totalCGST: number;
    totalSGST: number;
    totalTax: number;
  };
  inputTaxCredit: {
    vendorInvoiceCount: number;
    cgst: number;
    sgst: number;
    total: number;
  };
  netPayable: { cgst: number; sgst: number; total: number };
  carryForward: { cgst: number; sgst: number; total: number };
}

interface TDSRow {
  source: string;
  deducteeName: string;
  pan: string | null;
  section: string;
  amountPaid: number;
  tdsRate: number;
  tdsDeducted: number;
  date: string;
  referenceNumber: string;
}

interface TDSSummary {
  totalEntries: number;
  totalAmountPaid: number;
  totalTDSDeducted: number;
  bySection: Record<string, { count: number; amountPaid: number; tdsDeducted: number }>;
}

interface TDSData {
  deductions: TDSRow[];
  summary: TDSSummary;
}

type TabId = 'gstr1' | 'gstr3b' | 'tds';

const TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'gstr1', label: 'GSTR-1', icon: FileSpreadsheet },
  { id: 'gstr3b', label: 'GSTR-3B', icon: Receipt },
  { id: 'tds', label: 'TDS Returns', icon: Landmark },
];

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const QUARTERS = [
  { value: 1, label: 'Q1 (Apr – Jun)' },
  { value: 2, label: 'Q2 (Jul – Sep)' },
  { value: 3, label: 'Q3 (Oct – Dec)' },
  { value: 4, label: 'Q4 (Jan – Mar)' },
];

function getCurrentFinancialYear(): string {
  const now = new Date();
  const fy = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  return `${fy}-${(fy + 1).toString().slice(-2)}`;
}

function getCurrentQuarter(): number {
  const m = new Date().getMonth(); // 0-indexed
  if (m >= 3 && m <= 5) return 1;
  if (m >= 6 && m <= 8) return 2;
  if (m >= 9 && m <= 11) return 3;
  return 4;
}

function downloadCSV(filename: string, headers: string[], rows: string[][]) {
  const csv = [headers.join(','), ...rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ── GSTR-1 Columns ─────────────────────────────────────────

const gstr1Columns: ColumnDef<GSTR1Row, unknown>[] = [
  { accessorKey: 'invoiceNumber', header: 'Invoice #' },
  { accessorKey: 'invoiceDate', header: 'Date' },
  { accessorKey: 'partyName', header: 'Party' },
  {
    accessorKey: 'gstin',
    header: 'GSTIN',
    cell: ({ getValue }) => (getValue() as string) || '—',
  },
  {
    accessorKey: 'classification',
    header: 'Type',
    cell: ({ getValue }) => {
      const val = getValue() as string;
      return (
        <span
          className={cn(
            'inline-flex rounded-full border px-2 py-0.5 text-xs font-medium',
            val === 'B2B'
              ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-300'
              : 'border-gray-200 bg-gray-50 text-gray-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400'
          )}
        >
          {val}
        </span>
      );
    },
  },
  {
    accessorKey: 'taxableAmount',
    header: 'Taxable',
    cell: ({ getValue }) => formatINR(getValue() as number),
  },
  {
    accessorKey: 'cgstAmount',
    header: 'CGST',
    cell: ({ getValue }) => formatINR(getValue() as number),
  },
  {
    accessorKey: 'sgstAmount',
    header: 'SGST',
    cell: ({ getValue }) => formatINR(getValue() as number),
  },
  {
    accessorKey: 'totalAmount',
    header: 'Total',
    cell: ({ getValue }) => (
      <span className="font-semibold">{formatINR(getValue() as number)}</span>
    ),
  },
];

// ── TDS Columns ─────────────────────────────────────────────

const tdsColumns: ColumnDef<TDSRow, unknown>[] = [
  { accessorKey: 'deducteeName', header: 'Deductee' },
  {
    accessorKey: 'pan',
    header: 'PAN',
    cell: ({ getValue }) => (getValue() as string) || '—',
  },
  { accessorKey: 'section', header: 'Section' },
  {
    accessorKey: 'amountPaid',
    header: 'Amount Paid',
    cell: ({ getValue }) => formatINR(getValue() as number),
  },
  {
    accessorKey: 'tdsRate',
    header: 'TDS Rate',
    cell: ({ getValue }) => `${getValue() as number}%`,
  },
  {
    accessorKey: 'tdsDeducted',
    header: 'TDS Deducted',
    cell: ({ getValue }) => (
      <span className="font-semibold">{formatINR(getValue() as number)}</span>
    ),
  },
  { accessorKey: 'date', header: 'Date' },
  { accessorKey: 'referenceNumber', header: 'Reference' },
];

// ── Main Page ────────────────────────────────────────────────

export default function GSTPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const [activeTab, setActiveTab] = useState<TabId>('gstr1');

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [quarter, setQuarter] = useState(getCurrentQuarter());
  const [fy, setFy] = useState(getCurrentFinancialYear());

  const [gstr1Data, setGstr1Data] = useState<GSTR1Data | null>(null);
  const [gstr3bData, setGstr3bData] = useState<GSTR3BData | null>(null);
  const [tdsData, setTdsData] = useState<TDSData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (projectId) params.set('projectId', projectId);

      if (activeTab === 'gstr1') {
        params.set('month', String(month));
        params.set('year', String(year));
        const res = await fetch(`/api/finance/gst/gstr1?${params}`);
        if (!res.ok) throw new Error('Failed to load GSTR-1 data');
        setGstr1Data(await res.json());
      } else if (activeTab === 'gstr3b') {
        params.set('month', String(month));
        params.set('year', String(year));
        const res = await fetch(`/api/finance/gst/gstr3b?${params}`);
        if (!res.ok) throw new Error('Failed to load GSTR-3B data');
        setGstr3bData(await res.json());
      } else {
        params.set('quarter', String(quarter));
        params.set('financialYear', fy);
        const res = await fetch(`/api/finance/tds?${params}`);
        if (!res.ok) throw new Error('Failed to load TDS data');
        setTdsData(await res.json());
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [activeTab, month, year, quarter, fy, projectId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function exportGSTR1() {
    if (!gstr1Data) return;
    const headers = ['Invoice #', 'Date', 'Party', 'GSTIN', 'Type', 'Taxable (₹)', 'CGST (₹)', 'SGST (₹)', 'Total (₹)'];
    const rows = gstr1Data.invoices.map((r) => [
      r.invoiceNumber,
      r.invoiceDate,
      r.partyName,
      r.gstin || '',
      r.classification,
      (r.taxableAmount / 100).toFixed(2),
      (r.cgstAmount / 100).toFixed(2),
      (r.sgstAmount / 100).toFixed(2),
      (r.totalAmount / 100).toFixed(2),
    ]);
    downloadCSV(`GSTR1_${year}_${month}.csv`, headers, rows);
  }

  function exportGSTR3B() {
    if (!gstr3bData) return;
    const headers = ['Category', 'CGST (₹)', 'SGST (₹)', 'Total (₹)'];
    const d = gstr3bData;
    const rows = [
      ['Output – Bookings (5%)', (d.outputTax.bookings.cgst / 100).toFixed(2), (d.outputTax.bookings.sgst / 100).toFixed(2), ((d.outputTax.bookings.cgst + d.outputTax.bookings.sgst) / 100).toFixed(2)],
      ['Output – Leases (18%)', (d.outputTax.leases.cgst / 100).toFixed(2), (d.outputTax.leases.sgst / 100).toFixed(2), ((d.outputTax.leases.cgst + d.outputTax.leases.sgst) / 100).toFixed(2)],
      ['Total Output Tax', (d.outputTax.totalCGST / 100).toFixed(2), (d.outputTax.totalSGST / 100).toFixed(2), (d.outputTax.totalTax / 100).toFixed(2)],
      ['Input Tax Credit', (d.inputTaxCredit.cgst / 100).toFixed(2), (d.inputTaxCredit.sgst / 100).toFixed(2), (d.inputTaxCredit.total / 100).toFixed(2)],
      ['Net Payable', (d.netPayable.cgst / 100).toFixed(2), (d.netPayable.sgst / 100).toFixed(2), (d.netPayable.total / 100).toFixed(2)],
      ['ITC Carry Forward', (d.carryForward.cgst / 100).toFixed(2), (d.carryForward.sgst / 100).toFixed(2), (d.carryForward.total / 100).toFixed(2)],
    ];
    downloadCSV(`GSTR3B_${year}_${month}.csv`, headers, rows);
  }

  function exportTDS() {
    if (!tdsData) return;
    const headers = ['Deductee', 'PAN', 'Section', 'Amount Paid (₹)', 'TDS Rate (%)', 'TDS Deducted (₹)', 'Date', 'Reference'];
    const rows = tdsData.deductions.map((r) => [
      r.deducteeName,
      r.pan || '',
      r.section,
      (r.amountPaid / 100).toFixed(2),
      String(r.tdsRate),
      (r.tdsDeducted / 100).toFixed(2),
      r.date,
      r.referenceNumber,
    ]);
    downloadCSV(`TDS_${fy}_Q${quarter}.csv`, headers, rows);
  }

  const exportFn = activeTab === 'gstr1' ? exportGSTR1 : activeTab === 'gstr3b' ? exportGSTR3B : exportTDS;
  const hasData =
    (activeTab === 'gstr1' && gstr1Data && gstr1Data.invoices.length > 0) ||
    (activeTab === 'gstr3b' && gstr3bData) ||
    (activeTab === 'tds' && tdsData && tdsData.deductions.length > 0);

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="GST & TDS Returns"
        description="Export data for filing GST and TDS returns"
        action={
          hasData ? (
            <Button variant="outline" onClick={exportFn}>
              <Download className="mr-2 h-4 w-4" />
              Export to Excel
            </Button>
          ) : undefined
        }
      />

      {/* Tabs */}
      <div className="flex border-b">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px',
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:border-gray-300'
              )}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Period Selector */}
      <div className="flex flex-wrap items-center gap-3">
        {activeTab !== 'tds' ? (
          <>
            <select
              value={month}
              onChange={(e) => setMonth(parseInt(e.target.value))}
              className="rounded-md border bg-background px-3 py-2 text-sm"
            >
              {MONTHS.map((m, i) => (
                <option key={i} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
            <select
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value))}
              className="rounded-md border bg-background px-3 py-2 text-sm"
            >
              {Array.from({ length: 5 }, (_, i) => now.getFullYear() - 2 + i).map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </>
        ) : (
          <>
            <select
              value={quarter}
              onChange={(e) => setQuarter(parseInt(e.target.value))}
              className="rounded-md border bg-background px-3 py-2 text-sm"
            >
              {QUARTERS.map((q) => (
                <option key={q.value} value={q.value}>
                  {q.label}
                </option>
              ))}
            </select>
            <select
              value={fy}
              onChange={(e) => setFy(e.target.value)}
              className="rounded-md border bg-background px-3 py-2 text-sm"
            >
              {Array.from({ length: 5 }, (_, i) => {
                const s = now.getFullYear() - 2 + i;
                return `${s}-${(s + 1).toString().slice(-2)}`;
              }).map((f) => (
                <option key={f} value={f}>
                  FY {f}
                </option>
              ))}
            </select>
          </>
        )}
        {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Tab Content */}
      {activeTab === 'gstr1' && <GSTR1Tab data={gstr1Data} loading={loading} />}
      {activeTab === 'gstr3b' && <GSTR3BTab data={gstr3bData} loading={loading} />}
      {activeTab === 'tds' && <TDSTab data={tdsData} loading={loading} />}
    </div>
  );
}

// ── GSTR-1 Tab ──────────────────────────────────────────────

function GSTR1Tab({ data, loading }: { data: GSTR1Data | null; loading: boolean }) {
  if (loading) {
    return <DataTable columns={gstr1Columns} data={[]} loading />;
  }

  if (!data || data.invoices.length === 0) {
    return (
      <EmptyState
        icon={<FileSpreadsheet className="h-8 w-8 text-muted-foreground" />}
        message="No outward supplies"
        description="No invoices found for the selected period. Bookings, lease invoices, and maintenance bills will appear here."
      />
    );
  }

  const { summary } = data;

  return (
    <div className="space-y-4">
      {/* Summary Row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <SummaryCard label="B2B Invoices" value={String(data.b2bCount)} />
        <SummaryCard label="B2C Invoices" value={String(data.b2cCount)} />
        <SummaryCard label="Total Taxable" value={formatINR(summary.totalTaxable)} accent />
        <SummaryCard label="Total CGST + SGST" value={formatINR(summary.totalCGST + summary.totalSGST)} />
        <SummaryCard label="Grand Total" value={formatINR(summary.grandTotal)} accent />
      </div>

      {/* B2B Section */}
      {data.b2bCount > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-foreground">B2B Supplies (to registered dealers)</h3>
          <DataTable
            columns={gstr1Columns}
            data={data.invoices.filter((r) => r.classification === 'B2B')}
            searchKey="partyName"
            searchPlaceholder="Search B2B invoices…"
          />
        </div>
      )}

      {/* B2C Section */}
      {data.b2cCount > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-foreground">B2C Supplies (to consumers)</h3>
          <DataTable
            columns={gstr1Columns}
            data={data.invoices.filter((r) => r.classification === 'B2C')}
            searchKey="partyName"
            searchPlaceholder="Search B2C invoices…"
          />
        </div>
      )}
    </div>
  );
}

// ── GSTR-3B Tab ─────────────────────────────────────────────

function GSTR3BTab({ data, loading }: { data: GSTR3BData | null; loading: boolean }) {
  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-48 animate-pulse rounded-lg border bg-muted/30" />
        ))}
      </div>
    );
  }

  if (!data) {
    return (
      <EmptyState
        icon={<Receipt className="h-8 w-8 text-muted-foreground" />}
        message="No GSTR-3B data"
        description="Tax computation data will appear here once transactions exist for the selected period."
      />
    );
  }

  const { outputTax, inputTaxCredit, netPayable, carryForward } = data;

  return (
    <div className="space-y-6">
      {/* Output Tax */}
      <div className="rounded-lg border">
        <div className="flex items-center gap-2 border-b bg-muted/50 px-4 py-3">
          <ArrowRightLeft className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold">3.1 — Output Tax on Outward Supplies</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="px-4 py-2 text-left font-medium text-muted-foreground">Category</th>
                <th className="px-4 py-2 text-right font-medium text-muted-foreground">Count</th>
                <th className="px-4 py-2 text-right font-medium text-muted-foreground">Taxable Value</th>
                <th className="px-4 py-2 text-right font-medium text-muted-foreground">CGST</th>
                <th className="px-4 py-2 text-right font-medium text-muted-foreground">SGST</th>
                <th className="px-4 py-2 text-right font-medium text-muted-foreground">Total Tax</th>
              </tr>
            </thead>
            <tbody>
              <OutputRow label="Bookings (5% GST)" data={outputTax.bookings} />
              <OutputRow label="Lease Invoices (18% GST)" data={outputTax.leases} />
              <OutputRow label="Maintenance Bills (Exempt)" data={outputTax.maintenance} />
              <tr className="border-t font-semibold bg-muted/20">
                <td className="px-4 py-2">Total Output Tax</td>
                <td className="px-4 py-2 text-right">
                  {outputTax.bookings.count + outputTax.leases.count + outputTax.maintenance.count}
                </td>
                <td className="px-4 py-2 text-right">
                  {formatINR(outputTax.bookings.taxable + outputTax.leases.taxable + outputTax.maintenance.taxable)}
                </td>
                <td className="px-4 py-2 text-right">{formatINR(outputTax.totalCGST)}</td>
                <td className="px-4 py-2 text-right">{formatINR(outputTax.totalSGST)}</td>
                <td className="px-4 py-2 text-right">{formatINR(outputTax.totalTax)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* ITC */}
      <div className="rounded-lg border">
        <div className="flex items-center gap-2 border-b bg-muted/50 px-4 py-3">
          <Receipt className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold">4 — Input Tax Credit (ITC)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="px-4 py-2 text-left font-medium text-muted-foreground">Source</th>
                <th className="px-4 py-2 text-right font-medium text-muted-foreground">Count</th>
                <th className="px-4 py-2 text-right font-medium text-muted-foreground">CGST</th>
                <th className="px-4 py-2 text-right font-medium text-muted-foreground">SGST</th>
                <th className="px-4 py-2 text-right font-medium text-muted-foreground">Total ITC</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="px-4 py-2">Vendor Invoices</td>
                <td className="px-4 py-2 text-right">{inputTaxCredit.vendorInvoiceCount}</td>
                <td className="px-4 py-2 text-right">{formatINR(inputTaxCredit.cgst)}</td>
                <td className="px-4 py-2 text-right">{formatINR(inputTaxCredit.sgst)}</td>
                <td className="px-4 py-2 text-right font-semibold">{formatINR(inputTaxCredit.total)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Net Payable */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border bg-emerald-50/50 dark:bg-emerald-950/20">
          <div className="border-b px-4 py-3">
            <h3 className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
              6.1 — Net Tax Payable
            </h3>
          </div>
          <div className="grid grid-cols-3 divide-x p-4 text-center">
            <div>
              <p className="text-xs text-muted-foreground">CGST</p>
              <p className="mt-1 text-lg font-bold">{formatINR(netPayable.cgst)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">SGST</p>
              <p className="mt-1 text-lg font-bold">{formatINR(netPayable.sgst)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="mt-1 text-lg font-bold text-emerald-700 dark:text-emerald-400">
                {formatINR(netPayable.total)}
              </p>
            </div>
          </div>
        </div>

        {carryForward.total > 0 && (
          <div className="rounded-lg border bg-blue-50/50 dark:bg-blue-950/20">
            <div className="border-b px-4 py-3">
              <h3 className="text-sm font-semibold text-blue-800 dark:text-blue-300">
                ITC Carry Forward
              </h3>
            </div>
            <div className="grid grid-cols-3 divide-x p-4 text-center">
              <div>
                <p className="text-xs text-muted-foreground">CGST</p>
                <p className="mt-1 text-lg font-bold">{formatINR(carryForward.cgst)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">SGST</p>
                <p className="mt-1 text-lg font-bold">{formatINR(carryForward.sgst)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total</p>
                <p className="mt-1 text-lg font-bold text-blue-700 dark:text-blue-400">
                  {formatINR(carryForward.total)}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function OutputRow({ label, data }: { label: string; data: GSTR3BBreakdown }) {
  return (
    <tr className="border-b">
      <td className="px-4 py-2">{label}</td>
      <td className="px-4 py-2 text-right">{data.count}</td>
      <td className="px-4 py-2 text-right">{formatINR(data.taxable)}</td>
      <td className="px-4 py-2 text-right">{formatINR(data.cgst)}</td>
      <td className="px-4 py-2 text-right">{formatINR(data.sgst)}</td>
      <td className="px-4 py-2 text-right">{formatINR(data.cgst + data.sgst)}</td>
    </tr>
  );
}

// ── TDS Tab ─────────────────────────────────────────────────

function TDSTab({ data, loading }: { data: TDSData | null; loading: boolean }) {
  if (loading) {
    return <DataTable columns={tdsColumns} data={[]} loading />;
  }

  if (!data || data.deductions.length === 0) {
    return (
      <EmptyState
        icon={<Landmark className="h-8 w-8 text-muted-foreground" />}
        message="No TDS deductions"
        description="TDS deduction records will appear here for vendor invoices, bookings (> ₹50L), and lease invoices."
      />
    );
  }

  const { summary } = data;
  const sections = Object.entries(summary.bySection);

  return (
    <div className="space-y-4">
      {/* Section-wise summary */}
      <div className="grid gap-3 sm:grid-cols-3">
        {sections.map(([section, s]) => (
          <div key={section} className="rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase text-muted-foreground">
                Section {section}
              </span>
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium">
                {s.count} entries
              </span>
            </div>
            <p className="mt-2 text-lg font-bold">{formatINR(s.tdsDeducted)}</p>
            <p className="text-xs text-muted-foreground">
              on {formatINR(s.amountPaid)} paid
            </p>
          </div>
        ))}
      </div>

      {/* Total summary row */}
      <div className="flex flex-wrap items-center gap-4 rounded-lg border bg-muted/30 px-4 py-3 text-sm">
        <span className="font-medium">Totals:</span>
        <span>
          {summary.totalEntries} deductions · Amount Paid:{' '}
          <strong>{formatINR(summary.totalAmountPaid)}</strong> · TDS Deducted:{' '}
          <strong>{formatINR(summary.totalTDSDeducted)}</strong>
        </span>
      </div>

      <DataTable
        columns={tdsColumns}
        data={data.deductions}
        searchKey="deducteeName"
        searchPlaceholder="Search deductees…"
      />
    </div>
  );
}

// ── Shared Summary Card ─────────────────────────────────────

function SummaryCard({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={cn('rounded-lg border p-3', accent && 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800')}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn('mt-1 text-lg font-bold', accent && 'text-blue-700 dark:text-blue-400')}>{value}</p>
    </div>
  );
}
