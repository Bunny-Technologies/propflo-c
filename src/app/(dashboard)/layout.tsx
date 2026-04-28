'use client';

import { useEffect } from 'react';
import { Sidebar } from '@/components/layout/sidebar';
import { Topbar } from '@/components/layout/topbar';
import { MobileNav } from '@/components/layout/mobile-nav';
import { TrialBanner } from '@/components/shared/trial-banner';
import { CashShortcutListener } from '@/components/cash/cash-shortcut-listener';
import { CommandPalette } from '@/components/shared/command-palette';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { useHydrated } from '@/hooks/use-hydrated';
import { useKeyboardShortcuts } from '@/hooks/use-keyboard-shortcuts';
import { useSidebarStore } from '@/stores/sidebar-store';
import { fetchAuthOnce } from '@/stores/auth-store';
import { cn } from '@/lib/utils';
import { Toaster } from 'sonner';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();
  const collapsed = useSidebarStore((s) => s.collapsed);

  useKeyboardShortcuts();

  useEffect(() => {
    fetchAuthOnce();
  }, []);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--background)]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#1a365d] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <div className="hidden md:block">
        <Sidebar />
      </div>
      <div
        className={cn(
          'flex min-h-screen flex-col transition-[margin-left] duration-200',
          collapsed ? 'md:ml-[68px]' : 'md:ml-[280px]'
        )}
      >
        <Topbar />
        <TrialBanner />
        <div className="px-6 pt-3 pb-0">
          <Breadcrumbs />
        </div>
        <main className="flex-1 pb-16 md:pb-0">
          {children}
        </main>
      </div>
      <MobileNav />
      <CashShortcutListener />
      <CommandPalette />
      <Toaster position="top-right" richColors closeButton />
    </div>
  );
}
