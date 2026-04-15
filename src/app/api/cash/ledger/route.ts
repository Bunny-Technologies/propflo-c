import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth-utils';
import { hasCashAccess, logCashAction, APPROVAL_THRESHOLD_PAISE } from '@/lib/cash-auth';
import {
  apiSuccess,
  apiError,
  apiUnauthorized,
  apiForbidden,
  apiServerError,
} from '@/lib/api-error';
import type { CashTransactionType, CashCategory, Prisma } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('neev-token')?.value;
    if (!token) return apiUnauthorized();

    const payload = await verifyToken(token);

    const access = await hasCashAccess(payload.userId);
    if (!access.hasAccess) return apiForbidden();

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20')));
    const type = searchParams.get('type') as CashTransactionType | null;
    const category = searchParams.get('category') as CashCategory | null;
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const projectId = searchParams.get('projectId');

    const where: Prisma.CashLedgerWhereInput = {
      orgId: payload.orgId,
      isDeleted: false,
    };

    if (type) where.type = type;
    if (category) where.category = category;
    if (projectId) where.projectId = projectId;
    if (startDate || endDate) {
      where.transactionDate = {};
      if (startDate) where.transactionDate.gte = new Date(startDate);
      if (endDate) where.transactionDate.lte = new Date(endDate);
    }

    const [data, total] = await prisma.$transaction([
      prisma.cashLedger.findMany({
        where,
        orderBy: { transactionDate: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.cashLedger.count({ where }),
    ]);

    return apiSuccess({
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return apiServerError(error);
  }
}

const CASH_IN_TYPES: CashTransactionType[] = ['CASH_IN', 'TRANSFER_FROM_BANK'];

interface CreateLedgerBody {
  transactionDate: string;
  type: CashTransactionType;
  category: CashCategory;
  partyName: string;
  partyPhone?: string;
  projectId?: string;
  amount: number;
  description: string;
  reference?: string;
  witnessName?: string;
  photoUrl?: string;
  documentUrl?: string;
  notes?: string;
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

    const body = (await request.json()) as CreateLedgerBody;

    if (!body.transactionDate || !body.type || !body.category || !body.partyName || !body.description) {
      return apiError('Missing required fields: transactionDate, type, category, partyName, description');
    }
    if (typeof body.amount !== 'number' || body.amount <= 0) {
      return apiError('Amount must be a positive number (in rupees)');
    }

    const amountPaise = BigInt(Math.round(body.amount * 100));
    const isInflow = CASH_IN_TYPES.includes(body.type);

    const lastEntry = await prisma.cashLedger.findFirst({
      where: { orgId: payload.orgId, isDeleted: false },
      orderBy: { transactionDate: 'desc' },
      select: { runningBalance: true },
    });

    const previousBalance = lastEntry?.runningBalance ?? BigInt(0);
    const runningBalance = isInflow
      ? previousBalance + amountPaise
      : previousBalance - amountPaise;

    const needsApproval = amountPaise > BigInt(APPROVAL_THRESHOLD_PAISE);

    const entry = await prisma.cashLedger.create({
      data: {
        orgId: payload.orgId,
        transactionDate: new Date(body.transactionDate),
        type: body.type,
        category: body.category,
        partyName: body.partyName,
        partyPhone: body.partyPhone,
        projectId: body.projectId,
        cashIn: isInflow ? amountPaise : BigInt(0),
        cashOut: isInflow ? BigInt(0) : amountPaise,
        runningBalance,
        description: body.description,
        reference: body.reference,
        witnessName: body.witnessName,
        photoUrl: body.photoUrl,
        documentUrl: body.documentUrl,
        notes: body.notes,
        createdById: payload.userId,
        isApproved: !needsApproval,
      },
    });

    const ip = request.headers.get('x-forwarded-for') ?? undefined;
    await logCashAction(
      payload.orgId,
      payload.userId,
      'ENTRY_CREATED',
      entry.id,
      JSON.stringify({
        type: body.type,
        category: body.category,
        amountPaise: amountPaise.toString(),
        partyName: body.partyName,
      }),
      ip,
    );

    return apiSuccess(entry, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
