import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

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

    // ── Output Tax ──────────────────────────────────────────────

    // Bookings: 5% GST (2.5 CGST + 2.5 SGST)
    const bookingWhere: Record<string, unknown> = {
      createdAt: { gte: periodStart, lt: periodEnd },
      status: { notIn: ['CANCELLED', 'REFUND_COMPLETED'] },
    };
    if (projectId) bookingWhere.projectId = projectId;

    const bookings = await prisma.booking.findMany({
      where: bookingWhere,
      select: { totalValue: true },
    });

    let bookingTaxable = 0;
    let bookingCGST = 0;
    let bookingSGST = 0;
    for (const b of bookings) {
      const val = Number(b.totalValue);
      bookingTaxable += val;
      bookingCGST += Math.round(val * 0.025);
      bookingSGST += Math.round(val * 0.025);
    }

    // Lease Invoices: 18% GST (9 CGST + 9 SGST)
    const leaseInvWhere: Record<string, unknown> = { month, year };
    if (projectId) leaseInvWhere.lease = { projectId };

    const leaseInvoices = await prisma.leaseInvoice.findMany({
      where: leaseInvWhere,
      select: { subtotal: true, totalGst: true },
    });

    let leaseTaxable = 0;
    let leaseCGST = 0;
    let leaseSGST = 0;
    for (const li of leaseInvoices) {
      const val = Number(li.subtotal);
      leaseTaxable += val;
      leaseCGST += Math.round(val * 0.09);
      leaseSGST += Math.round(val * 0.09);
    }

    // Maintenance Bills: typically exempt/nil-rated for housing societies
    const billWhere: Record<string, unknown> = { month, year };
    if (projectId) billWhere.projectId = projectId;

    const bills = await prisma.maintenanceBill.findMany({
      where: billWhere,
      select: { totalAmount: true },
    });

    let billTaxable = 0;
    for (const bill of bills) {
      billTaxable += Number(bill.totalAmount);
    }

    const outputCGST = bookingCGST + leaseCGST;
    const outputSGST = bookingSGST + leaseSGST;
    const totalOutputTax = outputCGST + outputSGST;

    // ── Input Tax Credit (ITC) ──────────────────────────────────

    const vendorInvWhere: Record<string, unknown> = {
      invoiceDate: { gte: periodStart, lt: periodEnd },
      status: { notIn: ['CANCELLED', 'DISPUTED'] },
    };
    if (projectId) vendorInvWhere.projectId = projectId;

    const vendorInvoices = await prisma.vendorInvoice.findMany({
      where: vendorInvWhere,
      select: { amount: true, gstAmount: true },
    });

    let itcCGST = 0;
    let itcSGST = 0;
    for (const vi of vendorInvoices) {
      const gst = Number(vi.gstAmount);
      itcCGST += Math.round(gst / 2);
      itcSGST += Math.round(gst / 2);
    }
    const totalITC = itcCGST + itcSGST;

    // ── Net Payable ─────────────────────────────────────────────

    const netCGST = Math.max(outputCGST - itcCGST, 0);
    const netSGST = Math.max(outputSGST - itcSGST, 0);
    const netPayable = netCGST + netSGST;

    const cgstCarryForward = Math.max(itcCGST - outputCGST, 0);
    const sgstCarryForward = Math.max(itcSGST - outputSGST, 0);
    const totalCarryForward = cgstCarryForward + sgstCarryForward;

    return apiSuccess({
      period: { month, year },
      outputTax: {
        bookings: {
          count: bookings.length,
          taxable: bookingTaxable,
          cgst: bookingCGST,
          sgst: bookingSGST,
          rate: 5,
        },
        leases: {
          count: leaseInvoices.length,
          taxable: leaseTaxable,
          cgst: leaseCGST,
          sgst: leaseSGST,
          rate: 18,
        },
        maintenance: {
          count: bills.length,
          taxable: billTaxable,
          cgst: 0,
          sgst: 0,
          rate: 0,
        },
        totalCGST: outputCGST,
        totalSGST: outputSGST,
        totalTax: totalOutputTax,
      },
      inputTaxCredit: {
        vendorInvoiceCount: vendorInvoices.length,
        cgst: itcCGST,
        sgst: itcSGST,
        total: totalITC,
      },
      netPayable: {
        cgst: netCGST,
        sgst: netSGST,
        total: netPayable,
      },
      carryForward: {
        cgst: cgstCarryForward,
        sgst: sgstCarryForward,
        total: totalCarryForward,
      },
    });
  } catch (error) {
    return apiServerError(error);
  }
}
