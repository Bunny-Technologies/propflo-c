import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;
    const [data, total] = await prisma.$transaction([
      prisma.lease.findMany({ where, include: { tenant: { select: { companyName: true } }, unit: { select: { unitNumber: true } } }, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
      prisma.lease.count({ where }),
    ]);
    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const year = new Date().getFullYear();
    const count = await prisma.lease.count({ where: { leaseNumber: { startsWith: `LS-${year}-` } } });
    const leaseNumber = `LS-${year}-${String(count + 1).padStart(4, '0')}`;
    const lease = await prisma.$transaction(async (tx) => {
      await tx.unit.update({ where: { id: body.unitId }, data: { status: 'LEASED' } });
      return tx.lease.create({ data: { ...body, leaseNumber, monthlyRent: BigInt(body.monthlyRent || 0), camCharge: BigInt(body.camCharge || 0), securityDeposit: BigInt(body.securityDeposit || 0), startDate: new Date(body.startDate), endDate: new Date(body.endDate) } });
    });
    return apiSuccess(lease, 201);
  } catch (error) { return apiServerError(error); }
}
