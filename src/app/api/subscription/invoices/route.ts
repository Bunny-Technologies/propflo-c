import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { apiSuccess, apiUnauthorized, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiUnauthorized();

    const url = new URL(request.url);
    const page = Math.max(1, parseInt(url.searchParams.get('page') ?? '1', 10));
    const limit = 20;
    const skip = (page - 1) * limit;

    const [invoices, total] = await Promise.all([
      prisma.subscriptionInvoice.findMany({
        where: { orgId: user.orgId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.subscriptionInvoice.count({
        where: { orgId: user.orgId },
      }),
    ]);

    return apiSuccess({ invoices, total, page, limit });
  } catch (error) {
    return apiServerError(error);
  }
}
