import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const category = searchParams.get('category');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;
    if (category) where.category = category;

    const data = await prisma.discussion.findMany({
      where,
      include: {
        author: { select: { id: true, name: true, avatarUrl: true } },
        _count: { select: { replies: true } },
        replies: {
          orderBy: { createdAt: 'desc' as const },
          take: 1,
          select: { createdAt: true },
        },
      },
      orderBy: [{ isPinned: 'desc' }, { updatedAt: 'desc' }],
      skip: (page - 1) * limit,
      take: limit,
    });
    const total = await prisma.discussion.count({ where });

    const discussions = data.map(({ replies, ...rest }) => ({
      ...rest,
      lastActivity: replies[0]?.createdAt ?? rest.createdAt,
    }));

    return apiSuccess({ data: discussions, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.title?.trim() || !body.body?.trim() || !body.projectId || !body.authorId) {
      return apiError('title, body, projectId and authorId are required');
    }

    const discussion = await prisma.discussion.create({
      data: {
        title: body.title.trim(),
        body: body.body.trim(),
        category: body.category || 'GENERAL',
        authorId: body.authorId,
        projectId: body.projectId,
        isPinned: body.isPinned ?? false,
      },
      include: {
        author: { select: { id: true, name: true, avatarUrl: true } },
        _count: { select: { replies: true } },
      },
    });

    return apiSuccess(discussion, 201);
  } catch (error) { return apiServerError(error); }
}
