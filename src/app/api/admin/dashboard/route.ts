import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth-utils';
import { apiSuccess, apiForbidden, apiUnauthorized, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('neev-token')?.value;
    if (!token) return apiUnauthorized();

    const payload = await verifyToken(token);
    if (payload.role !== 'SUPER_ADMIN') return apiForbidden();

    const now = new Date();
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalOrgs,
      totalUsers,
      orgs,
      convertedCount,
      expiredCount,
      churnThisMonth,
      recentSignups,
      expiringTrials,
      paidInvoices,
    ] = await prisma.$transaction([
      prisma.organization.count(),
      prisma.user.count(),
      prisma.organization.findMany({
        select: { plan: true, unitCount: true, monthlyRate: true, subscriptionStatus: true },
      }),
      prisma.organization.count({ where: { subscriptionStatus: 'ACTIVE' } }),
      prisma.organization.count({ where: { subscriptionStatus: 'EXPIRED' } }),
      prisma.organization.count({
        where: {
          subscriptionStatus: 'CANCELLED',
          updatedAt: { gte: startOfMonth },
        },
      }),
      prisma.organization.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: { id: true, name: true, plan: true, createdAt: true, unitCount: true },
      }),
      prisma.organization.findMany({
        where: {
          subscriptionStatus: 'TRIAL',
          trialEndsAt: { lte: sevenDaysFromNow },
        },
        select: { id: true, name: true, trialEndsAt: true },
        orderBy: { trialEndsAt: 'asc' },
      }),
      prisma.subscriptionInvoice.findMany({
        where: {
          status: 'PAID',
          paidAt: {
            gte: new Date(now.getFullYear() - 1, now.getMonth(), 1),
          },
        },
        select: { totalAmount: true, paidAt: true },
      }),
    ]);

    let totalUnits = 0;
    let mrr = BigInt(0);
    const planDistribution: Record<string, number> = {
      STARTER: 0,
      GROWTH: 0,
      PROFESSIONAL: 0,
      ENTERPRISE: 0,
    };

    for (const org of orgs) {
      totalUnits += org.unitCount;
      planDistribution[org.plan] = (planDistribution[org.plan] || 0) + 1;
      if (org.subscriptionStatus === 'ACTIVE' || org.subscriptionStatus === 'TRIAL') {
        mrr += org.monthlyRate * BigInt(org.unitCount);
      }
    }

    const revenueByMonth: { month: string; revenue: string }[] = [];
    const monthMap = new Map<string, bigint>();
    for (const inv of paidInvoices) {
      if (!inv.paidAt) continue;
      const d = new Date(inv.paidAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthMap.set(key, (monthMap.get(key) || BigInt(0)) + inv.totalAmount);
    }

    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      revenueByMonth.push({
        month: key,
        revenue: (monthMap.get(key) || BigInt(0)).toString(),
      });
    }

    const topCustomers = [...orgs]
      .filter((o) => o.subscriptionStatus === 'ACTIVE' || o.subscriptionStatus === 'TRIAL')
      .sort((a, b) => {
        const aMrr = a.monthlyRate * BigInt(a.unitCount);
        const bMrr = b.monthlyRate * BigInt(b.unitCount);
        return bMrr > aMrr ? 1 : bMrr < aMrr ? -1 : 0;
      });

    return apiSuccess({
      totalOrgs,
      totalUsers,
      totalUnits,
      mrr: mrr.toString(),
      planDistribution,
      trialConversion: { converted: convertedCount, expired: expiredCount },
      churnThisMonth,
      recentSignups,
      expiringTrials: expiringTrials.map((t) => ({
        ...t,
        daysLeft: t.trialEndsAt
          ? Math.max(0, Math.ceil((new Date(t.trialEndsAt).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))
          : 0,
      })),
      revenueByMonth,
      topCustomers: topCustomers.slice(0, 10),
    });
  } catch (error) {
    return apiServerError(error);
  }
}
