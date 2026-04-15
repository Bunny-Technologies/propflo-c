import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError, apiError } from '@/lib/api-error';

interface TowerMetrics {
  towerName: string;
  totalUnits: number;
  soldUnits: number;
  bookedUnits: number;
  availableUnits: number;
  bookingCount: number;
  collectionTotal: number;
  ticketCount: number;
}

interface PeriodMetrics {
  label: string;
  startDate: string;
  endDate: string;
  bookingCount: number;
  collectionTotal: number;
  ticketCount: number;
  newLeads: number;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const compareType = searchParams.get('compareType');

    if (!projectId) return apiError('projectId is required');
    if (!compareType || !['towers', 'periods'].includes(compareType)) {
      return apiError('compareType must be "towers" or "periods"');
    }

    if (compareType === 'towers') {
      const towers = await prisma.tower.findMany({
        where: { projectId },
        include: {
          units: {
            select: {
              id: true,
              status: true,
              bookings: {
                select: { id: true },
              },
            },
          },
        },
      });

      const towerIds = towers.map((t) => t.id);

      const ticketsByTower = await prisma.helpdeskTicket.groupBy({
        by: ['projectId'],
        where: { projectId },
        _count: true,
      });
      const totalTickets = ticketsByTower[0]?._count ?? 0;

      const payments = await prisma.payment.findMany({
        where: {
          status: 'SUCCESS',
          booking: { projectId },
        },
        select: {
          amount: true,
          booking: {
            select: {
              unit: { select: { towerId: true } },
            },
          },
        },
      });

      const collectionByTower = new Map<string, bigint>();
      for (const p of payments) {
        const tid = p.booking.unit.towerId;
        collectionByTower.set(tid, (collectionByTower.get(tid) ?? BigInt(0)) + p.amount);
      }

      const ticketsPerUnit = await prisma.helpdeskTicket.findMany({
        where: { projectId },
        select: { id: true },
      });

      const metrics: TowerMetrics[] = towers.map((tower) => {
        const units = tower.units;
        return {
          towerName: tower.name,
          totalUnits: units.length,
          soldUnits: units.filter((u) => u.status === 'SOLD').length,
          bookedUnits: units.filter((u) => u.status === 'BOOKED').length,
          availableUnits: units.filter((u) => u.status === 'AVAILABLE').length,
          bookingCount: units.reduce((sum, u) => sum + u.bookings.length, 0),
          collectionTotal: Number(collectionByTower.get(tower.id) ?? 0),
          ticketCount: Math.round(
            (totalTickets * units.length) / Math.max(towerIds.reduce((s, tid) => {
              const t = towers.find((tw) => tw.id === tid);
              return s + (t?.units.length ?? 0);
            }, 0), 1)
          ),
        };
      });

      return apiSuccess({ compareType: 'towers', metrics });
    }

    // periods comparison: this month vs last month
    const periodAStart = searchParams.get('periodAStart');
    const periodAEnd = searchParams.get('periodAEnd');
    const periodBStart = searchParams.get('periodBStart');
    const periodBEnd = searchParams.get('periodBEnd');

    const now = new Date();
    const thisMonthStart = periodAStart
      ? new Date(periodAStart)
      : new Date(now.getFullYear(), now.getMonth(), 1);
    const thisMonthEnd = periodAEnd
      ? new Date(periodAEnd)
      : new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    const lastMonthStart = periodBStart
      ? new Date(periodBStart)
      : new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = periodBEnd
      ? new Date(periodBEnd)
      : new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    async function getPeriodMetrics(
      pid: string,
      start: Date,
      end: Date,
      label: string
    ): Promise<PeriodMetrics> {
      const [bookings, payments, tickets, leads] = await Promise.all([
        prisma.booking.count({
          where: { projectId: pid, createdAt: { gte: start, lte: end } },
        }),
        prisma.payment.findMany({
          where: {
            status: 'SUCCESS',
            booking: { projectId: pid },
            createdAt: { gte: start, lte: end },
          },
          select: { amount: true },
        }),
        prisma.helpdeskTicket.count({
          where: { projectId: pid, createdAt: { gte: start, lte: end } },
        }),
        prisma.lead.count({
          where: { projectId: pid, createdAt: { gte: start, lte: end } },
        }),
      ]);

      const collectionTotal = payments.reduce(
        (sum, p) => sum + Number(p.amount),
        0
      );

      return {
        label,
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        bookingCount: bookings,
        collectionTotal,
        ticketCount: tickets,
        newLeads: leads,
      };
    }

    const [periodA, periodB] = await Promise.all([
      getPeriodMetrics(projectId, thisMonthStart, thisMonthEnd, 'This Period'),
      getPeriodMetrics(projectId, lastMonthStart, lastMonthEnd, 'Last Period'),
    ]);

    return apiSuccess({ compareType: 'periods', periodA, periodB });
  } catch (error) {
    return apiServerError(error);
  }
}
