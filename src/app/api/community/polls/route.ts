import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;

    const [data, total] = await prisma.$transaction([
      prisma.poll.findMany({
        where,
        include: { options: true, _count: { select: { votes: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.poll.count({ where }),
    ]);

    const now = new Date();
    const sanitized = data.map((poll) => {
      const isSecretAndOpen = poll.isSecret && poll.endsAt && now < poll.endsAt;
      return {
        ...poll,
        options: poll.options.map((opt) => ({
          ...opt,
          voteCount: isSecretAndOpen ? null : opt.voteCount,
        })),
        _count: isSecretAndOpen ? { votes: null } : poll._count,
      };
    });

    return apiSuccess({ data: sanitized, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.question || !body.projectId || !body.createdById || !body.options?.length) {
      return apiError('question, projectId, createdById and options are required');
    }

    const { options, ...pollData } = body;
    const poll = await prisma.poll.create({
      data: {
        ...pollData,
        options: {
          create: (options as string[]).map((text: string) => ({ text })),
        },
      },
      include: { options: true },
    });

    return apiSuccess(poll, 201);
  } catch (error) { return apiServerError(error); }
}
