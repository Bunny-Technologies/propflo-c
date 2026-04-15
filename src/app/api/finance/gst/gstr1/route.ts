import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

interface InvoiceRow {
  source: 'BOOKING' | 'LEASE_INVOICE' | 'MAINTENANCE_BILL';
  invoiceNumber: string;
  invoiceDate: string;
  partyName: string;
  gstin: string | null;
  classification: 'B2B' | 'B2C';
  taxableAmount: number;
  cgstRate: number;
  sgstRate: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalAmount: number;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const month = parseInt(searchParams.get('month') || '');
    const year = parseInt(searchParams.get('year') || '');
    const projectId = searchParams.get('projectId');

    if (!month || !year || month < 1 || month > 12) {
      return apiError('Valid month (1-12) and year are required');
    }

    const periodStart = new Date(Date.UTC(year, month - 1, 1));
    const periodEnd = new Date(Date.UTC(year, month, 1));

    const rows: InvoiceRow[] = [];

    // 1. Bookings (Residential) — 5% GST (2.5% CGST + 2.5% SGST)
    const bookingWhere: Record<string, unknown> = {
      createdAt: { gte: periodStart, lt: periodEnd },
      status: { notIn: ['CANCELLED', 'REFUND_COMPLETED'] },
    };
    if (projectId) bookingWhere.projectId = projectId;

    const bookings = await prisma.booking.findMany({
      where: bookingWhere,
      select: {
        bookingNumber: true,
        customerName: true,
        totalValue: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    for (const b of bookings) {
      const taxable = Number(b.totalValue);
      const cgst = Math.round(taxable * 0.025);
      const sgst = Math.round(taxable * 0.025);
      rows.push({
        source: 'BOOKING',
        invoiceNumber: b.bookingNumber,
        invoiceDate: b.createdAt.toISOString().split('T')[0],
        partyName: b.customerName,
        gstin: null,
        classification: 'B2C',
        taxableAmount: taxable,
        cgstRate: 2.5,
        sgstRate: 2.5,
        cgstAmount: cgst,
        sgstAmount: sgst,
        igstAmount: 0,
        totalAmount: taxable + cgst + sgst,
      });
    }

    // 2. Lease Invoices (Commercial) — 18% GST (9% CGST + 9% SGST)
    const leaseInvWhere: Record<string, unknown> = { month, year };
    if (projectId) {
      leaseInvWhere.lease = { projectId };
    }

    const leaseInvoices = await prisma.leaseInvoice.findMany({
      where: leaseInvWhere,
      include: {
        lease: { select: { projectId: true } },
        tenant: { select: { companyName: true, gstin: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    for (const li of leaseInvoices) {
      const taxable = Number(li.subtotal);
      const cgst = Math.round(taxable * 0.09);
      const sgst = Math.round(taxable * 0.09);
      const hasGstin = !!li.tenant.gstin;
      rows.push({
        source: 'LEASE_INVOICE',
        invoiceNumber: li.invoiceNumber,
        invoiceDate: li.dueDate.toISOString().split('T')[0],
        partyName: li.tenant.companyName,
        gstin: li.tenant.gstin,
        classification: hasGstin ? 'B2B' : 'B2C',
        taxableAmount: taxable,
        cgstRate: 9,
        sgstRate: 9,
        cgstAmount: cgst,
        sgstAmount: sgst,
        igstAmount: 0,
        totalAmount: taxable + cgst + sgst,
      });
    }

    // 3. Maintenance Bills (Residential) — typically exempt, include with 0% GST
    const billWhere: Record<string, unknown> = { month, year };
    if (projectId) billWhere.projectId = projectId;

    const bills = await prisma.maintenanceBill.findMany({
      where: billWhere,
      include: {
        resident: { select: { name: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    for (const bill of bills) {
      const taxable = Number(bill.totalAmount);
      rows.push({
        source: 'MAINTENANCE_BILL',
        invoiceNumber: bill.billNumber,
        invoiceDate: bill.dueDate.toISOString().split('T')[0],
        partyName: bill.resident.name,
        gstin: null,
        classification: 'B2C',
        taxableAmount: taxable,
        cgstRate: 0,
        sgstRate: 0,
        cgstAmount: 0,
        sgstAmount: 0,
        igstAmount: 0,
        totalAmount: taxable,
      });
    }

    const b2b = rows.filter((r) => r.classification === 'B2B');
    const b2c = rows.filter((r) => r.classification === 'B2C');

    const totalTaxable = rows.reduce((s, r) => s + r.taxableAmount, 0);
    const totalCGST = rows.reduce((s, r) => s + r.cgstAmount, 0);
    const totalSGST = rows.reduce((s, r) => s + r.sgstAmount, 0);
    const totalIGST = 0;
    const grandTotal = rows.reduce((s, r) => s + r.totalAmount, 0);

    return apiSuccess({
      period: { month, year },
      invoices: rows,
      b2bCount: b2b.length,
      b2cCount: b2c.length,
      summary: { totalTaxable, totalCGST, totalSGST, totalIGST, grandTotal },
    });
  } catch (error) {
    return apiServerError(error);
  }
}
