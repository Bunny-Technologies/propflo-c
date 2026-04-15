import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const where: Record<string, unknown> = { isActive: true };
    if (projectId) where.projectId = projectId;
    const [data, total] = await prisma.$transaction([
      prisma.tenant.findMany({ where, include: { leases: { select: { id: true, status: true } } }, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
      prisma.tenant.count({ where }),
    ]);
    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const tenant = await prisma.tenant.create({ data: body });
    return apiSuccess(tenant, 201);
  } catch (error) { return apiServerError(error); }
}
