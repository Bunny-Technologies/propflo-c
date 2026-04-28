'use client';

import { memo } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

interface Activity {
  type: string;
  text: string;
  timestamp: string;
}

const TYPE_COLORS: Record<string, string> = {
  booking: 'bg-purple-500',
  payment: 'bg-emerald-500',
  ticket: 'bg-amber-500',
  lead: 'bg-blue-500',
  visitor: 'bg-cyan-500',
  dpr: 'bg-orange-500',
};

const TYPE_ICONS: Record<string, string> = {
  booking: '→',
  payment: '₹',
  ticket: '✓',
  lead: '+',
  visitor: '⊕',
  dpr: '◉',
};

export const ActivityFeed = memo(function ActivityFeed({ activities }: { activities: Activity[] }) {
  if (activities.length === 0) {
    return (
      <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <h3 className="text-base font-medium">Recent Activity</h3>
        <p className="mt-6 text-center text-sm text-muted-foreground">No recent activity</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <h3 className="text-base font-medium mb-4">Recent Activity</h3>
      <div className="space-y-0">
        {activities.map((activity, idx) => {
          const dotColor = TYPE_COLORS[activity.type] ?? 'bg-gray-400';
          let timeAgo = '';
          try {
            timeAgo = formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true });
          } catch {
            timeAgo = '';
          }

          return (
            <div key={idx} className="flex gap-3 py-2.5 border-b last:border-0 border-gray-50 dark:border-slate-700/50">
              <div className="flex flex-col items-center pt-1">
                <div className={cn('h-2.5 w-2.5 rounded-full shrink-0', dotColor)} />
                {idx < activities.length - 1 && <div className="mt-1 w-px flex-1 bg-border" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-foreground">
                  <span className="text-muted-foreground mr-1.5">{TYPE_ICONS[activity.type] ?? '→'}</span>
                  {activity.text}
                </p>
              </div>
              <span className="text-[11px] text-muted-foreground shrink-0 tabular-nums">{timeAgo}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
});
