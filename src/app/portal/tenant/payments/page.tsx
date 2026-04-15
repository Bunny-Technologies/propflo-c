'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { formatINR } from '@/utils/format-currency';
import { formatIST } from '@/utils/format-date';
import { CreditCard, AlertTriangle, Loader2 } from 'lucide-react';

interface TenantData {
  id: string;
}

interface PaymentRow {
  id: string;
  invoiceNumber: string;
  month: number;
  year: number;
  netPayable: string;
  paidAmount: string;
  paidAt: string | null;
  paymentRef: string | null;
  lease: {
    leaseNumber: string;
    unit: { unitNumber: string };
  };
}

const MONTH_SHORT = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function TenantPaymentsPage() {
  const router = useRouter();
  const [tenant, setTenant] = useState<TenantData | null>(null);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('portal_tenant');
    if (stored) setTenant(JSON.parse(stored));
    else router.push('/portal/tenant/login');
  }, [router]);

  const fetchPayments = useCallback(async () => {
    if (!tenant) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/portal/tenant/payments?tenantId=${tenant.id}`);
      if (!res.ok) throw new Error('Failed to load payments');
      const json = await res.json();
      setPayments(json.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load payments');
    } finally {
      setLoading(false);
    }
  }, [tenant]);

  useEffect(() => { fetchPayments(); }, [fetchPayments]);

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
          onClick={fetchPayments}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  const totalPaid = payments.reduce((sum, p) => sum + Number(p.paidAmount), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payment History</h1>
          <p className="text-sm text-gray-500 mt-1">All completed payments</p>
        </div>
        {payments.length > 0 && (
          <div className="bg-white rounded-xl border px-5 py-3 text-right">
            <p className="text-xs text-gray-500">Total Paid</p>
            <p className="text-lg font-bold text-green-600 font-mono">{formatINR(totalPaid)}</p>
          </div>
        )}
      </div>

      {payments.length === 0 ? (
        <div className="bg-white rounded-xl border py-16 text-center">
          <CreditCard className="h-10 w-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No payments recorded</p>
          <p className="text-sm text-gray-400 mt-1">Your payment history will appear here.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Invoice #</th>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Period</th>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Unit</th>
                  <th className="px-6 py-3 text-right font-medium text-gray-500">Invoice Amount</th>
                  <th className="px-6 py-3 text-right font-medium text-gray-500">Paid Amount</th>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Paid On</th>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Reference</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id} className="border-b last:border-b-0 hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-3 font-mono text-xs">{payment.invoiceNumber}</td>
                    <td className="px-6 py-3 text-gray-600">{MONTH_SHORT[payment.month]} {payment.year}</td>
                    <td className="px-6 py-3 text-gray-600">{payment.lease.unit.unitNumber}</td>
                    <td className="px-6 py-3 text-right font-mono">{formatINR(Number(payment.netPayable))}</td>
                    <td className="px-6 py-3 text-right font-mono font-semibold text-green-600">{formatINR(Number(payment.paidAmount))}</td>
                    <td className="px-6 py-3 text-gray-500">{payment.paidAt ? formatIST(payment.paidAt) : '—'}</td>
                    <td className="px-6 py-3 text-gray-500 font-mono text-xs">{payment.paymentRef ?? '—'}</td>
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
