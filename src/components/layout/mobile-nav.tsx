'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import { LayoutDashboard, Users, HardHat, Building2, Menu, Ticket, Shield, Car, AlertTriangle } from 'lucide-react';

type Tab = { label: string; href: string; icon: React.ElementType };

const ADMIN_TABS: Tab[] = [
  { label: 'Home', href: '/dashboard', icon: LayoutDashboard },
  { label: 'CRM', href: '/sales/units', icon: Users },
  { label: 'ERP', href: '/construction/tasks', icon: HardHat },
  { label: 'FMS', href: '/facilities/helpdesk', icon: Building2 },
  { label: 'More', href: '/settings', icon: Menu },
];

const GUARD_TABS: Tab[] = [
  { label: 'Gate', href: '/community/visitors', icon: Users },
  { label: 'Patrol', href: '/guard/patrol', icon: Shield },
  { label: 'Parking', href: '/community/parking', icon: Car },
  { label: 'SOS', href: '/guard/sos', icon: AlertTriangle },
  { label: 'More', href: '/settings', icon: Menu },
];

const RESIDENT_TABS: Tab[] = [
  { label: 'Home', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Visitors', href: '/community/visitors', icon: Users },
  { label: 'Bills', href: '/billing/maintenance-bills', icon: Building2 },
  { label: 'Helpdesk', href: '/facilities/helpdesk', icon: Ticket },
  { label: 'More', href: '/settings', icon: Menu },
];

function getTabsForRole(role: string | null): Tab[] {
  switch (role) {
    case 'SECURITY_GUARD': return GUARD_TABS;
    case 'RESIDENT_USER': return RESIDENT_TABS;
    default: return ADMIN_TABS;
  }
}

export function MobileNav() {
  const pathname = usePathname();
  const userRole = useAuthStore((s) => s.user?.role ?? null);
  const tabs = getTabsForRole(userRole);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex h-16 items-center justify-around border-t border-gray-100 bg-white/95 backdrop-blur-lg dark:border-slate-700 dark:bg-slate-900/95 md:hidden">
      {tabs.map((tab) => {
        const isActive = pathname === tab.href || pathname.startsWith(tab.href.split('/').slice(0, 2).join('/') + '/');
        const Icon = tab.icon;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              'flex flex-col items-center gap-0.5 py-1 text-[10px] font-medium',
              isActive ? 'text-[var(--crm)]' : 'text-gray-400'
            )}
          >
            <Icon className="h-5 w-5" />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
