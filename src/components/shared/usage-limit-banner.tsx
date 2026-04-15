'use client';

import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';

interface UsageLimitBannerProps {
  current: number;
  limit: number;
  entity: string;
}

export function UsageLimitBanner({ current, limit, entity }: UsageLimitBannerProps) {
  if (limit === -1) return null;

  const pct = Math.round((current / limit) * 100);
  if (pct < 80) return null;

  const atLimit = pct >= 100;

  return (
    <div
      className={`flex items-center justify-between rounded-md px-4 py-3 text-sm ${
        atLimit
          ? 'bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200'
          : 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-200'
      }`}
    >
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        {atLimit ? (
          <span>
            {entity.charAt(0).toUpperCase() + entity.slice(1)} limit reached ({current}/{limit}).
            Upgrade to add more.
          </span>
        ) : (
          <span>
            {current} of {limit} {entity} used ({pct}%).
          </span>
        )}
      </div>
      <Link
        href="/settings/billing"
        className={`shrink-0 rounded px-3 py-1 text-xs font-medium transition-colors ${
          atLimit
            ? 'bg-red-600 text-white hover:bg-red-700'
            : 'bg-amber-600 text-white hover:bg-amber-700'
        }`}
      >
        Upgrade
      </Link>
    </div>
  );
}
