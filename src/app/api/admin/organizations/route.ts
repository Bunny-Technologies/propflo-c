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

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit = 20;
    const search = searchParams.get('search') || '';

    const where = search
      ? { name: { contains: search, mode: 'insensitive' as const } }
      : {};

    const [organizations, total] = await prisma.$transaction([
      prisma.organization.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          name: true,
          slug: true,
          plan: true,
          subscriptionStatus: true,
          billingCycle: true,
          unitCount: true,
          maxUnits: true,
          maxProjects: true,
          maxUsers: true,
          monthlyRate: true,
          trialEndsAt: true,
          subscriptionEndsAt: true,
          createdAt: true,
          _count: { select: { users: true, projects: true } },
        },
      }),
      prisma.organization.count({ where }),
    ]);

    return apiSuccess({
      organizations,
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
