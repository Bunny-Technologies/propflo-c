'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { formatINR } from '@/utils/format-currency';
import { formatIST } from '@/utils/format-date';
import {
  IndianRupee,
  Receipt,
  Ticket,
  CreditCard,
  HeadphonesIcon,
  FileText,
  AlertTriangle,
  Loader2,
} from 'lucide-react';

interface TenantData {
  id: string;
  companyName: string;
  contactPerson: string;
  projectId: string;
}

interface InvoiceRow {
  id: string;
  invoiceNumber: string;
  month: number;
  year: number;
  netPayable: string;
  status: string;
  dueDate: string;
}

const MONTH_SHORT = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function TenantDashboardPage() {
  const router = useRouter();
  const [tenant, setTenant] = useState<TenantData | null>(null);
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [stats, setStats] = useState({ outstanding: 0, totalInvoices: 0, openTickets: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('portal_tenant');
    if (stored) {
      setTenant(JSON.parse(stored));
    } else {
      router.push('/portal/tenant/login');
    }
  }, [router]);

  const fetchData = useCallback(async () => {
    if (!tenant) return;
    setLoading(true);
    setError(null);
    try {
      const [invRes, ticketRes] = await Promise.all([
        fetch(`/api/portal/tenant/invoices?tenantId=${tenant.id}`),
        fetch(`/api/portal/tenant/tickets?tenantId=${tenant.id}`),
      ]);

      if (!invRes.ok) throw new Error('Failed to load invoices');

      const invJson = await invRes.json();
      const allInvoices: InvoiceRow[] = invJson.data ?? [];

      const outstanding = allInvoices
        .filter((i) => i.status !== 'PAID')
        .reduce((sum, i) => sum + Number(i.netPayable), 0);

      let openTickets = 0;
      if (ticketRes.ok) {
        const ticketJson = await ticketRes.json();
        openTickets = (ticketJson.data ?? []).filter(
          (t: { status: string }) => t.status !== 'RESOLVED' && t.status !== 'CLOSED'
        ).length;
      }

      setStats({ outstanding, totalInvoices: allInvoices.length, openTickets });
      setInvoices(allInvoices.slice(0, 5));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [tenant]);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (!tenant) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 bg-gray-200 rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl border p-6 space-y-3">
              <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
              <div className="h-8 w-32 bg-gray-200 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <AlertTriangle className="h-10 w-10 text-red-400 mb-4" />
        <p className="text-gray-700 font-medium">{error}</p>
        <button
          onClick={fetchData}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Outstanding Dues',
      value: formatINR(stats.outstanding),
      icon: IndianRupee,
      color: 'text-red-600 bg-red-50',
    },
    {
      label: 'Total Invoices',
      value: stats.totalInvoices.toString(),
      icon: Receipt,
      color: 'text-blue-600 bg-blue-50',
    },
    {
      label: 'Open Tickets',
      value: stats.openTickets.toString(),
      icon: Ticket,
      color: 'text-amber-600 bg-amber-50',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome, {tenant.contactPerson}
        </h1>
        <p className="text-sm text-gray-500 mt-1">{tenant.companyName}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-white rounded-xl border p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.label}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${card.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <a
          href="/portal/tenant/invoices"
          className="flex items-center gap-3 bg-white rounded-xl border p-4 hover:shadow-md transition-shadow group"
        >
          <div className="p-2 rounded-lg bg-green-50 text-green-600 group-hover:bg-green-100">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <p className="font-medium text-gray-900 text-sm">Pay Now</p>
            <p className="text-xs text-gray-500">View and pay pending invoices</p>
          </div>
        </a>
        <a
          href="/portal/tenant/tickets"
          className="flex items-center gap-3 bg-white rounded-xl border p-4 hover:shadow-md transition-shadow group"
        >
          <div className="p-2 rounded-lg bg-amber-50 text-amber-600 group-hover:bg-amber-100">
            <HeadphonesIcon className="h-5 w-5" />
          </div>
          <div>
            <p className="font-medium text-gray-900 text-sm">Raise Ticket</p>
            <p className="text-xs text-gray-500">Report an issue or request</p>
          </div>
        </a>
        <a
          href="/portal/tenant/profile"
          className="flex items-center gap-3 bg-white rounded-xl border p-4 hover:shadow-md transition-shadow group"
        >
          <div className="p-2 rounded-lg bg-blue-50 text-blue-600 group-hover:bg-blue-100">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <p className="font-medium text-gray-900 text-sm">View Documents</p>
            <p className="text-xs text-gray-500">Your profile and documents</p>
          </div>
        </a>
      </div>

      <div className="bg-white rounded-xl border">
        <div className="px-6 py-4 border-b">
          <h2 className="font-semibold text-gray-900">Recent Invoices</h2>
        </div>
        {invoices.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Receipt className="h-8 w-8 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-500">No invoices yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Invoice #</th>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Period</th>
                  <th className="px-6 py-3 text-right font-medium text-gray-500">Amount</th>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Due Date</th>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Status</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-b last:border-b-0 hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-3">
                      <a href={`/portal/tenant/invoices/${inv.id}`} className="font-mono text-xs text-blue-600 hover:underline">
                        {inv.invoiceNumber}
                      </a>
                    </td>
                    <td className="px-6 py-3 text-gray-600">{MONTH_SHORT[inv.month]} {inv.year}</td>
                    <td className="px-6 py-3 text-right font-mono font-medium">{formatINR(Number(inv.netPayable))}</td>
                    <td className="px-6 py-3 text-gray-500">{formatIST(inv.dueDate)}</td>
                    <td className="px-6 py-3">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        inv.status === 'PAID'
                          ? 'bg-green-50 text-green-700 border border-green-200'
                          : inv.status === 'OVERDUE'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-yellow-50 text-yellow-700 border border-yellow-200'
                      }`}>
                        {inv.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
