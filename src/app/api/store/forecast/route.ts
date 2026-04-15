import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

interface ForecastItem {
  materialName: string;
  unit: string;
  currentStock: number;
  boqQuantity: number;
  totalIssued30d: number;
  dailyConsumptionRate: number;
  daysRemaining: number | null;
  predictedNeed30d: number;
  recommendedOrderQty: number;
  alert: string | null;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    if (!projectId) return apiError('projectId is required');

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [stocks, boqItems, issues] = await Promise.all([
      prisma.inventoryStock.findMany({ where: { projectId } }),
      prisma.bOQItem.findMany({ where: { projectId } }),
      prisma.materialIssue.findMany({
        where: { projectId, issueDate: { gte: thirtyDaysAgo } },
      }),
    ]);

    const boqByActivity = new Map<string, number>();
    for (const item of boqItems) {
      const key = item.activity.toLowerCase();
      boqByActivity.set(key, (boqByActivity.get(key) ?? 0) + item.quantity);
    }

    const issuesByMaterial = new Map<string, number>();
    for (const issue of issues) {
      const key = issue.materialName.toLowerCase();
      issuesByMaterial.set(
        key,
        (issuesByMaterial.get(key) ?? 0) + issue.quantity
      );
    }

    const forecast: ForecastItem[] = stocks.map((stock) => {
      const key = stock.materialName.toLowerCase();
      const totalIssued30d = issuesByMaterial.get(key) ?? 0;
      const dailyConsumptionRate = totalIssued30d / 30;
      const currentStock = stock.closingStock;
      const boqQuantity = boqByActivity.get(key) ?? 0;

      const daysRemaining =
        dailyConsumptionRate > 0
          ? Math.round(currentStock / dailyConsumptionRate)
          : null;

      const predictedNeed30d = Math.round(dailyConsumptionRate * 30);

      const deficit = predictedNeed30d - currentStock;
      const recommendedOrderQty = deficit > 0 ? Math.ceil(deficit) : 0;

      let alert: string | null = null;
      if (daysRemaining !== null && daysRemaining <= 7) {
        alert = `${stock.materialName} stock (${currentStock} ${stock.unit}) will last ~${daysRemaining} days at current consumption rate`;
      }

      return {
        materialName: stock.materialName,
        unit: stock.unit,
        currentStock,
        boqQuantity,
        totalIssued30d,
        dailyConsumptionRate: Math.round(dailyConsumptionRate * 100) / 100,
        daysRemaining,
        predictedNeed30d,
        recommendedOrderQty,
        alert,
      };
    });

    forecast.sort((a, b) => {
      if (a.daysRemaining === null && b.daysRemaining === null) return 0;
      if (a.daysRemaining === null) return 1;
      if (b.daysRemaining === null) return -1;
      return a.daysRemaining - b.daysRemaining;
    });

    return apiSuccess(forecast);
  } catch (error) {
    return apiServerError(error);
  }
}
