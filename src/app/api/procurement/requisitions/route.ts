import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;
    if (status) where.status = status;

    const [data, total] = await prisma.$transaction([
      prisma.purchaseRequisition.findMany({
        where,
        include: { items: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.purchaseRequisition.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.prNumber || !body.projectId || !body.requestedById || !body.items?.length) {
      return apiError('prNumber, projectId, requestedById and items are required');
    }

    const { items, ...prData } = body;
    const pr = await prisma.purchaseRequisition.create({
      data: {
        ...prData,
        items: { create: items },
      },
      include: { items: true },
    });

    return apiSuccess(pr, 201);
  } catch (error) { return apiServerError(error); }
}
