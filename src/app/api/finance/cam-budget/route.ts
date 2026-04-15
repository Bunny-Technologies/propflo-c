import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError, apiError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const financialYear = searchParams.get('financialYear');
    if (!projectId || !financialYear) return apiError('projectId and financialYear are required');

    const parts = financialYear.split('-');
    const startYear = parseInt(parts[0]);
    const endYearShort = parseInt(parts[1]);
    const endYear = endYearShort < 100 ? 2000 + endYearShort : endYearShort;

    const components = await prisma.cAMComponent.findMany({
      where: { projectId, isActive: true },
      include: {
        actuals: {
          where: {
            OR: [
              { year: startYear, month: { gte: 4 } },
              { year: endYear, month: { lte: 3 } },
            ],
          },
        },
      },
      orderBy: { sortOrder: 'asc' },
    });

    const fyMonths = [
      { month: 4, year: startYear, label: 'Apr' },
      { month: 5, year: startYear, label: 'May' },
      { month: 6, year: startYear, label: 'Jun' },
      { month: 7, year: startYear, label: 'Jul' },
      { month: 8, year: startYear, label: 'Aug' },
      { month: 9, year: startYear, label: 'Sep' },
      { month: 10, year: startYear, label: 'Oct' },
      { month: 11, year: startYear, label: 'Nov' },
      { month: 12, year: startYear, label: 'Dec' },
      { month: 1, year: endYear, label: 'Jan' },
      { month: 2, year: endYear, label: 'Feb' },
      { month: 3, year: endYear, label: 'Mar' },
    ];

    const data = components.map((comp) => {
      const monthlyBudget = Number(comp.monthlyCost);
      const monthly: Record<string, { actual: number; budget: number }> = {};
      let totalActual = 0;

      for (const fm of fyMonths) {
        const actual = comp.actuals.find((a) => a.month === fm.month && a.year === fm.year);
        const amt = actual ? Number(actual.actualAmount) : 0;
        totalActual += amt;
        monthly[fm.label] = { actual: amt, budget: monthlyBudget };
      }

      return {
        id: comp.id,
        name: comp.name,
        annualBudget: Number(comp.annualBudget),
        monthlyBudget,
        monthly,
        totalActual,
        variance: Number(comp.annualBudget) - totalActual,
      };
    });

    return apiSuccess({ components: data, months: fyMonths.map((m) => m.label) });
  } catch (error) {
    return apiServerError(error);
  }
}
