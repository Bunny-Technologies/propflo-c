import { getCurrentUser } from '@/lib/auth';
import { apiSuccess, apiUnauthorized, apiError } from '@/lib/api-error';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return apiUnauthorized();

  const org = user.org;
  if (!org) return apiError('Organization not found', 404);

  return apiSuccess({
    plan: org.plan,
    subscriptionStatus: org.subscriptionStatus,
    trialEndsAt: org.trialEndsAt?.toISOString() ?? null,
    maxUnits: org.maxUnits,
    maxProjects: org.maxProjects,
    maxUsers: org.maxUsers,
    unitCount: org.unitCount,
  });
}
