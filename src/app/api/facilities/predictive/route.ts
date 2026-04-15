import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    if (!projectId) return apiError('projectId is required');

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const tickets = await prisma.helpdeskTicket.findMany({
      where: {
        projectId,
        createdAt: { gte: thirtyDaysAgo },
        assetId: { not: null },
      },
      include: {
        asset: { select: { id: true, name: true, category: true, location: true } },
      },
    });

    const groups = new Map<string, {
      assetId: string;
      assetName: string;
      category: string;
      location: string | null;
      ticketCount: number;
    }>();

    for (const ticket of tickets) {
      if (!ticket.asset) continue;
      const key = `${ticket.category}:${ticket.assetId}`;
      const existing = groups.get(key);
      if (existing) {
        existing.ticketCount++;
      } else {
        groups.set(key, {
          assetId: ticket.asset.id,
          assetName: ticket.asset.name,
          category: ticket.category,
          location: ticket.asset.location,
          ticketCount: 1,
        });
      }
    }

    const predictedServiceDate = new Date();
    predictedServiceDate.setDate(predictedServiceDate.getDate() + 7);

    const predictions = Array.from(groups.values())
      .filter((g) => g.ticketCount >= 3)
      .sort((a, b) => b.ticketCount - a.ticketCount)
      .map((g) => ({
        assetId: g.assetId,
        assetName: g.assetName,
        category: g.category,
        location: g.location,
        ticketCount: g.ticketCount,
        predictedServiceDate: predictedServiceDate.toISOString(),
      }));

    return apiSuccess({ predictions });
  } catch (error) {
    return apiServerError(error);
  }
}
