import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth-utils';
import { hasCashAccess, logCashAction } from '@/lib/cash-auth';
import {
  apiSuccess,
  apiError,
  apiNotFound,
  apiUnauthorized,
  apiForbidden,
  apiServerError,
} from '@/lib/api-error';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const token = request.cookies.get('neev-token')?.value;
    if (!token) return apiUnauthorized();

    const payload = await verifyToken(token);

    const access = await hasCashAccess(payload.userId);
    if (!access.hasAccess) return apiForbidden();
    if (access.permission !== 'FULL_ACCESS') {
      return apiError('FULL_ACCESS permission required', 403);
    }

    const { id } = await params;

    const imprest = await prisma.pettyCashImprest.findFirst({
      where: { id, orgId: payload.orgId },
    });
    if (!imprest) return apiNotFound('Imprest');
    if (imprest.status === 'SETTLED') {
      return apiError('Imprest is already settled');
    }

    const updated = await prisma.pettyCashImprest.update({
      where: { id },
      data: {
        status: 'SETTLED',
        lastSettledAt: new Date(),
      },
    });

    const ip = request.headers.get('x-forwarded-for') ?? undefined;
    await logCashAction(
      payload.orgId,
      payload.userId,
      'IMPREST_SETTLED',
      id,
      JSON.stringify({
        finalBalance: imprest.currentBalance.toString(),
      }),
      ip,
    );

    return apiSuccess(updated);
  } catch (error) {
    return apiServerError(error);
  }
}
