'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default function ProcurementError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error('[Procurement]', error); }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <div className="text-center max-w-md">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950/50">
          <AlertTriangle className="h-7 w-7 text-red-500" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">Procurement module error</h2>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          {error.message || 'An unexpected error occurred in the procurement module.'}
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Button variant="outline" onClick={reset}>Try again</Button>
          <Link href="/dashboard"><Button variant="ghost">Back to Dashboard</Button></Link>
        </div>
      </div>
    </div>
  );
}
