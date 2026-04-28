'use client';

import { Document, Page, Text, View, StyleSheet, pdf, Font } from '@react-pdf/renderer';
import type { InvoicePDFData } from './pdf-invoice';
import { X } from 'lucide-react';

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 9, fontFamily: 'Helvetica', color: '#1e293b' },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  logo: { fontSize: 20, fontWeight: 'bold', color: '#4f46e5', fontFamily: 'Helvetica-Bold' },
  tagline: { fontSize: 8, color: '#94a3b8', marginTop: 2 },
  invoiceTitle: { fontSize: 24, fontWeight: 'bold', color: '#4f46e5', textAlign: 'right', fontFamily: 'Helvetica-Bold' },
  invoiceMeta: { fontSize: 8, color: '#64748b', textAlign: 'right', marginTop: 2 },
  parties: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  partyBox: { width: '48%', padding: 10, backgroundColor: '#f8fafc', borderRadius: 4 },
  partyLabel: { fontSize: 7, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4, fontFamily: 'Helvetica-Bold' },
  partyName: { fontSize: 10, fontWeight: 'bold', marginBottom: 2, fontFamily: 'Helvetica-Bold' },
  partyDetail: { fontSize: 8, color: '#475569', lineHeight: 1.4 },
  table: { marginBottom: 15 },
  tableHeader: { flexDirection: 'row', backgroundColor: '#4f46e5', padding: 6, borderRadius: 2 },
  tableHeaderText: { color: '#ffffff', fontSize: 7, fontFamily: 'Helvetica-Bold', textTransform: 'uppercase', letterSpacing: 0.5 },
  tableRow: { flexDirection: 'row', padding: 6, borderBottomWidth: 0.5, borderBottomColor: '#e2e8f0' },
  tableRowAlt: { backgroundColor: '#f8fafc' },
  cellDesc: { width: '35%' },
  cellHSN: { width: '10%' },
  cellQty: { width: '10%', textAlign: 'right' },
  cellUnit: { width: '8%', textAlign: 'center' },
  cellRate: { width: '12%', textAlign: 'right' },
  cellGST: { width: '10%', textAlign: 'right' },
  cellAmt: { width: '15%', textAlign: 'right' },
  summary: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 20 },
  summaryBox: { width: 220 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },
  summaryLabel: { fontSize: 8, color: '#64748b' },
  summaryValue: { fontSize: 8, fontFamily: 'Helvetica-Bold' },
  summaryTotal: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderTopWidth: 1, borderTopColor: '#4f46e5', marginTop: 4 },
  summaryTotalLabel: { fontSize: 10, fontFamily: 'Helvetica-Bold', color: '#4f46e5' },
  summaryTotalValue: { fontSize: 10, fontFamily: 'Helvetica-Bold', color: '#4f46e5' },
  bankSection: { padding: 10, backgroundColor: '#f8fafc', borderRadius: 4, marginBottom: 15 },
  bankTitle: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#475569', marginBottom: 4 },
  bankDetail: { fontSize: 8, color: '#64748b', lineHeight: 1.5 },
  footer: { position: 'absolute', bottom: 30, left: 40, right: 40, textAlign: 'center', fontSize: 7, color: '#94a3b8' },
  notes: { fontSize: 8, color: '#64748b', marginBottom: 15, padding: 8, backgroundColor: '#fffbeb', borderRadius: 3 },
});

function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

function InvoiceDocument({ data }: { data: InvoicePDFData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>neev</Text>
            <Text style={styles.tagline}>Enterprise Real Estate Platform</Text>
          </View>
          <View>
            <Text style={styles.invoiceTitle}>INVOICE</Text>
            <Text style={styles.invoiceMeta}>#{data.invoiceNumber}</Text>
            <Text style={styles.invoiceMeta}>Date: {data.invoiceDate}</Text>
            <Text style={styles.invoiceMeta}>Due: {data.dueDate}</Text>
          </View>
        </View>

        <View style={styles.parties}>
          <View style={styles.partyBox}>
            <Text style={styles.partyLabel}>From</Text>
            <Text style={styles.partyName}>{data.from.name}</Text>
            <Text style={styles.partyDetail}>{data.from.address}</Text>
            <Text style={styles.partyDetail}>GSTIN: {data.from.gstin}</Text>
            {data.from.pan && <Text style={styles.partyDetail}>PAN: {data.from.pan}</Text>}
          </View>
          <View style={styles.partyBox}>
            <Text style={styles.partyLabel}>Bill To</Text>
            <Text style={styles.partyName}>{data.to.name}</Text>
            <Text style={styles.partyDetail}>{data.to.address}</Text>
            <Text style={styles.partyDetail}>GSTIN: {data.to.gstin}</Text>
            {data.to.contactPerson && <Text style={styles.partyDetail}>Attn: {data.to.contactPerson}</Text>}
          </View>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, styles.cellDesc]}>Description</Text>
            <Text style={[styles.tableHeaderText, styles.cellHSN]}>HSN</Text>
            <Text style={[styles.tableHeaderText, styles.cellQty]}>Qty</Text>
            <Text style={[styles.tableHeaderText, styles.cellUnit]}>Unit</Text>
            <Text style={[styles.tableHeaderText, styles.cellRate]}>Rate</Text>
            <Text style={[styles.tableHeaderText, styles.cellGST]}>GST</Text>
            <Text style={[styles.tableHeaderText, styles.cellAmt]}>Amount</Text>
          </View>
          {data.lineItems.map((item, i) => (
            <View key={i} style={[styles.tableRow, i % 2 === 1 ? styles.tableRowAlt : {}]}>
              <Text style={styles.cellDesc}>{item.description}</Text>
              <Text style={styles.cellHSN}>{item.hsn || '-'}</Text>
              <Text style={styles.cellQty}>{item.quantity}</Text>
              <Text style={styles.cellUnit}>{item.unit}</Text>
              <Text style={styles.cellRate}>{formatINR(item.rate)}</Text>
              <Text style={styles.cellGST}>{item.gstRate ? `${item.gstRate}%` : '-'}</Text>
              <Text style={styles.cellAmt}>{formatINR(item.amount)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.summary}>
          <View style={styles.summaryBox}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>{formatINR(data.subtotal)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>GST (18%)</Text>
              <Text style={styles.summaryValue}>{formatINR(data.gstAmount)}</Text>
            </View>
            {data.tdsAmount !== undefined && data.tdsAmount > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>TDS Deduction</Text>
                <Text style={styles.summaryValue}>-{formatINR(data.tdsAmount)}</Text>
              </View>
            )}
            <View style={styles.summaryTotal}>
              <Text style={styles.summaryTotalLabel}>Total Due</Text>
              <Text style={styles.summaryTotalValue}>{formatINR(data.totalAmount)}</Text>
            </View>
            {data.paidAmount !== undefined && data.paidAmount > 0 && (
              <>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Paid</Text>
                  <Text style={styles.summaryValue}>{formatINR(data.paidAmount)}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={[styles.summaryLabel, { color: '#dc2626' }]}>Balance Due</Text>
                  <Text style={[styles.summaryValue, { color: '#dc2626' }]}>{formatINR(data.balanceDue ?? 0)}</Text>
                </View>
              </>
            )}
          </View>
        </View>

        {data.bankDetails && (
          <View style={styles.bankSection}>
            <Text style={styles.bankTitle}>Bank Details for Payment</Text>
            <Text style={styles.bankDetail}>Bank: {data.bankDetails.name}</Text>
            <Text style={styles.bankDetail}>A/C No: {data.bankDetails.account}</Text>
            <Text style={styles.bankDetail}>IFSC: {data.bankDetails.ifsc}</Text>
            <Text style={styles.bankDetail}>Branch: {data.bankDetails.branch}</Text>
          </View>
        )}

        {data.notes && (
          <View style={styles.notes}>
            <Text>{data.notes}</Text>
          </View>
        )}

        <Text style={styles.footer}>
          Generated by Neev · Enterprise Real Estate Platform · neev.city
        </Text>
      </Page>
    </Document>
  );
}

interface PDFContentProps {
  data: InvoicePDFData;
  onClose: () => void;
}

export default function PDFContent({ data, onClose }: PDFContentProps) {
  const handleDownload = async () => {
    const blob = await pdf(<InvoiceDocument data={data} />).toBlob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.invoiceNumber}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onClose();
  };

  handleDownload();
  return null;
}
