'use client';

import { useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

interface Shortcut {
  key: string;
  ctrl?: boolean;
  meta?: boolean;
  shift?: boolean;
  alt?: boolean;
  action: () => void;
  description: string;
}

const NAVIGATION_SHORTCUTS: Array<Omit<Shortcut, 'action'> & { path: string }> = [
  { key: 'h', alt: true, path: '/dashboard', description: 'Go to Dashboard' },
  { key: 'l', alt: true, path: '/sales/leads', description: 'Go to Leads' },
  { key: 'u', alt: true, path: '/sales/units', description: 'Go to Units' },
  { key: 'b', alt: true, path: '/sales/bookings', description: 'Go to Bookings' },
  { key: 't', alt: true, path: '/leasing/tenants', description: 'Go to Tenants' },
  { key: 'i', alt: true, path: '/leasing/invoices', description: 'Go to Invoices' },
  { key: 'd', alt: true, path: '/facilities/helpdesk', description: 'Go to Helpdesk' },
  { key: 's', alt: true, path: '/settings/organization', description: 'Go to Settings' },
];

/**
 * Global keyboard shortcuts for navigation.
 * Alt+H = Dashboard, Alt+L = Leads, Alt+U = Units, etc.
 * Cmd/Ctrl+K = Global search (handled by CommandPalette)
 */
export function useKeyboardShortcuts() {
  const router = useRouter();

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const target = e.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return;

    for (const shortcut of NAVIGATION_SHORTCUTS) {
      if (
        e.key.toLowerCase() === shortcut.key &&
        !!e.altKey === !!shortcut.alt &&
        !!e.ctrlKey === !!shortcut.ctrl &&
        !!e.metaKey === !!shortcut.meta &&
        !!e.shiftKey === !!shortcut.shift
      ) {
        e.preventDefault();
        router.push(shortcut.path);
        return;
      }
    }
  }, [router]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}

export { NAVIGATION_SHORTCUTS };
