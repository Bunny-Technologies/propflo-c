'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search, X, Building2, User, Store, Ticket, Truck, Users, Wrench,
  ArrowRight, Command, CornerDownLeft,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SearchResult {
  type: string;
  id: string;
  title: string;
  subtitle: string;
  url: string;
  icon: string;
}

const NAV_ITEMS = [
  { title: 'Dashboard', url: '/dashboard', section: 'Navigation' },
  { title: 'Units', url: '/sales/units', section: 'Sales' },
  { title: 'Leads', url: '/sales/leads', section: 'Sales' },
  { title: 'Bookings', url: '/sales/bookings', section: 'Sales' },
  { title: 'Tenants', url: '/leasing/tenants', section: 'Leasing' },
  { title: 'Leases', url: '/leasing/leases', section: 'Leasing' },
  { title: 'Invoices', url: '/leasing/invoices', section: 'Leasing' },
  { title: 'Helpdesk', url: '/facilities/helpdesk', section: 'Facilities' },
  { title: 'Assets', url: '/facilities/assets', section: 'Facilities' },
  { title: 'Vendors', url: '/procurement/vendors', section: 'Procurement' },
  { title: 'Purchase Orders', url: '/procurement/purchase-orders', section: 'Procurement' },
  { title: 'Employees', url: '/hr/employees', section: 'HR' },
  { title: 'Payroll', url: '/hr/payroll', section: 'HR' },
  { title: 'Budget', url: '/finance/budget', section: 'Finance' },
  { title: 'Collections', url: '/finance/collections', section: 'Finance' },
  { title: 'Settings', url: '/settings/organization', section: 'Settings' },
];

const ICON_MAP: Record<string, typeof Building2> = {
  building: Building2, user: User, store: Store, ticket: Ticket,
  truck: Truck, users: Users, wrench: Wrench,
};

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const debounceRef = useRef<NodeJS.Timeout>(undefined);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setResults([]);
      setSelectedIndex(0);
    }
  }, [open]);

  const searchAPI = useCallback(async (q: string) => {
    if (q.length < 2) { setResults([]); return; }
    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      if (res.ok) {
        const json = await res.json();
        setResults(json.results || []);
      }
    } catch { /* ignore */ }
    finally { setLoading(false); }
  }, []);

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setSelectedIndex(0);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => searchAPI(value), 250);
  };

  const filteredNav = query.length > 0
    ? NAV_ITEMS.filter((n) => n.title.toLowerCase().includes(query.toLowerCase()))
    : NAV_ITEMS.slice(0, 8);

  const allItems = [
    ...results.map((r) => ({ ...r, section: r.type })),
    ...filteredNav.map((n) => ({ id: n.url, title: n.title, subtitle: n.section, url: n.url, icon: 'arrow', section: 'Pages', type: 'page' })),
  ];

  const handleSelect = (url: string) => {
    setOpen(false);
    router.push(url);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, allItems.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && allItems[selectedIndex]) {
      e.preventDefault();
      handleSelect(allItems[selectedIndex].url);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh]" onClick={() => setOpen(false)}>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
      <div
        className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 dark:border-slate-700">
          <Search className="h-5 w-5 shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search units, leads, tenants, tickets, vendors..."
            className="h-14 flex-1 bg-transparent text-base text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
          />
          {query && (
            <button onClick={() => { setQuery(''); setResults([]); }} className="text-slate-400 hover:text-slate-600">
              <X className="h-4 w-4" />
            </button>
          )}
          <kbd className="hidden rounded-md border border-slate-200 px-1.5 py-0.5 text-[11px] font-medium text-slate-400 dark:border-slate-600 sm:inline">
            ESC
          </kbd>
        </div>

        <div className="max-h-[50vh] overflow-y-auto p-2">
          {loading && (
            <div className="flex items-center justify-center py-8">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            </div>
          )}

          {!loading && allItems.length === 0 && query.length >= 2 && (
            <div className="py-8 text-center text-sm text-slate-500">
              No results for &quot;{query}&quot;
            </div>
          )}

          {!loading && allItems.length > 0 && (() => {
            const sections: Record<string, typeof allItems> = {};
            for (const item of allItems) {
              const sec = item.section;
              if (!sections[sec]) sections[sec] = [];
              sections[sec].push(item);
            }
            let globalIndex = -1;
            return Object.entries(sections).map(([section, items]) => (
              <div key={section}>
                <div className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {section}
                </div>
                {items.map((item) => {
                  globalIndex++;
                  const idx = globalIndex;
                  const Icon = ICON_MAP[item.icon] || ArrowRight;
                  return (
                    <button
                      key={`${item.type}-${item.id}`}
                      onClick={() => handleSelect(item.url)}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors',
                        idx === selectedIndex
                          ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300'
                          : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0 opacity-60" />
                      <div className="flex-1 min-w-0">
                        <div className="truncate text-sm font-medium">{item.title}</div>
                        <div className="truncate text-xs text-slate-500">{item.subtitle}</div>
                      </div>
                      {idx === selectedIndex && (
                        <CornerDownLeft className="h-3.5 w-3.5 shrink-0 opacity-40" />
                      )}
                    </button>
                  );
                })}
              </div>
            ));
          })()}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-2 dark:border-slate-700">
          <div className="flex items-center gap-3 text-[11px] text-slate-400">
            <span className="flex items-center gap-1"><kbd className="rounded border border-slate-200 px-1 py-0.5 dark:border-slate-600">↑↓</kbd> navigate</span>
            <span className="flex items-center gap-1"><kbd className="rounded border border-slate-200 px-1 py-0.5 dark:border-slate-600">↵</kbd> select</span>
            <span className="flex items-center gap-1"><kbd className="rounded border border-slate-200 px-1 py-0.5 dark:border-slate-600">esc</kbd> close</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-slate-400">
            <Command className="h-3 w-3" />K
          </div>
        </div>
      </div>
    </div>
  );
}
