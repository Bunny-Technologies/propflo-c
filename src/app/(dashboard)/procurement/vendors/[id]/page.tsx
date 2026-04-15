'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { formatINR } from '@/utils/format-currency';
import {
  Truck,
  Download,
  Phone,
  Mail,
  MapPin,
  Building,
  FileText,
  ArrowLeft,
} from 'lucide-react';
import Link from 'next/link';

interface VendorInvoice {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  amount: string;
  gstAmount: string;
  tdsAmount: string;
  netPayable: string;
  status: string;
  paidAt: string | null;
  paymentRef: string | null;
}

interface PurchaseOrderSummary {
  id: string;
  poNumber: string;
  status: string;
  grandTotal: string;
  createdAt: string;
}

interface VendorDetail {
  id: string;
  name: string;
  companyName: string | null;
  category: string;
  gstin: string | null;
  pan: string | null;
  phone: string;
  email: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  bankName: string | null;
  bankAccount: string | null;
  bankIfsc: string | null;
  isApproved: boolean;
  isBlacklisted: boolean;
  rating: number | null;
  purchaseOrders: PurchaseOrderSummary[];
  invoices: VendorInvoice[];
}

export default function VendorDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [vendor, setVendor] = useState<VendorDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/procurement/vendors/${id}`);
      if (!res.ok) throw new Error('Failed to load vendor');
      const json = await res.json();
      setVendor(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const handleDownloadAdvice = (invoiceId: string) => {
    window.open(`/api/procurement/vendor-payments/${invoiceId}/advice`, '_blank');
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (error || !vendor) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Vendor Detail" />
        <EmptyState
          icon={<Truck className="h-8 w-8 text-muted-foreground" />}
          message="Vendor not found"
          description={error || `No details available for vendor ${id}.`}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/procurement/vendors">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-1" /> Back
          </Button>
        </Link>
      </div>
      <PageHeader
        title={vendor.companyName || vendor.name}
        description={`${vendor.category} vendor`}
        action={
          <div className="flex gap-2">
            <StatusBadge status={vendor.isApproved ? 'APPROVED' : 'PENDING'} />
            {vendor.isBlacklisted && <StatusBadge status="BLOCKED" />}
          </div>
        }
      />

      <div className="grid gap-6 md:grid-cols-2">
        {/* Contact Info */}
        <div className="rounded-lg border p-5 space-y-3">
          <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Contact Information</h3>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <Building className="h-4 w-4 text-muted-foreground" />
              <span>{vendor.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span>{vendor.phone}</span>
            </div>
            {vendor.email && (
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{vendor.email}</span>
              </div>
            )}
            {vendor.address && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{[vendor.address, vendor.city, vendor.state].filter(Boolean).join(', ')}</span>
              </div>
            )}
          </div>
        </div>

        {/* Tax & Bank */}
        <div className="rounded-lg border p-5 space-y-3">
          <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Tax & Bank Details</h3>
          <div className="space-y-2 text-sm">
            {vendor.gstin && <div><span className="text-muted-foreground">GSTIN:</span> {vendor.gstin}</div>}
            {vendor.pan && <div><span className="text-muted-foreground">PAN:</span> {vendor.pan}</div>}
            {vendor.bankName && <div><span className="text-muted-foreground">Bank:</span> {vendor.bankName}</div>}
            {vendor.bankAccount && <div><span className="text-muted-foreground">Account:</span> {vendor.bankAccount}</div>}
            {vendor.bankIfsc && <div><span className="text-muted-foreground">IFSC:</span> {vendor.bankIfsc}</div>}
          </div>
        </div>
      </div>

      {/* Purchase Orders */}
      <div className="rounded-lg border">
        <div className="p-4 border-b">
          <h3 className="font-semibold">Purchase Orders</h3>
        </div>
        {vendor.purchaseOrders.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted-foreground">No purchase orders found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">PO #</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Amount</th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Date</th>
                </tr>
              </thead>
              <tbody>
                {vendor.purchaseOrders.map((po) => (
                  <tr key={po.id} className="border-b last:border-0 hover:bg-gray-50/50 dark:hover:bg-zinc-800/50">
                    <td className="px-4 py-3 text-sm">
                      <Link href={`/procurement/purchase-orders/${po.id}`} className="text-blue-600 hover:underline">
                        {po.poNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-sm"><StatusBadge status={po.status} /></td>
                    <td className="px-4 py-3 text-sm text-right">{formatINR(BigInt(po.grandTotal))}</td>
                    <td className="px-4 py-3 text-sm text-right">
                      {new Date(po.createdAt).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Vendor Invoices */}
      <div className="rounded-lg border">
        <div className="p-4 border-b">
          <h3 className="font-semibold">Invoices</h3>
        </div>
        {vendor.invoices.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted-foreground">No invoices found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Invoice #</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Date</th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Gross</th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">TDS</th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Net Payable</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">UTR</th>
                  <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">Advice</th>
                </tr>
              </thead>
              <tbody>
                {vendor.invoices.map((inv) => (
                  <tr key={inv.id} className="border-b last:border-0 hover:bg-gray-50/50 dark:hover:bg-zinc-800/50">
                    <td className="px-4 py-3 text-sm font-medium">{inv.invoiceNumber}</td>
                    <td className="px-4 py-3 text-sm">
                      {new Date(inv.invoiceDate).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}
                    </td>
                    <td className="px-4 py-3 text-sm text-right">{formatINR(BigInt(inv.amount))}</td>
                    <td className="px-4 py-3 text-sm text-right">{formatINR(BigInt(inv.tdsAmount))}</td>
                    <td className="px-4 py-3 text-sm text-right font-medium">{formatINR(BigInt(inv.netPayable))}</td>
                    <td className="px-4 py-3 text-sm"><StatusBadge status={inv.status} /></td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{inv.paymentRef || '—'}</td>
                    <td className="px-4 py-3 text-sm text-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDownloadAdvice(inv.id)}
                        title="Download Payment Advice"
                      >
                        <Download className="h-4 w-4 mr-1" />
                        <FileText className="h-4 w-4" />
                      </Button>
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
