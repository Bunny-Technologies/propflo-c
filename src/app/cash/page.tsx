'use client';

import { useEffect, useState, useCallback } from 'react';
import { useCashSessionStore } from '@/stores/cash-session-store';
import PinEntryModal from '@/components/cash/pin-entry-modal';
import { DataTable } from '@/components/shared/data-table';
import { StatusBadge } from '@/components/shared/status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { formatINR } from '@/utils/format-currency';
import { formatIST } from '@/utils/format-date';
import {
  Plus,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  Download,
  BookOpen,
  Banknote,
} from 'lucide-react';
import Link from 'next/link';
import { ColumnDef } from '@tanstack/react-table';

interface Summary {
  cashInHand: string;
  cashInMonth: string;
  cashOutMonth: string;
  pendingApproval: number;
}

interface LedgerEntry {
  id: string;
  transactionDate: string;
  type: string;
  category: string;
  partyName: string;
  cashIn: string;
  cashOut: string;
  runningBalance: string;
  isApproved: boolean;
  isFormalised: boolean;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const CATEGORY_LABELS: Record<string, string> = {
  CONTRACTOR_ADVANCE: 'Contractor Advance',
  CONTRACTOR_PAYMENT: 'Contractor Payment',
  SITE_PETTY_CASH: 'Site Petty Cash',
  CUSTOMER_TOKEN: 'Customer Token',
  CUSTOMER_BOOKING: 'Customer Booking',
  LAND_PAYMENT: 'Land Payment',
  LAND_BROKERAGE: 'Land Brokerage',
  MATERIAL_PURCHASE: 'Material Purchase',
  LABOUR_PAYMENT: 'Labour Payment',
  GOVERNMENT_FEES: 'Government Fees',
  OFFICE_EXPENSE: 'Office Expense',
  BANK_DEPOSIT: 'Bank Deposit',
  BANK_WITHDRAWAL: 'Bank Withdrawal',
  OTHER: 'Other',
};

const TYPE_LABELS: Record<string, string> = {
  CASH_IN: 'Cash In',
  CASH_OUT: 'Cash Out',
  TRANSFER_TO_BANK: 'Bank Deposit',
  TRANSFER_FROM_BANK: 'Bank Withdrawal',
};

const TYPE_COLORS: Record<string, string> = {
  CASH_IN: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  CASH_OUT: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  TRANSFER_TO_BANK: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  TRANSFER_FROM_BANK: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
};

function getEntryStatus(entry: LedgerEntry): string {
  if (entry.isFormalised) return 'FORMALIZED';
  if (entry.isApproved) return 'APPROVED';
  return 'PENDING';
}

const columns: ColumnDef<LedgerEntry, unknown>[] = [
  {
    accessorKey: 'transactionDate',
    header: 'Date',
    cell: ({ row }) => formatIST(row.original.transactionDate),
  },
  {
    accessorKey: 'type',
    header: 'Type',
    cell: ({ row }) => (
      <span
        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
          TYPE_COLORS[row.original.type] || 'bg-gray-100 text-gray-700'
        }`}
      >
        {TYPE_LABELS[row.original.type] || row.original.type}
      </span>
    ),
  },
  {
    accessorKey: 'category',
    header: 'Category',
    cell: ({ row }) =>
      CATEGORY_LABELS[row.original.category] || row.original.category,
  },
  {
    accessorKey: 'partyName',
    header: 'Party',
  },
  {
    accessorKey: 'cashIn',
    header: 'Cash In',
    cell: ({ row }) => {
      const val = BigInt(row.original.cashIn);
      return val > 0 ? (
        <span className="font-medium text-emerald-600 dark:text-emerald-400">
          {formatINR(val)}
        </span>
      ) : (
        <span className="text-gray-400">—</span>
      );
    },
  },
  {
    accessorKey: 'cashOut',
    header: 'Cash Out',
    cell: ({ row }) => {
      const val = BigInt(row.original.cashOut);
      return val > 0 ? (
        <span className="font-medium text-red-600 dark:text-red-400">
          {formatINR(val)}
        </span>
      ) : (
        <span className="text-gray-400">—</span>
      );
    },
  },
  {
    accessorKey: 'runningBalance',
    header: 'Balance',
    cell: ({ row }) => formatINR(BigInt(row.original.runningBalance)),
  },
  {
    id: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = getEntryStatus(row.original);
      return <StatusBadge status={status} />;
    },
  },
];

export default function CashDashboardPage() {
  const { isVerified, isExpired } = useCashSessionStore();
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  useEffect(() => {
    if (!isVerified || isExpired()) {
      setShowPin(true);
    }
  }, [isVerified, isExpired]);

  const fetchData = useCallback(async () => {
    if (!isVerified || isExpired()) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      if (typeFilter) params.set('type', typeFilter);
      if (categoryFilter) params.set('category', categoryFilter);

      const [summaryRes, ledgerRes] = await Promise.all([
        fetch('/api/cash/summary'),
        fetch(`/api/cash/ledger?${params}`),
      ]);

      if (summaryRes.ok) {
        setSummary(await summaryRes.json());
      }
      if (ledgerRes.ok) {
        const json = await ledgerRes.json();
        setEntries(json.data || []);
        setPagination(json.pagination || null);
      }
    } catch {
      /* network error */
    }
    setLoading(false);
  }, [isVerified, isExpired, page, typeFilter, categoryFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (!isVerified) {
    return <PinEntryModal open={showPin} onClose={() => setShowPin(false)} />;
  }

  if (loading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Cash In Hand"
          value={formatINR(BigInt(summary?.cashInHand ?? '0'))}
          icon={<Wallet className="h-5 w-5" />}
          color="amber"
        />
        <StatCard
          label="Cash Out This Month"
          value={formatINR(BigInt(summary?.cashOutMonth ?? '0'))}
          icon={<ArrowUpRight className="h-5 w-5" />}
          color="red"
        />
        <StatCard
          label="Cash In This Month"
          value={formatINR(BigInt(summary?.cashInMonth ?? '0'))}
          icon={<ArrowDownLeft className="h-5 w-5" />}
          color="emerald"
        />
        <StatCard
          label="Pending Approval"
          value={String(summary?.pendingApproval ?? 0)}
          icon={<Clock className="h-5 w-5" />}
          color="blue"
        />
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3">
        <Link href="/cash/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Entry
          </Button>
        </Link>
        <Link href="/cash/petty-cash">
          <Button variant="outline">
            <Banknote className="mr-2 h-4 w-4" />
            Petty Cash
          </Button>
        </Link>
        <Button variant="outline" disabled>
          <Download className="mr-2 h-4 w-4" />
          Export
        </Button>
        <Link href="/cash/audit">
          <Button variant="outline">
            <BookOpen className="mr-2 h-4 w-4" />
            Audit Log
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
        >
          <option value="">All Types</option>
          {Object.entries(TYPE_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
        >
          <option value="">All Categories</option>
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>

      {/* Ledger Table */}
      {entries.length === 0 ? (
        <EmptyState
          icon={<Wallet className="h-8 w-8 text-muted-foreground" />}
          message="No cash entries yet"
          description="Start by recording your first cash transaction"
          action={
            <Link href="/cash/new">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Entry
              </Button>
            </Link>
          }
        />
      ) : (
        <DataTable
          columns={columns}
          data={entries}
          searchKey="partyName"
          searchPlaceholder="Search by party name..."
          pagination={pagination ?? undefined}
          onPageChange={setPage}
        />
      )}

      <PinEntryModal open={showPin} onClose={() => setShowPin(false)} />
    </div>
  );
}

const CARD_COLORS: Record<string, { bg: string; icon: string }> = {
  amber: {
    bg: 'bg-amber-50 dark:bg-amber-900/20',
    icon: 'text-amber-600 dark:text-amber-400',
  },
  red: {
    bg: 'bg-red-50 dark:bg-red-900/20',
    icon: 'text-red-600 dark:text-red-400',
  },
  emerald: {
    bg: 'bg-emerald-50 dark:bg-emerald-900/20',
    icon: 'text-emerald-600 dark:text-emerald-400',
  },
  blue: {
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    icon: 'text-blue-600 dark:text-blue-400',
  },
};

function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  color: string;
}) {
  const colors = CARD_COLORS[color] ?? CARD_COLORS.amber;
  return (
    <div className="rounded-xl border bg-white p-5 dark:bg-gray-900 dark:border-gray-800">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-lg ${colors.bg}`}
        >
          <span className={colors.icon}>{icon}</span>
        </div>
      </div>
      <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
        {value}
      </p>
    </div>
  );
}
