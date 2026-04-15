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

interface AddExpenseBody {
  date: string;
  description: string;
  amount: number;
  category: string;
  receiptUrl?: string;
}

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
    if (imprest.status !== 'ACTIVE') {
      return apiError('Imprest is not active');
    }

    const body = (await request.json()) as AddExpenseBody;

    if (!body.date || !body.description || !body.category) {
      return apiError('Missing required fields: date, description, category');
    }
    if (typeof body.amount !== 'number' || body.amount <= 0) {
      return apiError('amount must be a positive number (in rupees)');
    }

    const amountPaise = BigInt(Math.round(body.amount * 100));

    if (amountPaise > imprest.currentBalance) {
      return apiError('Expense exceeds current imprest balance');
    }

    const [expense] = await prisma.$transaction([
      prisma.pettyCashExpense.create({
        data: {
          imprestId: id,
          date: new Date(body.date),
          description: body.description,
          amount: amountPaise,
          category: body.category,
          receiptUrl: body.receiptUrl,
        },
      }),
      prisma.pettyCashImprest.update({
        where: { id },
        data: {
          currentBalance: { decrement: amountPaise },
        },
      }),
    ]);

    const ip = request.headers.get('x-forwarded-for') ?? undefined;
    await logCashAction(
      payload.orgId,
      payload.userId,
      'PETTY_EXPENSE_ADDED',
      expense.id,
      JSON.stringify({
        imprestId: id,
        amountPaise: amountPaise.toString(),
        category: body.category,
      }),
      ip,
    );

    return apiSuccess(expense, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
