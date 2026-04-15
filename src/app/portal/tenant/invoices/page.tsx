'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { formatINR } from '@/utils/format-currency';
import { formatIST } from '@/utils/format-date';
import { Receipt, AlertTriangle, Loader2 } from 'lucide-react';

interface TenantData {
  id: string;
  companyName: string;
}

interface LineItem {
  id: string;
  category: string;
  description: string;
  amount: string;
  gstRate: number | null;
  gstAmount: string;
}

interface InvoiceRow {
  id: string;
  invoiceNumber: string;
  month: number;
  year: number;
  subtotal: string;
  totalGst: string;
  netPayable: string;
  status: string;
  dueDate: string;
  lineItems: LineItem[];
}

const MONTH_SHORT = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function TenantInvoicesPage() {
  const router = useRouter();
  const [tenant, setTenant] = useState<TenantData | null>(null);
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('portal_tenant');
    if (stored) setTenant(JSON.parse(stored));
    else router.push('/portal/tenant/login');
  }, [router]);

  const fetchInvoices = useCallback(async () => {
    if (!tenant) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/portal/tenant/invoices?tenantId=${tenant.id}`);
      if (!res.ok) throw new Error('Failed to load invoices');
      const json = await res.json();
      setInvoices(json.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load invoices');
    } finally {
      setLoading(false);
    }
  }, [tenant]);

  useEffect(() => { fetchInvoices(); }, [fetchInvoices]);

  if (!tenant) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <AlertTriangle className="h-10 w-10 text-red-400 mb-4" />
        <p className="text-gray-700 font-medium">{error}</p>
        <button
          onClick={fetchInvoices}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
        <p className="text-sm text-gray-500 mt-1">View all your rental invoices</p>
      </div>

      {invoices.length === 0 ? (
        <div className="bg-white rounded-xl border py-16 text-center">
          <Receipt className="h-10 w-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No invoices found</p>
          <p className="text-sm text-gray-400 mt-1">Invoices will appear here once generated.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Invoice #</th>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Period</th>
                  <th className="px-6 py-3 text-right font-medium text-gray-500">Subtotal</th>
                  <th className="px-6 py-3 text-right font-medium text-gray-500">GST</th>
                  <th className="px-6 py-3 text-right font-medium text-gray-500">Net Payable</th>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Due Date</th>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Status</th>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-b last:border-b-0 hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-3 font-mono text-xs">{inv.invoiceNumber}</td>
                    <td className="px-6 py-3 text-gray-600">{MONTH_SHORT[inv.month]} {inv.year}</td>
                    <td className="px-6 py-3 text-right font-mono">{formatINR(Number(inv.subtotal))}</td>
                    <td className="px-6 py-3 text-right font-mono">{formatINR(Number(inv.totalGst))}</td>
                    <td className="px-6 py-3 text-right font-mono font-semibold">{formatINR(Number(inv.netPayable))}</td>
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
                    <td className="px-6 py-3">
                      <div className="flex gap-2">
                        <a
                          href={`/portal/tenant/invoices/${inv.id}`}
                          className="text-xs text-blue-600 hover:underline"
                        >
                          View
                        </a>
                        {inv.status !== 'PAID' && (
                          <button className="text-xs text-green-600 hover:underline">Pay</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
