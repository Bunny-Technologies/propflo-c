import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';
import { verifyToken } from '@/lib/auth-utils';

async function generateNoteNumber(type: 'DEBIT' | 'CREDIT'): Promise<string> {
  const prefix = type === 'DEBIT' ? 'DN' : 'CN';
  const year = new Date().getFullYear();
  const pattern = `${prefix}-${year}-`;

  const last = await prisma.debitCreditNote.findFirst({
    where: { noteNumber: { startsWith: pattern } },
    orderBy: { createdAt: 'desc' },
    select: { noteNumber: true },
  });

  let seq = 1;
  if (last) {
    const parts = last.noteNumber.split('-');
    seq = parseInt(parts[parts.length - 1]) + 1;
  }
  return `${prefix}-${year}-${String(seq).padStart(3, '0')}`;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const vendorId = searchParams.get('vendorId');
    const type = searchParams.get('type');
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;
    if (vendorId) where.vendorId = vendorId;
    if (type) where.type = type;
    if (status) where.status = status;

    const [data, total] = await prisma.$transaction([
      prisma.debitCreditNote.findMany({
        where,
        include: {
          vendor: { select: { name: true, companyName: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.debitCreditNote.count({ where }),
    ]);

    return apiSuccess({
      data,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const noteType = body.type as string;
    if (noteType !== 'DEBIT' && noteType !== 'CREDIT') {
      return apiError('type must be DEBIT or CREDIT');
    }
    if (!body.vendorId) return apiError('vendorId is required');
    if (!body.projectId) return apiError('projectId is required');
    if (!body.reason) return apiError('reason is required');
    if (!body.amount) return apiError('amount is required');

    let createdById = body.createdById as string | undefined;
    if (!createdById) {
      const token = request.cookies.get('neev-token')?.value;
      if (token) {
        const payload = await verifyToken(token);
        createdById = payload.userId;
      }
    }
    if (!createdById) {
      return apiError('createdById is required (or must be authenticated)');
    }

    const amount = BigInt(body.amount);
    const gstAmount = body.gstAmount ? BigInt(body.gstAmount) : BigInt(0);
    const totalAmount = amount + gstAmount;

    const noteNumber = await generateNoteNumber(noteType);

    const note = await prisma.debitCreditNote.create({
      data: {
        noteNumber,
        type: noteType,
        vendorId: body.vendorId,
        invoiceId: body.invoiceId ?? null,
        projectId: body.projectId,
        reason: body.reason,
        amount,
        gstAmount,
        totalAmount,
        status: 'DRAFT',
        createdById,
      },
      include: {
        vendor: { select: { name: true, companyName: true } },
      },
    });

    return apiSuccess(note, 201);
  } catch (error) {
    return apiServerError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.id) return apiError('id is required');
    if (body.action !== 'APPROVE') return apiError('Only APPROVE action is supported');

    const existing = await prisma.debitCreditNote.findUnique({ where: { id: body.id } });
    if (!existing) return apiError('Note not found', 404);
    if (existing.status !== 'DRAFT') return apiError('Only DRAFT notes can be approved');

    let approvedById = body.approvedById as string | undefined;
    if (!approvedById) {
      const token = request.cookies.get('neev-token')?.value;
      if (token) {
        const payload = await verifyToken(token);
        approvedById = payload.userId;
      }
    }

    const note = await prisma.debitCreditNote.update({
      where: { id: body.id },
      data: {
        status: 'APPROVED',
        approvedById: approvedById ?? null,
      },
      include: {
        vendor: { select: { name: true, companyName: true } },
      },
    });

    return apiSuccess(note);
  } catch (error) {
    return apiServerError(error);
  }
}
