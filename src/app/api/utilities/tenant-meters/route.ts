import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const meterType = searchParams.get('meterType');
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') ?? '20')));

    const where: Record<string, string> = {};
    if (projectId) where.projectId = projectId;
    if (meterType) where.meterType = meterType;

    const [data, total] = await Promise.all([
      prisma.utilityMeter.findMany({
        where,
        include: {
          readings: {
            orderBy: { readingDate: 'desc' },
            take: 1,
          },
        },
        orderBy: { meterNumber: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.utilityMeter.count({ where }),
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { projectId, meterNumber, meterType, unitId, tenantId, ratePerUnit, location } = body;

    if (!projectId || !meterNumber || !meterType) {
      return apiError('projectId, meterNumber and meterType are required');
    }

    const meter = await prisma.utilityMeter.create({
      data: {
        projectId,
        meterNumber,
        meterType,
        unitId: unitId ?? null,
        tenantId: tenantId ?? null,
        ratePerUnit: ratePerUnit ? BigInt(ratePerUnit) : BigInt(0),
        location: location ?? null,
      },
    });

    return apiSuccess(meter, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
