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

    const invoices = await prisma.leaseInvoice.findMany({
      where: { tenantId },
      include: {
        lineItems: true,
        lease: {
          select: {
            leaseNumber: true,
            unit: {
              select: {
                unitNumber: true,
                superArea: true,
                carpetArea: true,
              },
            },
          },
        },
      },
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
    });

    return apiSuccess({ data: invoices });
  } catch (error) {
    return apiServerError(error);
  }
}
