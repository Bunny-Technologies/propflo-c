import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';
import { resolveActorUserId } from '@/lib/request-user';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;

    const [data, total] = await prisma.$transaction([
      prisma.event.findMany({
        where,
        orderBy: { startDate: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.event.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const createdById = await resolveActorUserId(request, body.createdById);
    if (!body.title || !body.projectId || !body.startDate || !createdById) {
      return apiError('title, projectId and startDate are required (you must be signed in)');
    }
    const event = await prisma.event.create({ data: { ...body, createdById } });
    return apiSuccess(event, 201);
  } catch (error) { return apiServerError(error); }
}
