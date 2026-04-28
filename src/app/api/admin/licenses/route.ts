import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiNotFound, apiServerError } from '@/lib/api-error';
import { withAuth, ROLE_GROUPS } from '@/lib/api-auth';
import { SubscriptionPlan } from '@prisma/client';
import crypto from 'crypto';

const VALID_PLANS: string[] = Object.values(SubscriptionPlan);

export const GET = withAuth(async (_req, _ctx) => {
  try {
    const { searchParams } = new URL(_req.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit = 20;

    const [licenses, total] = await prisma.$transaction([
      prisma.licenseKey.findMany({
        orderBy: { issuedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          org: { select: { id: true, name: true } },
        },
      }),
      prisma.licenseKey.count(),
    ]);

    return apiSuccess({
      licenses,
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

export const POST = withAuth(async (req, _ctx) => {
  try {
    const body = await req.json() as { orgId?: string; plan?: string; expiresAt?: string };

    if (!body.orgId || !body.plan || !body.expiresAt) {
      return apiError('orgId, plan, and expiresAt are required');
    }

    if (!VALID_PLANS.includes(body.plan)) {
      return apiError('Invalid plan');
    }

    const org = await prisma.organization.findUnique({ where: { id: body.orgId } });
    if (!org) return apiNotFound('Organization');

    const key = crypto.randomUUID();

    const license = await prisma.licenseKey.create({
      data: {
        orgId: body.orgId,
        key,
        plan: body.plan as SubscriptionPlan,
        expiresAt: new Date(body.expiresAt),
      },
      include: {
        org: { select: { id: true, name: true } },
      },
    });

    return apiSuccess(license, 201);
  } catch (error) {
    return apiServerError(error);
  }
}, ROLE_GROUPS.ADMIN);
