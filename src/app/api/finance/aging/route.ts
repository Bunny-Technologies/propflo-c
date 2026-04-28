import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';
import { withAuth, ROLE_GROUPS } from '@/lib/api-auth';

interface AgingRow {
  partyName: string;
  totalDue: bigint;
  bucket0_30: bigint;
  bucket31_60: bigint;
  bucket61_90: bigint;
  bucket90Plus: bigint;
}

function daysSince(date: Date): number {
  return Math.floor((Date.now() - new Date(date).getTime()) / 86_400_000);
}

function addToBucket(row: AgingRow, amount: bigint, ageDays: number) {
  row.totalDue += amount;
  if (ageDays <= 30) row.bucket0_30 += amount;
  else if (ageDays <= 60) row.bucket31_60 += amount;
  else if (ageDays <= 90) row.bucket61_90 += amount;
  else row.bucket90Plus += amount;
}

function emptyRow(partyName: string): AgingRow {
  return { partyName, totalDue: BigInt(0), bucket0_30: BigInt(0), bucket31_60: BigInt(0), bucket61_90: BigInt(0), bucket90Plus: BigInt(0) };
}

async function receivables(projectId: string): Promise<AgingRow[]> {
  const [milestones, bills, leaseInvoices] = await prisma.$transaction([
    prisma.paymentMilestone.findMany({
      where: {
        booking: { projectId },
        status: { in: ['DUE', 'OVERDUE', 'PARTIALLY_PAID'] },
      },
      select: {
        amount: true,
        paidAmount: true,
        dueDate: true,
        booking: { select: { customerName: true } },
      },
    }),

    prisma.maintenanceBill.findMany({
      where: { projectId, status: { in: ['SENT', 'OVERDUE'] } },
      select: {
        totalAmount: true,
        paidAmount: true,
        dueDate: true,
        resident: { select: { name: true } },
      },
    }),

    prisma.leaseInvoice.findMany({
      where: {
        lease: { projectId },
        status: { in: ['SENT', 'OVERDUE'] },
      },
      select: {
        netPayable: true,
        paidAmount: true,
        dueDate: true,
        tenant: { select: { companyName: true } },
      },
    }),
  ]);

  const map = new Map<string, AgingRow>();

  for (const ms of milestones) {
    const name = ms.booking.customerName;
    if (!map.has(name)) map.set(name, emptyRow(name));
    const outstanding = ms.amount - ms.paidAmount;
    if (outstanding > BigInt(0) && ms.dueDate) {
      addToBucket(map.get(name)!, outstanding, daysSince(ms.dueDate));
    }
  }

  for (const b of bills) {
    const name = b.resident.name;
    if (!map.has(name)) map.set(name, emptyRow(name));
    const outstanding = b.totalAmount - b.paidAmount;
    if (outstanding > BigInt(0)) {
      addToBucket(map.get(name)!, outstanding, daysSince(b.dueDate));
    }
  }

  for (const inv of leaseInvoices) {
    const name = inv.tenant.companyName;
    if (!map.has(name)) map.set(name, emptyRow(name));
    const outstanding = inv.netPayable - inv.paidAmount;
    if (outstanding > BigInt(0)) {
      addToBucket(map.get(name)!, outstanding, daysSince(inv.dueDate));
    }
  }

  return [...map.values()].sort((a, b) => Number(b.totalDue - a.totalDue));
}

async function payables(projectId: string): Promise<AgingRow[]> {
  const [vendorInvoices, raBills] = await prisma.$transaction([
    prisma.vendorInvoice.findMany({
      where: { projectId, status: { in: ['PENDING', 'VERIFIED', 'APPROVED'] } },
      select: {
        netPayable: true,
        invoiceDate: true,
        vendor: { select: { name: true } },
      },
    }),

    prisma.rABill.findMany({
      where: {
        workOrder: { projectId },
        status: 'FINANCE_APPROVED',
      },
      select: {
        netPayable: true,
        createdAt: true,
        contractor: { select: { name: true } },
      },
    }),
  ]);

  const map = new Map<string, AgingRow>();

  for (const inv of vendorInvoices) {
    const name = inv.vendor.name;
    if (!map.has(name)) map.set(name, emptyRow(name));
    if (inv.netPayable > BigInt(0)) {
      addToBucket(map.get(name)!, inv.netPayable, daysSince(inv.invoiceDate));
    }
  }

  for (const rb of raBills) {
    const name = rb.contractor.name;
    if (!map.has(name)) map.set(name, emptyRow(name));
    if (rb.netPayable > BigInt(0)) {
      addToBucket(map.get(name)!, rb.netPayable, daysSince(rb.createdAt));
    }
  }

  return [...map.values()].sort((a, b) => Number(b.totalDue - a.totalDue));
}

export const GET = withAuth(async (req, _ctx) => {
  try {
    const params = new URL(req.url).searchParams;
    const type = params.get('type');
    const projectId = params.get('projectId');

    if (!projectId) return apiError('projectId is required');
    if (!type || !['receivables', 'payables'].includes(type)) {
      return apiError('type must be "receivables" or "payables"');
    }

    const rows = type === 'receivables' ? await receivables(projectId) : await payables(projectId);

    const totalOutstanding = rows.reduce((s, r) => s + r.totalDue, BigInt(0));
    const totalOverdue = rows.reduce(
      (s, r) => s + r.bucket31_60 + r.bucket61_90 + r.bucket90Plus,
      BigInt(0),
    );

    return apiSuccess({ data: rows, totalOutstanding, totalOverdue });
  } catch (error) {
    return apiServerError(error);
  }
}, ROLE_GROUPS.FINANCE);
