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
    if (access.permission !== 'FULL_ACCESS' && access.permission !== 'VIEW_ONLY') {
      return apiForbidden();
    }

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20')));

    const where = { orgId: payload.orgId };

    const [data, total] = await prisma.$transaction([
      prisma.cashAuditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.cashAuditLog.count({ where }),
    ]);

    const userIds = [...new Set(data.map((log) => log.userId))];
    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, name: true, email: true },
    });
    const userMap = new Map(users.map((u) => [u.id, u]));

    const enriched = data.map((log) => ({
      ...log,
      user: userMap.get(log.userId) ?? null,
    }));

    return apiSuccess({
      data: enriched,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return apiServerError(error);
  }
}
