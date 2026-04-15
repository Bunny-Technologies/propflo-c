'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export function CashShortcutListener() {
  const router = useRouter();

  useEffect(() => {
    const handler = async (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'C') {
        e.preventDefault();
        try {
          const res = await fetch('/api/cash/access/check');
          if (!res.ok) return;
          const data = await res.json() as { hasAccess: boolean };
          if (data.hasAccess) {
            router.push('/cash');
          }
        } catch {
          // silently ignore
        }
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [router]);

  return null;
}
