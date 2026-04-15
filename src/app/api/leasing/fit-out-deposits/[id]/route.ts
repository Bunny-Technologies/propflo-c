import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError, apiNotFound, apiError } from '@/lib/api-error';

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { deductions, refundStatus, remarks } = body;

    const deposit = await prisma.fitOutDeposit.findUnique({ where: { id } });
    if (!deposit) return apiNotFound('Fit-out deposit');

    const deductionAmount = deductions !== undefined ? BigInt(deductions) : deposit.deductions;
    const refundAmount = deposit.amount - deductionAmount;

    if (refundAmount < BigInt(0)) {
      return apiError('Deductions cannot exceed deposit amount');
    }

    const updated = await prisma.fitOutDeposit.update({
      where: { id },
      data: {
        deductions: deductionAmount,
        refundAmount,
        refundStatus: refundStatus || deposit.refundStatus,
        refundedAt: refundStatus === 'REFUNDED' ? new Date() : deposit.refundedAt,
        remarks: remarks !== undefined ? remarks : deposit.remarks,
      },
    });

    return apiSuccess(updated);
  } catch (error) {
    return apiServerError(error);
  }
}
