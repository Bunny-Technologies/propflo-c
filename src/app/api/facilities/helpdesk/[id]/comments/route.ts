import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: ticketId } = await params;
    const comments = await prisma.ticketComment.findMany({
      where: { ticketId },
      include: { author: { select: { name: true, role: true } } },
      orderBy: { createdAt: 'asc' },
    });
    return apiSuccess({ data: comments });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: ticketId } = await params;
    const body = await request.json();

    if (!body.body || !body.authorId) {
      return apiError('body and authorId are required');
    }

    const comment = await prisma.ticketComment.create({
      data: {
        ticketId,
        body: body.body,
        authorId: body.authorId,
        isInternal: body.isInternal ?? false,
        photoUrl: body.photoUrl,
      },
      include: { author: { select: { name: true } } },
    });

    return apiSuccess(comment, 201);
  } catch (error) { return apiServerError(error); }
}
