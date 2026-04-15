import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError, apiError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const dateStr = searchParams.get('date');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    if (!projectId) return apiError('projectId is required');

    const where: Record<string, unknown> = { projectId, isActive: true };

    const [data, total] = await prisma.$transaction([
      prisma.housekeepingTask.findMany({
        where,
        include: {
          completions: dateStr
            ? { where: { date: new Date(dateStr) } }
            : { orderBy: { date: 'desc' }, take: 1 },
        },
        orderBy: [{ area: 'asc' }, { taskName: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.housekeepingTask.count({ where }),
    ]);

    return apiSuccess({
      data,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { projectId, area, taskName, frequency, shift, assignedTo } = body;

    if (!projectId || !area || !taskName || !frequency) {
      return apiError('projectId, area, taskName, and frequency are required');
    }

    const task = await prisma.housekeepingTask.create({
      data: { projectId, area, taskName, frequency, shift, assignedTo },
    });

    return apiSuccess(task, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
