import { prisma } from '@/lib/prisma';
import { apiNotFound, apiServerError } from '@/lib/api-error';
import { renderToStream, Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { NextRequest } from 'next/server';
import React from 'react';

const styles = StyleSheet.create({
  page: {
    padding: 50,
    fontSize: 11,
    fontFamily: 'Helvetica',
    lineHeight: 1.6,
  },
  title: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    textAlign: 'center',
    marginBottom: 25,
    textDecoration: 'underline',
  },
  section: {
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    marginBottom: 8,
    color: '#333',
    textDecoration: 'underline',
  },
  row: {
    flexDirection: 'row',
    marginBottom: 5,
  },
  label: {
    width: 170,
    fontFamily: 'Helvetica-Bold',
    fontSize: 10,
  },
  value: {
    flex: 1,
    fontSize: 10,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    marginVertical: 12,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    paddingBottom: 4,
    marginBottom: 6,
  },
  tableHeaderCell: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 10,
  },
  tableRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  tableCell: {
    fontSize: 10,
  },
  colDesc: { width: '50%' },
  colAmount: { width: '25%', textAlign: 'right' },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 50,
    right: 50,
    textAlign: 'center',
    fontSize: 8,
    color: '#999',
  },
});

function formatPaise(paise: bigint): string {
  const rupees = Number(paise) / 100;
  return '₹' + rupees.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDateIST(date: Date): string {
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

interface AdviceData {
  invoiceNumber: string;
  invoiceDate: Date;
  vendorName: string;
  vendorAddress: string | null;
  vendorGstin: string | null;
  poNumber: string | null;
  grossAmount: bigint;
  gstAmount: bigint;
  tdsAmount: bigint;
  netPayable: bigint;
  paidAt: Date | null;
  paymentRef: string | null;
  vendorBankName: string | null;
  vendorBankAccount: string | null;
  vendorBankIfsc: string | null;
}

function buildAdviceDocument(data: AdviceData) {
  const el = React.createElement;

  return el(Document, null,
    el(Page, { size: 'A4', style: styles.page },
      el(Text, { style: styles.title }, 'PAYMENT ADVICE'),

      el(View, { style: styles.section },
        el(Text, { style: styles.sectionTitle }, 'To'),
        el(View, { style: styles.row },
          el(Text, { style: styles.label }, 'Vendor:'),
          el(Text, { style: styles.value }, data.vendorName),
        ),
        data.vendorAddress && el(View, { style: styles.row },
          el(Text, { style: styles.label }, 'Address:'),
          el(Text, { style: styles.value }, data.vendorAddress),
        ),
        data.vendorGstin && el(View, { style: styles.row },
          el(Text, { style: styles.label }, 'GSTIN:'),
          el(Text, { style: styles.value }, data.vendorGstin),
        ),
      ),

      el(View, { style: styles.divider }),

      el(View, { style: styles.section },
        el(Text, { style: styles.sectionTitle }, 'Invoice Details'),
        el(View, { style: styles.row },
          el(Text, { style: styles.label }, 'Invoice Number:'),
          el(Text, { style: styles.value }, data.invoiceNumber),
        ),
        el(View, { style: styles.row },
          el(Text, { style: styles.label }, 'Invoice Date:'),
          el(Text, { style: styles.value }, formatDateIST(data.invoiceDate)),
        ),
        data.poNumber && el(View, { style: styles.row },
          el(Text, { style: styles.label }, 'Purchase Order:'),
          el(Text, { style: styles.value }, data.poNumber),
        ),
      ),

      el(View, { style: styles.divider }),

      el(View, { style: styles.section },
        el(Text, { style: styles.sectionTitle }, 'Payment Breakdown'),
        el(View, { style: styles.tableHeader },
          el(Text, { ...{ style: { ...styles.tableHeaderCell, ...styles.colDesc } } }, 'Description'),
          el(Text, { ...{ style: { ...styles.tableHeaderCell, ...styles.colAmount } } }, 'Amount'),
        ),
        el(View, { style: styles.tableRow },
          el(Text, { ...{ style: { ...styles.tableCell, ...styles.colDesc } } }, 'Gross Amount'),
          el(Text, { ...{ style: { ...styles.tableCell, ...styles.colAmount } } }, formatPaise(data.grossAmount)),
        ),
        el(View, { style: styles.tableRow },
          el(Text, { ...{ style: { ...styles.tableCell, ...styles.colDesc } } }, 'GST'),
          el(Text, { ...{ style: { ...styles.tableCell, ...styles.colAmount } } }, formatPaise(data.gstAmount)),
        ),
        el(View, { style: styles.tableRow },
          el(Text, { ...{ style: { ...styles.tableCell, ...styles.colDesc } } }, 'TDS Deducted (2%)'),
          el(Text, { ...{ style: { ...styles.tableCell, ...styles.colAmount } } }, '- ' + formatPaise(data.tdsAmount)),
        ),
        el(View, { style: styles.divider }),
        el(View, { style: styles.tableRow },
          el(Text, { ...{ style: { ...styles.tableHeaderCell, ...styles.colDesc } } }, 'Net Paid'),
          el(Text, { ...{ style: { ...styles.tableHeaderCell, ...styles.colAmount } } }, formatPaise(data.netPayable)),
        ),
      ),

      el(View, { style: styles.divider }),

      el(View, { style: styles.section },
        el(Text, { style: styles.sectionTitle }, 'Payment Information'),
        el(View, { style: styles.row },
          el(Text, { style: styles.label }, 'Payment Date:'),
          el(Text, { style: styles.value }, data.paidAt ? formatDateIST(data.paidAt) : 'Pending'),
        ),
        el(View, { style: styles.row },
          el(Text, { style: styles.label }, 'UTR / Reference:'),
          el(Text, { style: styles.value }, data.paymentRef || 'N/A'),
        ),
      ),

      (data.vendorBankName || data.vendorBankAccount) && el(View, { style: styles.section },
        el(Text, { style: styles.sectionTitle }, 'Bank Details'),
        data.vendorBankName && el(View, { style: styles.row },
          el(Text, { style: styles.label }, 'Bank Name:'),
          el(Text, { style: styles.value }, data.vendorBankName),
        ),
        data.vendorBankAccount && el(View, { style: styles.row },
          el(Text, { style: styles.label }, 'Account Number:'),
          el(Text, { style: styles.value }, data.vendorBankAccount),
        ),
        data.vendorBankIfsc && el(View, { style: styles.row },
          el(Text, { style: styles.label }, 'IFSC Code:'),
          el(Text, { style: styles.value }, data.vendorBankIfsc),
        ),
      ),

      el(Text, { style: styles.footer },
        'This is a system-generated payment advice. For queries, contact the accounts department.'
      ),
    )
  );
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const invoice = await prisma.vendorInvoice.findUnique({
      where: { id },
      include: {
        vendor: true,
        po: true,
      },
    });

    if (!invoice) {
      return apiNotFound('Vendor invoice');
    }

    const data: AdviceData = {
      invoiceNumber: invoice.invoiceNumber,
      invoiceDate: invoice.invoiceDate,
      vendorName: invoice.vendor.companyName || invoice.vendor.name,
      vendorAddress: invoice.vendor.address,
      vendorGstin: invoice.vendor.gstin,
      poNumber: invoice.po?.poNumber ?? null,
      grossAmount: invoice.amount,
      gstAmount: invoice.gstAmount,
      tdsAmount: invoice.tdsAmount,
      netPayable: invoice.netPayable,
      paidAt: invoice.paidAt,
      paymentRef: invoice.paymentRef,
      vendorBankName: invoice.vendor.bankName,
      vendorBankAccount: invoice.vendor.bankAccount,
      vendorBankIfsc: invoice.vendor.bankIfsc,
    };

    const pdfDoc = buildAdviceDocument(data);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const stream = await renderToStream(pdfDoc as unknown as React.ReactElement<any>);

    return new Response(stream as unknown as ReadableStream, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="payment-advice-${invoice.invoiceNumber}.pdf"`,
      },
    });
  } catch (error) {
    return apiServerError(error);
  }
}
