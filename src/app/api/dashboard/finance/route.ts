import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    const bookingWhere = projectId ? { projectId } : {};
    const invoiceWhere = projectId ? { projectId } : {};

    const [totalBookings, totalPayments, pendingInvoices, paidInvoices] = await prisma.$transaction([
      prisma.booking.count({ where: bookingWhere }),
      prisma.payment.aggregate({
        where: { status: 'SUCCESS', booking: bookingWhere },
        _sum: { amount: true },
      }),
      prisma.vendorInvoice.count({ where: { ...invoiceWhere, status: { in: ['PENDING', 'VERIFIED'] } } }),
      prisma.vendorInvoice.aggregate({
        where: { ...invoiceWhere, status: 'PAID' },
        _sum: { netPayable: true },
      }),
    ]);

    return apiSuccess({
      totalBookings,
      totalCollections: totalPayments._sum.amount?.toString() || '0',
      pendingInvoices,
      totalVendorPayments: paidInvoices._sum.netPayable?.toString() || '0',
    });
  } catch (error) { return apiServerError(error); }
}
