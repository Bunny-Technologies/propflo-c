import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';
import { withAuth, ROLE_GROUPS } from '@/lib/api-auth';

export const GET = withAuth(async (req, _ctx) => {
  try {
    const { searchParams } = new URL(req.url);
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
}, ROLE_GROUPS.ADMIN);
