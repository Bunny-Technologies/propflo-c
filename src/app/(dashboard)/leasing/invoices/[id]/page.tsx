'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { StatusBadge } from '@/components/shared/status-badge';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { formatINR } from '@/utils/format-currency';
import { formatIST } from '@/utils/format-date';
import { Receipt, AlertTriangle, RefreshCw, ArrowLeft, Download } from 'lucide-react';
import Link from 'next/link';
import { PDFInvoiceButton, type InvoicePDFData } from '@/components/shared/pdf-invoice';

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
  createdAt: string;
  tenant: {
    companyName: string;
    contactPerson: string | null;
    gstin: string | null;
  };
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

export default function InvoiceDetailPage() {
  const params = useParams();
  const invoiceId = params.id as string;

  const [invoice, setInvoice] = useState<InvoiceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInvoice = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/leasing/invoices/${invoiceId}`);
      if (!res.ok) throw new Error('Failed to fetch invoice');
      const json = await res.json();
      setInvoice(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [invoiceId]);

  useEffect(() => { fetchInvoice(); }, [fetchInvoice]);

  if (loading) return <PageSkeleton />;

  if (error || !invoice) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Invoice Detail" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-red-500" />}
          message={error || 'Invoice not found'}
          description="Could not load invoice details."
          action={<Button variant="outline" onClick={fetchInvoice}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  const area = invoice.lease.unit.superArea || invoice.lease.unit.carpetArea;
  const rentLineItems = invoice.lineItems.filter((li) => li.category === 'RENT');
  const camLineItems = invoice.lineItems.filter((li) => li.category === 'CAM');
  const otherLineItems = invoice.lineItems.filter((li) => li.category !== 'RENT' && li.category !== 'CAM');

  const totalLineItemGst = invoice.lineItems.reduce((s, li) => s + Number(li.gstAmount), 0);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/leasing/invoices">
          <Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <PageHeader
          title={`Invoice ${invoice.invoiceNumber}`}
          description={`${MONTH_NAMES[invoice.month]} ${invoice.year}`}
          action={
            <div className="flex gap-2">
              <StatusBadge status={invoice.status} />
              <PDFInvoiceButton data={{
                invoiceNumber: invoice.invoiceNumber,
                invoiceDate: formatIST(invoice.createdAt),
                dueDate: formatIST(invoice.dueDate),
                from: { name: 'The Phoenix Malls Limited', address: '462, Senapati Bapat Marg, Lower Parel, Mumbai 400013', gstin: '27AABCP4200A1Z5', pan: 'AABCP4200A' },
                to: { name: invoice.tenant.companyName, address: '', gstin: invoice.tenant.gstin || '', contactPerson: invoice.tenant.contactPerson || '' },
                lineItems: invoice.lineItems.map((li) => ({
                  description: li.description, quantity: 1, unit: 'month',
                  rate: Number(li.amount), amount: Number(li.amount),
                  gstRate: li.gstRate ?? undefined, gstAmount: Number(li.gstAmount),
                })),
                subtotal: Number(invoice.subtotal),
                gstAmount: Number(invoice.totalGst),
                tdsAmount: Number(invoice.tdsDeducted),
                totalAmount: Number(invoice.netPayable),
                paidAmount: Number(invoice.paidAmount),
                balanceDue: Number(invoice.netPayable) - Number(invoice.paidAmount),
                bankDetails: { name: 'HDFC Bank', account: '50200012345678', ifsc: 'HDFC0000123', branch: 'Lower Parel, Mumbai' },
              } satisfies InvoicePDFData} />
            </div>
          }
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-lg border p-5 space-y-3">
          <h3 className="font-medium text-sm text-muted-foreground">Tenant Details</h3>
          <div className="space-y-1">
            <p className="font-semibold">{invoice.tenant.companyName}</p>
            {invoice.tenant.contactPerson && (
              <p className="text-sm text-muted-foreground">{invoice.tenant.contactPerson}</p>
            )}
            {invoice.tenant.gstin && (
              <p className="text-sm text-muted-foreground">GST: {invoice.tenant.gstin}</p>
            )}
          </div>
        </div>
        <div className="rounded-lg border p-5 space-y-3">
          <h3 className="font-medium text-sm text-muted-foreground">Lease & Unit</h3>
          <div className="space-y-1">
            <p className="font-semibold">Lease: {invoice.lease.leaseNumber}</p>
            <p className="text-sm text-muted-foreground">Unit: {invoice.lease.unit.unitNumber}</p>
            {area && (
              <p className="text-sm text-muted-foreground">Area: {area} sq.ft</p>
            )}
            <p className="text-sm text-muted-foreground">Due: {formatIST(invoice.dueDate)}</p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium">Category</th>
                <th className="px-4 py-3 text-left font-medium">Description</th>
                <th className="px-4 py-3 text-right font-medium">Amount</th>
                <th className="px-4 py-3 text-right font-medium">GST Rate</th>
                <th className="px-4 py-3 text-right font-medium">GST Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoice.lineItems.length > 0 ? (
                <>
                  {rentLineItems.map((li) => (
                    <tr key={li.id} className="border-b hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3"><StatusBadge status="RENT" /></td>
                      <td className="px-4 py-3">{li.description}</td>
                      <td className="px-4 py-3 text-right font-mono">{formatINR(Number(li.amount))}</td>
                      <td className="px-4 py-3 text-right text-muted-foreground">{li.gstRate ? `${li.gstRate}%` : '—'}</td>
                      <td className="px-4 py-3 text-right font-mono">{formatINR(Number(li.gstAmount))}</td>
                    </tr>
                  ))}
                  {camLineItems.length > 0 && (
                    <>
                      <tr className="bg-muted/20">
                        <td colSpan={5} className="px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                          CAM Components
                        </td>
                      </tr>
                      {camLineItems.map((li) => (
                        <tr key={li.id} className="border-b hover:bg-muted/30 transition-colors">
                          <td className="px-4 py-3"><StatusBadge status="CAM" /></td>
                          <td className="px-4 py-3">{li.description}</td>
                          <td className="px-4 py-3 text-right font-mono">{formatINR(Number(li.amount))}</td>
                          <td className="px-4 py-3 text-right text-muted-foreground">{li.gstRate ? `${li.gstRate}%` : '—'}</td>
                          <td className="px-4 py-3 text-right font-mono">{formatINR(Number(li.gstAmount))}</td>
                        </tr>
                      ))}
                    </>
                  )}
                  {otherLineItems.map((li) => (
                    <tr key={li.id} className="border-b hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <span className="text-xs text-muted-foreground">{li.category}</span>
                      </td>
                      <td className="px-4 py-3">{li.description}</td>
                      <td className="px-4 py-3 text-right font-mono">{formatINR(Number(li.amount))}</td>
                      <td className="px-4 py-3 text-right text-muted-foreground">{li.gstRate ? `${li.gstRate}%` : '—'}</td>
                      <td className="px-4 py-3 text-right font-mono">{formatINR(Number(li.gstAmount))}</td>
                    </tr>
                  ))}
                </>
              ) : (
                <tr>
                  <td className="px-4 py-3"><StatusBadge status="RENT" /></td>
                  <td className="px-4 py-3">Monthly Rent</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(Number(invoice.rentAmount))}</td>
                  <td className="px-4 py-3 text-right text-muted-foreground">18%</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(Number(invoice.gstOnRent))}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-lg border p-5">
        <div className="max-w-md ml-auto space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-mono">{formatINR(Number(invoice.subtotal))}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">GST on Rent (18%)</span>
            <span className="font-mono">{formatINR(Number(invoice.gstOnRent))}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">GST on CAM (18%)</span>
            <span className="font-mono">{formatINR(Number(invoice.gstOnCam))}</span>
          </div>
          {invoice.lineItems.length > 0 && totalLineItemGst !== (Number(invoice.gstOnRent) + Number(invoice.gstOnCam)) && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Total GST (from line items)</span>
              <span className="font-mono">{formatINR(totalLineItemGst)}</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Total GST</span>
            <span className="font-mono">{formatINR(Number(invoice.totalGst))}</span>
          </div>
          <div className="flex justify-between text-sm border-t pt-2">
            <span className="text-muted-foreground">TDS Deducted (10% u/s 194I)</span>
            <span className="font-mono text-red-600">−{formatINR(Number(invoice.tdsDeducted))}</span>
          </div>
          <div className="flex justify-between font-semibold text-base border-t pt-2">
            <span>Net Payable</span>
            <span className="font-mono">{formatINR(Number(invoice.netPayable))}</span>
          </div>
          {invoice.status === 'PAID' && invoice.paidAt && (
            <div className="flex justify-between text-sm text-emerald-600 pt-1">
              <span>Paid on {formatIST(invoice.paidAt)}</span>
              <span className="font-mono">{formatINR(Number(invoice.paidAmount))}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
