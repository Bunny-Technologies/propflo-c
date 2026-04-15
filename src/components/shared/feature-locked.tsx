'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { Lock } from 'lucide-react';

interface FeatureLockedProps {
  feature: string;
  requiredPlan: string;
  children: ReactNode;
}

export function FeatureLocked({ feature, requiredPlan, children }: FeatureLockedProps) {
  return (
    <div className="relative">
      <div className="pointer-events-none select-none opacity-50 blur-sm">
        {children}
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 dark:bg-neutral-900/80">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/40">
          <Lock className="h-7 w-7 text-amber-600 dark:text-amber-400" />
        </div>
        <h3 className="mt-4 text-lg font-semibold text-neutral-900 dark:text-neutral-100">
          {feature}
        </h3>
        <p className="mt-1 max-w-sm text-center text-sm text-neutral-600 dark:text-neutral-400">
          This feature is available on the {requiredPlan} plan and above.
        </p>
        <Link
          href="/settings/billing"
          className="mt-4 inline-flex items-center rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-amber-700"
        >
          Upgrade Now
        </Link>
      </div>
    </div>
  );
}
