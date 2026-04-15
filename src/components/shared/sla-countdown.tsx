'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface SlaCountdownProps {
  slaDueAt: string | null;
  slaBreached: boolean;
}

function getTimeRemaining(dueAt: string) {
  const due = new Date(dueAt).getTime();
  const now = Date.now();
  return due - now;
}

function formatDuration(ms: number): string {
  if (ms <= 0) return 'BREACHED';
  const totalMinutes = Math.floor(ms / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

function getSlaPercentage(dueAt: string, createdAt?: string): number {
  const due = new Date(dueAt).getTime();
  const now = Date.now();
  const remaining = due - now;
  if (remaining <= 0) return 0;

  const created = createdAt ? new Date(createdAt).getTime() : due - 24 * 60 * 60 * 1000;
  const totalWindow = due - created;
  if (totalWindow <= 0) return 0;
  return Math.min(100, (remaining / totalWindow) * 100);
}

export function SlaCountdown({ slaDueAt, slaBreached }: SlaCountdownProps) {
  const [display, setDisplay] = useState('');
  const [colorClass, setColorClass] = useState('');

  useEffect(() => {
    if (!slaDueAt) {
      setDisplay('No SLA');
      setColorClass('text-muted-foreground');
      return;
    }

    function update() {
      if (slaBreached || getTimeRemaining(slaDueAt!) <= 0) {
        setDisplay('BREACHED');
        setColorClass('text-red-600 dark:text-red-400 animate-pulse font-bold');
        return;
      }

      const remaining = getTimeRemaining(slaDueAt!);
      setDisplay(formatDuration(remaining));

      const pct = getSlaPercentage(slaDueAt!);
      if (pct > 50) {
        setColorClass('text-emerald-600 dark:text-emerald-400 font-medium');
      } else if (pct > 25) {
        setColorClass('text-amber-600 dark:text-amber-400 font-medium');
      } else {
        setColorClass('text-red-600 dark:text-red-400 font-semibold');
      }
    }

    update();
    const interval = setInterval(update, 60_000);
    return () => clearInterval(interval);
  }, [slaDueAt, slaBreached]);

  return (
    <span className={cn('text-xs whitespace-nowrap', colorClass)}>
      {display}
    </span>
  );
}
