'use client';

import { useState, useCallback } from 'react';
import { formatINR, formatCompactINR } from '@/utils/format-currency';
import {
  LogIn,
  Users,
  IndianRupee,
  TrendingUp,
  Building2,
  Send,
  UserPlus,
  LogOut,
  Home,
} from 'lucide-react';

interface BrokerSession {
  id: string;
  name: string;
  companyName: string | null;
  email: string | null;
  phone: string;
  commissionPercent: number;
  orgId: string;
}

interface LeadItem {
  id: string;
  name: string;
  phone: string;
  status: string;
  createdAt: string;
  project: { name: string };
}

interface BookingItem {
  id: string;
  bookingNumber: string;
  customerName: string;
  totalValue: string;
  status: string;
  createdAt: string;
  project: { name: string };
  unit: { unitNumber: string; tower: { name: string } };
}

interface AvailableUnit {
  id: string;
  unitNumber: string;
  floor: number;
  bhk: string | null;
  superArea: number | null;
  currentPrice: string;
  status: string;
  tower: { name: string; project: { id: string; name: string } };
}

interface DashboardData {
  partner: { id: string; name: string; companyName: string | null; commissionPercent: number };
  stats: {
    totalLeads: number;
    convertedLeads: number;
    conversionRate: number;
    totalBookingValue: number;
    commissionEarned: number;
    activeBookings: number;
  };
  leads: LeadItem[];
  bookings: BookingItem[];
  availableUnits: AvailableUnit[];
}

type TabKey = 'overview' | 'units' | 'leads' | 'register';

export default function BrokerPortalPage() {
  const [session, setSession] = useState<BrokerSession | null>(null);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [dashLoading, setDashLoading] = useState(false);

  // Lead registration form
  const [leadForm, setLeadForm] = useState({
    name: '',
    phone: '',
    email: '',
    projectId: '',
    remarks: '',
  });
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadSuccess, setLeadSuccess] = useState(false);

  const fetchDashboard = useCallback(async (partnerId: string) => {
    setDashLoading(true);
    try {
      const res = await fetch(`/api/portal/broker?partnerId=${partnerId}`);
      const json = await res.json();
      if (res.ok) setDashboard(json);
    } finally {
      setDashLoading(false);
    }
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await fetch('/api/portal/broker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail }),
      });
      const json = await res.json();
      if (!res.ok) {
        setLoginError(json.error || 'Login failed');
        return;
      }
      setSession(json);
      await fetchDashboard(json.id);
    } finally {
      setLoginLoading(false);
    }
  }

  function handleLogout() {
    setSession(null);
    setDashboard(null);
    setLoginEmail('');
    setActiveTab('overview');
  }

  async function handleLeadSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!session || !leadForm.name || !leadForm.phone || !leadForm.projectId) return;
    setLeadSubmitting(true);
    setLeadSuccess(false);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: leadForm.name,
          phone: leadForm.phone,
          email: leadForm.email || undefined,
          projectId: leadForm.projectId,
          source: 'BROKER',
          channelPartnerId: session.id,
          remarks: leadForm.remarks || undefined,
          createdById: session.id,
        }),
      });
      if (res.ok) {
        setLeadSuccess(true);
        setLeadForm({ name: '', phone: '', email: '', projectId: '', remarks: '' });
        await fetchDashboard(session.id);
      }
    } finally {
      setLeadSubmitting(false);
    }
  }

  // Login screen
  if (!session) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="w-full max-w-md">
          <div className="rounded-2xl border bg-white dark:bg-gray-900 p-8 shadow-lg">
            <div className="text-center mb-6">
              <div className="mx-auto h-14 w-14 rounded-xl bg-blue-600 flex items-center justify-center mb-4">
                <Building2 className="h-7 w-7 text-white" />
              </div>
              <h1 className="text-2xl font-bold">Broker Portal</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Sign in with your registered email
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="broker-email" className="block text-sm font-medium mb-1.5">
                  Email Address
                </label>
                <input
                  id="broker-email"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="broker@example.com"
                  className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              {loginError && (
                <p className="text-sm text-red-600 bg-red-50 dark:bg-red-950 rounded-lg px-3 py-2">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
              >
                <LogIn className="h-4 w-4" />
                {loginLoading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Dashboard
  const stats = dashboard?.stats;
  const projects = dashboard?.availableUnits
    ? [...new Map(dashboard.availableUnits.map((u) => [u.tower.project.id, u.tower.project])).values()]
    : [];

  const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'overview', label: 'Overview', icon: <TrendingUp className="h-4 w-4" /> },
    { key: 'units', label: 'Available Units', icon: <Home className="h-4 w-4" /> },
    { key: 'leads', label: 'My Leads', icon: <Users className="h-4 w-4" /> },
    { key: 'register', label: 'Register Lead', icon: <UserPlus className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">
            Welcome, {session.name}
          </h1>
          {session.companyName && (
            <p className="text-sm text-muted-foreground">{session.companyName}</p>
          )}
        </div>
        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-muted transition-colors self-start"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-lg bg-muted p-1">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-white dark:bg-gray-800 shadow-sm text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {dashLoading && (
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      )}

      {!dashLoading && dashboard && (
        <>
          {/* Overview Tab */}
          {activeTab === 'overview' && stats && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <SummaryCard
                  icon={<Users className="h-5 w-5 text-blue-600" />}
                  label="Total Leads"
                  value={String(stats.totalLeads)}
                  sub={`${stats.convertedLeads} converted (${stats.conversionRate}%)`}
                  accent="blue"
                />
                <SummaryCard
                  icon={<IndianRupee className="h-5 w-5 text-emerald-600" />}
                  label="Booking Value"
                  value={formatCompactINR(stats.totalBookingValue)}
                  sub={`${stats.activeBookings} active bookings`}
                  accent="emerald"
                />
                <SummaryCard
                  icon={<TrendingUp className="h-5 w-5 text-purple-600" />}
                  label="Commission Earned"
                  value={formatCompactINR(stats.commissionEarned)}
                  sub={`at ${dashboard.partner.commissionPercent}% rate`}
                  accent="purple"
                />
                <SummaryCard
                  icon={<Home className="h-5 w-5 text-amber-600" />}
                  label="Available Units"
                  value={String(dashboard.availableUnits.length)}
                  sub="across all projects"
                  accent="amber"
                />
              </div>

              {/* Recent bookings */}
              {dashboard.bookings.length > 0 && (
                <div className="rounded-xl border bg-white dark:bg-gray-900">
                  <div className="border-b px-5 py-3">
                    <h3 className="font-medium">Recent Bookings</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b bg-muted/50">
                          <th className="px-5 py-3 text-left font-medium">Booking #</th>
                          <th className="px-5 py-3 text-left font-medium">Customer</th>
                          <th className="px-5 py-3 text-left font-medium">Project</th>
                          <th className="px-5 py-3 text-left font-medium">Unit</th>
                          <th className="px-5 py-3 text-right font-medium">Value</th>
                          <th className="px-5 py-3 text-left font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dashboard.bookings.slice(0, 10).map((b) => (
                          <tr key={b.id} className="border-b last:border-0 hover:bg-muted/30">
                            <td className="px-5 py-3 font-mono text-xs">{b.bookingNumber}</td>
                            <td className="px-5 py-3">{b.customerName}</td>
                            <td className="px-5 py-3 text-muted-foreground">{b.project.name}</td>
                            <td className="px-5 py-3 text-muted-foreground">
                              {b.unit.tower.name} - {b.unit.unitNumber}
                            </td>
                            <td className="px-5 py-3 text-right font-medium tabular-nums">
                              {formatINR(Number(b.totalValue))}
                            </td>
                            <td className="px-5 py-3">
                              <StatusPill status={b.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Available Units Tab */}
          {activeTab === 'units' && (
            <div className="rounded-xl border bg-white dark:bg-gray-900">
              <div className="border-b px-5 py-3">
                <h3 className="font-medium">
                  Available Units ({dashboard.availableUnits.length})
                </h3>
              </div>
              {dashboard.availableUnits.length === 0 ? (
                <div className="py-16 text-center text-muted-foreground">
                  No available units at this time
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="px-5 py-3 text-left font-medium">Project</th>
                        <th className="px-5 py-3 text-left font-medium">Tower</th>
                        <th className="px-5 py-3 text-left font-medium">Unit</th>
                        <th className="px-5 py-3 text-left font-medium">Floor</th>
                        <th className="px-5 py-3 text-left font-medium">BHK</th>
                        <th className="px-5 py-3 text-right font-medium">Area (sq ft)</th>
                        <th className="px-5 py-3 text-right font-medium">Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboard.availableUnits.map((u) => (
                        <tr key={u.id} className="border-b last:border-0 hover:bg-muted/30">
                          <td className="px-5 py-3">{u.tower.project.name}</td>
                          <td className="px-5 py-3 text-muted-foreground">{u.tower.name}</td>
                          <td className="px-5 py-3 font-medium">{u.unitNumber}</td>
                          <td className="px-5 py-3 text-muted-foreground">{u.floor}</td>
                          <td className="px-5 py-3 text-muted-foreground">
                            {u.bhk?.replace(/_/g, ' ') ?? '-'}
                          </td>
                          <td className="px-5 py-3 text-right tabular-nums">
                            {u.superArea ?? '-'}
                          </td>
                          <td className="px-5 py-3 text-right font-medium tabular-nums">
                            {formatINR(Number(u.currentPrice))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Leads Tab */}
          {activeTab === 'leads' && (
            <div className="rounded-xl border bg-white dark:bg-gray-900">
              <div className="border-b px-5 py-3">
                <h3 className="font-medium">My Leads ({dashboard.leads.length})</h3>
              </div>
              {dashboard.leads.length === 0 ? (
                <div className="py-16 text-center text-muted-foreground">
                  No leads registered yet
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="px-5 py-3 text-left font-medium">Name</th>
                        <th className="px-5 py-3 text-left font-medium">Phone</th>
                        <th className="px-5 py-3 text-left font-medium">Project</th>
                        <th className="px-5 py-3 text-left font-medium">Status</th>
                        <th className="px-5 py-3 text-left font-medium">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboard.leads.map((l) => (
                        <tr key={l.id} className="border-b last:border-0 hover:bg-muted/30">
                          <td className="px-5 py-3 font-medium">{l.name}</td>
                          <td className="px-5 py-3 text-muted-foreground">{l.phone}</td>
                          <td className="px-5 py-3 text-muted-foreground">{l.project.name}</td>
                          <td className="px-5 py-3">
                            <StatusPill status={l.status} />
                          </td>
                          <td className="px-5 py-3 text-muted-foreground">
                            {new Date(l.createdAt).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Register Lead Tab */}
          {activeTab === 'register' && (
            <div className="max-w-lg">
              <div className="rounded-xl border bg-white dark:bg-gray-900 p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <UserPlus className="h-5 w-5 text-blue-600" />
                  Register New Lead
                </h3>

                {leadSuccess && (
                  <div className="mb-4 rounded-lg bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 p-3 text-sm text-emerald-700 dark:text-emerald-300">
                    Lead registered successfully!
                  </div>
                )}

                <form onSubmit={handleLeadSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="lead-name" className="block text-sm font-medium mb-1.5">
                      Customer Name *
                    </label>
                    <input
                      id="lead-name"
                      type="text"
                      required
                      value={leadForm.name}
                      onChange={(e) => setLeadForm((f) => ({ ...f, name: e.target.value }))}
                      className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="lead-phone" className="block text-sm font-medium mb-1.5">
                      Phone *
                    </label>
                    <input
                      id="lead-phone"
                      type="tel"
                      required
                      value={leadForm.phone}
                      onChange={(e) => setLeadForm((f) => ({ ...f, phone: e.target.value }))}
                      placeholder="+91"
                      className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="lead-email" className="block text-sm font-medium mb-1.5">
                      Email
                    </label>
                    <input
                      id="lead-email"
                      type="email"
                      value={leadForm.email}
                      onChange={(e) => setLeadForm((f) => ({ ...f, email: e.target.value }))}
                      className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="lead-project" className="block text-sm font-medium mb-1.5">
                      Project *
                    </label>
                    <select
                      id="lead-project"
                      required
                      value={leadForm.projectId}
                      onChange={(e) => setLeadForm((f) => ({ ...f, projectId: e.target.value }))}
                      className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    >
                      <option value="">Select project</option>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="lead-remarks" className="block text-sm font-medium mb-1.5">
                      Remarks
                    </label>
                    <textarea
                      id="lead-remarks"
                      rows={3}
                      value={leadForm.remarks}
                      onChange={(e) => setLeadForm((f) => ({ ...f, remarks: e.target.value }))}
                      className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={leadSubmitting}
                    className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
                  >
                    <Send className="h-4 w-4" />
                    {leadSubmitting ? 'Submitting...' : 'Submit Lead'}
                  </button>
                </form>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  sub,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
  accent: string;
}) {
  const accentBg: Record<string, string> = {
    blue: 'bg-blue-50 dark:bg-blue-950/40',
    emerald: 'bg-emerald-50 dark:bg-emerald-950/40',
    purple: 'bg-purple-50 dark:bg-purple-950/40',
    amber: 'bg-amber-50 dark:bg-amber-950/40',
  };

  return (
    <div className={`rounded-xl border p-5 ${accentBg[accent] ?? 'bg-card'}`}>
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-sm text-muted-foreground">{label}</span>
      </div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground mt-1">{sub}</p>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const colors: Record<string, string> = {
    NEW: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
    CONTACTED: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300',
    CONVERTED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
    LOST: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
    INITIATED: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
    TOKEN_PAID: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300',
    REGISTERED: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
    CANCELLED: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
  };

  const fallback = 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400';

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[status] ?? fallback}`}
    >
      {status.replace(/_/g, ' ')}
    </span>
  );
}
