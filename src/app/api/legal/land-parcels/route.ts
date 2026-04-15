import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;

    const [data, total] = await prisma.$transaction([
      prisma.landParcel.findMany({
        where,
        include: { owners: true, project: { select: { name: true } } },
        orderBy: { surveyNumber: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.landParcel.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.projectId || !body.surveyNumber || !body.extent) {
      return apiError('projectId, surveyNumber and extent are required');
    }

    const { owners, ...parcelData } = body;
    const parcel = await prisma.landParcel.create({
      data: {
        ...parcelData,
        landCost: parcelData.landCost ? BigInt(parcelData.landCost) : null,
        stampDutyPaid: parcelData.stampDutyPaid ? BigInt(parcelData.stampDutyPaid) : null,
        registrationDate: parcelData.registrationDate ? new Date(parcelData.registrationDate) : null,
        owners: owners?.length ? { create: owners } : undefined,
      },
      include: { owners: true },
    });

    return apiSuccess(parcel, 201);
  } catch (error) { return apiServerError(error); }
}
