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

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const token = request.cookies.get('neev-token')?.value;
    if (!token) return apiUnauthorized();

    const payload = await verifyToken(token);

    const access = await hasCashAccess(payload.userId);
    if (!access.hasAccess) return apiForbidden();
    if (access.permission !== 'FULL_ACCESS' && access.permission !== 'APPROVE_ONLY') {
      return apiError('FULL_ACCESS or APPROVE_ONLY permission required', 403);
    }

    const { id } = await context.params;

    const entry = await prisma.cashLedger.findFirst({
      where: { id, orgId: payload.orgId, isDeleted: false },
    });
    if (!entry) return apiNotFound('Cash entry');

    if (entry.isApproved) {
      return apiError('Entry is already approved');
    }

    const approved = await prisma.cashLedger.update({
      where: { id },
      data: {
        isApproved: true,
        approvedById: payload.userId,
      },
    });

    const ip = request.headers.get('x-forwarded-for') ?? undefined;
    await logCashAction(payload.orgId, payload.userId, 'ENTRY_APPROVED', id, undefined, ip);

    return apiSuccess(approved);
  } catch (error) {
    return apiServerError(error);
  }
}
