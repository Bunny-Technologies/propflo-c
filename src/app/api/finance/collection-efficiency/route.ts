import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError, apiError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const months = parseInt(searchParams.get('months') || '12');

    if (!projectId) return apiError('projectId is required');

    const now = new Date();
    const monthlyData: { month: string; billed: number; collected: number; efficiency: number }[] = [];

    for (let i = months - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const m = d.getMonth() + 1;
      const y = d.getFullYear();
      const label = d.toLocaleString('en-IN', { month: 'short', year: '2-digit' });

      const bills = await prisma.maintenanceBill.findMany({
        where: {
          projectId,
          month: m,
          year: y,
        },
        select: { totalAmount: true, paidAmount: true },
      });

      const billed = bills.reduce((s, b) => s + Number(b.totalAmount), 0);
      const collected = bills.reduce((s, b) => s + Number(b.paidAmount), 0);
      const efficiency = billed > 0 ? Math.round((collected / billed) * 1000) / 10 : 0;

      monthlyData.push({ month: label, billed, collected, efficiency });
    }

    const totalBilled = monthlyData.reduce((s, d) => s + d.billed, 0);
    const totalCollected = monthlyData.reduce((s, d) => s + d.collected, 0);
    const overallEfficiency = totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 1000) / 10 : 0;

    return apiSuccess({
      monthly: monthlyData,
      summary: { totalBilled, totalCollected, overallEfficiency },
    });
  } catch (error) {
    return apiServerError(error);
  }
}
