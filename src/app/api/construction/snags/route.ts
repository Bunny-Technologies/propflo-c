import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const towerName = searchParams.get('towerName');
    const floor = searchParams.get('floor');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;
    if (status) where.status = status;
    if (category) where.category = category;
    if (towerName) where.towerName = towerName;
    if (floor) where.floor = parseInt(floor);

    const [data, total] = await prisma.$transaction([
      prisma.snag.findMany({
        where,
        orderBy: { identifiedDate: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.snag.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.projectId || !body.location || !body.category || !body.description) {
      return apiError('projectId, location, category and description are required');
    }

    const snag = await prisma.snag.create({
      data: {
        projectId: body.projectId,
        unitId: body.unitId ?? null,
        towerName: body.towerName ?? null,
        floor: body.floor != null ? parseInt(body.floor) : null,
        location: body.location,
        category: body.category,
        description: body.description,
        status: body.status ?? 'IDENTIFIED',
        assignedTo: body.assignedTo ?? null,
        photoUrl: body.photoUrl ?? null,
        identifiedDate: body.identifiedDate ? new Date(body.identifiedDate) : new Date(),
      },
    });

    return apiSuccess(snag, 201);
  } catch (error) { return apiServerError(error); }
}
