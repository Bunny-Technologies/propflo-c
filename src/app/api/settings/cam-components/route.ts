import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError, apiError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    if (!projectId) return apiError('projectId is required');

    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where = { projectId, isActive: true };

    const [data, total] = await prisma.$transaction([
      prisma.cAMComponent.findMany({
        where,
        include: { actuals: true },
        orderBy: { sortOrder: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.cAMComponent.count({ where }),
    ]);

    return apiSuccess({
      data,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { projectId, name, description, monthlyCost, allocationMethod, fixedAmount, isRecoverable, vendorCategory, applicableTenantIds, sortOrder } = body;

    if (!projectId || !name || monthlyCost === undefined || !allocationMethod) {
      return apiError('projectId, name, monthlyCost and allocationMethod are required');
    }

    const validMethods = ['BY_SQFT', 'BY_UNIT', 'BY_FLOOR', 'FIXED', 'CUSTOM_PERCENT'];
    if (!validMethods.includes(allocationMethod)) {
      return apiError(`allocationMethod must be one of: ${validMethods.join(', ')}`);
    }

    const monthlyCostBigInt = BigInt(monthlyCost);
    const annualBudget = monthlyCostBigInt * BigInt(12);

    const component = await prisma.cAMComponent.create({
      data: {
        projectId,
        name,
        description: description || null,
        monthlyCost: monthlyCostBigInt,
        annualBudget,
        allocationMethod,
        fixedAmount: fixedAmount !== undefined ? BigInt(fixedAmount) : null,
        isRecoverable: isRecoverable ?? true,
        vendorCategory: vendorCategory || null,
        applicableTenantIds: applicableTenantIds || [],
        sortOrder: sortOrder ?? 0,
      },
      include: { actuals: true },
    });

    return apiSuccess(component, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
