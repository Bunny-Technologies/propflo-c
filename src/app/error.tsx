'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';
import { errorReporter } from '@/lib/error-reporter';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    errorReporter.captureException(error, { route: window.location.pathname });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--background)] p-4">
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950/50">
          <AlertTriangle className="h-8 w-8 text-red-500" />
        </div>
        <h2 className="mt-5 text-xl font-semibold text-gray-900 dark:text-white">Something went wrong</h2>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">An unexpected error occurred. Please try again.</p>
        <Button onClick={reset} className="mt-6">Try again</Button>
      </div>
    </div>
  );
}
