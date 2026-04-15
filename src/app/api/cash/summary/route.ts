import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth-utils';
import { hasCashAccess } from '@/lib/cash-auth';
import { apiSuccess, apiUnauthorized, apiForbidden, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('neev-token')?.value;
    if (!token) return apiUnauthorized();

    const payload = await verifyToken(token);

    const access = await hasCashAccess(payload.userId);
    if (!access.hasAccess) return apiForbidden();

    const baseWhere = { orgId: payload.orgId, isDeleted: false };

    const totals = await prisma.cashLedger.aggregate({
      where: baseWhere,
      _sum: { cashIn: true, cashOut: true },
    });

    const lastEntry = await prisma.cashLedger.findFirst({
      where: baseWhere,
      orderBy: { transactionDate: 'desc' },
      select: { runningBalance: true },
    });

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const monthlyTotals = await prisma.cashLedger.aggregate({
      where: {
        ...baseWhere,
        transactionDate: { gte: monthStart, lte: monthEnd },
      },
      _sum: { cashIn: true, cashOut: true },
    });

    const pendingApproval = await prisma.cashLedger.count({
      where: { ...baseWhere, isApproved: false },
    });

    return apiSuccess({
      totalCashIn: (totals._sum.cashIn ?? BigInt(0)).toString(),
      totalCashOut: (totals._sum.cashOut ?? BigInt(0)).toString(),
      currentBalance: (lastEntry?.runningBalance ?? BigInt(0)).toString(),
      monthly: {
        cashIn: (monthlyTotals._sum.cashIn ?? BigInt(0)).toString(),
        cashOut: (monthlyTotals._sum.cashOut ?? BigInt(0)).toString(),
      },
      pendingApprovalCount: pendingApproval,
    });
  } catch (error) {
    return apiServerError(error);
  }
}
