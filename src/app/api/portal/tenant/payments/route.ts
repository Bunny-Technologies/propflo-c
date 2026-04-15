import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId');

    if (!tenantId) {
      return apiError('tenantId is required');
    }

    const paidInvoices = await prisma.leaseInvoice.findMany({
      where: { tenantId, status: 'PAID' },
      include: {
        lease: {
          select: {
            leaseNumber: true,
            unit: { select: { unitNumber: true } },
          },
        },
      },
      orderBy: { paidAt: 'desc' },
    });

    return apiSuccess({ data: paidInvoices });
  } catch (error) {
    return apiServerError(error);
  }
}
