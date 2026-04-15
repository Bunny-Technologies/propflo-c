import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    if (!projectId) return apiError('projectId is required');

    const broadcasts = await prisma.broadcast.findMany({
      where: { projectId },
      include: {
        author: { select: { id: true, name: true, email: true } },
        _count: { select: { replies: true, reads: true } },
      },
      orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
    });

    const residentCount = await prisma.resident.count({
      where: { projectId, isActive: true },
    });

    return apiSuccess({ broadcasts, residentCount });
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { projectId, authorId, title, body: messageBody, isPinned } = body;

    if (!projectId || !authorId || !title || !messageBody) {
      return apiError('projectId, authorId, title, and body are required');
    }

    const broadcast = await prisma.broadcast.create({
      data: {
        projectId,
        authorId,
        title,
        body: messageBody,
        isPinned: isPinned ?? false,
      },
      include: {
        author: { select: { id: true, name: true, email: true } },
        _count: { select: { replies: true, reads: true } },
      },
    });

    return apiSuccess(broadcast, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
