import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    const where = projectId ? { projectId } : {};

    const [totalAssets, operationalAssets, breakdownAssets, totalTickets, openTickets, resolvedTickets, slaBreached] = await prisma.$transaction([
      prisma.asset.count({ where }),
      prisma.asset.count({ where: { ...where, status: 'OPERATIONAL' } }),
      prisma.asset.count({ where: { ...where, status: 'BREAKDOWN' } }),
      prisma.helpdeskTicket.count({ where }),
      prisma.helpdeskTicket.count({ where: { ...where, status: { in: ['OPEN', 'ASSIGNED', 'IN_PROGRESS'] } } }),
      prisma.helpdeskTicket.count({ where: { ...where, status: 'RESOLVED' } }),
      prisma.helpdeskTicket.count({ where: { ...where, slaBreached: true } }),
    ]);

    return apiSuccess({
      totalAssets,
      operationalAssets,
      breakdownAssets,
      totalTickets,
      openTickets,
      resolvedTickets,
      slaBreached,
    });
  } catch (error) { return apiServerError(error); }
}
