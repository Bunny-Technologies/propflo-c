'use client';

import { formatDistanceToNow } from 'date-fns';
import {
  Phone, Mail, MessageSquare, StickyNote, Calendar, CreditCard,
  FileText, UserCheck, Edit, CheckCircle2, XCircle, AlertTriangle,
  Clock, ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ActivityItem {
  id: string;
  type: string;
  title: string;
  description?: string;
  user?: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

const ACTIVITY_ICONS: Record<string, { icon: typeof Phone; color: string }> = {
  CALL: { icon: Phone, color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/30' },
  EMAIL: { icon: Mail, color: 'text-purple-600 bg-purple-50 dark:bg-purple-900/30' },
  WHATSAPP: { icon: MessageSquare, color: 'text-green-600 bg-green-50 dark:bg-green-900/30' },
  NOTE: { icon: StickyNote, color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30' },
  MEETING: { icon: Calendar, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30' },
  SITE_VISIT: { icon: Calendar, color: 'text-teal-600 bg-teal-50 dark:bg-teal-900/30' },
  PAYMENT: { icon: CreditCard, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30' },
  DOCUMENT: { icon: FileText, color: 'text-slate-600 bg-slate-50 dark:bg-slate-900/30' },
  STATUS_CHANGE: { icon: ArrowRight, color: 'text-orange-600 bg-orange-50 dark:bg-orange-900/30' },
  ASSIGNED: { icon: UserCheck, color: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-900/30' },
  UPDATED: { icon: Edit, color: 'text-slate-600 bg-slate-50 dark:bg-slate-900/30' },
  APPROVED: { icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30' },
  REJECTED: { icon: XCircle, color: 'text-red-600 bg-red-50 dark:bg-red-900/30' },
  ALERT: { icon: AlertTriangle, color: 'text-red-600 bg-red-50 dark:bg-red-900/30' },
  CREATED: { icon: CheckCircle2, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30' },
};

interface ActivityTimelineProps {
  activities: ActivityItem[];
  maxItems?: number;
  className?: string;
  emptyMessage?: string;
}

export function ActivityTimeline({ activities, maxItems, className, emptyMessage = 'No activity yet' }: ActivityTimelineProps) {
  const items = maxItems ? activities.slice(0, maxItems) : activities;

  if (items.length === 0) {
    return (
      <div className={cn('flex flex-col items-center justify-center py-8 text-slate-400', className)}>
        <Clock className="h-8 w-8 mb-2" />
        <p className="text-sm">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={cn('space-y-0', className)}>
      {items.map((item, i) => {
        const config = ACTIVITY_ICONS[item.type] || ACTIVITY_ICONS.NOTE;
        const Icon = config.icon;

        return (
          <div key={item.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full', config.color)}>
                <Icon className="h-3.5 w-3.5" />
              </div>
              {i < items.length - 1 && <div className="w-px flex-1 bg-slate-200 dark:bg-slate-700" />}
            </div>
            <div className="flex-1 pb-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{item.title}</p>
                  {item.description && (
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{item.description}</p>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[11px] text-slate-400">
                    {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
                  </span>
                  {item.user && <p className="text-[11px] text-slate-400">{item.user}</p>}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
