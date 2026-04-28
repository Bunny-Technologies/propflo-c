'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { formatINR } from '@/utils/format-currency';
import { toPaise } from '@/utils/format-currency';
import {
  ShoppingCart,
  ArrowLeft,
  IndianRupee,
  Banknote,
  AlertCircle,
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { ApprovalTimeline } from '@/components/shared/approval-timeline';

interface POItem {
  id: string;
  materialName: string;
  quantity: number;
  unit: string;
  unitPrice: string;
  totalPrice: string;
}

interface POInvoice {
  id: string;
  invoiceNumber: string;
  amount: string;
  netPayable: string;
  status: string;
  invoiceDate: string;
}

interface PODetail {
  id: string;
  poNumber: string;
  status: string;
  totalAmount: string;
  gstAmount: string;
  grandTotal: string;
  advancePaid: string;
  advancePercent: number;
  deliveryDate: string | null;
  paymentTerms: string | null;
  remarks: string | null;
  createdAt: string;
  vendor: {
    id: string;
    name: string;
    companyName: string | null;
    phone: string;
  };
  items: POItem[];
  invoices: POInvoice[];
  createdBy: { name: string | null };
  approvedBy: { name: string | null } | null;
}

export default function PurchaseOrderDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [po, setPo] = useState<PODetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showAdvanceForm, setShowAdvanceForm] = useState(false);
  const [advanceRupees, setAdvanceRupees] = useState('');
  const [advancePct, setAdvancePct] = useState('');
  const [savingAdvance, setSavingAdvance] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/procurement/purchase-orders/${id}`);
      if (!res.ok) throw new Error('Failed to load purchase order');
      const json = await res.json();
      setPo(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const handleRecordAdvance = async () => {
    if (!advanceRupees) return;
    setSavingAdvance(true);
    try {
      const paise = toPaise(Number(advanceRupees));
      const res = await fetch(`/api/procurement/purchase-orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          advancePaid: paise.toString(),
          advancePercent: advancePct ? Number(advancePct) : 0,
        }),
      });
      if (!res.ok) throw new Error('Failed to update advance');
      toast.success('Advance payment recorded');
      setShowAdvanceForm(false);
      setAdvanceRupees('');
      setAdvancePct('');
      await load();
    } catch (err) {
      toast.error('Failed to record advance payment');
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSavingAdvance(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (error || !po) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="PO Detail" />
        <EmptyState
          icon={<ShoppingCart className="h-8 w-8 text-muted-foreground" />}
          message="Purchase order not found"
          description={error || `No details available for purchase order ${id}.`}
        />
      </div>
    );
  }

  const advancePaidPaise = BigInt(po.advancePaid);
  const grandTotalPaise = BigInt(po.grandTotal);
  const ZERO = BigInt(0);
  const hasAdvance = advancePaidPaise > ZERO;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/procurement/purchase-orders">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-1" /> Back
          </Button>
        </Link>
      </div>

      <PageHeader
        title={po.poNumber}
        description={`Vendor: ${po.vendor.companyName || po.vendor.name}`}
        action={<StatusBadge status={po.status} />}
      />

      {/* Summary cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-lg border p-4">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">Total Amount</p>
          <p className="mt-1 text-lg font-semibold">{formatINR(BigInt(po.totalAmount))}</p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">GST</p>
          <p className="mt-1 text-lg font-semibold">{formatINR(BigInt(po.gstAmount))}</p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">Grand Total</p>
          <p className="mt-1 text-lg font-semibold">{formatINR(grandTotalPaise)}</p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">Created By</p>
          <p className="mt-1 text-sm">{po.createdBy.name || 'N/A'}</p>
          <p className="text-xs text-muted-foreground mt-1">
            {new Date(po.createdAt).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}
          </p>
        </div>
      </div>

      {/* Approval Workflow */}
      <ApprovalTimeline
        steps={[
          { order: 1, label: 'Submitted', roleName: 'CREATOR', required: true,
            status: po.status === 'DRAFT' ? 'pending' : 'completed',
            approvedBy: po.createdBy.name || undefined, approvedAt: po.createdAt },
          { order: 2, label: 'Site Approved', roleName: 'SITE_ENGINEER', required: true,
            status: ['DRAFT', 'PENDING_APPROVAL'].includes(po.status) ? 'pending' :
              po.status === 'PENDING_APPROVAL' ? 'current' : 'completed' },
          { order: 3, label: 'PM Approved', roleName: 'PROJECT_MANAGER', required: true,
            status: ['APPROVED', 'PARTIALLY_RECEIVED', 'RECEIVED'].includes(po.status) ? 'completed' :
              po.status === 'REJECTED' ? 'pending' : ['DRAFT', 'PENDING_APPROVAL'].includes(po.status) ? 'pending' : 'current',
            approvedBy: po.approvedBy?.name || undefined },
          { order: 4, label: 'Finance Cleared', roleName: 'FINANCE_MANAGER', required: true,
            status: po.status === 'APPROVED' || po.status === 'PARTIALLY_RECEIVED' || po.status === 'RECEIVED' ? 'completed' : 'pending' },
        ]}
        percentComplete={
          po.status === 'DRAFT' ? 0 :
          po.status === 'PENDING_APPROVAL' ? 25 :
          po.status === 'REJECTED' ? 25 :
          po.status === 'APPROVED' ? 100 :
          po.status === 'PARTIALLY_RECEIVED' ? 100 : 50
        }
      />

      {/* Advance Payment Section */}
      <div className="rounded-lg border p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Banknote className="h-5 w-5 text-muted-foreground" />
            <h3 className="font-semibold">Advance Payment</h3>
          </div>
          {!hasAdvance && !showAdvanceForm && (
            <Button size="sm" variant="outline" onClick={() => setShowAdvanceForm(true)}>
              <IndianRupee className="h-4 w-4 mr-1" /> Record Advance
            </Button>
          )}
        </div>

        {hasAdvance ? (
          <div className="flex items-center gap-4 text-sm">
            <div className="rounded-md bg-blue-50 dark:bg-blue-950 px-3 py-2 text-blue-700 dark:text-blue-300">
              Advance: {po.advancePercent}% ({formatINR(advancePaidPaise)} paid)
            </div>
            {grandTotalPaise > ZERO && (
              <div className="text-muted-foreground">
                Balance: {formatINR(grandTotalPaise - advancePaidPaise)}
              </div>
            )}
          </div>
        ) : showAdvanceForm ? (
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="text-xs text-muted-foreground">Advance Amount (₹)</label>
              <Input
                type="number"
                placeholder="e.g. 50000"
                value={advanceRupees}
                onChange={(e) => setAdvanceRupees(e.target.value)}
                className="w-40"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Advance %</label>
              <Input
                type="number"
                placeholder="e.g. 10"
                value={advancePct}
                onChange={(e) => setAdvancePct(e.target.value)}
                className="w-28"
                min="0"
                max="100"
              />
            </div>
            <Button size="sm" onClick={handleRecordAdvance} disabled={savingAdvance}>
              {savingAdvance ? 'Saving…' : 'Save Advance'}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setShowAdvanceForm(false)}>Cancel</Button>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No advance recorded for this PO.</p>
        )}
      </div>

      {/* PO Items */}
      <div className="rounded-lg border">
        <div className="p-4 border-b">
          <h3 className="font-semibold">Line Items</h3>
        </div>
        {po.items.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted-foreground">No items added</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Material</th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Qty</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Unit</th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Unit Price</th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Total</th>
                </tr>
              </thead>
              <tbody>
                {po.items.map((item) => (
                  <tr key={item.id} className="border-b last:border-0">
                    <td className="px-4 py-3 text-sm">{item.materialName}</td>
                    <td className="px-4 py-3 text-sm text-right">{item.quantity}</td>
                    <td className="px-4 py-3 text-sm">{item.unit}</td>
                    <td className="px-4 py-3 text-sm text-right">{formatINR(BigInt(item.unitPrice))}</td>
                    <td className="px-4 py-3 text-sm text-right font-medium">{formatINR(BigInt(item.totalPrice))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Invoices against this PO — with advance deduction info */}
      <div className="rounded-lg border">
        <div className="p-4 border-b">
          <h3 className="font-semibold">Invoices</h3>
        </div>

        {hasAdvance && po.invoices.length > 0 && (
          <div className="px-4 py-3 bg-amber-50 dark:bg-amber-950 border-b flex items-start gap-2 text-sm text-amber-800 dark:text-amber-200">
            <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <span>
              Advance already paid: {formatINR(advancePaidPaise)}.
              Balance payable on invoices: {formatINR(grandTotalPaise - advancePaidPaise)}.
            </span>
          </div>
        )}

        {po.invoices.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted-foreground">No invoices raised against this PO</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Invoice #</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Date</th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Amount</th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Net Payable</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Status</th>
                </tr>
              </thead>
              <tbody>
                {po.invoices.map((inv) => {
                  const invAmount = BigInt(inv.amount);
                  let advanceDeduction = ZERO;
                  if (hasAdvance && grandTotalPaise > ZERO) {
                    advanceDeduction = (advancePaidPaise * invAmount) / grandTotalPaise;
                  }

                  return (
                    <tr key={inv.id} className="border-b last:border-0 hover:bg-gray-50/50 dark:hover:bg-zinc-800/50">
                      <td className="px-4 py-3 text-sm font-medium">{inv.invoiceNumber}</td>
                      <td className="px-4 py-3 text-sm">
                        {new Date(inv.invoiceDate).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}
                      </td>
                      <td className="px-4 py-3 text-sm text-right">{formatINR(invAmount)}</td>
                      <td className="px-4 py-3 text-sm text-right">
                        <span className="font-medium">{formatINR(BigInt(inv.netPayable))}</span>
                        {advanceDeduction > ZERO && (
                          <span className="block text-xs text-muted-foreground">
                            (advance adj: -{formatINR(advanceDeduction)})
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm"><StatusBadge status={inv.status} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Additional info */}
      {(po.paymentTerms || po.remarks || po.deliveryDate) && (
        <div className="rounded-lg border p-5 space-y-3">
          <h3 className="font-semibold">Additional Information</h3>
          <div className="grid gap-3 text-sm md:grid-cols-2">
            {po.deliveryDate && (
              <div>
                <span className="text-muted-foreground">Expected Delivery:</span>{' '}
                {new Date(po.deliveryDate).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}
              </div>
            )}
            {po.paymentTerms && (
              <div>
                <span className="text-muted-foreground">Payment Terms:</span> {po.paymentTerms}
              </div>
            )}
            {po.remarks && (
              <div className="md:col-span-2">
                <span className="text-muted-foreground">Remarks:</span> {po.remarks}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
