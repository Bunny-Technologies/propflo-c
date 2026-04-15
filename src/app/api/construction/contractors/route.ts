import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orgId = searchParams.get('orgId');
    const trade = searchParams.get('trade');
    const search = searchParams.get('search') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = { isActive: true };
    if (orgId) where.orgId = orgId;
    if (trade) where.trade = trade;
    if (search) where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { companyName: { contains: search, mode: 'insensitive' } },
    ];

    const [data, total] = await prisma.$transaction([
      prisma.contractor.findMany({
        where,
        include: { _count: { select: { workOrders: true, raBills: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.contractor.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.name || !body.trade || !body.phone || !body.orgId) {
      return apiError('name, trade, phone and orgId are required');
    }
    const contractor = await prisma.contractor.create({ data: body });
    return apiSuccess(contractor, 201);
  } catch (error) { return apiServerError(error); }
}
