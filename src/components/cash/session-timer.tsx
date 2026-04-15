'use client';

import { useEffect, useState, useCallback } from 'react';
import { useCashSessionStore } from '@/stores/cash-session-store';
import { Lock, Clock } from 'lucide-react';

interface SessionTimerProps {
  onExpired?: () => void;
}

export default function SessionTimer({ onExpired }: SessionTimerProps) {
  const { isVerified, getRemainingMs, isExpired, lock, extend } =
    useCashSessionStore();
  const [remaining, setRemaining] = useState(getRemainingMs());

  useEffect(() => {
    if (!isVerified) return;

    const interval = setInterval(() => {
      const ms = getRemainingMs();
      setRemaining(ms);
      if (ms <= 0 || isExpired()) {
        lock();
        onExpired?.();
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isVerified, getRemainingMs, isExpired, lock, onExpired]);

  const handleExtend = useCallback(() => {
    extend();
    setRemaining(getRemainingMs());
  }, [extend, getRemainingMs]);

  if (!isVerified) return null;

  const minutes = Math.floor(remaining / 60_000);
  const seconds = Math.floor((remaining % 60_000) / 1000);
  const isLow = remaining < 2 * 60_000;

  return (
    <div className="flex items-center gap-3">
      <div
        className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
          isLow
            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
            : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
        }`}
      >
        <Clock className="h-3.5 w-3.5" />
        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </div>
      {isLow && (
        <button
          onClick={handleExtend}
          className="rounded-md bg-amber-600 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-amber-700"
        >
          Extend
        </button>
      )}
      <button
        onClick={lock}
        className="flex items-center gap-1 rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-100 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-800"
      >
        <Lock className="h-3 w-3" />
        Lock
      </button>
    </div>
  );
}
