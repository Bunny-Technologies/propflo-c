import { getCurrentUser } from './auth';
import { prisma } from './prisma';
import { hasFeature, getMinimumPlan, type Feature } from './feature-gate';
import { apiError, apiUnauthorized } from './api-error';

export async function requireFeature(feature: Feature) {
  const user = await getCurrentUser();
  if (!user) return apiUnauthorized();

  const org = user.org;
  if (!org) return apiError('Organization not found', 404);

  if (
    org.subscriptionStatus === 'TRIAL' &&
    org.trialEndsAt &&
    new Date() > org.trialEndsAt
  ) {
    await prisma.organization.update({
      where: { id: org.id },
      data: { plan: 'STARTER', subscriptionStatus: 'EXPIRED' },
    });
    if (!hasFeature('STARTER', feature)) {
      return apiError('Trial expired. Please upgrade your plan.', 403);
    }
  }

  if (
    org.subscriptionStatus === 'EXPIRED' ||
    org.subscriptionStatus === 'CANCELLED'
  ) {
    if (!hasFeature('STARTER', feature)) {
      return apiError('Your subscription has expired. Please renew.', 403);
    }
  }

  if (!hasFeature(org.plan, feature)) {
    return apiError(
      `This feature requires the ${getMinimumPlan(feature)} plan. Current plan: ${org.plan}.`,
      403
    );
  }

  return null;
}
