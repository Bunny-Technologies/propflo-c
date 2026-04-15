'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import {
  Plus,
  Wallet,
  Download,
  AlertTriangle,
  FileWarning,
  Clock,
  Receipt,
  Home,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useProjectStore } from '@/stores/project-store';
import { formatINR } from '@/utils/format-currency';
import Link from 'next/link';

type TallyExportType = 'maintenance-bills' | 'vendor-invoices' | 'payments';

interface LeakItem {
  type: 'SOLD_NO_BOOKING' | 'OVERDUE_MILESTONE' | 'STALE_BILL' | 'UNPAID_INVOICE';
  description: string;
  amount: number;
  entityId: string;
  link: string;
}

interface LeakageData {
  leaks: LeakItem[];
  totalLeakage: number;
  count: number;
}

const LEAK_CONFIG: Record<
  LeakItem['type'],
  { label: string; icon: React.ComponentType<{ className?: string }>; highThreshold: number }
> = {
  SOLD_NO_BOOKING: { label: 'Missing Booking', icon: Home, highThreshold: 5000000_00 },
  OVERDUE_MILESTONE: { label: 'Overdue Milestone', icon: Clock, highThreshold: 1000000_00 },
  STALE_BILL: { label: 'Stale Bill', icon: FileWarning, highThreshold: 500000_00 },
  UNPAID_INVOICE: { label: 'Unpaid Invoice', icon: Receipt, highThreshold: 1000000_00 },
};

function downloadTallyExport(
  type: TallyExportType,
  startDate: string,
  endDate: string,
  projectId: string | null
) {
  const params = new URLSearchParams({ type });
  if (startDate) params.set('startDate', startDate);
  if (endDate) params.set('endDate', endDate);
  if (projectId) params.set('projectId', projectId);
  window.open(`/api/finance/tally-export?${params.toString()}`, '_blank');
}

function RevenueLeakageSection({ projectId }: { projectId: string | null }) {
  const [data, setData] = useState<LeakageData | null>(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(true);

  const fetchLeaks = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/finance/revenue-leakage?projectId=${projectId}`);
      if (res.ok) {
        setData(await res.json());
      }
    } catch {
      /* silently degrade — section is advisory */
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchLeaks();
  }, [fetchLeaks]);

  if (loading) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50/50 dark:border-amber-800 dark:bg-amber-950/30 p-4">
        <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
          <AlertTriangle className="h-5 w-5 animate-pulse" />
          <span className="text-sm font-medium">Scanning for revenue leakage…</span>
        </div>
      </div>
    );
  }

  if (!data || data.count === 0) return null;

  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50/50 dark:border-amber-800 dark:bg-amber-950/30">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between p-4"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900">
            <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-left">
            <h3 className="text-sm font-semibold text-amber-800 dark:text-amber-300">
              Revenue Leakage Detected
            </h3>
            <p className="text-xs text-amber-600 dark:text-amber-500">
              {data.count} issue{data.count !== 1 ? 's' : ''} totalling{' '}
              <span className="font-semibold">{formatINR(data.totalLeakage)}</span>
            </p>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="h-5 w-5 text-amber-600" />
        ) : (
          <ChevronDown className="h-5 w-5 text-amber-600" />
        )}
      </button>

      {expanded && (
        <div className="border-t border-amber-200 dark:border-amber-800 px-4 pb-4 pt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {data.leaks.map((leak) => {
            const cfg = LEAK_CONFIG[leak.type];
            const Icon = cfg.icon;
            const isHigh = leak.amount >= cfg.highThreshold;
            return (
              <div
                key={`${leak.type}-${leak.entityId}`}
                className={`rounded-lg border p-3 transition-colors ${
                  isHigh
                    ? 'border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-950/40'
                    : 'border-amber-200 bg-white dark:border-amber-700 dark:bg-amber-950/20'
                }`}
              >
                <div className="flex items-start gap-2">
                  <div
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${
                      isHigh
                        ? 'bg-red-100 dark:bg-red-900'
                        : 'bg-amber-100 dark:bg-amber-900'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${
                        isHigh
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-[10px] font-semibold uppercase tracking-wider ${
                          isHigh
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {cfg.label}
                      </span>
                      {leak.amount > 0 && (
                        <span className="text-xs font-bold text-gray-900 dark:text-gray-100">
                          {formatINR(leak.amount)}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-gray-700 dark:text-gray-300 line-clamp-2">
                      {leak.description}
                    </p>
                    <Link
                      href={leak.link}
                      className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400"
                    >
                      View details <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function CollectionsPage() {
  const [exportOpen, setExportOpen] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const projectId = useProjectStore((s) => s.currentProjectId);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setExportOpen(false);
      }
    }
    if (exportOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [exportOpen]);

  function handleExport(type: TallyExportType) {
    downloadTallyExport(type, startDate, endDate, projectId);
    setExportOpen(false);
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Collections"
        description="Track customer payments and collection status"
        action={
          <div className="flex items-center gap-2">
            <div className="relative" ref={dropdownRef}>
              <Button variant="outline" onClick={() => setExportOpen(!exportOpen)}>
                <Download className="mr-2 h-4 w-4" />Export to Tally
              </Button>
              {exportOpen && (
                <div className="absolute right-0 top-full mt-1 z-50 w-72 rounded-md border bg-popover p-2 shadow-md space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-medium mb-1 text-muted-foreground">From</label>
                      <input
                        type="date"
                        className="w-full rounded-md border px-2 py-1.5 text-xs bg-background"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1 text-muted-foreground">To</label>
                      <input
                        type="date"
                        className="w-full rounded-md border px-2 py-1.5 text-xs bg-background"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="border-t pt-1 space-y-0.5">
                    <button
                      className="w-full rounded-sm px-3 py-2 text-sm text-left hover:bg-accent"
                      onClick={() => handleExport('maintenance-bills')}
                    >
                      Maintenance Bills
                    </button>
                    <button
                      className="w-full rounded-sm px-3 py-2 text-sm text-left hover:bg-accent"
                      onClick={() => handleExport('vendor-invoices')}
                    >
                      Vendor Invoices
                    </button>
                    <button
                      className="w-full rounded-sm px-3 py-2 text-sm text-left hover:bg-accent"
                      onClick={() => handleExport('payments')}
                    >
                      Payments / Receipts
                    </button>
                  </div>
                </div>
              )}
            </div>
            <Button><Plus className="mr-2 h-4 w-4" />Record Payment</Button>
          </div>
        }
      />

      <RevenueLeakageSection projectId={projectId} />

      <EmptyState
        icon={<Wallet className="h-8 w-8 text-muted-foreground" />}
        message="No collections recorded"
        description="Record customer payments against bookings and invoices."
      />
    </div>
  );
}
