import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiNotFound, apiServerError } from '@/lib/api-error';
import React from 'react';
import {
  Document,
  Page as PDFPage,
  Text,
  View,
  StyleSheet,
  renderToStream,
} from '@react-pdf/renderer';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function fmtINR(paise: bigint | number): string {
  const rupees = Number(paise) / 100;
  return '\u20B9' + rupees.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: 'Helvetica', fontSize: 10, color: '#1a1a1a' },
  header: { textAlign: 'center', marginBottom: 20 },
  companyName: { fontSize: 16, fontFamily: 'Helvetica-Bold', marginBottom: 4 },
  subtitle: { fontSize: 10, color: '#555' },
  divider: { height: 1, backgroundColor: '#ccc', marginVertical: 12 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  infoLabel: { color: '#666', width: 120 },
  infoValue: { fontFamily: 'Helvetica-Bold' },
  columns: { flexDirection: 'row', marginTop: 8 },
  column: { flex: 1, paddingHorizontal: 4 },
  sectionTitle: { fontSize: 11, fontFamily: 'Helvetica-Bold', marginBottom: 8, color: '#333' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4, paddingVertical: 2 },
  rowLabel: { color: '#444' },
  rowValue: { fontFamily: 'Helvetica-Bold', textAlign: 'right' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4, paddingTop: 6, borderTopWidth: 1, borderTopColor: '#ccc' },
  totalLabel: { fontFamily: 'Helvetica-Bold', fontSize: 11 },
  totalValue: { fontFamily: 'Helvetica-Bold', fontSize: 11, textAlign: 'right' },
  footer: { marginTop: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#ccc' },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  netRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, paddingTop: 8, borderTopWidth: 2, borderTopColor: '#333' },
  netLabel: { fontFamily: 'Helvetica-Bold', fontSize: 13 },
  netValue: { fontFamily: 'Helvetica-Bold', fontSize: 13, textAlign: 'right' },
  stamp: { marginTop: 30, textAlign: 'center', color: '#888', fontSize: 8 },
});

interface SlipProps {
  record: {
    month: number;
    year: number;
    basicSalary: bigint;
    da: bigint;
    hra: bigint;
    conveyance: bigint;
    otHours: number;
    otAmount: bigint;
    grossEarnings: bigint;
    pfEmployee: bigint;
    esiEmployee: bigint;
    professionalTax: bigint;
    tds: bigint;
    totalDeductions: bigint;
    netPayable: bigint;
    daysPresent: number;
    daysAbsent: number;
    daysLeave: number;
  };
  employee: {
    name: string;
    designation: string;
    department: string | null;
    pan: string | null;
    bankAccount: string | null;
    bankIfsc: string | null;
  };
}

function SalarySlipDocument({ record, employee }: SlipProps) {
  return React.createElement(Document, null,
    React.createElement(PDFPage, { size: 'A4', style: styles.page },
      // Header
      React.createElement(View, { style: styles.header },
        React.createElement(Text, { style: styles.companyName }, 'Salary Slip'),
        React.createElement(Text, { style: styles.subtitle },
          `Pay Slip for ${MONTHS[record.month - 1]} ${record.year}`
        ),
      ),
      React.createElement(View, { style: styles.divider }),

      // Employee Info
      React.createElement(View, { style: styles.infoRow },
        React.createElement(Text, { style: styles.infoLabel }, 'Employee Name:'),
        React.createElement(Text, { style: styles.infoValue }, employee.name),
      ),
      React.createElement(View, { style: styles.infoRow },
        React.createElement(Text, { style: styles.infoLabel }, 'Designation:'),
        React.createElement(Text, { style: styles.infoValue }, employee.designation),
      ),
      employee.department && React.createElement(View, { style: styles.infoRow },
        React.createElement(Text, { style: styles.infoLabel }, 'Department:'),
        React.createElement(Text, { style: styles.infoValue }, employee.department),
      ),
      employee.pan && React.createElement(View, { style: styles.infoRow },
        React.createElement(Text, { style: styles.infoLabel }, 'PAN:'),
        React.createElement(Text, { style: styles.infoValue }, employee.pan),
      ),
      employee.bankAccount && React.createElement(View, { style: styles.infoRow },
        React.createElement(Text, { style: styles.infoLabel }, 'Bank Account:'),
        React.createElement(Text, { style: styles.infoValue },
          `${employee.bankAccount}${employee.bankIfsc ? ` (${employee.bankIfsc})` : ''}`
        ),
      ),
      React.createElement(View, { style: styles.infoRow },
        React.createElement(Text, { style: styles.infoLabel }, 'Days Present:'),
        React.createElement(Text, { style: styles.infoValue },
          `${record.daysPresent} (Absent: ${record.daysAbsent}, Leave: ${record.daysLeave})`
        ),
      ),
      React.createElement(View, { style: styles.divider }),

      // Two-column: Earnings vs Deductions
      React.createElement(View, { style: styles.columns },
        // Earnings Column
        React.createElement(View, { style: styles.column },
          React.createElement(Text, { style: styles.sectionTitle }, 'Earnings'),
          React.createElement(View, { style: styles.row },
            React.createElement(Text, { style: styles.rowLabel }, 'Basic Salary'),
            React.createElement(Text, { style: styles.rowValue }, fmtINR(record.basicSalary)),
          ),
          React.createElement(View, { style: styles.row },
            React.createElement(Text, { style: styles.rowLabel }, 'Dearness Allowance'),
            React.createElement(Text, { style: styles.rowValue }, fmtINR(record.da)),
          ),
          React.createElement(View, { style: styles.row },
            React.createElement(Text, { style: styles.rowLabel }, 'HRA'),
            React.createElement(Text, { style: styles.rowValue }, fmtINR(record.hra)),
          ),
          React.createElement(View, { style: styles.row },
            React.createElement(Text, { style: styles.rowLabel }, 'Conveyance'),
            React.createElement(Text, { style: styles.rowValue }, fmtINR(record.conveyance)),
          ),
          React.createElement(View, { style: styles.row },
            React.createElement(Text, { style: styles.rowLabel }, `OT (${record.otHours} hrs)`),
            React.createElement(Text, { style: styles.rowValue }, fmtINR(record.otAmount)),
          ),
          React.createElement(View, { style: styles.totalRow },
            React.createElement(Text, { style: styles.totalLabel }, 'Gross Earnings'),
            React.createElement(Text, { style: styles.totalValue }, fmtINR(record.grossEarnings)),
          ),
        ),
        // Deductions Column
        React.createElement(View, { style: styles.column },
          React.createElement(Text, { style: styles.sectionTitle }, 'Deductions'),
          React.createElement(View, { style: styles.row },
            React.createElement(Text, { style: styles.rowLabel }, 'Provident Fund'),
            React.createElement(Text, { style: styles.rowValue }, fmtINR(record.pfEmployee)),
          ),
          React.createElement(View, { style: styles.row },
            React.createElement(Text, { style: styles.rowLabel }, 'ESI'),
            React.createElement(Text, { style: styles.rowValue }, fmtINR(record.esiEmployee)),
          ),
          React.createElement(View, { style: styles.row },
            React.createElement(Text, { style: styles.rowLabel }, 'Professional Tax'),
            React.createElement(Text, { style: styles.rowValue }, fmtINR(record.professionalTax)),
          ),
          React.createElement(View, { style: styles.row },
            React.createElement(Text, { style: styles.rowLabel }, 'TDS'),
            React.createElement(Text, { style: styles.rowValue }, fmtINR(record.tds)),
          ),
          React.createElement(View, { style: styles.totalRow },
            React.createElement(Text, { style: styles.totalLabel }, 'Total Deductions'),
            React.createElement(Text, { style: styles.totalValue }, fmtINR(record.totalDeductions)),
          ),
        ),
      ),

      // Net Payable
      React.createElement(View, { style: styles.footer },
        React.createElement(View, { style: styles.footerRow },
          React.createElement(Text, { style: styles.totalLabel }, 'Gross Earnings'),
          React.createElement(Text, { style: styles.totalValue }, fmtINR(record.grossEarnings)),
        ),
        React.createElement(View, { style: styles.footerRow },
          React.createElement(Text, { style: styles.totalLabel }, 'Total Deductions'),
          React.createElement(Text, { style: styles.totalValue }, fmtINR(record.totalDeductions)),
        ),
        React.createElement(View, { style: styles.netRow },
          React.createElement(Text, { style: styles.netLabel }, 'Net Payable'),
          React.createElement(Text, { style: styles.netValue }, fmtINR(record.netPayable)),
        ),
      ),

      // Stamp
      React.createElement(Text, { style: styles.stamp },
        'This is a system-generated salary slip and does not require a signature.'
      ),
    ),
  );
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const record = await prisma.payrollRecord.findUnique({
      where: { id },
      include: { employee: true },
    });

    if (!record) return apiNotFound('PayrollRecord');

    const doc = SalarySlipDocument({
      record,
      employee: record.employee,
    });

    const stream = await renderToStream(doc);

    const chunks: Uint8Array[] = [];
    const reader = stream as unknown as AsyncIterable<Uint8Array>;
    for await (const chunk of reader) {
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);

    const empName = record.employee.name.replace(/\s+/g, '_');
    const filename = `Salary_Slip_${empName}_${MONTHS[record.month - 1]}_${record.year}.pdf`;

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
