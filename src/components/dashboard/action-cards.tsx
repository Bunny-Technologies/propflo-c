'use client';

import { memo } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { formatCompactINR } from '@/utils/format-currency';
import { TrendingUp, TrendingDown, Users, IndianRupee, BarChart3, Ticket } from 'lucide-react';

interface ActionCardsProps {
  leadsNeedFollowUp: number;
  overduePaymentAmount: number;
  conversionRate: number;
  conversionTrend: number;
  slaBreachedTickets: number;
}

export const ActionCards = memo(function ActionCards({
  leadsNeedFollowUp,
  overduePaymentAmount,
  conversionRate,
  conversionTrend,
  slaBreachedTickets,
}: ActionCardsProps) {
  const router = useRouter();

  const cards = [
    {
      value: String(leadsNeedFollowUp),
      action: 'need follow-up TODAY',
      link: '/sales/leads',
      cta: 'View Leads',
      icon: Users,
      urgency: leadsNeedFollowUp > 10 ? 'red' : leadsNeedFollowUp > 0 ? 'amber' : 'green',
    },
    {
      value: formatCompactINR(overduePaymentAmount),
      action: 'payments OVERDUE',
      link: '/finance/aging',
      cta: 'Send Reminders',
      icon: IndianRupee,
      urgency: overduePaymentAmount > 0 ? 'amber' : 'green',
    },
    {
      value: `${conversionRate}%`,
      action: 'conversion rate',
      link: '/sales/leads',
      cta: 'See Funnel',
      icon: BarChart3,
      trend: conversionTrend,
      urgency: conversionRate >= 15 ? 'green' : conversionRate >= 8 ? 'amber' : 'red',
    },
    {
      value: String(slaBreachedTickets),
      action: slaBreachedTickets === 1 ? 'ticket SLA BREACHED' : 'tickets SLA BREACHED',
      link: '/facilities/helpdesk',
      cta: 'View Tickets',
      icon: Ticket,
      urgency: slaBreachedTickets > 0 ? 'red' : 'green',
    },
  ];

  const borderColor: Record<string, string> = {
    red: 'border-l-red-500',
    amber: 'border-l-amber-500',
    green: 'border-l-emerald-500',
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <button
          key={card.cta}
          onClick={() => router.push(card.link)}
          className={cn(
            'group relative overflow-hidden rounded-xl border border-gray-100 bg-white p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-800',
            'border-l-4',
            borderColor[card.urgency],
          )}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-[28px] font-bold tabular-nums tracking-tight text-gray-900 dark:text-white">
                {card.value}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{card.action}</p>
              {card.trend !== undefined && (
                <div className="mt-1.5 flex items-center gap-1">
                  {card.trend >= 0 ? (
                    <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <TrendingDown className="h-3.5 w-3.5 text-red-500" />
                  )}
                  <span className={cn(
                    'text-xs font-medium',
                    card.trend >= 0 ? 'text-emerald-600' : 'text-red-600'
                  )}>
                    {card.trend >= 0 ? '+' : ''}{card.trend}% vs last month
                  </span>
                </div>
              )}
            </div>
            <div className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
              card.urgency === 'red' && 'bg-red-100 dark:bg-red-900/30',
              card.urgency === 'amber' && 'bg-amber-100 dark:bg-amber-900/30',
              card.urgency === 'green' && 'bg-emerald-100 dark:bg-emerald-900/30',
            )}>
              <card.icon className={cn(
                'h-5 w-5',
                card.urgency === 'red' && 'text-red-600 dark:text-red-400',
                card.urgency === 'amber' && 'text-amber-600 dark:text-amber-400',
                card.urgency === 'green' && 'text-emerald-600 dark:text-emerald-400',
              )} />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-xs font-medium text-indigo-600 group-hover:text-indigo-700 dark:text-indigo-400">
              {card.cta} →
            </span>
          </div>
        </button>
      ))}
    </div>
  );
});
