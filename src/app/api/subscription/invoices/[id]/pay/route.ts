import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { apiSuccess, apiError, apiNotFound, apiUnauthorized, apiServerError } from '@/lib/api-error';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiUnauthorized();

    const { id } = await params;
    const body = await request.json() as { paymentMethod?: string; paymentRef?: string };
    const { paymentMethod, paymentRef } = body;

    if (!paymentMethod) return apiError('paymentMethod is required');
    if (!paymentRef) return apiError('paymentRef is required');

    const invoice = await prisma.subscriptionInvoice.findUnique({ where: { id } });
    if (!invoice) return apiNotFound('Invoice');
    if (invoice.orgId !== user.orgId) return apiUnauthorized();
    if (invoice.status === 'PAID') return apiError('Invoice is already paid');

    const now = new Date();

    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.subscriptionInvoice.update({
        where: { id },
        data: {
          status: 'PAID',
          paidAt: now,
          paymentMethod,
          paymentRef,
        },
      });

      await tx.organization.update({
        where: { id: user.orgId },
        data: { lastPaymentAt: now },
      });

      return updated;
    });

    return apiSuccess(result);
  } catch (error) {
    return apiServerError(error);
  }
}
