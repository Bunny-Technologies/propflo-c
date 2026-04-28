'use client';

import { Search, User, LogOut, Settings, KeyRound, Building2, ChevronDown } from 'lucide-react';
import { useProjectStore } from '@/stores/project-store';
import { useAuthStore } from '@/stores/auth-store';
import { cn } from '@/lib/utils';
import { NotificationBell } from '@/components/shared/notification-bell';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useCallback, useRef } from 'react';

interface ProjectOption {
  id: string;
  name: string;
  slug: string;
  type: 'RESIDENTIAL' | 'COMMERCIAL';
  status: 'UPCOMING' | 'ONGOING' | 'COMPLETED' | 'NEW_LAUNCH';
  city: string;
  orgId: string;
}

export function Topbar() {
  const router = useRouter();
  const currentProject = useProjectStore((s) => s.currentProject);
  const setCurrentProject = useProjectStore((s) => s.setCurrentProject);
  const user = useAuthStore((s) => s.user);
  const hasCashAccess = useAuthStore((s) => s.hasCashAccess);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [projectMenuOpen, setProjectMenuOpen] = useState(false);
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const projectRef = useRef<HTMLDivElement>(null);

  const loadProjects = useCallback(async () => {
    try {
      const res = await fetch('/api/sales/projects?limit=100');
      if (!res.ok) return;
      const json = await res.json();
      const list: ProjectOption[] = json.data || [];
      setProjects(list);
      const currentValid = currentProject && list.some(p => p.id === currentProject.id);
      if (!currentValid && list.length > 0) {
        setCurrentProject({
          id: list[0].id,
          name: list[0].name,
          slug: list[0].slug,
          type: list[0].type,
          status: list[0].status,
          orgId: list[0].orgId,
        });
      }
    } catch { /* ignore */ }
  }, [currentProject, setCurrentProject]);

  useEffect(() => { loadProjects(); }, [loadProjects]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (projectRef.current && !projectRef.current.contains(e.target as Node)) {
        setProjectMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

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
      <div className="flex items-center gap-3" ref={projectRef}>
        <button
          onClick={() => setProjectMenuOpen(!projectMenuOpen)}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 min-w-[200px]"
        >
          <Building2 className="h-4 w-4 text-indigo-600 shrink-0" />
          <div className="flex-1 text-left truncate">
            <div className="text-[10px] text-slate-500 uppercase font-medium leading-none mb-0.5">Project</div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
              {currentProject?.name || 'Select project'}
            </div>
          </div>
          <ChevronDown className={cn('h-4 w-4 text-slate-400 transition-transform', projectMenuOpen && 'rotate-180')} />
        </button>

        {projectMenuOpen && projects.length > 0 && (
          <div className="absolute left-4 top-[52px] z-50 min-w-[280px] rounded-lg border border-slate-200 bg-white py-1 shadow-xl dark:border-slate-700 dark:bg-slate-800">
            {projects.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  setCurrentProject({ id: p.id, name: p.name, slug: p.slug, type: p.type, status: p.status, orgId: p.orgId });
                  setProjectMenuOpen(false);
                }}
                className={cn(
                  'flex w-full flex-col gap-0.5 px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-700',
                  p.id === currentProject?.id && 'bg-indigo-50 dark:bg-indigo-900/20'
                )}
              >
                <div className="flex items-center gap-2">
                  <Building2 className="h-3.5 w-3.5 text-indigo-600" />
                  <span className="text-sm font-medium text-slate-900 dark:text-white">{p.name}</span>
                </div>
                <div className="text-xs text-slate-500 pl-5.5">
                  {p.city} · {p.type} · {p.status}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <button
          onClick={() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))}
          className="hidden sm:flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-400 transition-colors hover:bg-white hover:text-slate-600 dark:border-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Search...</span>
          <kbd className="ml-4 rounded border border-slate-300 px-1 py-0.5 text-[10px] font-medium dark:border-slate-600">⌘K</kbd>
        </button>
        <button
          onClick={() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))}
          className="flex sm:hidden h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-slate-800"
        >
          <Search className="h-4 w-4" />
        </button>

        <NotificationBell />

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
                <Link href="/settings/organization" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-slate-700" onClick={() => setUserMenuOpen(false)}>
                  <Settings className="h-4 w-4 text-gray-400" /> Settings
                </Link>
                {(hasCashAccess || (user && ['ORG_ADMIN', 'SUPER_ADMIN', 'PROJECT_MANAGER', 'FINANCE_MANAGER'].includes(user.role))) && (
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
