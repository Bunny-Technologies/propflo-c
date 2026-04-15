import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const towerName = searchParams.get('towerName');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;
    if (towerName) where.towerName = towerName;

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
    if (!body.projectId || !body.reportDate || !body.createdById) {
      return apiError('projectId, reportDate and createdById are required');
    }

    const { entries, photos, ...dprData } = body;
    const dpr = await prisma.dailyProgressReport.create({
      data: {
        ...dprData,
        reportDate: new Date(dprData.reportDate),
        entries: entries?.length ? { create: entries } : undefined,
        photos: photos?.length ? { create: photos } : undefined,
      },
      include: { entries: true, photos: true },
    });

    return apiSuccess(dpr, 201);
  } catch (error) { return apiServerError(error); }
}
