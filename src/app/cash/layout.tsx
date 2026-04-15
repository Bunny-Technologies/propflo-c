'use client';

import { ReactNode, useState, useCallback, useEffect } from 'react';
import { useCashSessionStore } from '@/stores/cash-session-store';
import PinEntryModal from '@/components/cash/pin-entry-modal';
import SessionTimer from '@/components/cash/session-timer';
import Link from 'next/link';
import { ArrowLeft, Banknote } from 'lucide-react';

export default function CashLayout({ children }: { children: ReactNode }) {
  const { isVerified, isExpired } = useCashSessionStore();
  const [showPin, setShowPin] = useState(false);

  useEffect(() => {
    if (!isVerified || isExpired()) {
      setShowPin(true);
    }
  }, [isVerified, isExpired]);

  const handleExpired = useCallback(() => {
    setShowPin(true);
  }, []);

  const handlePinClose = useCallback(() => {
    setShowPin(false);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <header className="sticky top-0 z-40 border-b bg-white/95 backdrop-blur dark:bg-gray-900/95 dark:border-gray-800">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 text-sm text-gray-500 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Dashboard
            </Link>
            <div className="h-5 w-px bg-gray-200 dark:bg-gray-700" />
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
                <Banknote className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              </div>
              <span className="text-sm font-semibold text-gray-900 dark:text-white">
                Cash In Hand
              </span>
            </div>
          </div>
          <SessionTimer onExpired={handleExpired} />
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {children}
      </main>

      <PinEntryModal open={showPin} onClose={handlePinClose} />
    </div>
  );
}
