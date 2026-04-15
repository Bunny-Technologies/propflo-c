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
import type { CashTransactionType, CashCategory } from '@prisma/client';

interface RouteContext {
  params: Promise<{ id: string }>;
}

interface UpdateLedgerBody {
  transactionDate?: string;
  type?: CashTransactionType;
  category?: CashCategory;
  partyName?: string;
  partyPhone?: string | null;
  projectId?: string | null;
  description?: string;
  reference?: string | null;
  witnessName?: string | null;
  photoUrl?: string | null;
  documentUrl?: string | null;
  notes?: string | null;
}

const UPDATABLE_FIELDS: (keyof UpdateLedgerBody)[] = [
  'transactionDate',
  'type',
  'category',
  'partyName',
  'partyPhone',
  'projectId',
  'description',
  'reference',
  'witnessName',
  'photoUrl',
  'documentUrl',
  'notes',
];

export async function PATCH(request: NextRequest, context: RouteContext) {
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

    const existing = await prisma.cashLedger.findFirst({
      where: { id, orgId: payload.orgId, isDeleted: false },
    });
    if (!existing) return apiNotFound('Cash entry');

    const body = (await request.json()) as UpdateLedgerBody;

    const data: Record<string, unknown> = {};
    for (const field of UPDATABLE_FIELDS) {
      if (field in body) {
        if (field === 'transactionDate' && body.transactionDate) {
          data.transactionDate = new Date(body.transactionDate);
        } else {
          data[field] = body[field];
        }
      }
    }

    if (Object.keys(data).length === 0) {
      return apiError('No valid fields to update');
    }

    const updated = await prisma.cashLedger.update({
      where: { id },
      data,
    });

    const ip = request.headers.get('x-forwarded-for') ?? undefined;
    await logCashAction(
      payload.orgId,
      payload.userId,
      'ENTRY_EDITED',
      id,
      JSON.stringify({ updatedFields: Object.keys(data) }),
      ip,
    );

    return apiSuccess(updated);
  } catch (error) {
    return apiServerError(error);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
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

    const existing = await prisma.cashLedger.findFirst({
      where: { id, orgId: payload.orgId, isDeleted: false },
    });
    if (!existing) return apiNotFound('Cash entry');

    const body = (await request.json()) as { reason?: string };
    if (!body.reason || typeof body.reason !== 'string' || body.reason.trim().length === 0) {
      return apiError('Deletion reason is required');
    }

    const deleted = await prisma.cashLedger.update({
      where: { id },
      data: {
        isDeleted: true,
        deletedById: payload.userId,
        deletedAt: new Date(),
        deleteReason: body.reason.trim(),
      },
    });

    const ip = request.headers.get('x-forwarded-for') ?? undefined;
    await logCashAction(
      payload.orgId,
      payload.userId,
      'ENTRY_DELETED',
      id,
      JSON.stringify({ reason: body.reason.trim() }),
      ip,
    );

    return apiSuccess(deleted);
  } catch (error) {
    return apiServerError(error);
  }
}
