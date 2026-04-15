import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const unitId = searchParams.get('unitId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;
    if (unitId) where.unitId = unitId;

    const [data, total] = await prisma.$transaction([
      prisma.handoverChecklist.findMany({
        where,
        include: { items: true },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.handoverChecklist.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.unitId || !body.projectId) {
      return apiError('unitId and projectId are required');
    }

    const { items, ...checklistData } = body;
    const checklist = await prisma.handoverChecklist.create({
      data: {
        ...checklistData,
        inspectionDate: checklistData.inspectionDate ? new Date(checklistData.inspectionDate) : null,
        items: items?.length ? { create: items } : undefined,
      },
      include: { items: true },
    });

    return apiSuccess(checklist, 201);
  } catch (error) { return apiServerError(error); }
}
