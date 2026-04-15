import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiNotFound, apiServerError } from '@/lib/api-error';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const discussion = await prisma.discussion.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true, avatarUrl: true } },
        replies: {
          include: {
            author: { select: { id: true, name: true, avatarUrl: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    if (!discussion) return apiNotFound('Discussion');
    return apiSuccess(discussion);
  } catch (error) { return apiServerError(error); }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: discussionId } = await params;
    const body = await request.json();

    if (!body.body?.trim() || !body.authorId) {
      return apiError('body and authorId are required');
    }

    const discussion = await prisma.discussion.findUnique({ where: { id: discussionId } });
    if (!discussion) return apiNotFound('Discussion');

    const reply = await prisma.$transaction(async (tx) => {
      const created = await tx.discussionReply.create({
        data: {
          discussionId,
          body: body.body.trim(),
          authorId: body.authorId,
        },
        include: {
          author: { select: { id: true, name: true, avatarUrl: true } },
        },
      });
      await tx.discussion.update({
        where: { id: discussionId },
        data: { updatedAt: new Date() },
      });
      return created;
    });

    return apiSuccess(reply, 201);
  } catch (error) { return apiServerError(error); }
}
