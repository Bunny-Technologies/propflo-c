'use client';

import {
  useRef,
  useState,
  useCallback,
  useEffect,
  type KeyboardEvent,
  type ClipboardEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { useCashSessionStore } from '@/stores/cash-session-store';

interface PinEntryModalProps {
  open: boolean;
  onClose: () => void;
}

const PIN_LENGTH = 6;

export default function PinEntryModal({ open, onClose }: PinEntryModalProps) {
  const [digits, setDigits] = useState<string[]>(Array(PIN_LENGTH).fill(''));
  const [error, setError] = useState<string | null>(null);
  const [attemptsRemaining, setAttemptsRemaining] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const verify = useCashSessionStore((s) => s.verify);

  useEffect(() => {
    if (open) {
      setDigits(Array(PIN_LENGTH).fill(''));
      setError(null);
      setAttemptsRemaining(null);
      setLoading(false);
      setTimeout(() => inputRefs.current[0]?.focus(), 50);
    }
  }, [open]);

  const focusInput = useCallback((index: number) => {
    if (index >= 0 && index < PIN_LENGTH) {
      inputRefs.current[index]?.focus();
    }
  }, []);

  const handleChange = useCallback(
    (index: number, value: string) => {
      const digit = value.replace(/\D/g, '').slice(-1);
      setDigits((prev) => {
        const next = [...prev];
        next[index] = digit;
        return next;
      });
      if (digit && index < PIN_LENGTH - 1) {
        focusInput(index + 1);
      }
    },
    [focusInput]
  );

  const handleKeyDown = useCallback(
    (index: number, e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Backspace') {
        if (!digits[index] && index > 0) {
          setDigits((prev) => {
            const next = [...prev];
            next[index - 1] = '';
            return next;
          });
          focusInput(index - 1);
        } else {
          setDigits((prev) => {
            const next = [...prev];
            next[index] = '';
            return next;
          });
        }
      } else if (e.key === 'ArrowLeft') {
        focusInput(index - 1);
      } else if (e.key === 'ArrowRight') {
        focusInput(index + 1);
      }
    },
    [digits, focusInput]
  );

  const handlePaste = useCallback((e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, PIN_LENGTH);
    if (pasted.length > 0) {
      const next = Array(PIN_LENGTH).fill('');
      for (let i = 0; i < pasted.length; i++) {
        next[i] = pasted[i];
      }
      setDigits(next);
      focusInput(Math.min(pasted.length, PIN_LENGTH - 1));
    }
  }, [focusInput]);

  const handleSubmit = useCallback(async () => {
    const pin = digits.join('');
    if (pin.length !== PIN_LENGTH) {
      setError('Enter all 6 digits');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/cash/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });

      const data: {
        success: boolean;
        error?: string;
        permission?: string;
        attemptsRemaining?: number;
      } = await res.json();

      if (data.success && data.permission) {
        verify(data.permission);
        onClose();
      } else {
        setError(data.error ?? 'Verification failed');
        if (data.attemptsRemaining !== undefined) {
          setAttemptsRemaining(data.attemptsRemaining);
        }
        setDigits(Array(PIN_LENGTH).fill(''));
        setTimeout(() => inputRefs.current[0]?.focus(), 50);
      }
    } catch {
      setError('Network error. Try again.');
    } finally {
      setLoading(false);
    }
  }, [digits, verify, onClose]);

  const handleFormKeyDown = useCallback(
    (e: KeyboardEvent<HTMLFormElement>) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100]"
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl dark:bg-gray-900" data-testid="pin-card">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30">
            <svg
              className="h-7 w-7 text-amber-600 dark:text-amber-400"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Restricted Access
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Enter your 6-digit cash module PIN
          </p>
        </div>

        <form onKeyDown={handleFormKeyDown} onSubmit={(e) => e.preventDefault()}>
          <div className="mb-6 flex justify-center gap-3">
            {digits.map((digit, i) => (
              <input
                key={i}
                ref={(el) => { inputRefs.current[i] = el; }}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onPaste={i === 0 ? handlePaste : undefined}
                data-pin-index={i}
                className="h-14 w-12 rounded-lg border-2 border-gray-300 bg-gray-50 text-center text-xl font-bold text-gray-900 transition-all focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30 dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:focus:border-amber-400"
                style={{ WebkitTextSecurity: 'disc' } as React.CSSProperties}
                autoComplete="off"
                disabled={loading}
              />
            ))}
          </div>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-center text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
              <p className="font-medium">{error}</p>
              {attemptsRemaining !== null && attemptsRemaining > 0 && (
                <p className="mt-1 text-xs">
                  {attemptsRemaining} attempt{attemptsRemaining !== 1 ? 's' : ''} remaining
                </p>
              )}
              {attemptsRemaining === 0 && (
                <p className="mt-1 text-xs font-semibold">Account locked</p>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading || digits.some((d) => !d)}
            className="w-full rounded-lg bg-amber-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-amber-500 dark:hover:bg-amber-600"
          >
            {loading ? 'Verifying…' : 'Verify'}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-gray-400 dark:text-gray-500">
          Auto-locks after 15 minutes of inactivity
        </p>
      </div>
    </div>,
    document.body
  );
}
