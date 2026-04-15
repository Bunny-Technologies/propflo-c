import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const bookingId = searchParams.get('bookingId');
    const unitId = searchParams.get('unitId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (bookingId) where.bookingId = bookingId;
    if (unitId) where.unitId = unitId;

    const [data, total] = await prisma.$transaction([
      prisma.possessionLetter.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.possessionLetter.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.bookingId || !body.unitId || !body.letterDate || !body.possessionDate) {
      return apiError('bookingId, unitId, letterDate and possessionDate are required');
    }
    const letter = await prisma.possessionLetter.create({
      data: {
        ...body,
        letterDate: new Date(body.letterDate),
        possessionDate: new Date(body.possessionDate),
        handoverDate: body.handoverDate ? new Date(body.handoverDate) : null,
      },
    });
    return apiSuccess(letter, 201);
  } catch (error) { return apiServerError(error); }
}
