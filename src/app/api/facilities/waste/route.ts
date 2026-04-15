import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError, apiError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const month = searchParams.get('month');
    const year = searchParams.get('year');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    if (!projectId) return apiError('projectId is required');

    const where: Record<string, unknown> = { projectId };

    if (month && year) {
      const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
      const endDate = new Date(parseInt(year), parseInt(month), 0);
      where.date = { gte: startDate, lte: endDate };
    }

    const [data, total] = await prisma.$transaction([
      prisma.wasteLog.findMany({
        where,
        orderBy: { date: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.wasteLog.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { projectId, date, wasteType, quantity, vendorName, vehicleNumber, cost, remarks } = body;

    if (!projectId || !date || !wasteType || quantity === undefined) {
      return apiError('projectId, date, wasteType, and quantity are required');
    }

    const log = await prisma.wasteLog.create({
      data: {
        projectId,
        date: new Date(date),
        wasteType,
        quantity: parseFloat(quantity),
        vendorName,
        vehicleNumber,
        cost: cost ? BigInt(cost) : BigInt(0),
        remarks,
      },
    });

    return apiSuccess(log, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
