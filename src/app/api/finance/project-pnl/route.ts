import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';
import { withAuth, ROLE_GROUPS } from '@/lib/api-auth';

function getFYDates(now: Date): { start: Date; end: Date } {
  const year = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  return {
    start: new Date(Date.UTC(year, 3, 1)),
    end: new Date(Date.UTC(year + 1, 2, 31, 23, 59, 59, 999)),
  };
}

interface CategoryCost {
  category: string;
  amount: string;
}

interface ProjectPnlRow {
  projectId: string;
  projectName: string;
  bookingRevenue: string;
  leaseRevenue: string;
  maintenanceRevenue: string;
  totalRevenue: string;
  vendorCost: string;
  raBillCost: string;
  totalCost: string;
  pnl: string;
  marginPercent: string;
  categoryCosts: CategoryCost[];
}

export const GET = withAuth(async (req, _ctx) => {
  try {
    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get('projectId');
    const startDateParam = searchParams.get('startDate');
    const endDateParam = searchParams.get('endDate');

    const now = new Date();
    const fy = getFYDates(now);
    const startDate = startDateParam ? new Date(startDateParam) : fy.start;
    const endDate = endDateParam ? new Date(endDateParam) : fy.end;

    const projectWhere = projectId ? { id: projectId } : {};
    const projects = await prisma.project.findMany({
      where: projectWhere,
      select: { id: true, name: true },
    });

    const rows: ProjectPnlRow[] = [];

    for (const project of projects) {
      const pid = project.id;
      const dateFilter = { gte: startDate, lte: endDate };

      const bookings = await prisma.booking.findMany({
        where: {
          projectId: pid,
          status: { not: 'CANCELLED' },
          createdAt: dateFilter,
        },
        select: { totalValue: true },
      });
      const bookingRevenue = bookings.reduce(
        (sum, b) => sum + Number(b.totalValue),
        0,
      );

      const leaseInvoices = await prisma.leaseInvoice.findMany({
        where: {
          lease: { projectId: pid },
          paidAmount: { gt: 0 },
          createdAt: dateFilter,
        },
        select: { paidAmount: true },
      });
      const leaseRevenue = leaseInvoices.reduce(
        (sum, li) => sum + Number(li.paidAmount),
        0,
      );

      const maintenanceBills = await prisma.maintenanceBill.findMany({
        where: {
          projectId: pid,
          paidAmount: { gt: 0 },
          createdAt: dateFilter,
        },
        select: { paidAmount: true },
      });
      const maintenanceRevenue = maintenanceBills.reduce(
        (sum, mb) => sum + Number(mb.paidAmount),
        0,
      );

      const vendorInvoices = await prisma.vendorInvoice.findMany({
        where: {
          projectId: pid,
          status: 'PAID',
          createdAt: dateFilter,
        },
        select: { amount: true, vendor: { select: { category: true } } },
      });
      const vendorCost = vendorInvoices.reduce(
        (sum, vi) => sum + Number(vi.amount),
        0,
      );

      const categoryMap = new Map<string, number>();
      for (const vi of vendorInvoices) {
        const cat = vi.vendor.category;
        categoryMap.set(cat, (categoryMap.get(cat) ?? 0) + Number(vi.amount));
      }

      const raBills = await prisma.rABill.findMany({
        where: {
          status: 'PAID',
          workOrder: { projectId: pid },
          createdAt: dateFilter,
        },
        select: { netPayable: true },
      });
      const raBillCost = raBills.reduce(
        (sum, rb) => sum + Number(rb.netPayable),
        0,
      );

      const totalRevenue = bookingRevenue + leaseRevenue + maintenanceRevenue;
      const totalCost = vendorCost + raBillCost;
      const pnl = totalRevenue - totalCost;
      const marginPercent =
        totalRevenue > 0 ? (pnl / totalRevenue) * 100 : 0;

      const categoryCosts: CategoryCost[] = Array.from(categoryMap.entries())
        .sort((a, b) => b[1] - a[1])
        .map(([category, amount]) => ({
          category,
          amount: String(amount),
        }));

      rows.push({
        projectId: pid,
        projectName: project.name,
        bookingRevenue: String(bookingRevenue),
        leaseRevenue: String(leaseRevenue),
        maintenanceRevenue: String(maintenanceRevenue),
        totalRevenue: String(totalRevenue),
        vendorCost: String(vendorCost),
        raBillCost: String(raBillCost),
        totalCost: String(totalCost),
        pnl: String(pnl),
        marginPercent: marginPercent.toFixed(1),
        categoryCosts,
      });
    }

    const totals = rows.reduce(
      (acc, r) => ({
        totalRevenue: acc.totalRevenue + Number(r.totalRevenue),
        totalCost: acc.totalCost + Number(r.totalCost),
        pnl: acc.pnl + Number(r.pnl),
      }),
      { totalRevenue: 0, totalCost: 0, pnl: 0 },
    );

    const overallMargin =
      totals.totalRevenue > 0
        ? (totals.pnl / totals.totalRevenue) * 100
        : 0;

    return apiSuccess({
      projects: rows,
      summary: {
        totalRevenue: String(totals.totalRevenue),
        totalCost: String(totals.totalCost),
        pnl: String(totals.pnl),
        marginPercent: overallMargin.toFixed(1),
      },
      dateRange: {
        start: startDate.toISOString(),
        end: endDate.toISOString(),
      },
    });
  } catch (error) {
    return apiServerError(error);
  }
}, ROLE_GROUPS.FINANCE);
