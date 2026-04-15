import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const meterId = searchParams.get('meterId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (meterId) where.meterId = meterId;

    const [data, total] = await prisma.$transaction([
      prisma.meterReading.findMany({
        where,
        orderBy: { readingDate: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.meterReading.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.meterId || !body.readingDate || body.previousReading === undefined || body.currentReading === undefined) {
      return apiError('meterId, readingDate, previousReading and currentReading are required');
    }
    const consumption = body.currentReading - body.previousReading;
    const reading = await prisma.meterReading.create({
      data: {
        ...body,
        readingDate: new Date(body.readingDate),
        consumption,
        unit: body.unit || 'kWh',
      },
    });
    return apiSuccess(reading, 201);
  } catch (error) { return apiServerError(error); }
}
