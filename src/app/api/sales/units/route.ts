import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const status = searchParams.get('status');
    const towerId = searchParams.get('towerId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (towerId) where.towerId = towerId;
    if (projectId) where.tower = { projectId };

    const [data, total] = await prisma.$transaction([
      prisma.unit.findMany({
        where,
        include: { tower: { select: { name: true, projectId: true } } },
        orderBy: [{ floor: 'asc' }, { unitNumber: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.unit.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const unit = await prisma.unit.create({ data: body });
    return apiSuccess(unit, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
