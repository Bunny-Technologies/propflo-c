import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError, apiError } from '@/lib/api-error';

interface LeakItem {
  type: 'SOLD_NO_BOOKING' | 'OVERDUE_MILESTONE' | 'STALE_BILL' | 'UNPAID_INVOICE';
  description: string;
  amount: number;
  entityId: string;
  link: string;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    if (!projectId) return apiError('projectId is required');

    const now = new Date();
    const leaks: LeakItem[] = [];

    const [soldUnits, overdueMilestones, staleBills, unpaidInvoices] = await Promise.all([
      prisma.unit.findMany({
        where: {
          status: 'SOLD',
          tower: { projectId },
          bookings: { none: {} },
        },
        include: { tower: { select: { name: true, projectId: true } } },
      }),

      prisma.paymentMilestone.findMany({
        where: {
          status: 'OVERDUE',
          dueDate: { lt: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000) },
          booking: { projectId },
        },
        include: {
          booking: { select: { bookingNumber: true, customerName: true, id: true } },
        },
      }),

      prisma.maintenanceBill.findMany({
        where: {
          projectId,
          status: 'GENERATED',
          createdAt: { lt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) },
        },
        include: {
          resident: { select: { name: true } },
        },
      }),

      prisma.vendorInvoice.findMany({
        where: {
          projectId,
          status: 'APPROVED',
          dueDate: { lt: new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000) },
        },
        include: {
          vendor: { select: { name: true } },
        },
      }),
    ]);

    for (const unit of soldUnits) {
      leaks.push({
        type: 'SOLD_NO_BOOKING',
        description: `Unit ${unit.unitNumber} in ${unit.tower.name} is SOLD but has no booking record`,
        amount: Number(unit.currentPrice),
        entityId: unit.id,
        link: `/inventory/${unit.id}`,
      });
    }

    for (const ms of overdueMilestones) {
      const overdue = Number(ms.amount) - Number(ms.paidAmount);
      leaks.push({
        type: 'OVERDUE_MILESTONE',
        description: `"${ms.name}" for ${ms.booking.customerName} (${ms.booking.bookingNumber}) overdue > 90 days`,
        amount: overdue,
        entityId: ms.booking.id,
        link: `/sales/bookings/${ms.booking.id}`,
      });
    }

    for (const bill of staleBills) {
      leaks.push({
        type: 'STALE_BILL',
        description: `Bill ${bill.billNumber} for ${bill.resident.name} stuck at GENERATED > 30 days`,
        amount: Number(bill.totalAmount),
        entityId: bill.id,
        link: `/maintenance/billing`,
      });
    }

    for (const inv of unpaidInvoices) {
      leaks.push({
        type: 'UNPAID_INVOICE',
        description: `Invoice ${inv.invoiceNumber} for ${inv.vendor.name} approved but unpaid > 60 days`,
        amount: Number(inv.netPayable),
        entityId: inv.id,
        link: `/procurement/invoices`,
      });
    }

    leaks.sort((a, b) => b.amount - a.amount);

    const totalLeakage = leaks.reduce((sum, l) => sum + l.amount, 0);

    return apiSuccess({ leaks, totalLeakage, count: leaks.length });
  } catch (error) {
    return apiServerError(error);
  }
}
