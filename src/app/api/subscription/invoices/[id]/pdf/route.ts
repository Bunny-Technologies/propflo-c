import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { apiNotFound, apiUnauthorized, apiServerError } from '@/lib/api-error';
import React from 'react';
import {
  Document,
  Page as PDFPage,
  Text,
  View,
  StyleSheet,
  renderToStream,
} from '@react-pdf/renderer';

function fmtINR(paise: bigint | number): string {
  const rupees = Number(paise) / 100;
  return '\u20B9' + rupees.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: 'Helvetica', fontSize: 10, color: '#1a1a1a' },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  companyBlock: {},
  companyName: { fontSize: 18, fontFamily: 'Helvetica-Bold', color: '#2563eb' },
  companySubtext: { fontSize: 9, color: '#666', marginTop: 2 },
  invoiceBlock: { textAlign: 'right' },
  invoiceTitle: { fontSize: 14, fontFamily: 'Helvetica-Bold', color: '#333' },
  invoiceNumber: { fontSize: 10, color: '#555', marginTop: 4 },
  divider: { height: 1, backgroundColor: '#e5e7eb', marginVertical: 12 },
  thickDivider: { height: 2, backgroundColor: '#2563eb', marginVertical: 12 },
  twoCol: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  colBlock: { width: '48%' },
  label: { fontSize: 8, color: '#888', textTransform: 'uppercase', marginBottom: 4, letterSpacing: 0.5 },
  value: { fontSize: 10, color: '#1a1a1a', marginBottom: 2 },
  boldValue: { fontSize: 10, fontFamily: 'Helvetica-Bold', color: '#1a1a1a', marginBottom: 2 },
  tableHeader: { flexDirection: 'row', backgroundColor: '#f3f4f6', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 4 },
  tableHeaderCell: { fontFamily: 'Helvetica-Bold', fontSize: 9, color: '#555' },
  tableRow: { flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  tableCell: { fontSize: 10 },
  colDesc: { width: '35%' },
  colQty: { width: '15%', textAlign: 'center' },
  colRate: { width: '15%', textAlign: 'right' },
  colMonths: { width: '15%', textAlign: 'center' },
  colAmount: { width: '20%', textAlign: 'right' },
  summaryBlock: { marginTop: 16, alignItems: 'flex-end' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', width: 220, marginBottom: 4 },
  summaryLabel: { fontSize: 10, color: '#555' },
  summaryValue: { fontSize: 10, fontFamily: 'Helvetica-Bold', textAlign: 'right' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', width: 220, marginTop: 4, paddingTop: 6, borderTopWidth: 2, borderTopColor: '#2563eb' },
  totalLabel: { fontSize: 12, fontFamily: 'Helvetica-Bold' },
  totalValue: { fontSize: 12, fontFamily: 'Helvetica-Bold', color: '#2563eb', textAlign: 'right' },
  paymentBox: { marginTop: 20, padding: 12, backgroundColor: '#f0fdf4', borderRadius: 4, borderWidth: 1, borderColor: '#bbf7d0' },
  paymentTitle: { fontSize: 10, fontFamily: 'Helvetica-Bold', color: '#16a34a', marginBottom: 4 },
  paymentDetail: { fontSize: 9, color: '#555', marginBottom: 2 },
  pendingBox: { marginTop: 20, padding: 12, backgroundColor: '#fefce8', borderRadius: 4, borderWidth: 1, borderColor: '#fde68a' },
  pendingTitle: { fontSize: 10, fontFamily: 'Helvetica-Bold', color: '#ca8a04', marginBottom: 4 },
  footer: { marginTop: 30, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#e5e7eb' },
  footerText: { fontSize: 8, color: '#999', textAlign: 'center', marginBottom: 2 },
});

const CYCLE_LABEL: Record<string, string> = {
  MONTHLY: 'Monthly',
  QUARTERLY: 'Quarterly',
  ANNUAL: 'Annual',
};

interface InvoicePDFProps {
  invoice: {
    invoiceNumber: string;
    plan: string;
    billingCycle: string;
    unitCount: number;
    ratePerUnit: bigint;
    months: number;
    subtotal: bigint;
    gstAmount: bigint;
    totalAmount: bigint;
    dueDate: Date;
    status: string;
    paidAt: Date | null;
    paymentMethod: string | null;
    paymentRef: string | null;
    createdAt: Date;
  };
  org: {
    name: string;
    gstin: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
    email: string | null;
    phone: string | null;
  };
}

function InvoiceDocument({ invoice, org }: InvoicePDFProps) {
  const createdDate = new Date(invoice.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata',
  });
  const dueDate = new Date(invoice.dueDate).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata',
  });

  const orgAddress = [org.address, org.city, org.state, org.pincode]
    .filter(Boolean)
    .join(', ');

  return React.createElement(Document, null,
    React.createElement(PDFPage, { size: 'A4', style: styles.page },

      React.createElement(View, { style: styles.header },
        React.createElement(View, { style: styles.companyBlock },
          React.createElement(Text, { style: styles.companyName }, 'Neev'),
          React.createElement(Text, { style: styles.companySubtext }, 'Real Estate Management Platform'),
          React.createElement(Text, { style: styles.companySubtext }, 'GSTIN: 29AABCP1234F1Z5'),
          React.createElement(Text, { style: styles.companySubtext }, 'SAC: 998314 — IT Software Services'),
        ),
        React.createElement(View, { style: styles.invoiceBlock },
          React.createElement(Text, { style: styles.invoiceTitle }, 'TAX INVOICE'),
          React.createElement(Text, { style: styles.invoiceNumber }, `Invoice: ${invoice.invoiceNumber}`),
          React.createElement(Text, { style: styles.invoiceNumber }, `Date: ${createdDate}`),
          React.createElement(Text, { style: styles.invoiceNumber }, `Due: ${dueDate}`),
        ),
      ),

      React.createElement(View, { style: styles.thickDivider }),

      React.createElement(View, { style: styles.twoCol },
        React.createElement(View, { style: styles.colBlock },
          React.createElement(Text, { style: styles.label }, 'Billed To'),
          React.createElement(Text, { style: styles.boldValue }, org.name),
          orgAddress ? React.createElement(Text, { style: styles.value }, orgAddress) : null,
          org.gstin ? React.createElement(Text, { style: styles.value }, `GSTIN: ${org.gstin}`) : null,
          org.email ? React.createElement(Text, { style: styles.value }, org.email) : null,
          org.phone ? React.createElement(Text, { style: styles.value }, org.phone) : null,
        ),
        React.createElement(View, { style: styles.colBlock },
          React.createElement(Text, { style: styles.label }, 'Subscription Details'),
          React.createElement(Text, { style: styles.value }, `Plan: ${invoice.plan}`),
          React.createElement(Text, { style: styles.value }, `Cycle: ${CYCLE_LABEL[invoice.billingCycle] ?? invoice.billingCycle}`),
          React.createElement(Text, { style: styles.value }, `Status: ${invoice.status}`),
        ),
      ),

      React.createElement(View, { style: styles.divider }),

      React.createElement(View, { style: styles.tableHeader },
        React.createElement(Text, { style: { ...styles.tableHeaderCell, ...styles.colDesc } }, 'Description'),
        React.createElement(Text, { style: { ...styles.tableHeaderCell, ...styles.colQty } }, 'Units'),
        React.createElement(Text, { style: { ...styles.tableHeaderCell, ...styles.colRate } }, 'Rate/Unit'),
        React.createElement(Text, { style: { ...styles.tableHeaderCell, ...styles.colMonths } }, 'Months'),
        React.createElement(Text, { style: { ...styles.tableHeaderCell, ...styles.colAmount } }, 'Amount'),
      ),

      React.createElement(View, { style: styles.tableRow },
        React.createElement(Text, { style: { ...styles.tableCell, ...styles.colDesc } },
          `${invoice.plan} Plan — ${CYCLE_LABEL[invoice.billingCycle] ?? invoice.billingCycle}`
        ),
        React.createElement(Text, { style: { ...styles.tableCell, ...styles.colQty } }, String(invoice.unitCount)),
        React.createElement(Text, { style: { ...styles.tableCell, ...styles.colRate } }, fmtINR(invoice.ratePerUnit)),
        React.createElement(Text, { style: { ...styles.tableCell, ...styles.colMonths } }, String(invoice.months)),
        React.createElement(Text, { style: { ...styles.tableCell, ...styles.colAmount } }, fmtINR(invoice.subtotal)),
      ),

      React.createElement(View, { style: styles.summaryBlock },
        React.createElement(View, { style: styles.summaryRow },
          React.createElement(Text, { style: styles.summaryLabel }, 'Subtotal'),
          React.createElement(Text, { style: styles.summaryValue }, fmtINR(invoice.subtotal)),
        ),
        React.createElement(View, { style: styles.summaryRow },
          React.createElement(Text, { style: styles.summaryLabel }, 'GST @ 18% (SAC 998314)'),
          React.createElement(Text, { style: styles.summaryValue }, fmtINR(invoice.gstAmount)),
        ),
        React.createElement(View, { style: styles.totalRow },
          React.createElement(Text, { style: styles.totalLabel }, 'Total'),
          React.createElement(Text, { style: styles.totalValue }, fmtINR(invoice.totalAmount)),
        ),
      ),

      invoice.status === 'PAID' && invoice.paidAt
        ? React.createElement(View, { style: styles.paymentBox },
            React.createElement(Text, { style: styles.paymentTitle }, 'PAID'),
            React.createElement(Text, { style: styles.paymentDetail },
              `Paid on: ${new Date(invoice.paidAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })}`
            ),
            invoice.paymentMethod
              ? React.createElement(Text, { style: styles.paymentDetail }, `Method: ${invoice.paymentMethod}`)
              : null,
            invoice.paymentRef
              ? React.createElement(Text, { style: styles.paymentDetail }, `Reference: ${invoice.paymentRef}`)
              : null,
          )
        : React.createElement(View, { style: styles.pendingBox },
            React.createElement(Text, { style: styles.pendingTitle }, 'PAYMENT PENDING'),
            React.createElement(Text, { style: styles.paymentDetail }, `Please pay by ${dueDate}`),
          ),

      React.createElement(View, { style: styles.footer },
        React.createElement(Text, { style: styles.footerText }, 'This is a computer-generated invoice and does not require a physical signature.'),
        React.createElement(Text, { style: styles.footerText }, 'For queries, contact billing@neev.app'),
      ),
    ),
  );
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiUnauthorized();

    const { id } = await params;

    const invoice = await prisma.subscriptionInvoice.findUnique({
      where: { id },
      include: { org: true },
    });

    if (!invoice) return apiNotFound('Invoice');
    if (invoice.orgId !== user.orgId) return apiUnauthorized();

    const doc = InvoiceDocument({
      invoice,
      org: invoice.org,
    });

    const stream = await renderToStream(doc);
    const chunks: Uint8Array[] = [];
    const reader = stream as unknown as AsyncIterable<Uint8Array>;
    for await (const chunk of reader) {
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);

    const filename = `Neev_Invoice_${invoice.invoiceNumber}.pdf`;

    return new Response(buffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    return apiServerError(error);
  }
}
