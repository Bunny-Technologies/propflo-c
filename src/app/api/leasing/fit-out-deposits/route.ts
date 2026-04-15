import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError, apiError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const leaseId = searchParams.get('leaseId');
    const tenantId = searchParams.get('tenantId');

    const where: Record<string, unknown> = {};
    if (leaseId) where.leaseId = leaseId;
    if (tenantId) where.tenantId = tenantId;

    const data = await prisma.fitOutDeposit.findMany({
      where,
      include: { lease: { select: { leaseNumber: true } } },
      orderBy: { paidAt: 'desc' },
    });

    return apiSuccess({ data });
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { leaseId, tenantId, amount, remarks } = body;

    if (!leaseId || !tenantId || !amount) {
      return apiError('leaseId, tenantId, and amount are required');
    }

    const deposit = await prisma.fitOutDeposit.create({
      data: {
        leaseId,
        tenantId,
        amount: BigInt(amount),
        paidAt: new Date(),
        remarks,
      },
    });

    return apiSuccess(deposit, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
