import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const result = searchParams.get('result');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;
    if (result) where.result = result;

    const [data, total] = await prisma.$transaction([
      prisma.qualityInspection.findMany({
        where,
        orderBy: { inspectionDate: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.qualityInspection.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.projectId || !body.inspectionType || !body.inspectionDate || !body.result || !body.inspectedById) {
      return apiError('projectId, inspectionType, inspectionDate, result and inspectedById are required');
    }
    const inspection = await prisma.qualityInspection.create({
      data: { ...body, inspectionDate: new Date(body.inspectionDate) },
    });
    return apiSuccess(inspection, 201);
  } catch (error) { return apiServerError(error); }
}
