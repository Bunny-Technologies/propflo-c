import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const financialYear = searchParams.get('financialYear');

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;
    if (financialYear) where.financialYear = financialYear;

    const data = await prisma.budget.findMany({
      where,
      include: { project: { select: { name: true } } },
      orderBy: { category: 'asc' },
    });

    return apiSuccess({ data });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.projectId || !body.category || !body.financialYear) {
      return apiError('projectId, category and financialYear are required');
    }
    const budget = await prisma.budget.create({
      data: {
        ...body,
        allocatedAmount: body.allocatedAmount ? BigInt(body.allocatedAmount) : BigInt(0),
        spentAmount: body.spentAmount ? BigInt(body.spentAmount) : BigInt(0),
      },
    });
    return apiSuccess(budget, 201);
  } catch (error) { return apiServerError(error); }
}
