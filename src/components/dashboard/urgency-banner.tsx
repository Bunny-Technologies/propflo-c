'use client';

import { useRouter } from 'next/navigation';
import { AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface UrgencyItem {
  level: 'CRITICAL' | 'WARNING' | 'INFO';
  message: string;
  link: string;
  count: number;
}

interface UrgencyBannerProps {
  items: UrgencyItem[];
  criticalCount: number;
}

const LEVEL_CONFIG = {
  CRITICAL: {
    bg: 'bg-red-50 border-red-200 dark:bg-red-950/50 dark:border-red-800',
    text: 'text-red-800 dark:text-red-200',
    icon: AlertTriangle,
    dot: 'bg-red-500',
    label: 'URGENT',
  },
  WARNING: {
    bg: 'bg-amber-50 border-amber-200 dark:bg-amber-950/50 dark:border-amber-800',
    text: 'text-amber-800 dark:text-amber-200',
    icon: AlertCircle,
    dot: 'bg-amber-500',
    label: 'WARNING',
  },
  INFO: {
    bg: 'bg-blue-50 border-blue-200 dark:bg-blue-950/50 dark:border-blue-800',
    text: 'text-blue-800 dark:text-blue-200',
    icon: Info,
    dot: 'bg-blue-500',
    label: 'INFO',
  },
};

export function UrgencyBanner({ items, criticalCount }: UrgencyBannerProps) {
  const router = useRouter();
  const [dismissed, setDismissed] = useState(false);

  if (items.length === 0 || dismissed) return null;

  const topLevel = items[0]?.level ?? 'INFO';
  const config = LEVEL_CONFIG[topLevel];
  const criticals = items.filter((i) => i.level === 'CRITICAL');
  const warnings = items.filter((i) => i.level === 'WARNING');

  const summaryParts: string[] = [];
  if (criticals.length > 0)
    summaryParts.push(`${criticalCount} urgent: ${criticals.map((c) => c.message).join(', ')}`);
  if (warnings.length > 0 && criticals.length === 0)
    summaryParts.push(warnings.map((w) => w.message).join(', '));

  const summaryText = summaryParts.join(' · ') || items[0]?.message || '';

  return (
    <div className={cn('relative flex items-center gap-3 rounded-xl border px-4 py-3', config.bg)}>
      <div className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-full', config.dot)}>
        <config.icon className="h-3.5 w-3.5 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className={cn('text-[10px] font-bold uppercase tracking-wider', config.text)}>
            {config.label}
          </span>
          <span className={cn('text-sm font-medium truncate', config.text)}>
            {summaryText}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {criticals.length > 0 && (
          <button
            onClick={() => router.push(criticals[0].link)}
            className="rounded-md bg-red-600 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-red-700"
          >
            View Now
          </button>
        )}
        <button
          onClick={() => setDismissed(true)}
          className={cn('rounded-md p-1 transition-colors hover:bg-black/10', config.text)}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function AlertsPanel({ items }: { items: UrgencyItem[] }) {
  const router = useRouter();

  if (items.length === 0) return null;

  const grouped = {
    CRITICAL: items.filter((i) => i.level === 'CRITICAL'),
    WARNING: items.filter((i) => i.level === 'WARNING'),
    INFO: items.filter((i) => i.level === 'INFO'),
  };

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <h3 className="text-base font-medium mb-4">Alerts & Actions</h3>
      <div className="space-y-2">
        {(Object.entries(grouped) as [keyof typeof LEVEL_CONFIG, UrgencyItem[]][]).map(([level, levelItems]) => {
          if (levelItems.length === 0) return null;
          const cfg = LEVEL_CONFIG[level];
          return levelItems.map((item, idx) => (
            <button
              key={`${level}-${idx}`}
              onClick={() => router.push(item.link)}
              className={cn(
                'flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors hover:bg-muted/50',
                level === 'CRITICAL' && 'border-red-200 bg-red-50/50 dark:border-red-900 dark:bg-red-950/30',
                level === 'WARNING' && 'border-amber-200 bg-amber-50/50 dark:border-amber-900 dark:bg-amber-950/30',
                level === 'INFO' && 'border-blue-200 bg-blue-50/50 dark:border-blue-900 dark:bg-blue-950/30',
              )}
            >
              <div className={cn('h-2 w-2 shrink-0 rounded-full', cfg.dot, level === 'CRITICAL' && 'animate-pulse')} />
              <span className={cn('flex-1 text-sm', cfg.text)}>{item.message}</span>
              <span className="text-xs text-muted-foreground">View →</span>
            </button>
          ));
        })}
      </div>
    </div>
  );
}
