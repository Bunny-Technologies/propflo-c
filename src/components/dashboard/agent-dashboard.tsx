'use client';

import { cn } from '@/lib/utils';
import { Users, Phone, Calendar, Bookmark, Ticket, HardHat, IndianRupee, Shield } from 'lucide-react';
import Link from 'next/link';

interface AgentMetrics {
  myLeads: number;
  followUpsDue: number;
  todaySiteVisits: number;
  pendingBookings: number;
}

interface AgentDashboardProps {
  role: string;
  userName: string;
  metrics: AgentMetrics;
  openTickets: number;
  slaBreached: number;
}

export function AgentDashboard({ role, userName, metrics, openTickets, slaBreached }: AgentDashboardProps) {
  const isSales = role === 'SALES_EXEC' || role === 'SALES_HEAD';
  const isEngineer = role === 'SITE_ENGINEER';
  const isFinance = role === 'FINANCE_MANAGER' || role === 'FINANCE_EXEC';
  const isFacility = role === 'FACILITY_MANAGER' || role === 'TECHNICIAN';
  const isGuard = role === 'SECURITY_GUARD';

  if (isSales) {
    return (
      <SalesAgentPanel
        userName={userName}
        myLeads={metrics.myLeads}
        followUpsDue={metrics.followUpsDue}
        todaySiteVisits={metrics.todaySiteVisits}
        pendingBookings={metrics.pendingBookings}
      />
    );
  }

  if (isFacility) {
    return (
      <FacilityAgentPanel
        userName={userName}
        openTickets={openTickets}
        slaBreached={slaBreached}
      />
    );
  }

  if (isEngineer) {
    return <EngineerPanel userName={userName} />;
  }

  if (isFinance) {
    return <FinancePanel userName={userName} />;
  }

  if (isGuard) {
    return <GuardPanel userName={userName} />;
  }

  return null;
}

function AgentStatCard({ icon: Icon, value, label, color, href }: {
  icon: React.ElementType;
  value: number | string;
  label: string;
  color: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-800"
    >
      <div className={cn('flex h-9 w-9 items-center justify-center rounded-lg mb-3', color)}>
        <Icon className="h-4.5 w-4.5 text-white" />
      </div>
      <p className="text-2xl font-bold tabular-nums">{value}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
    </Link>
  );
}

function SalesAgentPanel({ userName, myLeads, followUpsDue, todaySiteVisits, pendingBookings }: {
  userName: string; myLeads: number; followUpsDue: number; todaySiteVisits: number; pendingBookings: number;
}) {
  return (
    <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-5 dark:border-indigo-900 dark:bg-indigo-950/30">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold">My Today — {userName}</h3>
          <p className="text-xs text-muted-foreground">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300">
          Sales
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <AgentStatCard icon={Users} value={myLeads} label="Leads assigned" color="bg-blue-500" href="/sales/leads" />
        <AgentStatCard icon={Phone} value={followUpsDue} label="Follow-ups due TODAY" color="bg-amber-500" href="/sales/leads" />
        <AgentStatCard icon={Calendar} value={todaySiteVisits} label="Visits today" color="bg-emerald-500" href="/sales/site-visits" />
        <AgentStatCard icon={Bookmark} value={pendingBookings} label="Pending payment" color="bg-purple-500" href="/sales/bookings" />
      </div>
    </div>
  );
}

function FacilityAgentPanel({ userName, openTickets, slaBreached }: {
  userName: string; openTickets: number; slaBreached: number;
}) {
  return (
    <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-5 dark:border-emerald-900 dark:bg-emerald-950/30">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold">My Today — {userName}</h3>
          <p className="text-xs text-muted-foreground">Facility management overview</p>
        </div>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
          FMS
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <AgentStatCard icon={Ticket} value={openTickets} label="Open tickets" color="bg-amber-500" href="/facilities/helpdesk" />
        <AgentStatCard icon={Ticket} value={slaBreached} label="SLA breached" color="bg-red-500" href="/facilities/helpdesk" />
      </div>
    </div>
  );
}

function EngineerPanel({ userName }: { userName: string }) {
  return (
    <div className="rounded-xl border border-orange-100 bg-orange-50/50 p-5 dark:border-orange-900 dark:bg-orange-950/30">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold">My Today — {userName}</h3>
          <p className="text-xs text-muted-foreground">Construction progress</p>
        </div>
        <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-medium text-orange-700 dark:bg-orange-900/50 dark:text-orange-300">
          Construction
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <AgentStatCard icon={HardHat} value="—" label="Submit today's DPR" color="bg-orange-500" href="/construction/dpr" />
        <AgentStatCard icon={Ticket} value="—" label="Quality checks" color="bg-blue-500" href="/construction/quality" />
      </div>
    </div>
  );
}

function FinancePanel({ userName }: { userName: string }) {
  return (
    <div className="rounded-xl border border-violet-100 bg-violet-50/50 p-5 dark:border-violet-900 dark:bg-violet-950/30">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold">My Today — {userName}</h3>
          <p className="text-xs text-muted-foreground">Finance overview</p>
        </div>
        <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-medium text-violet-700 dark:bg-violet-900/50 dark:text-violet-300">
          Finance
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <AgentStatCard icon={IndianRupee} value="—" label="Collections today" color="bg-emerald-500" href="/finance/collections" />
        <AgentStatCard icon={IndianRupee} value="—" label="Pending approvals" color="bg-amber-500" href="/finance/vendor-payments" />
      </div>
    </div>
  );
}

function GuardPanel({ userName }: { userName: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-5 dark:border-slate-700 dark:bg-slate-800/50">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold">My Today — {userName}</h3>
          <p className="text-xs text-muted-foreground">Security operations</p>
        </div>
        <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-300">
          Security
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <AgentStatCard icon={Shield} value="—" label="Patrol checkpoints" color="bg-slate-600" href="/guard/patrol" />
        <AgentStatCard icon={Users} value="—" label="Today's visitors" color="bg-blue-500" href="/community/visitors" />
      </div>
    </div>
  );
}
