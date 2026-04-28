import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

const createLeaseSchema = z.object({
  tenantId: z.string().min(1, 'Tenant ID is required'),
  unitId: z.string().min(1, 'Unit ID is required'),
  projectId: z.string().min(1, 'Project ID is required'),
  status: z.enum(['DRAFT', 'ACTIVE', 'EXPIRED', 'TERMINATED', 'RENEWED']).optional(),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  lockInMonths: z.number().int().nonnegative().optional(),
  monthlyRent: z.number().int().nonnegative().default(0),
  camCharge: z.number().int().nonnegative().default(0),
  securityDeposit: z.number().int().nonnegative().default(0),
  escalationPercent: z.number().nonnegative().optional(),
  escalationFreqMonths: z.number().int().positive().optional(),
  noticePeriodDays: z.number().int().nonnegative().optional(),
  agreementUrl: z.string().optional().nullable(),
  hasPercentageRent: z.boolean().optional(),
  percentageRate: z.number().optional().nullable(),
  revenueThreshold: z.number().int().nonnegative().optional().nullable(),
});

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
    const parsed = createLeaseSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Validation failed', 400, parsed.error.flatten().fieldErrors);
    }
    const { startDate, endDate, monthlyRent, camCharge, securityDeposit, revenueThreshold, ...rest } = parsed.data;

    const year = new Date().getFullYear();
    const count = await prisma.lease.count({ where: { leaseNumber: { startsWith: `LS-${year}-` } } });
    const leaseNumber = `LS-${year}-${String(count + 1).padStart(4, '0')}`;
    const lease = await prisma.$transaction(async (tx) => {
      await tx.unit.update({ where: { id: rest.unitId }, data: { status: 'LEASED' } });
      return tx.lease.create({ data: { ...rest, leaseNumber, monthlyRent: BigInt(monthlyRent), camCharge: BigInt(camCharge), securityDeposit: BigInt(securityDeposit), revenueThreshold: revenueThreshold != null ? BigInt(revenueThreshold) : null, startDate: new Date(startDate), endDate: new Date(endDate) } });
    });
    return apiSuccess(lease, 201);
  } catch (error) { return apiServerError(error); }
}
