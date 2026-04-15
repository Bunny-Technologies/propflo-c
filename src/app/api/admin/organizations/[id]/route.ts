import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth-utils';
import { apiSuccess, apiError, apiNotFound, apiForbidden, apiUnauthorized, apiServerError } from '@/lib/api-error';
import { SubscriptionPlan, SubscriptionStatus } from '@prisma/client';

const VALID_PLANS: string[] = Object.values(SubscriptionPlan);
const VALID_STATUSES: string[] = Object.values(SubscriptionStatus);

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = request.cookies.get('neev-token')?.value;
    if (!token) return apiUnauthorized();

    const payload = await verifyToken(token);
    if (payload.role !== 'SUPER_ADMIN') return apiForbidden();

    const { id } = await params;

    const org = await prisma.organization.findUnique({ where: { id } });
    if (!org) return apiNotFound('Organization');

    const body = await request.json() as Record<string, unknown>;
    const update: Record<string, unknown> = {};

    if (body.plan !== undefined) {
      if (!VALID_PLANS.includes(body.plan as string)) {
        return apiError('Invalid plan');
      }
      update.plan = body.plan;
    }

    if (body.maxUnits !== undefined) {
      const maxUnits = Number(body.maxUnits);
      if (isNaN(maxUnits) || maxUnits < 0) return apiError('Invalid maxUnits');
      update.maxUnits = maxUnits;
    }

    if (body.maxProjects !== undefined) {
      const maxProjects = Number(body.maxProjects);
      if (isNaN(maxProjects) || maxProjects < 0) return apiError('Invalid maxProjects');
      update.maxProjects = maxProjects;
    }

    if (body.maxUsers !== undefined) {
      const maxUsers = Number(body.maxUsers);
      if (isNaN(maxUsers) || maxUsers < 0) return apiError('Invalid maxUsers');
      update.maxUsers = maxUsers;
    }

    if (body.subscriptionStatus !== undefined) {
      if (!VALID_STATUSES.includes(body.subscriptionStatus as string)) {
        return apiError('Invalid subscriptionStatus');
      }
      update.subscriptionStatus = body.subscriptionStatus;
    }

    if (body.trialEndsAt !== undefined) {
      update.trialEndsAt = body.trialEndsAt ? new Date(body.trialEndsAt as string) : null;
    }

    if (Object.keys(update).length === 0) {
      return apiError('No valid fields to update');
    }

    const updated = await prisma.organization.update({
      where: { id },
      data: update,
    });

    return apiSuccess(updated);
  } catch (error) {
    return apiServerError(error);
  }
}
