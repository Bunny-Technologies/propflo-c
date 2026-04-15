import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { apiSuccess, apiUnauthorized, apiServerError } from '@/lib/api-error';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return apiUnauthorized();

    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const [featureUsage, org, projectCount, userCount] = await Promise.all([
      prisma.featureUsage.findMany({
        where: { orgId: user.orgId, month, year },
      }),
      prisma.organization.findUnique({
        where: { id: user.orgId },
        select: {
          unitCount: true,
          maxUnits: true,
          maxProjects: true,
          maxUsers: true,
          plan: true,
          subscriptionStatus: true,
          billingCycle: true,
          monthlyRate: true,
          trialEndsAt: true,
          subscriptionEndsAt: true,
          nextBillingAt: true,
        },
      }),
      prisma.project.count({ where: { orgId: user.orgId } }),
      prisma.user.count({ where: { orgId: user.orgId } }),
    ]);

    return apiSuccess({
      featureUsage,
      org,
      currentCounts: {
        units: org?.unitCount ?? 0,
        projects: projectCount,
        users: userCount,
      },
    });
  } catch (error) {
    return apiServerError(error);
  }
}
