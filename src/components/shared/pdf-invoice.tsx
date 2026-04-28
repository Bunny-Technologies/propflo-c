'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { FileDown } from 'lucide-react';

const PDFContent = dynamic(() => import('./pdf-invoice-content'), { ssr: false });

export interface InvoicePDFData {
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  from: { name: string; address: string; gstin: string; pan?: string };
  to: { name: string; address: string; gstin: string; contactPerson?: string };
  lineItems: Array<{
    description: string;
    hsn?: string;
    quantity: number;
    unit: string;
    rate: number;
    amount: number;
    gstRate?: number;
    gstAmount?: number;
  }>;
  subtotal: number;
  gstAmount: number;
  tdsAmount?: number;
  totalAmount: number;
  paidAmount?: number;
  balanceDue?: number;
  bankDetails?: { name: string; account: string; ifsc: string; branch: string };
  notes?: string;
}

interface PDFInvoiceButtonProps {
  data: InvoicePDFData;
  className?: string;
}

export function PDFInvoiceButton({ data, className }: PDFInvoiceButtonProps) {
  const [generating, setGenerating] = useState(false);
  const [showPDF, setShowPDF] = useState(false);

  return (
    <>
      <button
        onClick={() => setShowPDF(true)}
        className={className || 'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors'}
      >
        <FileDown className="h-4 w-4 text-red-500" />
        PDF
      </button>
      {showPDF && <PDFContent data={data} onClose={() => setShowPDF(false)} />}
    </>
  );
}
