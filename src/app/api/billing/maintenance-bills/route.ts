import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const residentId = searchParams.get('residentId');
    const status = searchParams.get('status');
    const month = searchParams.get('month');
    const year = searchParams.get('year');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const search = searchParams.get('search') || '';
    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;
    if (residentId) where.residentId = residentId;
    if (status) where.status = status;
    if (month) where.month = parseInt(month);
    if (year) where.year = parseInt(year);
    if (search) {
      where.OR = [
        { billNumber: { contains: search, mode: 'insensitive' } },
        { resident: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [data, total] = await prisma.$transaction([
      prisma.maintenanceBill.findMany({
        where,
        include: {
          resident: { select: { name: true, unit: { select: { unitNumber: true } } } },
          lineItems: true,
        },
        orderBy: [{ year: 'desc' }, { month: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.maintenanceBill.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}
