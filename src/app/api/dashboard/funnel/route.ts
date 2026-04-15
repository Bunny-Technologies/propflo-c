import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const period = searchParams.get('period') || 'all';

    const pWhere = projectId ? { projectId } : {};
    const now = new Date();

    let dateFilter: { createdAt?: { gte: Date } } = {};
    if (period === 'month') {
      dateFilter = { createdAt: { gte: new Date(now.getFullYear(), now.getMonth(), 1) } };
    } else if (period === 'quarter') {
      const qMonth = Math.floor(now.getMonth() / 3) * 3;
      dateFilter = { createdAt: { gte: new Date(now.getFullYear(), qMonth, 1) } };
    } else if (period === 'year') {
      dateFilter = { createdAt: { gte: new Date(now.getFullYear(), 0, 1) } };
    }

    const [allLeads, contacted, siteVisits, bookings, closed] = await prisma.$transaction([
      prisma.lead.count({ where: { ...pWhere, ...dateFilter } }),
      prisma.lead.count({
        where: {
          ...pWhere,
          ...dateFilter,
          status: { in: ['CONTACTED', 'SITE_VISIT_SCHEDULED', 'SITE_VISIT_DONE', 'NEGOTIATION', 'BOOKING_INITIATED', 'CONVERTED'] },
        },
      }),
      prisma.siteVisit.count({
        where: { ...pWhere, status: 'COMPLETED', ...dateFilter },
      }),
      prisma.booking.count({
        where: { ...pWhere, status: { notIn: ['CANCELLED', 'REFUND_COMPLETED'] }, ...dateFilter },
      }),
      prisma.booking.count({
        where: { ...pWhere, status: { in: ['REGISTERED', 'AGREEMENT_SIGNED'] }, ...dateFilter },
      }),
    ]);

    const stages = [
      { name: 'All Leads', count: allLeads },
      { name: 'Contacted', count: contacted },
      { name: 'Site Visits', count: siteVisits },
      { name: 'Bookings', count: bookings },
      { name: 'Closed', count: closed },
    ];

    const funnel = stages.map((stage, i) => ({
      ...stage,
      percentage: allLeads > 0 ? Math.round((stage.count / allLeads) * 100) : 0,
      dropOff: i > 0 ? stages[i - 1].count - stage.count : 0,
      dropOffPercent: i > 0 && stages[i - 1].count > 0
        ? Math.round(((stages[i - 1].count - stage.count) / stages[i - 1].count) * 100)
        : 0,
    }));

    return apiSuccess({ funnel, period });
  } catch (error) {
    return apiServerError(error);
  }
}
