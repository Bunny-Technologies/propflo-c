import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const status = searchParams.get('status');

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;
    if (status) where.status = status;

    const rfqs = await prisma.requestForQuote.findMany({
      where,
      include: {
        _count: { select: { responses: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return apiSuccess(rfqs);
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.projectId || !body.materialName || !body.quantity) {
      return apiError('projectId, materialName, and quantity are required');
    }

    const rfq = await prisma.requestForQuote.create({
      data: {
        projectId: body.projectId,
        materialName: body.materialName,
        quantity: body.quantity,
        unit: body.unit || 'units',
        dueDate: body.dueDate ? new Date(body.dueDate) : null,
        status: body.status || 'DRAFT',
      },
    });

    return apiSuccess(rfq, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
