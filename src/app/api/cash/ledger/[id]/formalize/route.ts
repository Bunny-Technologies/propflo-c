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
    if (access.permission !== 'FULL_ACCESS') {
      return apiError('FULL_ACCESS permission required', 403);
    }

    const { id } = await context.params;

    const entry = await prisma.cashLedger.findFirst({
      where: { id, orgId: payload.orgId, isDeleted: false },
    });
    if (!entry) return apiNotFound('Cash entry');

    if (entry.isFormalised) {
      return apiError('Entry is already formalized');
    }

    const body = (await request.json()) as { formalEntryRef?: string };
    if (!body.formalEntryRef || typeof body.formalEntryRef !== 'string') {
      return apiError('formalEntryRef is required');
    }

    const formalized = await prisma.cashLedger.update({
      where: { id },
      data: {
        isFormalised: true,
        formalizedAt: new Date(),
        formalEntryRef: body.formalEntryRef.trim(),
      },
    });

    const ip = request.headers.get('x-forwarded-for') ?? undefined;
    await logCashAction(
      payload.orgId,
      payload.userId,
      'ENTRY_FORMALIZED',
      id,
      JSON.stringify({ formalEntryRef: body.formalEntryRef.trim() }),
      ip,
    );

    return apiSuccess(formalized);
  } catch (error) {
    return apiServerError(error);
  }
}
