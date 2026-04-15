'use client';

import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';
import { usePlanInfo } from '@/hooks/use-feature';

export function TrialBanner() {
  const { subscriptionStatus, trialEndsAt, loading } = usePlanInfo();

  if (loading || subscriptionStatus !== 'TRIAL' || !trialEndsAt) return null;

  const endsAt = new Date(trialEndsAt);
  const now = new Date();
  const daysLeft = Math.max(0, Math.ceil((endsAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));

  if (daysLeft > 14) return null;

  const urgent = daysLeft <= 3;

  return (
    <div
      className={
        urgent
          ? 'flex items-center justify-between gap-4 border-b bg-red-50 px-4 py-2 text-sm text-red-800 dark:bg-red-950 dark:text-red-200'
          : 'flex items-center justify-between gap-4 border-b bg-amber-50 px-4 py-2 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200'
      }
    >
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        <span>
          {daysLeft === 0
            ? 'Your free trial ends today.'
            : `Your free trial ends in ${daysLeft} day${daysLeft === 1 ? '' : 's'}.`}
        </span>
      </div>
      <Link
        href="/settings/billing"
        className={
          urgent
            ? 'shrink-0 rounded-md bg-red-600 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-red-700'
            : 'shrink-0 rounded-md bg-amber-600 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-amber-700'
        }
      >
        Upgrade Now
      </Link>
    </div>
  );
}
