import { NextRequest } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';
import { resolveActorUserId } from '@/lib/request-user';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const status = searchParams.get('status');
    const stage = searchParams.get('stage');
    const assignedToId = searchParams.get('assignedToId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;
    if (status) where.status = status;
    if (stage) where.stage = stage;
    if (assignedToId) where.assignedToId = assignedToId;

    const [data, total] = await prisma.$transaction([
      prisma.constructionTask.findMany({
        where,
        include: {
          assignedTo: { select: { name: true } },
          createdBy: { select: { name: true } },
          subTasks: { select: { id: true, title: true, status: true, percentComplete: true } },
          dependsOn: { select: { id: true, title: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.constructionTask.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const createdById = await resolveActorUserId(request, body.createdById as string | undefined);
    if (!body.projectId || !body.title || !createdById) {
      return apiError('projectId and title are required (you must be signed in)');
    }
    const task = await prisma.constructionTask.create({
      data: { ...body, createdById } as Prisma.ConstructionTaskUncheckedCreateInput,
    });
    return apiSuccess(task, 201);
  } catch (error) { return apiServerError(error); }
}
