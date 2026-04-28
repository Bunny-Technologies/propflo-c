'use client';

import { PageHeader } from '@/components/shared/page-header';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import {
  CreditCard,
  Crown,
  Zap,
  Building2,
  Rocket,
  Check,
  Download,
  ArrowRight,
  Clock,
  Users,
  Layers,
  BarChart3,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { formatINR } from '@/utils/format-currency';
import { useSWRFetch } from '@/hooks/use-swr-fetch';

type SubscriptionPlan = 'STARTER' | 'GROWTH' | 'PROFESSIONAL' | 'ENTERPRISE';
type SubscriptionStatus = 'TRIAL' | 'ACTIVE' | 'PAST_DUE' | 'CANCELLED' | 'EXPIRED';

interface OrgUsage {
  unitCount: number;
  maxUnits: number;
  maxProjects: number;
  maxUsers: number;
  plan: SubscriptionPlan;
  subscriptionStatus: SubscriptionStatus;
  billingCycle: string;
  monthlyRate: string;
  trialEndsAt: string | null;
  subscriptionEndsAt: string | null;
  nextBillingAt: string | null;
}

interface UsageData {
  org: OrgUsage;
  currentCounts: {
    units: number;
    projects: number;
    users: number;
  };
}

interface Invoice {
  id: string;
  invoiceNumber: string;
  plan: string;
  billingCycle: string;
  totalAmount: string;
  status: string;
  createdAt: string;
  paidAt: string | null;
}

const STATUS_BADGE: Record<string, { label: string; classes: string }> = {
  TRIAL: { label: 'Trial', classes: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
  ACTIVE: { label: 'Active', classes: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
  PAST_DUE: { label: 'Past Due', classes: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
  CANCELLED: { label: 'Cancelled', classes: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400' },
  EXPIRED: { label: 'Expired', classes: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
  PENDING: { label: 'Pending', classes: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
  PAID: { label: 'Paid', classes: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
};

const PLAN_BADGE_COLOR: Record<SubscriptionPlan, string> = {
  STARTER: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  GROWTH: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  PROFESSIONAL: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400',
  ENTERPRISE: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
};

interface PlanCard {
  plan: SubscriptionPlan;
  name: string;
  price: string;
  priceNote: string;
  units: string;
  users: string;
  projects: string;
  features: string[];
  icon: React.ReactNode;
  popular?: boolean;
}

const PLANS: PlanCard[] = [
  {
    plan: 'STARTER',
    name: 'Starter',
    price: 'Free',
    priceNote: 'Get started',
    units: '50 units',
    users: '5 users',
    projects: '1 project',
    features: ['Unit inventory', 'Basic lead mgmt', 'Email support'],
    icon: <Layers className="h-5 w-5" />,
  },
  {
    plan: 'GROWTH',
    name: 'Growth',
    price: '₹15',
    priceNote: '/unit/month',
    units: '500 units',
    users: '25 users',
    projects: '3 projects',
    features: ['Sales CRM', 'Community mgmt', 'Facility mgmt', 'Maintenance billing'],
    icon: <Zap className="h-5 w-5" />,
  },
  {
    plan: 'PROFESSIONAL',
    name: 'Professional',
    price: '₹35',
    priceNote: '/unit/month',
    units: 'Unlimited units',
    users: '100 users',
    projects: 'Unlimited projects',
    features: ['Everything in Growth', 'ERP & Procurement', 'Finance & GST', 'Leasing CRM', 'Reports builder'],
    icon: <Rocket className="h-5 w-5" />,
    popular: true,
  },
  {
    plan: 'ENTERPRISE',
    name: 'Enterprise',
    price: 'Custom',
    priceNote: 'Contact sales',
    units: 'Unlimited units',
    users: 'Unlimited users',
    projects: 'Unlimited projects',
    features: ['Everything in Professional', 'SSO / SAML', 'API access', 'AI-powered insights', 'Dedicated support'],
    icon: <Crown className="h-5 w-5" />,
  },
];

function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const isUnlimited = max === -1;
  const pct = isUnlimited ? 0 : max === 0 ? 100 : Math.min((value / max) * 100, 100);
  const displayMax = isUnlimited ? '∞' : max;

  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-gray-600 dark:text-gray-400">{label}</span>
        <span className="font-medium">{value} / {displayMax}</span>
      </div>
      <div className="h-2 rounded-full bg-gray-100 dark:bg-zinc-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${
            pct > 90 ? 'bg-red-500' : pct > 70 ? 'bg-amber-500' : 'bg-blue-500'
          }`}
          style={{ width: isUnlimited ? '5%' : `${Math.max(pct, 2)}%` }}
        />
      </div>
    </div>
  );
}

function daysBetween(a: Date, b: Date): number {
  return Math.ceil((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

export default function SubscriptionBillingPage() {
  const router = useRouter();

  const { data: usage, isLoading: usageLoading, error: usageError, mutate: mutateUsage } = useSWRFetch<UsageData>('/api/subscription/usage');
  const { data: invoiceResponse, isLoading: invoiceLoading, error: invoiceError, mutate: mutateInvoices } = useSWRFetch<{ invoices: Invoice[]; total: number }>('/api/subscription/invoices');
  const invoices = invoiceResponse?.invoices ?? [];
  const invoiceTotal = invoiceResponse?.total ?? 0;

  const loading = usageLoading || invoiceLoading;
  const error = usageError || invoiceError;

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Subscription & Billing" description="Manage your plan, payment methods, and invoices" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-red-500" />}
          message="Failed to load billing data"
          description={error.message}
          action={<Button variant="outline" onClick={() => { mutateUsage(); mutateInvoices(); }}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  const org = usage?.org;
  const counts = usage?.currentCounts;
  const plan = org?.plan ?? 'STARTER';
  const status = org?.subscriptionStatus ?? 'TRIAL';
  const monthlyRate = BigInt(org?.monthlyRate ?? '0');
  const unitCount = org?.unitCount ?? 0;
  const monthlyCost = monthlyRate * BigInt(unitCount || 1);

  const trialDaysLeft = org?.trialEndsAt
    ? daysBetween(new Date(), new Date(org.trialEndsAt))
    : null;

  return (
    <div className="p-6 space-y-8">
      <PageHeader
        title="Subscription & Billing"
        description="Manage your plan, payment methods, and invoices"
      />

      {/* Current Plan Card */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border bg-white p-6 dark:bg-zinc-900 dark:border-zinc-700">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-900/20">
                <CreditCard className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold">Current Plan</h2>
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${PLAN_BADGE_COLOR[plan]}`}>
                    {plan}
                  </span>
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[status]?.classes ?? ''}`}>
                    {STATUS_BADGE[status]?.label ?? status}
                  </span>
                </div>
                {status === 'TRIAL' && trialDaysLeft !== null && (
                  <p className="text-sm text-amber-600 dark:text-amber-400 mt-1 flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    Trial ends in {trialDaysLeft > 0 ? `${trialDaysLeft} day${trialDaysLeft !== 1 ? 's' : ''}` : 'today'}
                  </p>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => router.push('/settings/billing/upgrade')}>
                Change Plan
              </Button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 mt-6">
            <ProgressBar
              value={counts?.units ?? 0}
              max={org?.maxUnits ?? 50}
              label="Units"
            />
            <ProgressBar
              value={counts?.projects ?? 0}
              max={org?.maxProjects ?? 1}
              label="Projects"
            />
            <ProgressBar
              value={counts?.users ?? 0}
              max={org?.maxUsers ?? 5}
              label="Users"
            />
          </div>
        </div>

        <div className="rounded-xl border bg-white p-6 dark:bg-zinc-900 dark:border-zinc-700">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">Billing Summary</h3>
          <div className="space-y-3">
            <div>
              <p className="text-2xl font-bold">{formatINR(monthlyCost)}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">per month (est.)</p>
            </div>
            {org?.nextBillingAt && (
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <BarChart3 className="h-4 w-4" />
                Next billing: {new Date(org.nextBillingAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })}
              </div>
            )}
            {org?.billingCycle && (
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Cycle: {org.billingCycle.charAt(0) + org.billingCycle.slice(1).toLowerCase()}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Plan Comparison */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Compare Plans</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {PLANS.map((p) => {
            const isCurrent = p.plan === plan;
            return (
              <div
                key={p.plan}
                className={`relative rounded-xl border p-5 transition-shadow ${
                  isCurrent
                    ? 'border-blue-500 ring-1 ring-blue-500 dark:border-blue-400'
                    : 'border-gray-200 dark:border-zinc-700'
                } ${p.popular ? 'shadow-md' : ''} bg-white dark:bg-zinc-900`}
              >
                {p.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="rounded-full bg-violet-600 px-3 py-1 text-xs font-semibold text-white">
                      Most Popular
                    </span>
                  </div>
                )}
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg mb-3 ${
                  isCurrent ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                    : 'bg-gray-100 text-gray-500 dark:bg-zinc-800 dark:text-gray-400'
                }`}>
                  {p.icon}
                </div>
                <h3 className="font-semibold text-base">{p.name}</h3>
                <div className="mt-2 mb-4">
                  <span className="text-2xl font-bold">{p.price}</span>
                  <span className="text-sm text-gray-500 dark:text-gray-400 ml-1">{p.priceNote}</span>
                </div>
                <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400 mb-4">
                  <div className="flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5" />{p.projects}</div>
                  <div className="flex items-center gap-1.5"><Layers className="h-3.5 w-3.5" />{p.units}</div>
                  <div className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5" />{p.users}</div>
                </div>
                <ul className="space-y-1.5 mb-5">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <Check className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                {isCurrent ? (
                  <Button variant="outline" size="sm" className="w-full" disabled>
                    Current Plan
                  </Button>
                ) : p.plan === 'ENTERPRISE' ? (
                  <Button variant="outline" size="sm" className="w-full">
                    Contact Sales
                  </Button>
                ) : p.plan === 'STARTER' ? (
                  <Button variant="ghost" size="sm" className="w-full" disabled>
                    Free Tier
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() => router.push(`/settings/billing/upgrade?plan=${p.plan}`)}
                  >
                    Upgrade <ArrowRight className="ml-1 h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Billing History */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Billing History</h2>
        {invoices.length === 0 ? (
          <div className="rounded-lg border border-dashed p-8 text-center dark:border-zinc-700">
            <CreditCard className="mx-auto h-8 w-8 text-gray-400 mb-2" />
            <p className="text-sm text-gray-500 dark:text-gray-400">No invoices yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border dark:border-zinc-700">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left dark:bg-zinc-800">
                <tr>
                  <th className="px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Invoice #</th>
                  <th className="px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Date</th>
                  <th className="px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Plan</th>
                  <th className="px-4 py-3 font-medium text-gray-600 dark:text-gray-400 text-right">Amount</th>
                  <th className="px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Status</th>
                  <th className="px-4 py-3 font-medium text-gray-600 dark:text-gray-400"></th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-zinc-700">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="bg-white dark:bg-zinc-900 hover:bg-gray-50 dark:hover:bg-zinc-800/50">
                    <td className="px-4 py-3 font-medium">{inv.invoiceNumber}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                      {new Date(inv.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata',
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                        PLAN_BADGE_COLOR[inv.plan as SubscriptionPlan] ?? ''
                      }`}>
                        {inv.plan}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-medium">
                      {formatINR(BigInt(inv.totalAmount))}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                        STATUS_BADGE[inv.status]?.classes ?? ''
                      }`}>
                        {STATUS_BADGE[inv.status]?.label ?? inv.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => window.open(`/api/subscription/invoices/${inv.id}/pdf`, '_blank')}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {invoiceTotal > invoices.length && (
              <div className="px-4 py-3 text-center text-xs text-gray-500 border-t dark:border-zinc-700">
                Showing {invoices.length} of {invoiceTotal} invoices
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
