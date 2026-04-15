import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function monthRange(offset: number): { month: number; year: number; start: Date; end: Date } {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const start = new Date(d.getFullYear(), d.getMonth(), 1);
  const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
  return { month: d.getMonth() + 1, year: d.getFullYear(), start, end };
}

export async function GET(request: NextRequest) {
  try {
    const projectId = new URL(request.url).searchParams.get('projectId');
    if (!projectId) return apiError('projectId is required');

    const months = Array.from({ length: 6 }, (_, i) => monthRange(i));
    const windowStart = months[0].start;
    const windowEnd = months[5].end;

    const [milestones, activeLeases, recentPaidBills, vendorInvoices, payrollRecords] =
      await prisma.$transaction([
        prisma.paymentMilestone.findMany({
          where: {
            booking: { projectId },
            status: { in: ['DUE', 'PARTIALLY_PAID'] },
            dueDate: { gte: windowStart, lte: windowEnd },
          },
          select: { amount: true, paidAmount: true, dueDate: true },
        }),

        prisma.lease.findMany({
          where: { projectId, status: 'ACTIVE' },
          select: { monthlyRent: true, endDate: true },
        }),

        prisma.maintenanceBill.findMany({
          where: { projectId, status: 'PAID' },
          orderBy: [{ year: 'desc' }, { month: 'desc' }],
          take: 200,
          select: { totalAmount: true, month: true, year: true },
        }),

        prisma.vendorInvoice.findMany({
          where: {
            projectId,
            status: { in: ['PENDING', 'VERIFIED', 'APPROVED'] },
            dueDate: { gte: windowStart, lte: windowEnd },
          },
          select: { netPayable: true, dueDate: true },
        }),

        prisma.payrollRecord.findMany({
          where: {
            employee: { projectId },
            month: monthRange(-1).month,
            year: monthRange(-1).year,
          },
          select: { netPayable: true },
        }),
      ]);

    // Avg maintenance collected over last 3 distinct calendar months
    const billByMonth = new Map<string, bigint>();
    for (const b of recentPaidBills) {
      const key = `${b.year}-${b.month}`;
      billByMonth.set(key, (billByMonth.get(key) ?? BigInt(0)) + b.totalAmount);
    }
    const last3Months = [...billByMonth.values()].slice(0, 3);
    const avgMaintenance =
      last3Months.length > 0
        ? last3Months.reduce((a, b) => a + b, BigInt(0)) / BigInt(last3Months.length)
        : BigInt(0);

    const monthlyPayroll = payrollRecords.reduce((s, r) => s + r.netPayable, BigInt(0));

    interface CashFlowMonth {
      month: number;
      year: number;
      label: string;
      expectedInflow: bigint;
      expectedOutflow: bigint;
      net: bigint;
      cumulativeBalance: bigint;
    }

    let cumulative = BigInt(0);
    const warnings: string[] = [];
    const data: CashFlowMonth[] = [];

    for (const m of months) {
      let inflow = BigInt(0);
      let outflow = BigInt(0);

      for (const ms of milestones) {
        if (ms.dueDate) {
          const d = new Date(ms.dueDate);
          if (d.getMonth() + 1 === m.month && d.getFullYear() === m.year) {
            inflow += ms.amount - ms.paidAmount;
          }
        }
      }

      for (const lease of activeLeases) {
        if (new Date(m.year, m.month - 1, 15) <= new Date(lease.endDate)) {
          inflow += lease.monthlyRent;
        }
      }

      inflow += avgMaintenance;

      for (const inv of vendorInvoices) {
        const d = new Date(inv.dueDate);
        if (d.getMonth() + 1 === m.month && d.getFullYear() === m.year) {
          outflow += inv.netPayable;
        }
      }

      outflow += monthlyPayroll;

      const net = inflow - outflow;
      cumulative += net;

      if (net < BigInt(0)) {
        const shortfall = Number(-net) / 100;
        warnings.push(
          `Cash shortfall expected in ${MONTH_NAMES[m.month - 1]} ${m.year}: ₹${shortfall.toLocaleString('en-IN')}`,
        );
      }

      data.push({
        month: m.month,
        year: m.year,
        label: `${MONTH_NAMES[m.month - 1]} ${m.year}`,
        expectedInflow: inflow,
        expectedOutflow: outflow,
        net,
        cumulativeBalance: cumulative,
      });
    }

    return apiSuccess({ data, warnings });
  } catch (error) {
    return apiServerError(error);
  }
}
