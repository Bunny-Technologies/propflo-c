import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const pWhere = projectId ? { projectId } : {};
    const now = new Date();
    const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const twoDaysAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);

    interface Alert {
      type: 'CRITICAL' | 'WARNING' | 'INFO';
      category: string;
      message: string;
      count: number;
      action: string;
      actionLabel: string;
    }

    const alerts: Alert[] = [];

    const [slaBreached, staleLeads, overduePayments, expiringLeases, expiringAmc, unsentBills, newLeads, pendingPOs] = await prisma.$transaction([
      prisma.helpdeskTicket.count({ where: { ...pWhere, status: { notIn: ['RESOLVED', 'CLOSED'] }, slaDueAt: { lt: now } } }),
      prisma.lead.count({ where: { ...pWhere, status: 'NEW', updatedAt: { lt: twoDaysAgo } } }),
      prisma.paymentMilestone.count({ where: { status: 'OVERDUE', booking: { ...pWhere } } }),
      prisma.lease.count({ where: { ...pWhere, status: 'ACTIVE', endDate: { gte: now, lte: thirtyDays } } }),
      prisma.asset.count({ where: { ...pWhere, amcEndDate: { gte: now, lte: thirtyDays } } }),
      prisma.maintenanceBill.count({ where: { ...pWhere, status: 'GENERATED' } }),
      prisma.lead.count({ where: { ...pWhere, status: 'NEW' } }),
      prisma.purchaseOrder.count({ where: { status: 'PENDING_APPROVAL' } }),
    ]);

    if (slaBreached > 0)
      alerts.push({ type: 'CRITICAL', category: 'FMS', message: `${slaBreached} tickets past SLA deadline`, count: slaBreached, action: '/facilities/helpdesk', actionLabel: 'View Tickets' });
    if (staleLeads > 0)
      alerts.push({ type: 'CRITICAL', category: 'SALES', message: `${staleLeads} new leads never contacted`, count: staleLeads, action: '/sales/leads', actionLabel: 'View Leads' });
    if (overduePayments > 0)
      alerts.push({ type: 'CRITICAL', category: 'FINANCE', message: `${overduePayments} booking payments overdue`, count: overduePayments, action: '/finance/aging', actionLabel: 'View Aging' });

    if (expiringLeases > 0)
      alerts.push({ type: 'WARNING', category: 'LEASING', message: `${expiringLeases} leases expiring in 30 days`, count: expiringLeases, action: '/leasing/leases', actionLabel: 'View Leases' });
    if (expiringAmc > 0)
      alerts.push({ type: 'WARNING', category: 'FMS', message: `${expiringAmc} AMC contracts expiring`, count: expiringAmc, action: '/facilities/assets', actionLabel: 'View Assets' });
    if (unsentBills > 0)
      alerts.push({ type: 'WARNING', category: 'FINANCE', message: `${unsentBills} bills generated but not sent`, count: unsentBills, action: '/billing/maintenance-bills', actionLabel: 'Send Bills' });

    if (newLeads > 0)
      alerts.push({ type: 'INFO', category: 'SALES', message: `${newLeads} new leads assigned`, count: newLeads, action: '/sales/leads', actionLabel: 'View Leads' });
    if (pendingPOs > 0)
      alerts.push({ type: 'INFO', category: 'ERP', message: `${pendingPOs} POs pending approval`, count: pendingPOs, action: '/procurement/purchase-orders', actionLabel: 'Approve' });

    const criticalCount = alerts.filter((a) => a.type === 'CRITICAL').reduce((s, a) => s + a.count, 0);

    return apiSuccess({ alerts, criticalCount });
  } catch (error) {
    return apiServerError(error);
  }
}
