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
      prisma.approvalApplication.findMany({
        where,
        include: { project: { select: { name: true } } },
        orderBy: { submittedDate: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.approvalApplication.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.projectId || !body.authority || !body.applicationType) {
      return apiError('projectId, authority and applicationType are required');
    }
    const approval = await prisma.approvalApplication.create({
      data: {
        ...body,
        submittedDate: body.submittedDate ? new Date(body.submittedDate) : null,
        approvedDate: body.approvedDate ? new Date(body.approvedDate) : null,
        expiryDate: body.expiryDate ? new Date(body.expiryDate) : null,
      },
    });
    return apiSuccess(approval, 201);
  } catch (error) { return apiServerError(error); }
}
