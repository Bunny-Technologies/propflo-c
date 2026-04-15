import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const tower = searchParams.get('tower');
    const month = searchParams.get('month');
    const year = searchParams.get('year');

    if (!projectId) return apiError('projectId is required');

    const where: Record<string, unknown> = { projectId };
    if (tower) where.towerName = tower;

    if (month && year) {
      const m = parseInt(month);
      const y = parseInt(year);
      const start = new Date(y, m - 1, 1);
      const end = new Date(y, m, 1);
      where.takenAt = { gte: start, lt: end };
    }

    const data = await prisma.constructionPhoto.findMany({
      where,
      orderBy: { takenAt: 'desc' },
    });

    return apiSuccess({ data });
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.projectId || !body.photoUrl) {
      return apiError('projectId and photoUrl are required');
    }

    const photo = await prisma.constructionPhoto.create({
      data: {
        projectId: body.projectId,
        towerName: body.towerName || null,
        floor: body.floor != null ? parseInt(body.floor) : null,
        direction: body.direction || null,
        photoUrl: body.photoUrl,
        description: body.description || null,
        takenAt: body.takenAt ? new Date(body.takenAt) : new Date(),
      },
    });

    return apiSuccess(photo, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
