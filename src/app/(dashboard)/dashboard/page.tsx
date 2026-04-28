'use client';

import { useEffect, useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { useCurrentProject } from '@/hooks/use-current-project';
import { useAuthStore } from '@/stores/auth-store';
import { UrgencyBanner, AlertsPanel } from '@/components/dashboard/urgency-banner';
import { ActionCards } from '@/components/dashboard/action-cards';
import { ActivityFeed } from '@/components/dashboard/activity-feed';
import { AgentDashboard } from '@/components/dashboard/agent-dashboard';
import { AlertTriangle } from 'lucide-react';
import { formatCompactINR } from '@/utils/format-currency';
import { useRealtime } from '@/hooks/use-realtime';

const SalesFunnel = dynamic(() => import('@/components/dashboard/sales-funnel').then((m) => ({ default: m.SalesFunnel })), { ssr: false });
const FinancialSummary = dynamic(() => import('@/components/dashboard/financial-summary').then((m) => ({ default: m.FinancialSummary })), { ssr: false });

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

const AGENT_ROLES = ['SALES_EXEC', 'SALES_HEAD', 'SITE_ENGINEER', 'FINANCE_MANAGER', 'FINANCE_EXEC', 'FACILITY_MANAGER', 'TECHNICIAN', 'SECURITY_GUARD'];

interface DashboardPayload {
  urgencyItems: { level: 'CRITICAL' | 'WARNING' | 'INFO'; message: string; link: string; count: number }[];
  criticalCount: number;
  actionCards: {
    leadsNeedFollowUp: number;
    overduePaymentAmount: number;
    conversionRate: number;
    conversionTrend: number;
    slaBreachedTickets: number;
  };
  salesMetrics: { totalUnits: number; availableUnits: number; bookedUnits: number; soldUnits: number; totalLeads: number; totalBookings: number };
  facilityMetrics: { openTickets: number; totalTickets: number; resolvedTickets: number; slaBreached: number };
  communityMetrics: { totalResidents: number; activeResidents: number; checkedInVisitors: number };
  finance: { totalSalesValue: number; totalCollected: number; overdueAmount: number; thisMonthCollected: number; lastMonthCollected: number; collectionTrend: number };
  agentMetrics: { myLeads: number; followUpsDue: number; todaySiteVisits: number; pendingBookings: number };
  activities: { type: string; text: string; timestamp: string }[];
}

interface CostAlert {
  category: string;
  projectId: string;
  projectName: string;
  percentage: string;
  allocated: string;
  spent: string;
}

function CostAlertsWidget({ projectId }: { projectId: string | null }) {
  const [alerts, setAlerts] = useState<CostAlert[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const params = new URLSearchParams();
        if (projectId) params.set('projectId', projectId);
        const res = await fetch(`/api/finance/cost-alerts?${params}`);
        if (res.ok) {
          const json = await res.json();
          setAlerts(json.alerts ?? []);
        }
      } catch { /* silent */ }
    })();
  }, [projectId]);

  if (alerts.length === 0) return null;

  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-center gap-2 mb-3">
        <AlertTriangle className="h-4 w-4 text-amber-500" />
        <h3 className="text-sm font-medium">Cost Alerts</h3>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {alerts.map((a) => {
          const pct = parseFloat(a.percentage);
          const isOver = pct >= 100;
          return (
            <div key={`${a.projectId}-${a.category}`} className={`rounded-lg border p-2.5 text-xs ${isOver ? 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/40' : 'border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40'}`}>
              <p className="font-medium">{a.category.replace(/_/g, ' ')}</p>
              <p className="text-muted-foreground">{a.percentage}% used — {formatCompactINR(Number(a.spent))} of {formatCompactINR(Number(a.allocated))}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { currentProject } = useCurrentProject();
  const user = useAuthStore((s) => s.user);
  const role = user?.role ?? '';
  const userName = user?.name?.split(' ')[0] ?? '';
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [stale, setStale] = useState(false);

  const fetchData = useCallback(async () => {
    const projectId = currentProject?.id || '';
    const params = new URLSearchParams();
    if (projectId) params.set('projectId', projectId);
    if (user?.id) params.set('userId', user.id);

    try {
      const res = await fetch(`/api/dashboard/actions?${params}`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
        setStale(false);
      }
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [currentProject, user?.id]);

  useEffect(() => {
    setLoading(true);
    fetchData();
    const interval = setInterval(() => {
      setStale(true);
      fetchData();
    }, 30_000);
    return () => clearInterval(interval);
  }, [fetchData]);

  useRealtime('payment_received', () => fetchData());
  useRealtime('ticket_updated', () => fetchData());
  useRealtime('lead_created', () => fetchData());
  useRealtime('booking_created', () => fetchData());

  if (loading) return <PageSkeleton />;
  if (!data) return null;

  const isAgent = AGENT_ROLES.includes(role);
  const todayStr = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="p-6 space-y-5">
      {/* Row 1: Greeting + Date + Urgency Banner */}
      <div className="flex items-baseline justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">
          {getGreeting()}{userName ? `, ${userName}` : ''}
        </h1>
        <p className="text-sm text-muted-foreground hidden sm:block">{todayStr}</p>
      </div>

      <UrgencyBanner items={data.urgencyItems} criticalCount={data.criticalCount} />

      {/* Agent-specific panel for non-admin roles */}
      {isAgent && (
        <AgentDashboard
          role={role}
          userName={userName}
          metrics={data.agentMetrics}
          openTickets={data.facilityMetrics.openTickets}
          slaBreached={data.facilityMetrics.slaBreached}
        />
      )}

      {/* Row 2: Action Cards */}
      <ActionCards
        leadsNeedFollowUp={data.actionCards.leadsNeedFollowUp}
        overduePaymentAmount={data.actionCards.overduePaymentAmount}
        conversionRate={data.actionCards.conversionRate}
        conversionTrend={data.actionCards.conversionTrend}
        slaBreachedTickets={data.actionCards.slaBreachedTickets}
      />

      {/* Row 3: Funnel + Financial Summary */}
      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <SalesFunnel projectId={currentProject?.id ?? null} />
        </div>
        <div className="lg:col-span-2">
          <FinancialSummary
            totalSalesValue={data.finance.totalSalesValue}
            totalCollected={data.finance.totalCollected}
            overdueAmount={data.finance.overdueAmount}
            thisMonthCollected={data.finance.thisMonthCollected}
          />
        </div>
      </div>

      {/* Row 4: Activity Feed + Alerts */}
      <div className="grid gap-5 lg:grid-cols-2">
        <ActivityFeed activities={data.activities} />
        <AlertsPanel items={data.urgencyItems} />
      </div>

      {/* Cost alerts */}
      <CostAlertsWidget projectId={currentProject?.id ?? null} />
    </div>
  );
}
