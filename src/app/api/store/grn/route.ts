import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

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
    if (!body.grnNumber || !body.poId || !body.receivedById) {
      return apiError('grnNumber, poId and receivedById are required');
    }

    const { items, ...grnData } = body;
    const grn = await prisma.goodsReceivedNote.create({
      data: {
        ...grnData,
        items: items?.length ? { create: items } : undefined,
      },
      include: { items: true },
    });

    return apiSuccess(grn, 201);
  } catch (error) { return apiServerError(error); }
}
