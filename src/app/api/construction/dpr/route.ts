import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';
import { resolveActorUserId } from '@/lib/request-user';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const towerName = searchParams.get('towerName');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const from = searchParams.get('from');
    const to = searchParams.get('to');
    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;
    if (towerName) where.towerName = towerName;
    if (from || to) {
      const dateFilter: Record<string, Date> = {};
      if (from) dateFilter.gte = new Date(from);
      if (to) dateFilter.lte = new Date(to + 'T23:59:59.999Z');
      where.reportDate = dateFilter;
    }

    const [data, total] = await prisma.$transaction([
      prisma.dailyProgressReport.findMany({
        where,
        include: {
          createdBy: { select: { name: true } },
          entries: true,
          photos: true,
        },
        orderBy: { reportDate: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.dailyProgressReport.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const createdById = await resolveActorUserId(request, body.createdById);
    if (!body.projectId || !body.reportDate || !createdById) {
      return apiError('projectId and reportDate are required (you must be signed in)');
    }

    const { entries, photos, ...dprData } = body;
    const dpr = await prisma.dailyProgressReport.create({
      data: {
        ...dprData,
        createdById,
        reportDate: new Date(dprData.reportDate),
        entries: entries?.length ? { create: entries } : undefined,
        photos: photos?.length ? { create: photos } : undefined,
      },
      include: { entries: true, photos: true },
    });

    return apiSuccess(dpr, 201);
  } catch (error) { return apiServerError(error); }
}
