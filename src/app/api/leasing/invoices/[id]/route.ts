import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError, apiNotFound } from '@/lib/api-error';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const invoice = await prisma.leaseInvoice.findUnique({
      where: { id },
      include: {
        tenant: {
          select: {
            companyName: true,
            contactPerson: true,
            gstin: true,
          },
        },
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
        lineItems: true,
      },
    });
    if (!invoice) return apiNotFound('Invoice');
    return apiSuccess(invoice);
  } catch (error) {
    return apiServerError(error);
  }
}
