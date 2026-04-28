'use client';

import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Zap,
  Rocket,
  Crown,
  Shield,
  Loader2,
} from 'lucide-react';
import { useEffect, useState, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { formatINR } from '@/utils/format-currency';

type PlanKey = 'GROWTH' | 'PROFESSIONAL' | 'ENTERPRISE';
type CycleKey = 'MONTHLY' | 'QUARTERLY' | 'ANNUAL';

const PLAN_OPTIONS: { key: PlanKey; name: string; icon: React.ReactNode; features: string[]; price: string }[] = [
  {
    key: 'GROWTH',
    name: 'Growth',
    icon: <Zap className="h-6 w-6" />,
    price: '₹15/unit/month',
    features: [
      'Up to 500 units',
      '25 users, 3 projects',
      'Sales CRM & lead management',
      'Community management',
      'Facility management',
      'Maintenance billing',
    ],
  },
  {
    key: 'PROFESSIONAL',
    name: 'Professional',
    icon: <Rocket className="h-6 w-6" />,
    price: '₹35/unit/month',
    features: [
      'Unlimited units & projects',
      '100 users',
      'Everything in Growth',
      'ERP & Procurement',
      'Finance, GST, TDS',
      'Leasing CRM',
      'Reports builder',
    ],
  },
  {
    key: 'ENTERPRISE',
    name: 'Enterprise',
    icon: <Crown className="h-6 w-6" />,
    price: 'Custom pricing',
    features: [
      'Unlimited everything',
      'SSO / SAML authentication',
      'Full API access',
      'AI-powered insights',
      'Dedicated success manager',
      'Custom integrations',
    ],
  },
];

const CYCLE_OPTIONS: { key: CycleKey; label: string; months: number; discount: number }[] = [
  { key: 'MONTHLY', label: 'Monthly', months: 1, discount: 0 },
  { key: 'QUARTERLY', label: 'Quarterly', months: 3, discount: 5 },
  { key: 'ANNUAL', label: 'Annual', months: 12, discount: 20 },
];

const RATE_PAISE: Record<PlanKey, number> = {
  GROWTH: 1500,
  PROFESSIONAL: 3500,
  ENTERPRISE: 0,
};

export default function UpgradePage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [step, setStep] = useState(1);
  const [selectedPlan, setSelectedPlan] = useState<PlanKey | null>(null);
  const [selectedCycle, setSelectedCycle] = useState<CycleKey>('MONTHLY');
  const [unitCount, setUnitCount] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const planParam = searchParams.get('plan');
    if (planParam && ['GROWTH', 'PROFESSIONAL', 'ENTERPRISE'].includes(planParam)) {
      setSelectedPlan(planParam as PlanKey);
    }

    fetch('/api/subscription/usage')
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data?.org?.unitCount) {
          setUnitCount(Math.max(data.org.unitCount, 1));
        }
      })
      .catch(() => {});
  }, [searchParams]);

  const pricing = useMemo(() => {
    if (!selectedPlan || selectedPlan === 'ENTERPRISE') return null;
    const rate = RATE_PAISE[selectedPlan];
    const cycleOpt = CYCLE_OPTIONS.find((c) => c.key === selectedCycle)!;
    const gross = rate * unitCount * cycleOpt.months;
    const discount = Math.round((gross * cycleOpt.discount) / 100);
    const subtotal = gross - discount;
    const gst = Math.round(subtotal * 0.18);
    const total = subtotal + gst;
    return { rate, months: cycleOpt.months, gross, discount, subtotal, gst, total, discountPct: cycleOpt.discount };
  }, [selectedPlan, selectedCycle, unitCount]);

  const handleSubmit = async () => {
    if (!selectedPlan) return;
    setSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/subscription/upgrade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: selectedPlan, billingCycle: selectedCycle }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? 'Failed to upgrade');
        toast.error('Failed to upgrade plan');
        return;
      }

      toast.success('Plan upgraded successfully');
      router.push('/settings/billing?upgraded=1');
    } catch {
      setError('Network error. Please try again.');
      toast.error('Failed to upgrade plan');
    } finally {
      setSubmitting(false);
    }
  };

  const canProceedStep1 = selectedPlan !== null;
  const canProceedStep2 = selectedCycle !== null;
  const isEnterprise = selectedPlan === 'ENTERPRISE';

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Upgrade Plan"
        description="Choose your plan and billing cycle"
        action={
          <Button variant="outline" size="sm" onClick={() => router.push('/settings/billing')}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
        }
      />

      {/* Step Indicator */}
      <div className="flex items-center gap-2">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors ${
              s === step
                ? 'bg-blue-600 text-white'
                : s < step
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                  : 'bg-gray-100 text-gray-400 dark:bg-zinc-800'
            }`}>
              {s < step ? <Check className="h-4 w-4" /> : s}
            </div>
            <span className={`text-sm hidden sm:block ${s === step ? 'font-medium' : 'text-gray-400'}`}>
              {s === 1 ? 'Select Plan' : s === 2 ? 'Billing Cycle' : 'Review & Pay'}
            </span>
            {s < 3 && <div className="w-8 h-px bg-gray-300 dark:bg-zinc-700" />}
          </div>
        ))}
      </div>

      {/* Step 1: Select Plan */}
      {step === 1 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Select a Plan</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {PLAN_OPTIONS.map((p) => {
              const isSelected = selectedPlan === p.key;
              return (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setSelectedPlan(p.key)}
                  className={`text-left rounded-xl border-2 p-5 transition-all ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/10 dark:border-blue-400'
                      : 'border-gray-200 dark:border-zinc-700 hover:border-gray-300 dark:hover:border-zinc-600'
                  } bg-white dark:bg-zinc-900`}
                >
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg mb-3 ${
                    isSelected
                      ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                      : 'bg-gray-100 text-gray-500 dark:bg-zinc-800 dark:text-gray-400'
                  }`}>
                    {p.icon}
                  </div>
                  <h3 className="font-semibold text-base">{p.name}</h3>
                  <p className="text-sm font-medium text-blue-600 dark:text-blue-400 mt-1">{p.price}</p>
                  <ul className="mt-3 space-y-1.5">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <Check className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  {isSelected && (
                    <div className="mt-3 flex items-center gap-1 text-sm font-medium text-blue-600 dark:text-blue-400">
                      <Shield className="h-4 w-4" /> Selected
                    </div>
                  )}
                </button>
              );
            })}
          </div>
          <div className="flex justify-end pt-2">
            <Button
              disabled={!canProceedStep1}
              onClick={() => {
                if (isEnterprise) {
                  setStep(3);
                } else {
                  setStep(2);
                }
              }}
            >
              {isEnterprise ? 'Continue' : 'Next: Billing Cycle'} <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Step 2: Billing Cycle */}
      {step === 2 && !isEnterprise && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Choose Billing Cycle</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {CYCLE_OPTIONS.map((c) => {
              const isSelected = selectedCycle === c.key;
              const rate = RATE_PAISE[selectedPlan!];
              const gross = rate * unitCount * c.months;
              const discountAmt = Math.round((gross * c.discount) / 100);
              const subtotal = gross - discountAmt;
              const gst = Math.round(subtotal * 0.18);
              const total = subtotal + gst;

              return (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => setSelectedCycle(c.key)}
                  className={`text-left rounded-xl border-2 p-5 transition-all ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/10 dark:border-blue-400'
                      : 'border-gray-200 dark:border-zinc-700 hover:border-gray-300 dark:hover:border-zinc-600'
                  } bg-white dark:bg-zinc-900`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold">{c.label}</h3>
                    {c.discount > 0 && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                        Save {c.discount}%
                      </span>
                    )}
                  </div>
                  <p className="text-2xl font-bold">{formatINR(total)}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {unitCount} units × {formatINR(rate)} × {c.months} mo{c.discount > 0 ? ` − ${c.discount}%` : ''} + GST
                  </p>
                  {c.discount > 0 && (
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">
                      You save {formatINR(discountAmt)}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
          <div className="flex justify-between pt-2">
            <Button variant="outline" onClick={() => setStep(1)}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>
            <Button disabled={!canProceedStep2} onClick={() => setStep(3)}>
              Next: Review <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Review */}
      {step === 3 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Review & Confirm</h2>

          {isEnterprise ? (
            <div className="rounded-xl border p-8 text-center bg-white dark:bg-zinc-900 dark:border-zinc-700">
              <Crown className="mx-auto h-12 w-12 text-amber-500 mb-4" />
              <h3 className="text-xl font-bold mb-2">Enterprise Plan</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                Enterprise pricing is customized based on your requirements. Our team will
                create a tailored proposal for your organization.
              </p>
              <Button
                size="lg"
                onClick={() => window.open('mailto:sales@neev.app?subject=Enterprise%20Plan%20Inquiry', '_blank')}
              >
                Contact Sales
              </Button>
            </div>
          ) : pricing && (
            <div className="rounded-xl border bg-white p-6 dark:bg-zinc-900 dark:border-zinc-700">
              <h3 className="font-medium mb-4">Order Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Plan</span>
                  <span className="font-medium">{selectedPlan}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Billing Cycle</span>
                  <span className="font-medium">{selectedCycle?.charAt(0) + selectedCycle?.slice(1).toLowerCase()}</span>
                </div>
                <div className="border-t pt-3 dark:border-zinc-700" />
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">
                    {unitCount} units × {formatINR(pricing.rate)} × {pricing.months} month{pricing.months > 1 ? 's' : ''}
                  </span>
                  <span>{formatINR(pricing.gross)}</span>
                </div>
                {pricing.discount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                    <span>Discount ({pricing.discountPct}%)</span>
                    <span>−{formatINR(pricing.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
                  <span>{formatINR(pricing.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">GST (18%)</span>
                  <span>{formatINR(pricing.gst)}</span>
                </div>
                <div className="border-t pt-3 dark:border-zinc-700" />
                <div className="flex justify-between text-base font-bold">
                  <span>Total</span>
                  <span className="text-blue-600 dark:text-blue-400">{formatINR(pricing.total)}</span>
                </div>
              </div>

              {error && (
                <div className="mt-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400">
                  {error}
                </div>
              )}

              <div className="mt-6 flex justify-between">
                <Button variant="outline" onClick={() => setStep(2)}>
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <Button onClick={handleSubmit} disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing…
                    </>
                  ) : (
                    <>
                      Confirm & Pay <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {isEnterprise && (
            <div className="flex justify-start pt-2">
              <Button variant="outline" onClick={() => setStep(1)}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Back
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
