'use client';

import { Search, User, LogOut, Settings, Moon, Sun, KeyRound } from 'lucide-react';
import { useProjectStore } from '@/stores/project-store';
import { useAuthStore } from '@/stores/auth-store';
import { cn } from '@/lib/utils';
import { NotificationBell } from '@/components/shared/notification-bell';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export function Topbar() {
  const router = useRouter();
  const currentProject = useProjectStore((s) => s.currentProject);
  const user = useAuthStore((s) => s.user);
  const hasCashAccess = useAuthStore((s) => s.hasCashAccess);
  const [darkMode, setDarkMode] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('neev-dark-mode');
    if (stored === 'true') {
      document.documentElement.classList.add('dark');
      setDarkMode(true);
    }
  }, []);

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem('neev-dark-mode', String(next));
    document.documentElement.classList.toggle('dark', next);
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'U';

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-gray-100 bg-white/90 px-4 backdrop-blur-lg dark:border-slate-700 dark:bg-slate-900/90">
      <div className="flex items-center gap-3">
        {currentProject && (
          <div className="flex items-center gap-2.5">
            <div className={cn(
              'h-2 w-2 rounded-full',
              currentProject.status === 'ONGOING' ? 'bg-emerald-500' :
              currentProject.status === 'COMPLETED' ? 'bg-blue-500' : 'bg-gray-400'
            )} />
            <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{currentProject.name}</span>
            <span className={cn(
              'rounded-full px-2 py-0.5 text-[10px] font-medium',
              currentProject.type === 'RESIDENTIAL'
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                : 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
            )}>
              {currentProject.type === 'RESIDENTIAL' ? 'RES' : 'COM'}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <button className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-slate-800 dark:hover:text-gray-300">
          <Search className="h-4 w-4" />
        </button>

        <NotificationBell />

        <button
          onClick={toggleDarkMode}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-slate-800 dark:hover:text-gray-300"
        >
          {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <div className="relative ml-1">
          <button
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-xs font-medium text-white transition-transform hover:scale-105"
          >
            {initials}
          </button>
          {userMenuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
              <div className="absolute right-0 top-11 z-50 w-60 rounded-xl border border-gray-100 bg-white py-1 shadow-xl dark:border-slate-700 dark:bg-slate-800">
                {user && (
                  <div className="border-b border-gray-100 px-4 py-3 dark:border-slate-700">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{user.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
                    <span className="mt-1.5 inline-block rounded-full bg-indigo-600/10 px-2 py-0.5 text-[10px] font-medium text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
                      {user.role.replace(/_/g, ' ')}
                    </span>
                  </div>
                )}
                <Link href="/settings/profile" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-slate-700" onClick={() => setUserMenuOpen(false)}>
                  <User className="h-4 w-4 text-gray-400" /> Profile
                </Link>
                <Link href="/settings" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-slate-700" onClick={() => setUserMenuOpen(false)}>
                  <Settings className="h-4 w-4 text-gray-400" /> Settings
                </Link>
                {hasCashAccess && (
                  <Link href="/cash" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-slate-700" onClick={() => setUserMenuOpen(false)}>
                    <KeyRound className="h-4 w-4 text-gray-400" /> Private
                  </Link>
                )}
                <hr className="my-1 border-gray-100 dark:border-slate-700" />
                <button onClick={handleLogout} className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30">
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
