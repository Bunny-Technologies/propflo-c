'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { formatINR } from '@/utils/format-currency';
import { formatIST } from '@/utils/format-date';
import { ArrowLeft, AlertTriangle, Loader2, Download } from 'lucide-react';

interface LineItem {
  id: string;
  category: string;
  description: string;
  amount: string;
  gstRate: number | null;
  gstAmount: string;
}

interface InvoiceDetail {
  id: string;
  invoiceNumber: string;
  month: number;
  year: number;
  rentAmount: string;
  camAmount: string;
  powerCharge: string;
  waterCharge: string;
  otherCharges: string;
  subtotal: string;
  gstOnRent: string;
  gstOnCam: string;
  totalGst: string;
  tdsDeducted: string;
  netPayable: string;
  dueDate: string;
  status: string;
  paidAt: string | null;
  paidAmount: string;
  lease: {
    leaseNumber: string;
    unit: {
      unitNumber: string;
      superArea: number | null;
      carpetArea: number | null;
    };
  };
  lineItems: LineItem[];
}

const MONTH_NAMES = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function TenantInvoiceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const invoiceId = params.id as string;

  const [invoice, setInvoice] = useState<InvoiceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('portal_tenant');
    if (!stored) router.push('/portal/tenant/login');
  }, [router]);

  const fetchInvoice = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/leasing/invoices/${invoiceId}`);
      if (!res.ok) throw new Error('Failed to load invoice');
      const json = await res.json();
      setInvoice(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load invoice');
    } finally {
      setLoading(false);
    }
  }, [invoiceId]);

  useEffect(() => { fetchInvoice(); }, [fetchInvoice]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <AlertTriangle className="h-10 w-10 text-red-400 mb-4" />
        <p className="text-gray-700 font-medium">{error ?? 'Invoice not found'}</p>
        <button
          onClick={fetchInvoice}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  const area = invoice.lease.unit.superArea ?? invoice.lease.unit.carpetArea;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.push('/portal/tenant/invoices')}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 text-gray-600" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">Invoice {invoice.invoiceNumber}</h1>
          <p className="text-sm text-gray-500">{MONTH_NAMES[invoice.month]} {invoice.year}</p>
        </div>
        <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
          invoice.status === 'PAID'
            ? 'bg-green-50 text-green-700 border border-green-200'
            : invoice.status === 'OVERDUE'
            ? 'bg-red-50 text-red-700 border border-red-200'
            : 'bg-yellow-50 text-yellow-700 border border-yellow-200'
        }`}>
          {invoice.status.replace(/_/g, ' ')}
        </span>
        <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm text-gray-600 hover:bg-gray-50 transition-colors">
          <Download className="h-4 w-4" />
          Download
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border p-5 space-y-2">
          <h3 className="text-sm font-medium text-gray-500">Lease Details</h3>
          <p className="font-semibold text-gray-900">Lease: {invoice.lease.leaseNumber}</p>
          <p className="text-sm text-gray-600">Unit: {invoice.lease.unit.unitNumber}</p>
          {area && <p className="text-sm text-gray-600">Area: {area} sq.ft</p>}
        </div>
        <div className="bg-white rounded-xl border p-5 space-y-2">
          <h3 className="text-sm font-medium text-gray-500">Payment Info</h3>
          <p className="text-sm text-gray-600">Due Date: {formatIST(invoice.dueDate)}</p>
          {invoice.paidAt && (
            <p className="text-sm text-green-600">Paid on: {formatIST(invoice.paidAt)}</p>
          )}
        </div>
      </div>

      {invoice.lineItems.length > 0 ? (
        <div className="bg-white rounded-xl border">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Category</th>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Description</th>
                  <th className="px-6 py-3 text-right font-medium text-gray-500">Amount</th>
                  <th className="px-6 py-3 text-right font-medium text-gray-500">GST Rate</th>
                  <th className="px-6 py-3 text-right font-medium text-gray-500">GST</th>
                </tr>
              </thead>
              <tbody>
                {invoice.lineItems.map((li) => (
                  <tr key={li.id} className="border-b last:border-b-0 hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-3">
                      <span className="text-xs font-medium text-gray-500">{li.category}</span>
                    </td>
                    <td className="px-6 py-3 text-gray-700">{li.description}</td>
                    <td className="px-6 py-3 text-right font-mono">{formatINR(Number(li.amount))}</td>
                    <td className="px-6 py-3 text-right text-gray-500">{li.gstRate ? `${li.gstRate}%` : '—'}</td>
                    <td className="px-6 py-3 text-right font-mono">{formatINR(Number(li.gstAmount))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border p-5 space-y-2">
          <h3 className="text-sm font-medium text-gray-500">Charge Summary</h3>
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between"><span className="text-gray-600">Rent</span><span className="font-mono">{formatINR(Number(invoice.rentAmount))}</span></div>
            <div className="flex justify-between"><span className="text-gray-600">CAM</span><span className="font-mono">{formatINR(Number(invoice.camAmount))}</span></div>
            {Number(invoice.powerCharge) > 0 && <div className="flex justify-between"><span className="text-gray-600">Power</span><span className="font-mono">{formatINR(Number(invoice.powerCharge))}</span></div>}
            {Number(invoice.waterCharge) > 0 && <div className="flex justify-between"><span className="text-gray-600">Water</span><span className="font-mono">{formatINR(Number(invoice.waterCharge))}</span></div>}
            {Number(invoice.otherCharges) > 0 && <div className="flex justify-between"><span className="text-gray-600">Other Charges</span><span className="font-mono">{formatINR(Number(invoice.otherCharges))}</span></div>}
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border p-6">
        <div className="max-w-md ml-auto space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Subtotal</span>
            <span className="font-mono">{formatINR(Number(invoice.subtotal))}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">GST on Rent (18%)</span>
            <span className="font-mono">{formatINR(Number(invoice.gstOnRent))}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">GST on CAM (18%)</span>
            <span className="font-mono">{formatINR(Number(invoice.gstOnCam))}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Total GST</span>
            <span className="font-mono">{formatINR(Number(invoice.totalGst))}</span>
          </div>
          <div className="flex justify-between text-sm border-t pt-2">
            <span className="text-gray-500">TDS Deducted (10%)</span>
            <span className="font-mono text-red-600">−{formatINR(Number(invoice.tdsDeducted))}</span>
          </div>
          <div className="flex justify-between font-semibold text-base border-t pt-2">
            <span className="text-gray-900">Net Payable</span>
            <span className="font-mono">{formatINR(Number(invoice.netPayable))}</span>
          </div>
          {invoice.paidAt && (
            <div className="flex justify-between text-sm text-green-600 pt-1">
              <span>Paid on {formatIST(invoice.paidAt)}</span>
              <span className="font-mono">{formatINR(Number(invoice.paidAmount))}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
