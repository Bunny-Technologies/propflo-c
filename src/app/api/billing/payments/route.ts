import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const bookingId = searchParams.get('bookingId');
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (bookingId) where.bookingId = bookingId;
    if (status) where.status = status;

    const [data, total] = await prisma.$transaction([
      prisma.payment.findMany({
        where,
        include: {
          booking: { select: { bookingNumber: true, customerName: true } },
          milestone: { select: { name: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.payment.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.bookingId || !body.amount || !body.method) {
      return apiError('bookingId, amount and method are required');
    }
    const payment = await prisma.payment.create({ data: { ...body, amount: BigInt(body.amount) } });
    return apiSuccess(payment, 201);
  } catch (error) { return apiServerError(error); }
}
