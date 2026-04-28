'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import dynamic from 'next/dynamic';
import { ColumnDef } from '@tanstack/react-table';
import { useProjectStore } from '@/stores/project-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { DataTable } from '@/components/shared/data-table';
import { StatCard } from '@/components/shared/stat-card';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatINR } from '@/utils/format-currency';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { toast } from 'sonner';
import {
  Banknote,
  Calculator,
  CheckCircle,
  CreditCard,
  Download,
  FileSpreadsheet,
  Loader2,
} from 'lucide-react';

const payrollExportColumns = [
  { header: 'Employee', accessor: (r: PayrollRow) => r.employee.name },
  { header: 'Designation', accessor: (r: PayrollRow) => r.employee.designation },
  { header: 'Month', accessor: (r: PayrollRow) => String(r.month) },
  { header: 'Year', accessor: (r: PayrollRow) => String(r.year) },
  { header: 'Days Present', accessor: (r: PayrollRow) => String(r.daysPresent) },
  { header: 'Days Absent', accessor: (r: PayrollRow) => String(r.daysAbsent) },
  { header: 'Days Leave', accessor: (r: PayrollRow) => String(r.daysLeave) },
  { header: 'Basic Salary', accessor: 'basicSalary', format: 'currency' },
  { header: 'DA', accessor: 'da', format: 'currency' },
  { header: 'HRA', accessor: 'hra', format: 'currency' },
  { header: 'Conveyance', accessor: 'conveyance', format: 'currency' },
  { header: 'OT Hours', accessor: (r: PayrollRow) => String(r.otHours) },
  { header: 'OT Amount', accessor: 'otAmount', format: 'currency' },
  { header: 'Gross Earnings', accessor: 'grossEarnings', format: 'currency' },
  { header: 'PF (Employee)', accessor: 'pfEmployee', format: 'currency' },
  { header: 'PF (Employer)', accessor: 'pfEmployer', format: 'currency' },
  { header: 'ESI (Employee)', accessor: 'esiEmployee', format: 'currency' },
  { header: 'ESI (Employer)', accessor: 'esiEmployer', format: 'currency' },
  { header: 'Professional Tax', accessor: 'professionalTax', format: 'currency' },
  { header: 'TDS', accessor: 'tds', format: 'currency' },
  { header: 'Other Deductions', accessor: 'otherDeductions', format: 'currency' },
  { header: 'Total Deductions', accessor: 'totalDeductions', format: 'currency' },
  { header: 'Net Payable', accessor: 'netPayable', format: 'currency' },
  { header: 'Status', accessor: 'status' },
] satisfies ExportColumn<PayrollRow>[];
// xlsx is dynamically imported in downloadPayrollExcel for smaller bundle

const BarChart = dynamic(
  () => import('recharts').then((m) => m.BarChart),
  { ssr: false }
);
const Bar = dynamic(
  () => import('recharts').then((m) => m.Bar),
  { ssr: false }
);
const XAxis = dynamic(
  () => import('recharts').then((m) => m.XAxis),
  { ssr: false }
);
const YAxis = dynamic(
  () => import('recharts').then((m) => m.YAxis),
  { ssr: false }
);
const Tooltip = dynamic(
  () => import('recharts').then((m) => m.Tooltip),
  { ssr: false }
);
const ResponsiveContainer = dynamic(
  () => import('recharts').then((m) => m.ResponsiveContainer),
  { ssr: false }
);

interface EmployeeRecord {
  id: string;
  name: string;
  designation: string;
}

interface PayrollRow {
  id: string;
  employeeId: string;
  month: number;
  year: number;
  basicSalary: string;
  da: string;
  hra: string;
  conveyance: string;
  otHours: number;
  otRate: string;
  otAmount: string;
  grossEarnings: string;
  pfEmployee: string;
  pfEmployer: string;
  esiEmployee: string;
  esiEmployer: string;
  professionalTax: string;
  tds: string;
  otherDeductions: string;
  totalDeductions: string;
  netPayable: string;
  status: string;
  daysPresent: number;
  daysAbsent: number;
  daysLeave: number;
  employee: EmployeeRecord;
}

interface TrendPoint {
  label: string;
  total: number;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function n(s: string): number {
  return Number(s);
}

export default function PayrollPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [generating, setGenerating] = useState(false);
  const [approving, setApproving] = useState(false);
  const [paymentRef, setPaymentRef] = useState('');
  const [markingPaid, setMarkingPaid] = useState(false);
  const [trend, setTrend] = useState<TrendPoint[]>([]);

  const payrollUrl = projectId
    ? `/api/hr/payroll?month=${month}&year=${year}&projectId=${projectId}&limit=200`
    : null;
  const { data: payrollResponse, isLoading: loading, mutate } = useSWRFetch<{ data: PayrollRow[] }>(payrollUrl);
  const records = payrollResponse?.data ?? [];

  const fetchTrend = useCallback(async () => {
    if (!projectId) return;
    const points: TrendPoint[] = [];
    for (let i = 5; i >= 0; i--) {
      let m = month - i;
      let y = year;
      while (m <= 0) { m += 12; y -= 1; }
      const params = new URLSearchParams({
        month: String(m),
        year: String(y),
        projectId,
        limit: '200',
      });
      const res = await fetch(`/api/hr/payroll?${params}`);
      const json = await res.json();
      const rows: PayrollRow[] = json.data ?? [];
      const total = rows.reduce((sum, r) => sum + n(r.netPayable), 0);
      points.push({ label: `${MONTHS[m - 1]?.substring(0, 3)} ${y}`, total: total / 100 });
    }
    setTrend(points);
  }, [projectId, month, year]);

  useEffect(() => {
    fetchTrend();
  }, [fetchTrend]);

  const generatePayroll = async () => {
    if (!projectId) return;
    setGenerating(true);
    try {
      await fetch('/api/hr/payroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ month, year, projectId }),
      });
      await mutate();
      await fetchTrend();
    } finally {
      setGenerating(false);
    }
  };

  const approveAll = async () => {
    if (!projectId) return;
    setApproving(true);
    try {
      const res = await fetch('/api/hr/payroll', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'approve', month, year, projectId }),
      });
      if (!res.ok) throw new Error('Failed to approve payroll');
      toast.success('Payroll approved');
      await mutate();
    } catch (err) {
      toast.error('Failed to approve payroll');
    } finally {
      setApproving(false);
    }
  };

  const markPaid = async () => {
    if (!projectId) return;
    setMarkingPaid(true);
    try {
      const res = await fetch('/api/hr/payroll', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'markPaid', month, year, projectId, paymentRef }),
      });
      if (!res.ok) throw new Error('Failed to mark payroll as paid');
      toast.success('Payroll marked as paid');
      setPaymentRef('');
      await mutate();
    } catch (err) {
      toast.error('Failed to mark payroll as paid');
    } finally {
      setMarkingPaid(false);
    }
  };

  const downloadSlip = (id: string) => {
    window.open(`/api/hr/payroll/${id}/slip`, '_blank');
  };

  const exportExcel = async () => {
    const rows = records.map((r) => ({
      'Employee': r.employee.name,
      'Designation': r.employee.designation,
      'Days Present': r.daysPresent,
      'Basic (₹)': n(r.basicSalary) / 100,
      'DA (₹)': n(r.da) / 100,
      'HRA (₹)': n(r.hra) / 100,
      'Conveyance (₹)': n(r.conveyance) / 100,
      'OT (₹)': n(r.otAmount) / 100,
      'Gross (₹)': n(r.grossEarnings) / 100,
      'PF (₹)': n(r.pfEmployee) / 100,
      'ESI (₹)': n(r.esiEmployee) / 100,
      'PT (₹)': n(r.professionalTax) / 100,
      'TDS (₹)': n(r.tds) / 100,
      'Net Payable (₹)': n(r.netPayable) / 100,
      'Status': r.status,
    }));
    const XLSX = await import('xlsx');
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Payroll');
    XLSX.writeFile(wb, `Payroll_${MONTHS[month - 1]}_${year}.xlsx`);
  };

  const totals = useMemo(() => {
    let totalSalary = 0;
    let totalPF = 0;
    let totalESI = 0;
    for (const r of records) {
      totalSalary += n(r.netPayable);
      totalPF += n(r.pfEmployee) + n(r.pfEmployer);
      totalESI += n(r.esiEmployee) + n(r.esiEmployer);
    }
    return { totalSalary, totalPF, totalESI };
  }, [records]);

  const summaryRow = useMemo(() => {
    let basic = 0, gross = 0, pf = 0, esi = 0, pt = 0, net = 0;
    for (const r of records) {
      basic += n(r.basicSalary);
      gross += n(r.grossEarnings);
      pf += n(r.pfEmployee);
      esi += n(r.esiEmployee);
      pt += n(r.professionalTax);
      net += n(r.netPayable);
    }
    return { basic, gross, pf, esi, pt, net };
  }, [records]);

  const hasDrafts = records.some((r) => r.status === 'DRAFT');
  const hasApproved = records.some((r) => r.status === 'APPROVED');

  const columns: ColumnDef<PayrollRow, unknown>[] = [
    { accessorKey: 'employee.name', header: 'Employee', cell: ({ row }) => (
      <span className="font-medium">{row.original.employee.name}</span>
    )},
    { accessorKey: 'employee.designation', header: 'Designation' },
    { accessorKey: 'daysPresent', header: 'Days' },
    { id: 'basic', header: 'Basic', cell: ({ row }) => formatINR(n(row.original.basicSalary)) },
    { id: 'gross', header: 'Gross', cell: ({ row }) => formatINR(n(row.original.grossEarnings)) },
    { id: 'pf', header: 'PF', cell: ({ row }) => formatINR(n(row.original.pfEmployee)) },
    { id: 'esi', header: 'ESI', cell: ({ row }) => formatINR(n(row.original.esiEmployee)) },
    { id: 'pt', header: 'PT', cell: ({ row }) => formatINR(n(row.original.professionalTax)) },
    { id: 'net', header: 'Net Payable', cell: ({ row }) => (
      <span className="font-semibold">{formatINR(n(row.original.netPayable))}</span>
    )},
    { accessorKey: 'status', header: 'Status', cell: ({ row }) => (
      <StatusBadge status={row.original.status} />
    )},
    { id: 'actions', header: '', cell: ({ row }) => (
      <Button variant="outline" size="sm" onClick={() => downloadSlip(row.original.id)}>
        <Download className="mr-1 h-3.5 w-3.5" /> Slip
      </Button>
    )},
  ];

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Payroll"
        description={`${MONTHS[month - 1]} ${year} — Process monthly payroll and salary disbursements`}
        action={
          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="rounded-md border bg-background px-3 py-2 text-sm"
            >
              {MONTHS.map((m, i) => (
                <option key={i} value={i + 1}>{m}</option>
              ))}
            </select>
            <Input
              type="number"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="w-24"
              min={2020}
              max={2030}
            />
            <ExportButton data={records} columns={payrollExportColumns} filename="payroll" />
            <Button onClick={generatePayroll} disabled={generating || !projectId}>
              {generating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Calculator className="mr-2 h-4 w-4" />}
              Generate Payroll
            </Button>
          </div>
        }
      />

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Salary Expense"
          value={Math.round(totals.totalSalary / 100)}
          prefix="₹"
          accentColor="blue"
          description={`${records.length} employees`}
        />
        <StatCard
          label="Total PF Contribution"
          value={Math.round(totals.totalPF / 100)}
          prefix="₹"
          accentColor="green"
          description="Employee + Employer"
        />
        <StatCard
          label="Total ESI Contribution"
          value={Math.round(totals.totalESI / 100)}
          prefix="₹"
          accentColor="purple"
          description="Employee + Employer"
        />
      </div>

      {/* Monthly Salary Trend Chart */}
      {trend.length > 0 && trend.some((t) => t.total > 0) && (
        <div className="rounded-xl border bg-card p-5">
          <h3 className="mb-4 text-sm font-medium text-muted-foreground">Monthly Salary Trend (Last 6 Months)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend}>
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(v: number) => `₹${(v / 1000).toFixed(0)}K`} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Net Salary']} />
                <Bar dataKey="total" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      {records.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          {hasDrafts && (
            <Button variant="outline" onClick={approveAll} disabled={approving}>
              {approving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
              Approve All
            </Button>
          )}
          {hasApproved && (
            <div className="flex items-center gap-2">
              <Input
                placeholder="Payment Ref (UTR/Txn)"
                value={paymentRef}
                onChange={(e) => setPaymentRef(e.target.value)}
                className="w-52"
              />
              <Button variant="outline" onClick={markPaid} disabled={markingPaid}>
                {markingPaid ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CreditCard className="mr-2 h-4 w-4" />}
                Mark Paid
              </Button>
            </div>
          )}
          <Button variant="outline" onClick={exportExcel}>
            <FileSpreadsheet className="mr-2 h-4 w-4" /> Export Excel
          </Button>
        </div>
      )}

      {/* DataTable or Empty State */}
      {loading ? (
        <DataTable columns={columns} data={[]} loading />
      ) : records.length === 0 ? (
        <EmptyState
          icon={<Banknote className="h-8 w-8 text-muted-foreground" />}
          message="No payroll processed"
          description={`Generate payroll for ${MONTHS[month - 1]} ${year} to see salary calculations here.`}
          action={
            <Button onClick={generatePayroll} disabled={generating || !projectId}>
              <Calculator className="mr-2 h-4 w-4" /> Generate Payroll
            </Button>
          }
        />
      ) : (
        <>
          <DataTable columns={columns} data={records} searchKey="employee.name" searchPlaceholder="Search employees..." />
          {/* Summary Totals Row */}
          <div className="rounded-lg border bg-muted/30 px-4 py-3">
            <div className="grid grid-cols-6 gap-4 text-sm font-semibold">
              <div>
                <span className="text-muted-foreground text-xs">Total Basic</span>
                <p>{formatINR(summaryRow.basic)}</p>
              </div>
              <div>
                <span className="text-muted-foreground text-xs">Total Gross</span>
                <p>{formatINR(summaryRow.gross)}</p>
              </div>
              <div>
                <span className="text-muted-foreground text-xs">Total PF</span>
                <p>{formatINR(summaryRow.pf)}</p>
              </div>
              <div>
                <span className="text-muted-foreground text-xs">Total ESI</span>
                <p>{formatINR(summaryRow.esi)}</p>
              </div>
              <div>
                <span className="text-muted-foreground text-xs">Total PT</span>
                <p>{formatINR(summaryRow.pt)}</p>
              </div>
              <div>
                <span className="text-muted-foreground text-xs">Net Payable</span>
                <p className="text-base">{formatINR(summaryRow.net)}</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
