import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const userId = searchParams.get('userId');

    const pWhere = projectId ? { projectId } : {};
    const towerWhere = projectId ? { tower: { projectId } } : {};
    const now = new Date();
    const twoDaysAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);
    const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    const userWhere = userId ? { assignedToId: userId } : {};

    const [
      slaBreachedTickets,
      overduePayments,
      staleNewLeads,
      paymentsDueSoon,
      expiringLeases,
      expiringAmc,
      unsentBills,
      newLeadsToday,
      pendingPoApprovals,
      totalUnits,
      availableUnits,
      bookedUnits,
      soldUnits,
      totalLeads,
      totalBookings,
      convertedLeadsThisMonth,
      totalLeadsThisMonth,
      convertedLeadsLastMonth,
      totalLeadsLastMonth,
      openTickets,
      totalTickets,
      resolvedTickets,
      totalResidents,
      activeResidents,
      checkedInVisitors,
      overduePaymentSum,
      totalSalesValue,
      totalCollected,
      thisMonthCollected,
      lastMonthCollected,
      followUpLeads,
      todaySiteVisits,
      myLeads,
      myPendingBookings,
    ] = await prisma.$transaction([
      // CRITICAL alerts
      prisma.helpdeskTicket.count({
        where: { ...pWhere, status: { notIn: ['RESOLVED', 'CLOSED'] }, slaDueAt: { lt: now } },
      }),
      prisma.paymentMilestone.count({
        where: { status: 'OVERDUE', booking: { ...pWhere, status: { notIn: ['CANCELLED', 'REFUND_COMPLETED'] } } },
      }),
      prisma.lead.count({
        where: { ...pWhere, status: 'NEW', updatedAt: { lt: twoDaysAgo } },
      }),
      // WARNING alerts
      prisma.paymentMilestone.count({
        where: {
          status: { in: ['UPCOMING', 'DUE'] },
          dueDate: { gte: now, lte: threeDaysFromNow },
          booking: { ...pWhere, status: { notIn: ['CANCELLED', 'REFUND_COMPLETED'] } },
        },
      }),
      prisma.lease.count({
        where: { ...pWhere, status: 'ACTIVE', endDate: { gte: now, lte: thirtyDaysFromNow } },
      }),
      prisma.asset.count({
        where: { ...pWhere, amcEndDate: { gte: now, lte: thirtyDaysFromNow } },
      }),
      prisma.maintenanceBill.count({
        where: { ...pWhere, status: 'GENERATED' },
      }),
      // INFO alerts
      prisma.lead.count({
        where: { ...pWhere, status: 'NEW', createdAt: { gte: startOfMonth } },
      }),
      prisma.purchaseOrder.count({
        where: { status: 'PENDING_APPROVAL' },
      }),
      // Sales metrics
      prisma.unit.count({ where: towerWhere }),
      prisma.unit.count({ where: { status: 'AVAILABLE', ...towerWhere } }),
      prisma.unit.count({ where: { status: 'BOOKED', ...towerWhere } }),
      prisma.unit.count({ where: { status: 'SOLD', ...towerWhere } }),
      prisma.lead.count({ where: pWhere }),
      prisma.booking.count({ where: { ...pWhere, status: { notIn: ['CANCELLED', 'REFUND_COMPLETED'] } } }),
      prisma.lead.count({ where: { ...pWhere, status: 'CONVERTED', createdAt: { gte: startOfMonth } } }),
      prisma.lead.count({ where: { ...pWhere, createdAt: { gte: startOfMonth } } }),
      prisma.lead.count({ where: { ...pWhere, status: 'CONVERTED', createdAt: { gte: startOfLastMonth, lte: endOfLastMonth } } }),
      prisma.lead.count({ where: { ...pWhere, createdAt: { gte: startOfLastMonth, lte: endOfLastMonth } } }),
      // Facility metrics
      prisma.helpdeskTicket.count({ where: { ...pWhere, status: { in: ['OPEN', 'ASSIGNED', 'IN_PROGRESS'] } } }),
      prisma.helpdeskTicket.count({ where: pWhere }),
      prisma.helpdeskTicket.count({ where: { ...pWhere, status: { in: ['RESOLVED', 'CLOSED'] } } }),
      // Community
      prisma.resident.count({ where: pWhere }),
      prisma.resident.count({ where: { ...pWhere, isActive: true } }),
      prisma.visitorEntry.count({ where: { ...pWhere, status: 'CHECKED_IN' } }),
      // Finance
      prisma.paymentMilestone.aggregate({
        where: { status: 'OVERDUE', booking: { ...pWhere, status: { notIn: ['CANCELLED', 'REFUND_COMPLETED'] } } },
        _sum: { amount: true },
      }),
      prisma.booking.aggregate({
        where: { ...pWhere, status: { notIn: ['CANCELLED', 'REFUND_COMPLETED'] } },
        _sum: { totalValue: true },
      }),
      prisma.payment.aggregate({
        where: { booking: pWhere, status: 'SUCCESS' },
        _sum: { amount: true },
      }),
      prisma.payment.aggregate({
        where: { booking: pWhere, status: 'SUCCESS', paymentDate: { gte: startOfMonth } },
        _sum: { amount: true },
      }),
      prisma.payment.aggregate({
        where: { booking: pWhere, status: 'SUCCESS', paymentDate: { gte: startOfLastMonth, lte: endOfLastMonth } },
        _sum: { amount: true },
      }),
      // Agent-specific: follow-ups due
      prisma.lead.count({
        where: {
          ...pWhere,
          ...userWhere,
          status: { in: ['NEW', 'CONTACTED', 'SITE_VISIT_SCHEDULED', 'SITE_VISIT_DONE', 'NEGOTIATION'] },
          updatedAt: { lt: twoDaysAgo },
        },
      }),
      // Today's site visits
      prisma.siteVisit.count({
        where: {
          ...pWhere,
          ...(userId ? { conductedById: userId } : {}),
          scheduledAt: {
            gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
            lt: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1),
          },
        },
      }),
      // My leads
      prisma.lead.count({
        where: { ...pWhere, ...userWhere, status: { notIn: ['CONVERTED', 'LOST', 'JUNK'] } },
      }),
      // My pending bookings
      prisma.booking.count({
        where: {
          ...pWhere,
          ...(userId ? { createdById: userId } : {}),
          status: { in: ['INITIATED', 'TOKEN_PAID'] },
        },
      }),
    ]);

    const conversionRateThisMonth = totalLeadsThisMonth > 0
      ? Math.round((convertedLeadsThisMonth / totalLeadsThisMonth) * 100)
      : 0;
    const conversionRateLastMonth = totalLeadsLastMonth > 0
      ? Math.round((convertedLeadsLastMonth / totalLeadsLastMonth) * 100)
      : 0;
    const conversionTrend = conversionRateThisMonth - conversionRateLastMonth;

    const thisMonthCollectedNum = Number(thisMonthCollected._sum?.amount ?? 0);
    const lastMonthCollectedNum = Number(lastMonthCollected._sum?.amount ?? 0);
    const collectionTrend = lastMonthCollectedNum > 0
      ? Math.round(((thisMonthCollectedNum - lastMonthCollectedNum) / lastMonthCollectedNum) * 100)
      : 0;

    // Build urgency items
    type UrgencyLevel = 'CRITICAL' | 'WARNING' | 'INFO';
    const urgencyItems: { level: UrgencyLevel; message: string; link: string; count: number }[] = [];

    if (slaBreachedTickets > 0)
      urgencyItems.push({ level: 'CRITICAL', message: `${slaBreachedTickets} SLA-breached ticket${slaBreachedTickets > 1 ? 's' : ''}`, link: '/facilities/helpdesk', count: slaBreachedTickets });
    if (overduePayments > 0)
      urgencyItems.push({ level: 'CRITICAL', message: `${overduePayments} booking payment${overduePayments > 1 ? 's' : ''} overdue`, link: '/finance/aging', count: overduePayments });
    if (staleNewLeads > 0)
      urgencyItems.push({ level: 'CRITICAL', message: `${staleNewLeads} lead${staleNewLeads > 1 ? 's' : ''} not contacted in 48hrs`, link: '/sales/leads', count: staleNewLeads });
    if (paymentsDueSoon > 0)
      urgencyItems.push({ level: 'WARNING', message: `${paymentsDueSoon} payment${paymentsDueSoon > 1 ? 's' : ''} due in next 3 days`, link: '/sales/bookings', count: paymentsDueSoon });
    if (expiringLeases > 0)
      urgencyItems.push({ level: 'WARNING', message: `${expiringLeases} lease${expiringLeases > 1 ? 's' : ''} expiring in 30 days`, link: '/leasing/leases', count: expiringLeases });
    if (expiringAmc > 0)
      urgencyItems.push({ level: 'WARNING', message: `${expiringAmc} AMC contract${expiringAmc > 1 ? 's' : ''} expiring soon`, link: '/facilities/assets', count: expiringAmc });
    if (unsentBills > 0)
      urgencyItems.push({ level: 'WARNING', message: `${unsentBills} maintenance bill${unsentBills > 1 ? 's' : ''} generated but unsent`, link: '/billing/maintenance-bills', count: unsentBills });
    if (newLeadsToday > 0)
      urgencyItems.push({ level: 'INFO', message: `${newLeadsToday} new lead${newLeadsToday > 1 ? 's' : ''} this month`, link: '/sales/leads', count: newLeadsToday });
    if (pendingPoApprovals > 0)
      urgencyItems.push({ level: 'INFO', message: `${pendingPoApprovals} PO${pendingPoApprovals > 1 ? 's' : ''} pending approval`, link: '/procurement/purchase-orders', count: pendingPoApprovals });

    const criticalCount = urgencyItems.filter((i) => i.level === 'CRITICAL').reduce((s, i) => s + i.count, 0);

    // Recent activities (last 10 actual records)
    const recentBookings = await prisma.booking.findMany({
      where: pWhere,
      orderBy: { createdAt: 'desc' },
      take: 3,
      select: { bookingNumber: true, createdAt: true, lead: { select: { name: true } }, unit: { select: { unitNumber: true } } },
    });
    const recentPayments = await prisma.payment.findMany({
      where: { booking: pWhere, status: 'SUCCESS' },
      orderBy: { paymentDate: 'desc' },
      take: 3,
      select: { amount: true, paymentDate: true, booking: { select: { lead: { select: { name: true } }, unit: { select: { unitNumber: true } } } } },
    });
    const recentTickets = await prisma.helpdeskTicket.findMany({
      where: { ...pWhere, status: { in: ['RESOLVED', 'CLOSED'] } },
      orderBy: { resolvedAt: 'desc' },
      take: 3,
      select: { ticketNumber: true, subject: true, resolvedAt: true, assignedTo: { select: { name: true } } },
    });

    type Activity = { type: string; text: string; timestamp: string };
    const activities: Activity[] = [];
    for (const b of recentBookings) {
      activities.push({ type: 'booking', text: `${b.lead?.name ?? 'Lead'} booked unit ${b.unit?.unitNumber ?? b.bookingNumber}`, timestamp: b.createdAt.toISOString() });
    }
    for (const p of recentPayments) {
      activities.push({ type: 'payment', text: `₹${(Number(p.amount) / 100).toLocaleString('en-IN')} payment received for ${p.booking?.unit?.unitNumber ?? 'unit'}`, timestamp: p.paymentDate?.toISOString() ?? new Date().toISOString() });
    }
    for (const t of recentTickets) {
      activities.push({ type: 'ticket', text: `${t.ticketNumber} resolved${t.assignedTo ? ` by ${t.assignedTo.name}` : ''}`, timestamp: t.resolvedAt?.toISOString() ?? new Date().toISOString() });
    }
    activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return apiSuccess({
      urgencyItems,
      criticalCount,
      actionCards: {
        leadsNeedFollowUp: followUpLeads + staleNewLeads,
        overduePaymentAmount: Number(overduePaymentSum._sum?.amount ?? 0),
        overduePaymentCount: overduePayments,
        conversionRate: conversionRateThisMonth,
        conversionTrend,
        slaBreachedTickets,
      },
      salesMetrics: {
        totalUnits,
        availableUnits,
        bookedUnits,
        soldUnits,
        totalLeads,
        totalBookings,
      },
      facilityMetrics: {
        openTickets,
        totalTickets,
        resolvedTickets,
        slaBreached: slaBreachedTickets,
      },
      communityMetrics: {
        totalResidents,
        activeResidents,
        checkedInVisitors,
      },
      finance: {
        totalSalesValue: Number(totalSalesValue._sum?.totalValue ?? 0),
        totalCollected: Number(totalCollected._sum?.amount ?? 0),
        overdueAmount: Number(overduePaymentSum._sum?.amount ?? 0),
        thisMonthCollected: thisMonthCollectedNum,
        lastMonthCollected: lastMonthCollectedNum,
        collectionTrend,
      },
      agentMetrics: {
        myLeads,
        followUpsDue: followUpLeads,
        todaySiteVisits,
        pendingBookings: myPendingBookings,
      },
      activities: activities.slice(0, 10),
    });
  } catch (error) {
    return apiServerError(error);
  }
}
