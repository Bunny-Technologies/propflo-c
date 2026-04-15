import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiNotFound, apiServerError } from '@/lib/api-error';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const broadcast = await prisma.broadcast.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true, email: true } },
        replies: {
          include: { author: { select: { id: true, name: true, email: true } } },
          orderBy: { createdAt: 'asc' },
        },
        _count: { select: { reads: true } },
      },
    });

    if (!broadcast) return apiNotFound('Broadcast');

    const residentCount = await prisma.resident.count({
      where: { projectId: broadcast.projectId, isActive: true },
    });

    return apiSuccess({ broadcast, residentCount });
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { authorId, body: replyBody } = body;

    if (!authorId || !replyBody) {
      return apiError('authorId and body are required');
    }

    const broadcast = await prisma.broadcast.findUnique({ where: { id } });
    if (!broadcast) return apiNotFound('Broadcast');

    const reply = await prisma.broadcastReply.create({
      data: { broadcastId: id, authorId, body: replyBody },
      include: { author: { select: { id: true, name: true, email: true } } },
    });

    return apiSuccess(reply, 201);
  } catch (error) {
    return apiServerError(error);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { userId } = body;

    if (!userId) return apiError('userId is required');

    const broadcast = await prisma.broadcast.findUnique({ where: { id } });
    if (!broadcast) return apiNotFound('Broadcast');

    const read = await prisma.broadcastRead.upsert({
      where: { broadcastId_userId: { broadcastId: id, userId } },
      update: { readAt: new Date() },
      create: { broadcastId: id, userId, readAt: new Date() },
    });

    return apiSuccess(read);
  } catch (error) {
    return apiServerError(error);
  }
}
