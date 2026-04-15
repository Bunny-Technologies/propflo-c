'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  trend?: number;
  description?: string;
  accentColor?: 'blue' | 'green' | 'amber' | 'purple' | 'red';
}

const ACCENT_BORDERS: Record<string, string> = {
  blue: 'border-l-[#2b6cb0]',
  green: 'border-l-emerald-500',
  amber: 'border-l-amber-500',
  purple: 'border-l-[#6b46c1]',
  red: 'border-l-red-500',
};

export function StatCard({ label, value, prefix = '', suffix = '', trend, description, accentColor = 'blue' }: StatCardProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const duration = 800;
    const startTime = Date.now();
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.floor(eased * value));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [value]);

  return (
    <div className={cn(
      'group relative overflow-hidden rounded-xl border border-gray-100 bg-white p-6 shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-800',
      'border-l-4',
      ACCENT_BORDERS[accentColor]
    )}>
      <p className="text-[12px] font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">{label}</p>
      <div className="mt-3 flex items-baseline gap-1">
        <span className="text-[28px] font-bold tabular-nums tracking-tight text-gray-900 dark:text-white">
          {prefix}{displayValue.toLocaleString('en-IN')}{suffix}
        </span>
        {trend !== undefined && (
          <span className={cn(
            'ml-2 flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium',
            trend >= 0
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
              : 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400'
          )}>
            {trend >= 0 ? <TrendingUp className="mr-0.5 h-3 w-3" /> : <TrendingDown className="mr-0.5 h-3 w-3" />}
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      {description && (
        <p className="mt-1.5 text-xs text-gray-400 dark:text-gray-500">{description}</p>
      )}
    </div>
  );
}
