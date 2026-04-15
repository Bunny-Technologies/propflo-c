import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

interface TDSRow {
  source: 'VENDOR_INVOICE' | 'BOOKING' | 'LEASE_INVOICE';
  deducteeName: string;
  pan: string | null;
  section: string;
  amountPaid: number;
  tdsRate: number;
  tdsDeducted: number;
  date: string;
  referenceNumber: string;
}

function parseFinancialYear(fy: string): { startYear: number; endYear: number } | null {
  const match = fy.match(/^(\d{4})-(\d{2})$/);
  if (!match) return null;
  const startYear = parseInt(match[1]);
  const endYear = startYear + 1;
  const expectedSuffix = endYear.toString().slice(-2);
  if (match[2] !== expectedSuffix) return null;
  return { startYear, endYear };
}

function getQuarterDates(quarter: number, startYear: number): { from: Date; to: Date } | null {
  // Q1=Apr-Jun, Q2=Jul-Sep, Q3=Oct-Dec, Q4=Jan-Mar
  switch (quarter) {
    case 1:
      return { from: new Date(Date.UTC(startYear, 3, 1)), to: new Date(Date.UTC(startYear, 6, 1)) };
    case 2:
      return { from: new Date(Date.UTC(startYear, 6, 1)), to: new Date(Date.UTC(startYear, 9, 1)) };
    case 3:
      return { from: new Date(Date.UTC(startYear, 9, 1)), to: new Date(Date.UTC(startYear + 1, 0, 1)) };
    case 4:
      return { from: new Date(Date.UTC(startYear + 1, 0, 1)), to: new Date(Date.UTC(startYear + 1, 3, 1)) };
    default:
      return null;
  }
}

const PROPERTY_TDS_THRESHOLD_PAISE = 5000000_00; // ₹50 Lakhs in paise

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const quarter = parseInt(searchParams.get('quarter') || '');
    const financialYear = searchParams.get('financialYear') || '';
    const projectId = searchParams.get('projectId');

    if (!quarter || quarter < 1 || quarter > 4) {
      return apiError('Valid quarter (1-4) is required');
    }

    const fy = parseFinancialYear(financialYear);
    if (!fy) {
      return apiError('Valid financialYear (e.g., "2025-26") is required');
    }

    const dates = getQuarterDates(quarter, fy.startYear);
    if (!dates) {
      return apiError('Invalid quarter');
    }

    const rows: TDSRow[] = [];

    // 1. Vendor Invoices — Section 194C (Contractor), TDS 2%
    const vendorInvWhere: Record<string, unknown> = {
      invoiceDate: { gte: dates.from, lt: dates.to },
      status: { notIn: ['CANCELLED'] },
      tdsAmount: { gt: 0 },
    };
    if (projectId) vendorInvWhere.projectId = projectId;

    const vendorInvoices = await prisma.vendorInvoice.findMany({
      where: vendorInvWhere,
      include: {
        vendor: { select: { name: true, pan: true } },
      },
      orderBy: { invoiceDate: 'asc' },
    });

    for (const vi of vendorInvoices) {
      rows.push({
        source: 'VENDOR_INVOICE',
        deducteeName: vi.vendor.name,
        pan: vi.vendor.pan ?? null,
        section: '194C',
        amountPaid: Number(vi.amount),
        tdsRate: 2,
        tdsDeducted: Number(vi.tdsAmount),
        date: vi.invoiceDate.toISOString().split('T')[0],
        referenceNumber: vi.invoiceNumber,
      });
    }

    // 2. Bookings — Section 194IA (Property), TDS 1% on properties > ₹50L
    const bookingWhere: Record<string, unknown> = {
      createdAt: { gte: dates.from, lt: dates.to },
      status: { notIn: ['CANCELLED', 'REFUND_COMPLETED'] },
      totalValue: { gt: BigInt(PROPERTY_TDS_THRESHOLD_PAISE) },
    };
    if (projectId) bookingWhere.projectId = projectId;

    const bookings = await prisma.booking.findMany({
      where: bookingWhere,
      select: {
        bookingNumber: true,
        customerName: true,
        customerPan: true,
        totalValue: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    for (const b of bookings) {
      const totalVal = Number(b.totalValue);
      const tdsAmount = Math.round(totalVal * 0.01);
      rows.push({
        source: 'BOOKING',
        deducteeName: b.customerName,
        pan: b.customerPan ?? null,
        section: '194IA',
        amountPaid: totalVal,
        tdsRate: 1,
        tdsDeducted: tdsAmount,
        date: b.createdAt.toISOString().split('T')[0],
        referenceNumber: b.bookingNumber,
      });
    }

    // 3. Lease Invoices — Section 194I (Rent), TDS from model
    const monthsInQuarter: { month: number; year: number }[] = [];
    const fromMonth = dates.from.getUTCMonth() + 1;
    const fromYear = dates.from.getUTCFullYear();
    for (let i = 0; i < 3; i++) {
      const m = ((fromMonth - 1 + i) % 12) + 1;
      const y = fromYear + Math.floor((fromMonth - 1 + i) / 12);
      monthsInQuarter.push({ month: m, year: y });
    }

    const leaseInvWhere: Record<string, unknown> = {
      OR: monthsInQuarter,
      tdsDeducted: { gt: 0 },
    };
    if (projectId) leaseInvWhere.lease = { projectId };

    const leaseInvoices = await prisma.leaseInvoice.findMany({
      where: leaseInvWhere,
      include: {
        tenant: { select: { companyName: true, pan: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    for (const li of leaseInvoices) {
      const subtotal = Number(li.subtotal);
      const tds = Number(li.tdsDeducted);
      rows.push({
        source: 'LEASE_INVOICE',
        deducteeName: li.tenant.companyName,
        pan: li.tenant.pan ?? null,
        section: '194I',
        amountPaid: subtotal,
        tdsRate: subtotal > 0 ? Math.round((tds / subtotal) * 10000) / 100 : 0,
        tdsDeducted: tds,
        date: li.dueDate.toISOString().split('T')[0],
        referenceNumber: li.invoiceNumber,
      });
    }

    const totalAmountPaid = rows.reduce((s, r) => s + r.amountPaid, 0);
    const totalTDSDeducted = rows.reduce((s, r) => s + r.tdsDeducted, 0);

    const bySection: Record<string, { count: number; amountPaid: number; tdsDeducted: number }> = {};
    for (const r of rows) {
      if (!bySection[r.section]) {
        bySection[r.section] = { count: 0, amountPaid: 0, tdsDeducted: 0 };
      }
      bySection[r.section].count++;
      bySection[r.section].amountPaid += r.amountPaid;
      bySection[r.section].tdsDeducted += r.tdsDeducted;
    }

    return apiSuccess({
      period: { quarter, financialYear, from: dates.from.toISOString(), to: dates.to.toISOString() },
      deductions: rows,
      summary: {
        totalEntries: rows.length,
        totalAmountPaid,
        totalTDSDeducted,
        bySection,
      },
    });
  } catch (error) {
    return apiServerError(error);
  }
}
