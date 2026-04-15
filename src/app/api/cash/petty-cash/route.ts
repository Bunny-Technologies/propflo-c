import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth-utils';
import { hasCashAccess, logCashAction } from '@/lib/cash-auth';
import {
  apiSuccess,
  apiError,
  apiUnauthorized,
  apiForbidden,
  apiServerError,
} from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('neev-token')?.value;
    if (!token) return apiUnauthorized();

    const payload = await verifyToken(token);

    const access = await hasCashAccess(payload.userId);
    if (!access.hasAccess) return apiForbidden();

    const imprests = await prisma.pettyCashImprest.findMany({
      where: { orgId: payload.orgId },
      include: {
        _count: { select: { expenses: true } },
      },
      orderBy: { status: 'asc' },
    });

    return apiSuccess({ data: imprests });
  } catch (error) {
    return apiServerError(error);
  }
}

interface CreateImprestBody {
  projectId: string;
  heldById: string;
  imprestAmount: number;
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('neev-token')?.value;
    if (!token) return apiUnauthorized();

    const payload = await verifyToken(token);

    const access = await hasCashAccess(payload.userId);
    if (!access.hasAccess) return apiForbidden();
    if (access.permission !== 'FULL_ACCESS') {
      return apiError('FULL_ACCESS permission required', 403);
    }

    const body = (await request.json()) as CreateImprestBody;

    if (!body.projectId || !body.heldById) {
      return apiError('Missing required fields: projectId, heldById');
    }
    if (typeof body.imprestAmount !== 'number' || body.imprestAmount <= 0) {
      return apiError('imprestAmount must be a positive number (in rupees)');
    }

    const amountPaise = BigInt(Math.round(body.imprestAmount * 100));

    const imprest = await prisma.pettyCashImprest.create({
      data: {
        orgId: payload.orgId,
        projectId: body.projectId,
        heldById: body.heldById,
        imprestAmount: amountPaise,
        currentBalance: amountPaise,
        status: 'ACTIVE',
      },
    });

    const ip = request.headers.get('x-forwarded-for') ?? undefined;
    await logCashAction(
      payload.orgId,
      payload.userId,
      'IMPREST_CREATED',
      imprest.id,
      JSON.stringify({
        projectId: body.projectId,
        heldById: body.heldById,
        amountPaise: amountPaise.toString(),
      }),
      ip,
    );

    return apiSuccess(imprest, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
