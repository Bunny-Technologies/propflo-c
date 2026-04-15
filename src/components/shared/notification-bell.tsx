'use client';

import { Bell, Check, CheckCheck, ExternalLink, AlertTriangle, AlertCircle, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNotificationStore } from '@/stores/notification-store';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import { useCurrentProject } from '@/hooks/use-current-project';

interface Notification {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

interface SmartAlert {
  type: 'CRITICAL' | 'WARNING' | 'INFO';
  category: string;
  message: string;
  count: number;
  action: string;
  actionLabel: string;
}

const ALERT_CONFIG = {
  CRITICAL: { icon: AlertTriangle, dot: 'bg-red-500', text: 'text-red-700 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-950/30' },
  WARNING: { icon: AlertCircle, dot: 'bg-amber-500', text: 'text-amber-700 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/30' },
  INFO: { icon: Info, dot: 'bg-blue-500', text: 'text-blue-700 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-950/30' },
};

export function NotificationBell() {
  const router = useRouter();
  const { currentProject } = useCurrentProject();
  const { unreadCount, setUnreadCount } = useNotificationStore();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'alerts' | 'notifications'>('alerts');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [alerts, setAlerts] = useState<SmartAlert[]>([]);
  const [alertCriticalCount, setAlertCriticalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/notifications?limit=10');
      if (res.ok) {
        const data = await res.json() as { notifications: Notification[]; unreadCount: number };
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
      }
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [setUnreadCount]);

  const fetchAlerts = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (currentProject?.id) params.set('projectId', currentProject.id);
      const res = await fetch(`/api/dashboard/alerts?${params}`);
      if (res.ok) {
        const data = await res.json();
        setAlerts(data.alerts ?? []);
        setAlertCriticalCount(data.criticalCount ?? 0);
      }
    } catch { /* silent */ }
  }, [currentProject?.id]);

  useEffect(() => {
    fetchNotifications();
    fetchAlerts();
    const interval = setInterval(() => { fetchNotifications(); fetchAlerts(); }, 30_000);
    return () => clearInterval(interval);
  }, [fetchNotifications, fetchAlerts]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const markAsRead = async (id: string) => {
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    setUnreadCount(Math.max(0, unreadCount - 1));
  };

  const markAllRead = async () => {
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markAllRead: true }),
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  const handleNotificationClick = async (notif: Notification) => {
    if (!notif.isRead) await markAsRead(notif.id);
    if (notif.link) { setOpen(false); router.push(notif.link); }
  };

  const totalBadge = unreadCount + alertCriticalCount;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => { setOpen(!open); if (!open) { fetchNotifications(); fetchAlerts(); } }}
        className="relative flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 dark:hover:bg-zinc-800"
      >
        <Bell className="h-4 w-4" />
        {totalBadge > 0 && (
          <span className={cn(
            'absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-medium text-white',
            alertCriticalCount > 0 ? 'bg-red-500 animate-pulse' : 'bg-blue-500'
          )}>
            {totalBadge > 9 ? '9+' : totalBadge}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-96 rounded-xl border bg-white shadow-xl dark:border-zinc-700 dark:bg-zinc-800">
          {/* Tabs */}
          <div className="flex border-b dark:border-zinc-700">
            <button
              onClick={() => setTab('alerts')}
              className={cn(
                'flex-1 px-4 py-2.5 text-sm font-medium transition-colors',
                tab === 'alerts' ? 'border-b-2 border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Alerts {alertCriticalCount > 0 && <span className="ml-1 rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] text-white">{alertCriticalCount}</span>}
            </button>
            <button
              onClick={() => setTab('notifications')}
              className={cn(
                'flex-1 px-4 py-2.5 text-sm font-medium transition-colors',
                tab === 'notifications' ? 'border-b-2 border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Updates {unreadCount > 0 && <span className="ml-1 rounded-full bg-blue-500 px-1.5 py-0.5 text-[10px] text-white">{unreadCount}</span>}
            </button>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {tab === 'alerts' ? (
              alerts.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-muted-foreground">All clear — no urgent items</div>
              ) : (
                <div className="py-1">
                  {(['CRITICAL', 'WARNING', 'INFO'] as const).map((level) => {
                    const levelAlerts = alerts.filter((a) => a.type === level);
                    if (levelAlerts.length === 0) return null;
                    const cfg = ALERT_CONFIG[level];
                    return (
                      <div key={level}>
                        <div className="px-4 py-1.5">
                          <span className={cn('text-[10px] font-bold uppercase tracking-wider', cfg.text)}>
                            {level === 'CRITICAL' ? 'Urgent' : level === 'WARNING' ? 'Action Needed' : 'Updates'}
                            {' '}({levelAlerts.length})
                          </span>
                        </div>
                        {levelAlerts.map((alert, idx) => (
                          <button
                            key={idx}
                            onClick={() => { setOpen(false); router.push(alert.action); }}
                            className={cn('flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-gray-50 dark:hover:bg-zinc-700', cfg.bg)}
                          >
                            <div className={cn('h-2 w-2 shrink-0 rounded-full', cfg.dot, level === 'CRITICAL' && 'animate-pulse')} />
                            <span className="flex-1 text-sm">{alert.message}</span>
                            <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 shrink-0">{alert.actionLabel}</span>
                          </button>
                        ))}
                      </div>
                    );
                  })}
                </div>
              )
            ) : (
              <>
                {loading && notifications.length === 0 ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center text-sm text-gray-500">No notifications yet</div>
                ) : (
                  <>
                    <div className="flex justify-end px-4 py-2">
                      {unreadCount > 0 && (
                        <button onClick={markAllRead} className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400">
                          <CheckCheck className="h-3 w-3" /> Mark all read
                        </button>
                      )}
                    </div>
                    {notifications.map((notif) => (
                      <button
                        key={notif.id}
                        onClick={() => handleNotificationClick(notif)}
                        className={cn(
                          'flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50 dark:hover:bg-zinc-700',
                          !notif.isRead && 'bg-blue-50/50 dark:bg-blue-900/10',
                        )}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            {!notif.isRead && <span className="h-2 w-2 flex-shrink-0 rounded-full bg-blue-500" />}
                            <span className="truncate text-sm font-medium">{notif.title}</span>
                          </div>
                          {notif.body && <p className="mt-0.5 line-clamp-2 text-xs text-gray-500 dark:text-gray-400">{notif.body}</p>}
                          <span className="mt-1 text-[10px] text-gray-400">
                            {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                          </span>
                        </div>
                        <div className="flex flex-shrink-0 items-center gap-1 pt-0.5">
                          {notif.link && <ExternalLink className="h-3 w-3 text-gray-400" />}
                          {!notif.isRead && (
                            <button
                              onClick={(e) => { e.stopPropagation(); markAsRead(notif.id); }}
                              className="rounded p-0.5 text-gray-400 hover:bg-gray-200 hover:text-gray-600 dark:hover:bg-zinc-600"
                              title="Mark as read"
                            >
                              <Check className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </button>
                    ))}
                  </>
                )}
              </>
            )}
          </div>

          {tab === 'notifications' && notifications.length > 0 && (
            <div className="border-t px-4 py-2 dark:border-zinc-700">
              <button
                onClick={() => { setOpen(false); router.push('/notifications'); }}
                className="w-full text-center text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400"
              >
                View all notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
