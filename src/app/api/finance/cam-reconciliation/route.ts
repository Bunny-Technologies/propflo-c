import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError, apiError } from '@/lib/api-error';

function parseFinancialYear(fy: string): { startMonth: number; startYear: number; endMonth: number; endYear: number } {
  const parts = fy.split('-');
  const startYear = parseInt(parts[0]);
  const endYearShort = parseInt(parts[1]);
  const endYear = endYearShort < 100 ? 2000 + endYearShort : endYearShort;
  return { startMonth: 4, startYear, endMonth: 3, endYear };
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const financialYear = searchParams.get('financialYear');
    if (!projectId || !financialYear) return apiError('projectId and financialYear are required');

    const { startMonth, startYear, endMonth, endYear } = parseFinancialYear(financialYear);

    const components = await prisma.cAMComponent.findMany({
      where: { projectId, isActive: true },
      include: {
        actuals: {
          where: {
            OR: [
              { year: startYear, month: { gte: startMonth } },
              { year: endYear, month: { lte: endMonth } },
            ],
          },
        },
      },
      orderBy: { sortOrder: 'asc' },
    });

    const reconciliation = await prisma.cAMReconciliation.findUnique({
      where: { projectId_financialYear: { projectId, financialYear } },
    });

    const componentData = components.map((comp) => {
      const estimated = Number(comp.annualBudget);
      const actual = comp.actuals.reduce((sum, a) => sum + Number(a.actualAmount), 0);
      return {
        id: comp.id,
        name: comp.name,
        allocationMethod: comp.allocationMethod,
        isRecoverable: comp.isRecoverable,
        estimated,
        actual,
        variance: estimated - actual,
      };
    });

    const totalEstimated = componentData.reduce((s, c) => s + c.estimated, 0);
    const totalActual = componentData.reduce((s, c) => s + c.actual, 0);

    return apiSuccess({
      reconciliation,
      components: componentData,
      summary: {
        totalEstimated,
        totalActual,
        variance: totalEstimated - totalActual,
      },
    });
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { projectId, financialYear } = await request.json();
    if (!projectId || !financialYear) return apiError('projectId and financialYear are required');

    const { startMonth, startYear, endMonth, endYear } = parseFinancialYear(financialYear);

    const components = await prisma.cAMComponent.findMany({
      where: { projectId, isActive: true },
      include: {
        actuals: {
          where: {
            OR: [
              { year: startYear, month: { gte: startMonth } },
              { year: endYear, month: { lte: endMonth } },
            ],
          },
        },
      },
    });

    let totalEstimated = BigInt(0);
    let totalActual = BigInt(0);

    for (const comp of components) {
      totalEstimated += comp.annualBudget;
      for (const act of comp.actuals) {
        totalActual += act.actualAmount;
      }
    }

    const variance = totalEstimated - totalActual;

    const reconciliation = await prisma.cAMReconciliation.upsert({
      where: { projectId_financialYear: { projectId, financialYear } },
      update: {
        totalEstimated,
        totalActual,
        variance,
        status: 'GENERATED',
        generatedAt: new Date(),
      },
      create: {
        projectId,
        financialYear,
        totalEstimated,
        totalActual,
        variance,
        status: 'GENERATED',
        generatedAt: new Date(),
      },
    });

    return apiSuccess(reconciliation, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
