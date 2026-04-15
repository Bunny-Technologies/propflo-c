import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth-utils';
import { apiSuccess, apiError, apiNotFound, apiForbidden, apiUnauthorized, apiServerError } from '@/lib/api-error';
import { SubscriptionPlan } from '@prisma/client';
import crypto from 'crypto';

const VALID_PLANS: string[] = Object.values(SubscriptionPlan);

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('neev-token')?.value;
    if (!token) return apiUnauthorized();

    const payload = await verifyToken(token);
    if (payload.role !== 'SUPER_ADMIN') return apiForbidden();

    const { searchParams } = new URL(request.url);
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
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('neev-token')?.value;
    if (!token) return apiUnauthorized();

    const payload = await verifyToken(token);
    if (payload.role !== 'SUPER_ADMIN') return apiForbidden();

    const body = await request.json() as { orgId?: string; plan?: string; expiresAt?: string };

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
}
