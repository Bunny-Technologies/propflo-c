import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError, apiError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    if (!projectId) return apiError('projectId is required');

    const where = { projectId, isActive: true };
    const [data, total] = await prisma.$transaction([
      prisma.gardeningTask.findMany({
        where,
        orderBy: [{ zone: 'asc' }, { activity: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.gardeningTask.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { projectId, zone, activity, frequency, assignedTo, nextDueDate } = body;

    if (!projectId || !zone || !activity || !frequency) {
      return apiError('projectId, zone, activity, and frequency are required');
    }

    const task = await prisma.gardeningTask.create({
      data: {
        projectId,
        zone,
        activity,
        frequency,
        assignedTo,
        nextDueDate: nextDueDate ? new Date(nextDueDate) : null,
      },
    });

    return apiSuccess(task, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
