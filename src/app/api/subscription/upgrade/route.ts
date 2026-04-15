import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { apiSuccess, apiError, apiUnauthorized, apiServerError } from '@/lib/api-error';

const VALID_PLANS = ['GROWTH', 'PROFESSIONAL', 'ENTERPRISE'] as const;
const VALID_CYCLES = ['MONTHLY', 'QUARTERLY', 'ANNUAL'] as const;

type PlanKey = (typeof VALID_PLANS)[number];
type CycleKey = (typeof VALID_CYCLES)[number];

const PLAN_LIMITS: Record<PlanKey | 'STARTER', { maxProjects: number; maxUnits: number; maxUsers: number }> = {
  STARTER: { maxProjects: 1, maxUnits: 50, maxUsers: 5 },
  GROWTH: { maxProjects: 3, maxUnits: 500, maxUsers: 25 },
  PROFESSIONAL: { maxProjects: -1, maxUnits: -1, maxUsers: 100 },
  ENTERPRISE: { maxProjects: -1, maxUnits: -1, maxUsers: -1 },
};

const RATE_PER_UNIT_PAISE: Record<PlanKey, bigint> = {
  GROWTH: BigInt(1500),
  PROFESSIONAL: BigInt(3500),
  ENTERPRISE: BigInt(0),
};

const CYCLE_MONTHS: Record<CycleKey, number> = {
  MONTHLY: 1,
  QUARTERLY: 3,
  ANNUAL: 12,
};

const CYCLE_DISCOUNT: Record<CycleKey, number> = {
  MONTHLY: 0,
  QUARTERLY: 5,
  ANNUAL: 20,
};

function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiUnauthorized();

    const body = await request.json() as { plan?: string; billingCycle?: string };
    const { plan, billingCycle } = body;

    if (!plan || !VALID_PLANS.includes(plan as PlanKey)) {
      return apiError('Invalid plan. Must be GROWTH, PROFESSIONAL, or ENTERPRISE');
    }
    if (!billingCycle || !VALID_CYCLES.includes(billingCycle as CycleKey)) {
      return apiError('Invalid billing cycle. Must be MONTHLY, QUARTERLY, or ANNUAL');
    }

    const planKey = plan as PlanKey;
    const cycleKey = billingCycle as CycleKey;

    if (planKey === 'ENTERPRISE') {
      return apiError('Enterprise plan requires custom pricing. Please contact sales.');
    }

    const org = await prisma.organization.findUnique({ where: { id: user.orgId } });
    if (!org) return apiError('Organization not found', 404);

    const unitCount = Math.max(org.unitCount, 1);
    const ratePerUnit = RATE_PER_UNIT_PAISE[planKey];
    const months = CYCLE_MONTHS[cycleKey];
    const discountPercent = CYCLE_DISCOUNT[cycleKey];

    const grossAmount = ratePerUnit * BigInt(unitCount) * BigInt(months);
    const discountAmount = (grossAmount * BigInt(discountPercent)) / BigInt(100);
    const subtotal = grossAmount - discountAmount;
    const gstAmount = (subtotal * BigInt(18)) / BigInt(100);
    const totalAmount = subtotal + gstAmount;

    const now = new Date();
    const year = now.getFullYear();

    const lastInvoice = await prisma.subscriptionInvoice.findFirst({
      where: { invoiceNumber: { startsWith: `SI-${year}-` } },
      orderBy: { invoiceNumber: 'desc' },
    });

    let seq = 1;
    if (lastInvoice) {
      const parts = lastInvoice.invoiceNumber.split('-');
      seq = parseInt(parts[2], 10) + 1;
    }
    const invoiceNumber = `SI-${year}-${String(seq).padStart(4, '0')}`;

    const limits = PLAN_LIMITS[planKey];
    const subscriptionEndsAt = addMonths(now, months);
    const nextBillingAt = addMonths(now, months);
    const dueDate = new Date(now);
    dueDate.setDate(dueDate.getDate() + 7);

    const result = await prisma.$transaction(async (tx) => {
      const invoice = await tx.subscriptionInvoice.create({
        data: {
          orgId: user.orgId,
          invoiceNumber,
          plan: planKey,
          billingCycle: cycleKey,
          unitCount,
          ratePerUnit,
          months,
          subtotal,
          gstAmount,
          totalAmount,
          dueDate,
          status: 'PENDING',
        },
      });

      await tx.organization.update({
        where: { id: user.orgId },
        data: {
          plan: planKey,
          billingCycle: cycleKey,
          subscriptionStatus: 'ACTIVE',
          maxUnits: limits.maxUnits,
          maxProjects: limits.maxProjects,
          maxUsers: limits.maxUsers,
          monthlyRate: ratePerUnit,
          subscriptionEndsAt,
          nextBillingAt,
        },
      });

      return invoice;
    });

    return apiSuccess(result, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
