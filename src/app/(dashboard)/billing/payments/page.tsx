'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatINR } from '@/utils/format-currency';
import { formatIST } from '@/utils/format-date';
import { Button } from '@/components/ui/button';
import { Plus, CreditCard, RefreshCw } from 'lucide-react';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { CreateDialog } from '@/components/shared/create-dialog';

const PAYMENT_METHOD_OPTIONS = [
  { value: 'CASH', label: 'Cash' },
  { value: 'CHEQUE', label: 'Cheque' },
  { value: 'DD', label: 'DD' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
  { value: 'UPI', label: 'UPI' },
  { value: 'RAZORPAY', label: 'Razorpay' },
];

const PAYMENT_STATUS_OPTIONS = [
  { value: 'SUCCESS', label: 'Success' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'FAILED', label: 'Failed' },
  { value: 'REFUNDED', label: 'Refunded' },
];

interface BillPayment {
  id: string;
  amount: string;
  method: string;
  status: string;
  transactionId: string | null;
  createdAt: string;
  booking: { bookingNumber: string; customerName: string } | null;
  milestone: { name: string } | null;
}

interface PaymentsResponse {
  data: BillPayment[];
  pagination?: { page: number; limit: number; total: number; totalPages: number };
}

export default function BillPaymentsPage() {
  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<PaymentsResponse>('/api/billing/payments');
  const payments = response?.data ?? [];

  const recordPaymentAction = (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Record Payment</Button>}
      title="Record Payment"
      description="Record a payment received against a booking"
      submitLabel="Record payment"
      successMessage="Payment recorded"
      endpoint="/api/billing/payments"
      onSuccess={() => mutate()}
      size="lg"
      fields={[
        { name: 'bookingId', label: 'Booking ID', type: 'text', required: true, placeholder: 'cuid…', helperText: 'TODO: replace with booking lookup', span: 2 },
        { name: 'amount', label: 'Amount (₹)', type: 'currency', required: true, helperText: 'Amount received in rupees' },
        { name: 'method', label: 'Method', type: 'select', required: true, options: PAYMENT_METHOD_OPTIONS },
        { name: 'status', label: 'Status', type: 'select', defaultValue: 'SUCCESS', options: PAYMENT_STATUS_OPTIONS },
        { name: 'paymentDate', label: 'Payment Date', type: 'date' },
        { name: 'reference', label: 'Reference / UTR', type: 'text', placeholder: 'Cheque/UTR/transaction ID' },
        { name: 'bankName', label: 'Bank Name', type: 'text' },
        { name: 'remarks', label: 'Remarks', type: 'textarea', span: 2 },
      ]}
      buildPayload={(form) => ({
        bookingId: form.bookingId.trim(),
        amount: Math.round(parseFloat(form.amount || '0') * 100),
        method: form.method,
        status: form.status || 'SUCCESS',
        paymentDate: form.paymentDate || null,
        reference: form.reference || null,
        bankName: form.bankName || null,
        remarks: form.remarks || null,
      })}
    />
  );

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Bill Payments" description="Track maintenance bill payments from residents" />
        <EmptyState
          icon={<CreditCard className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load payments"
          description={error?.message ?? 'Unknown error'}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  const exportColumns = [
    { header: 'Booking', accessor: (r: BillPayment) => r.booking?.bookingNumber ?? '' },
    { header: 'Customer', accessor: (r: BillPayment) => r.booking?.customerName ?? '' },
    { header: 'Milestone', accessor: (r: BillPayment) => r.milestone?.name ?? '' },
    { header: 'Amount', accessor: 'amount', format: 'currency' },
    { header: 'Method', accessor: (r: BillPayment) => r.method.replace(/_/g, ' ') },
    { header: 'Status', accessor: 'status' },
    { header: 'Transaction ID', accessor: (r: BillPayment) => r.transactionId || '' },
    { header: 'Date', accessor: 'createdAt', format: 'date' },
  ] satisfies ExportColumn<BillPayment>[];

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Bill Payments"
        description="Track maintenance bill payments from residents"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={payments} columns={exportColumns} filename="bill-payments" />
            {recordPaymentAction}
          </div>
        }
      />
      {payments.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="h-8 w-8 text-muted-foreground" />}
          message="No bill payments recorded"
          description="Record payments received from residents against their maintenance bills."
          action={recordPaymentAction}
        />
      ) : (
        <div className="rounded-lg border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50 border-b">
                <th className="text-left p-3 font-medium">Booking</th>
                <th className="text-left p-3 font-medium">Customer</th>
                <th className="text-left p-3 font-medium">Milestone</th>
                <th className="text-right p-3 font-medium">Amount</th>
                <th className="text-left p-3 font-medium">Method</th>
                <th className="text-left p-3 font-medium">Status</th>
                <th className="text-left p-3 font-medium">Transaction ID</th>
                <th className="text-left p-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="p-3 font-medium font-mono">{p.booking?.bookingNumber ?? '—'}</td>
                  <td className="p-3">{p.booking?.customerName ?? '—'}</td>
                  <td className="p-3">{p.milestone?.name ?? '—'}</td>
                  <td className="p-3 text-right tabular-nums font-medium">{formatINR(Number(p.amount))}</td>
                  <td className="p-3">{p.method.replace(/_/g, ' ')}</td>
                  <td className="p-3"><StatusBadge status={p.status} /></td>
                  <td className="p-3 font-mono text-xs">{p.transactionId ?? '—'}</td>
                  <td className="p-3">{formatIST(p.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
