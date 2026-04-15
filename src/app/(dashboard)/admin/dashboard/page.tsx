'use client';

import { useEffect, useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/shared/stat-card';
import { StatusBadge } from '@/components/shared/status-badge';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { formatINR } from '@/utils/format-currency';
import {
  Building2, Users, Blocks, TrendingUp,
  ArrowRightLeft, AlertTriangle, ShieldAlert,
} from 'lucide-react';
import { useAuthStore } from '@/stores/auth-store';

const RevenueChart = dynamic(() => import('@/components/admin/revenue-chart'), {
  ssr: false,
  loading: () => <div className="h-[300px] animate-pulse rounded-lg bg-gray-100 dark:bg-zinc-800" />,
});

interface DashboardData {
  totalOrgs: number;
  totalUsers: number;
  totalUnits: number;
  mrr: string;
  planDistribution: Record<string, number>;
  trialConversion: { converted: number; expired: number };
  churnThisMonth: number;
  recentSignups: { id: string; name: string; plan: string; createdAt: string; unitCount: number }[];
  expiringTrials: { id: string; name: string; trialEndsAt: string; daysLeft: number }[];
  revenueByMonth: { month: string; revenue: string }[];
  topCustomers: { plan: string; unitCount: number; monthlyRate: string; subscriptionStatus: string }[];
}

const PLAN_COLORS: Record<string, string> = {
  STARTER: 'bg-gray-400',
  GROWTH: 'bg-blue-500',
  PROFESSIONAL: 'bg-purple-500',
  ENTERPRISE: 'bg-amber-500',
};

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const userRole = useAuthStore((s) => s.user?.role ?? null);

  const fetchDashboard = useCallback(async () => {
    const res = await fetch('/api/admin/dashboard');
    if (res.status === 403) {
      setError('forbidden');
      return;
    }
    if (!res.ok) {
      setError('Failed to load dashboard data');
      return;
    }
    const json = await res.json();
    setData(json);
  }, []);

  useEffect(() => {
    fetchDashboard().finally(() => setLoading(false));
  }, [fetchDashboard]);

  if (loading) return <PageSkeleton />;

  if (error === 'forbidden' || (userRole && userRole !== 'SUPER_ADMIN')) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <ShieldAlert className="mx-auto h-12 w-12 text-red-400" />
          <h2 className="mt-4 text-xl font-semibold">Access Denied</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            You need SUPER_ADMIN privileges to access this page.
          </p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const conversionRate = (data.trialConversion.converted + data.trialConversion.expired) > 0
    ? Math.round((data.trialConversion.converted / (data.trialConversion.converted + data.trialConversion.expired)) * 100)
    : 0;

  const totalPlanCount = Object.values(data.planDistribution).reduce((s, v) => s + v, 0);

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Platform Administration"
        description="Monitor organizations, revenue, and platform health"
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Total Organizations" value={data.totalOrgs} accentColor="blue" />
        <StatCard label="Total Users" value={data.totalUsers} accentColor="green" />
        <StatCard label="Total Units" value={data.totalUnits} accentColor="purple" />
        <StatCard label="Monthly Recurring Revenue" value={Number(data.mrr) / 100} prefix="₹" accentColor="amber" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <StatCard label="Trial Conversion Rate" value={conversionRate} suffix="%" accentColor="green"
          description={`${data.trialConversion.converted} converted, ${data.trialConversion.expired} expired`}
        />
        <StatCard label="Churn This Month" value={data.churnThisMonth} accentColor="red"
          description="Organizations cancelled this month"
        />
      </div>

      {/* Plan Distribution */}
      <div className="rounded-xl border bg-card p-5">
        <h3 className="text-sm font-semibold text-muted-foreground mb-4 flex items-center gap-2">
          <Blocks className="h-4 w-4" /> Plan Distribution
        </h3>
        <div className="flex h-6 overflow-hidden rounded-full bg-gray-100 dark:bg-zinc-800">
          {Object.entries(data.planDistribution).map(([plan, count]) =>
            count > 0 ? (
              <div
                key={plan}
                className={`${PLAN_COLORS[plan]} transition-all`}
                style={{ width: `${(count / Math.max(totalPlanCount, 1)) * 100}%` }}
                title={`${plan}: ${count}`}
              />
            ) : null
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-4">
          {Object.entries(data.planDistribution).map(([plan, count]) => (
            <div key={plan} className="flex items-center gap-2 text-sm">
              <div className={`h-3 w-3 rounded-full ${PLAN_COLORS[plan]}`} />
              <span className="text-muted-foreground">{plan}</span>
              <span className="font-semibold">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Revenue Chart */}
      <div className="rounded-xl border bg-card p-5">
        <h3 className="text-sm font-semibold text-muted-foreground mb-4 flex items-center gap-2">
          <TrendingUp className="h-4 w-4" /> Revenue Trend (Last 12 Months)
        </h3>
        <RevenueChart data={data.revenueByMonth} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Signups */}
        <div className="rounded-xl border bg-card p-5">
          <h3 className="text-sm font-semibold text-muted-foreground mb-4 flex items-center gap-2">
            <Building2 className="h-4 w-4" /> Recent Signups
          </h3>
          {data.recentSignups.length === 0 ? (
            <p className="text-sm text-muted-foreground">No recent signups</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-2 font-medium text-muted-foreground">Name</th>
                    <th className="pb-2 font-medium text-muted-foreground">Plan</th>
                    <th className="pb-2 font-medium text-muted-foreground text-right">Units</th>
                    <th className="pb-2 font-medium text-muted-foreground text-right">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentSignups.map((org) => (
                    <tr key={org.id} className="border-b last:border-0">
                      <td className="py-2 font-medium">{org.name}</td>
                      <td className="py-2"><StatusBadge status={org.plan} /></td>
                      <td className="py-2 text-right">{org.unitCount}</td>
                      <td className="py-2 text-right text-muted-foreground">
                        {new Date(org.createdAt).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Expiring Trials */}
        <div className="rounded-xl border bg-card p-5">
          <h3 className="text-sm font-semibold text-muted-foreground mb-4 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" /> Expiring Trials
          </h3>
          {data.expiringTrials.length === 0 ? (
            <p className="text-sm text-muted-foreground">No trials expiring soon</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-2 font-medium text-muted-foreground">Name</th>
                    <th className="pb-2 font-medium text-muted-foreground text-right">Trial End</th>
                    <th className="pb-2 font-medium text-muted-foreground text-right">Days Left</th>
                  </tr>
                </thead>
                <tbody>
                  {data.expiringTrials.map((org) => (
                    <tr key={org.id} className="border-b last:border-0">
                      <td className="py-2 font-medium">{org.name}</td>
                      <td className="py-2 text-right text-muted-foreground">
                        {org.trialEndsAt
                          ? new Date(org.trialEndsAt).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })
                          : '—'}
                      </td>
                      <td className="py-2 text-right">
                        <span className={org.daysLeft < 3 ? 'font-semibold text-red-600' : 'text-amber-600'}>
                          {org.daysLeft}d
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Top Customers */}
      <div className="rounded-xl border bg-card p-5">
        <h3 className="text-sm font-semibold text-muted-foreground mb-4 flex items-center gap-2">
          <Users className="h-4 w-4" /> Top Customers by MRR
        </h3>
        {data.topCustomers.length === 0 ? (
          <p className="text-sm text-muted-foreground">No active customers</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-2 font-medium text-muted-foreground">#</th>
                  <th className="pb-2 font-medium text-muted-foreground">Plan</th>
                  <th className="pb-2 font-medium text-muted-foreground text-right">Units</th>
                  <th className="pb-2 font-medium text-muted-foreground text-right">MRR</th>
                </tr>
              </thead>
              <tbody>
                {data.topCustomers.slice(0, 10).map((org, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="py-2 text-muted-foreground">{i + 1}</td>
                    <td className="py-2"><StatusBadge status={org.plan} /></td>
                    <td className="py-2 text-right">{org.unitCount}</td>
                    <td className="py-2 text-right font-medium">
                      {formatINR(BigInt(org.monthlyRate) * BigInt(org.unitCount))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
