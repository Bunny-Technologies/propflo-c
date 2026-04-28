import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

interface GRNItemInput {
  description: string;
  orderedQty: number;
  receivedQty: number;
  acceptedQty: number;
  rejectedQty?: number;
  rejectionReason?: string | null;
}

async function generateGRNNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const last = await prisma.goodsReceivedNote.findFirst({
    where: { grnNumber: { startsWith: `GRN-${year}-` } },
    orderBy: { receivedDate: 'desc' },
    select: { grnNumber: true },
  });
  let seq = 1;
  if (last) {
    const parts = last.grnNumber.split('-');
    seq = parseInt(parts[parts.length - 1]) + 1;
  }
  return `GRN-${year}-${String(seq).padStart(4, '0')}`;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const poId = searchParams.get('poId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (poId) where.poId = poId;

    const [data, total] = await prisma.$transaction([
      prisma.goodsReceivedNote.findMany({
        where,
        include: {
          po: { select: { poNumber: true, vendor: { select: { name: true } } } },
          items: true,
        },
        orderBy: { receivedDate: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.goodsReceivedNote.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.poId || !body.receivedById) {
      return apiError('poId and receivedById are required');
    }

    const grnNumber: string = body.grnNumber || (await generateGRNNumber());

    const items: GRNItemInput[] | undefined = body.items;

    const grn = await prisma.goodsReceivedNote.create({
      data: {
        grnNumber,
        poId: body.poId,
        receivedById: body.receivedById,
        receivedDate: body.receivedDate ? new Date(body.receivedDate) : new Date(),
        remarks: body.remarks ?? null,
        items: items?.length ? { create: items } : undefined,
      },
      include: { items: true },
    });

    return apiSuccess(grn, 201);
  } catch (error) { return apiServerError(error); }
}
