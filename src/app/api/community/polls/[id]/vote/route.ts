import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiNotFound, apiServerError } from '@/lib/api-error';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: pollId } = await params;
    const body = await request.json();

    if (!body.optionId || !body.residentId || !body.unitId) {
      return apiError('optionId, residentId and unitId are required');
    }

    const poll = await prisma.poll.findUnique({ where: { id: pollId } });
    if (!poll) return apiNotFound('Poll');
    if (!poll.isActive) return apiError('Poll is no longer active');
    if (poll.endsAt && new Date() > poll.endsAt) return apiError('Poll has ended');

    const existingVote = await prisma.pollVote.findUnique({
      where: { pollId_unitId: { pollId, unitId: body.unitId } },
    });
    if (existingVote) return apiError('This unit has already voted on this poll');

    await prisma.$transaction([
      prisma.pollVote.create({
        data: { pollId, optionId: body.optionId, residentId: body.residentId, unitId: body.unitId },
      }),
      prisma.pollOption.update({
        where: { id: body.optionId },
        data: { voteCount: { increment: 1 } },
      }),
    ]);

    return apiSuccess({ success: true, message: 'Vote recorded' }, 201);
  } catch (error) { return apiServerError(error); }
}
