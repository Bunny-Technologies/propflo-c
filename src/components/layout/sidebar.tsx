'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useSidebarStore } from '@/stores/sidebar-store';
import { useProjectStore } from '@/stores/project-store';
import { useAuthStore } from '@/stores/auth-store';
import { usePlanInfo } from '@/hooks/use-feature';
import { hasFeature, type Feature } from '@/lib/feature-gate';
import {
  LayoutDashboard, Scale, Ruler, HardHat, ShoppingCart, Warehouse,
  Building2, HandCoins, Banknote, KeyRound, Users, Eye, Bell,
  BarChart3, Wrench, Shield, Zap, UserCog, Settings, ChevronLeft,
  ChevronRight, ChevronDown, ClipboardList, Truck, FileText, Ticket, Package,
  Home, Calendar, Vote, MessageSquare, Receipt, CreditCard, AlertTriangle,
  Briefcase, Clock, Wallet, Building, TrendingUp, Globe, Gauge,
  Camera, ShieldAlert, Store, Phone, Megaphone, Car, FileSpreadsheet,
  Columns3, Activity, FileClock, Fuel, PieChart, Calculator, BookOpen,
  FileBarChart, Table2, Lock, Droplets, LucideIcon,
} from 'lucide-react';

type NavItem = { label: string; href: string; icon: LucideIcon };
type SubCategory = { key: string; label: string; feature?: Feature; items: NavItem[] };
type MegaCategory = {
  key: string;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  colorClass: string;
  bgClass: string;
  darkBgClass: string;
  subcategories: SubCategory[];
};

const CRM_CATEGORY: MegaCategory = {
  key: 'crm',
  label: 'CRM — Customer & Leasing',
  shortLabel: 'CRM',
  icon: Users,
  colorClass: 'text-[var(--crm)]',
  bgClass: 'bg-blue-50',
  darkBgClass: 'dark:bg-blue-950/30',
  subcategories: [
    {
      key: 'sales',
      label: 'Sales Pipeline',
      items: [
        { label: 'Units', href: '/sales/units', icon: Building2 },
        { label: 'Leads', href: '/sales/leads', icon: Users },
        { label: 'Site Visits', href: '/sales/site-visits', icon: Eye },
        { label: 'Bookings', href: '/sales/bookings', icon: Ticket },
        { label: 'Channel Partners', href: '/sales/channel-partners', icon: HandCoins },
      ],
    },
    {
      key: 'leasing',
      label: 'Leasing',
      feature: 'leasing',
      items: [
        { label: 'Available Spaces', href: '/leasing/units', icon: Building },
        { label: 'Tenants', href: '/leasing/tenants', icon: Users },
        { label: 'Leases', href: '/leasing/leases', icon: FileText },
        { label: 'Invoices', href: '/leasing/invoices', icon: Receipt },
        { label: 'Occupancy', href: '/leasing/occupancy', icon: PieChart },
      ],
    },
    {
      key: 'community',
      label: 'Community',
      items: [
        { label: 'Residents', href: '/community/residents', icon: Home },
        { label: 'Visitors', href: '/community/visitors', icon: Eye },
        { label: 'Notices', href: '/community/notices', icon: Bell },
        { label: 'Polls & Voting', href: '/community/polls', icon: Vote },
        { label: 'Events', href: '/community/events', icon: Calendar },
        { label: 'Discussions', href: '/community/discussions', icon: MessageSquare },
        { label: 'Marketplace', href: '/community/marketplace', icon: Store },
        { label: 'Intercom', href: '/community/intercom', icon: Phone },
        { label: 'Chat', href: '/community/chat', icon: Megaphone },
      ],
    },
  ],
};

const ERP_CATEGORY: MegaCategory = {
  key: 'erp',
  label: 'ERP — Operations & Finance',
  shortLabel: 'ERP',
  icon: HardHat,
  colorClass: 'text-[var(--erp)]',
  bgClass: 'bg-purple-50',
  darkBgClass: 'dark:bg-purple-950/30',
  subcategories: [
    {
      key: 'legal',
      label: 'Legal & Land',
      items: [
        { label: 'Land Parcels', href: '/legal/land-parcels', icon: Globe },
        { label: 'Approvals & NOCs', href: '/legal/approvals', icon: ClipboardList },
        { label: 'Documents', href: '/legal/documents', icon: FileText },
        { label: 'Compliance', href: '/legal/compliance', icon: Shield },
      ],
    },
    {
      key: 'design',
      label: 'Design & Planning',
      items: [
        { label: 'Project Hierarchy', href: '/design/hierarchy', icon: Building2 },
        { label: 'Drawings', href: '/design/drawings', icon: Ruler },
        { label: 'BOQ', href: '/design/boq', icon: ClipboardList },
        { label: 'Area Statements', href: '/design/areas', icon: Gauge },
      ],
    },
    {
      key: 'construction',
      label: 'Construction',
      feature: 'construction',
      items: [
        { label: 'Work Packages', href: '/construction/tasks', icon: ClipboardList },
        { label: 'Gantt Chart', href: '/construction/gantt', icon: BarChart3 },
        { label: 'Daily Progress', href: '/construction/dpr', icon: Calendar },
        { label: 'Photo Timeline', href: '/construction/photo-timeline', icon: Camera },
        { label: 'Contractors', href: '/construction/contractors', icon: Briefcase },
        { label: 'Running Account Bills', href: '/construction/ra-bills', icon: Receipt },
        { label: 'Quality Checks', href: '/construction/quality', icon: Shield },
        { label: 'Safety', href: '/construction/safety', icon: AlertTriangle },
      ],
    },
    {
      key: 'procurement',
      label: 'Procurement',
      feature: 'procurement',
      items: [
        { label: 'Materials', href: '/procurement/materials', icon: Package },
        { label: 'Requisitions', href: '/procurement/requisitions', icon: ClipboardList },
        { label: 'Purchase Orders', href: '/procurement/purchase-orders', icon: ShoppingCart },
        { label: 'Vendors', href: '/procurement/vendors', icon: Truck },
        { label: 'RFQ & Comparison', href: '/procurement/rfq', icon: FileSpreadsheet },
        { label: 'Rate Contracts', href: '/procurement/rate-contracts', icon: FileText },
        { label: 'Debit/Credit Notes', href: '/procurement/debit-credit-notes', icon: CreditCard },
      ],
    },
    {
      key: 'store',
      label: 'Store & Inventory',
      feature: 'store',
      items: [
        { label: 'Goods Received', href: '/store/grn', icon: Package },
        { label: 'Stock Register', href: '/store/inventory', icon: Warehouse },
        { label: 'Material Issues', href: '/store/issues', icon: Truck },
      ],
    },
    {
      key: 'finance',
      label: 'Finance',
      feature: 'finance_full',
      items: [
        { label: 'Collections', href: '/finance/collections', icon: Wallet },
        { label: 'Project P&L', href: '/finance/project-pnl', icon: PieChart },
        { label: 'Cost Tracking', href: '/finance/cost-tracking', icon: FileBarChart },
        { label: 'Vendor Payments', href: '/finance/vendor-payments', icon: CreditCard },
        { label: 'Budget', href: '/finance/budget', icon: BarChart3 },
        { label: 'Cash Flow Forecast', href: '/finance/cashflow', icon: TrendingUp },
        { label: 'Aging Reports', href: '/finance/aging', icon: Clock },
        { label: 'GST Returns', href: '/finance/gst', icon: Calculator },
        { label: 'Tax & TDS', href: '/finance/tax', icon: Receipt },
        { label: 'RERA Escrow', href: '/finance/escrow', icon: Shield },
        { label: 'CAM Budget', href: '/finance/cam-budget', icon: Calculator },
        { label: 'CAM Reconciliation', href: '/finance/cam-reconciliation', icon: FileBarChart },
        { label: 'Collection Efficiency', href: '/finance/collection-efficiency', icon: TrendingUp },
      ],
    },
    {
      key: 'hr',
      label: 'HR & Payroll',
      feature: 'hr_payroll',
      items: [
        { label: 'Employees', href: '/hr/employees', icon: Users },
        { label: 'Attendance', href: '/hr/attendance', icon: Clock },
        { label: 'Payroll', href: '/hr/payroll', icon: Banknote },
        { label: 'Leave Management', href: '/hr/leaves', icon: Calendar },
      ],
    },
    {
      key: 'handover',
      label: 'Handover',
      feature: 'handover',
      items: [
        { label: 'Inspection Checklists', href: '/handover/checklists', icon: ClipboardList },
        { label: 'Snag Register', href: '/handover/snags', icon: AlertTriangle },
        { label: 'Possession Letters', href: '/handover/possession', icon: KeyRound },
      ],
    },
  ],
};

const FMS_CATEGORY: MegaCategory = {
  key: 'fms',
  label: 'FMS — Building Operations',
  shortLabel: 'FMS',
  icon: Building2,
  colorClass: 'text-[var(--fms)]',
  bgClass: 'bg-teal-50',
  darkBgClass: 'dark:bg-teal-950/30',
  subcategories: [
    {
      key: 'billing',
      label: 'Billing',
      items: [
        { label: 'Maintenance Bills', href: '/billing/maintenance-bills', icon: Receipt },
        { label: 'Payments', href: '/billing/payments', icon: CreditCard },
        { label: 'Defaulters', href: '/billing/defaulters', icon: AlertTriangle },
      ],
    },
    {
      key: 'facilities',
      label: 'Facilities',
      items: [
        { label: 'Helpdesk', href: '/facilities/helpdesk', icon: Ticket },
        { label: 'Kanban Board', href: '/facilities/helpdesk/board', icon: Columns3 },
        { label: 'My Tickets', href: '/facilities/my-tickets', icon: ClipboardList },
        { label: 'Amenity Booking', href: '/facilities/amenity-booking', icon: Calendar },
        { label: 'Assets & AMC', href: '/facilities/assets', icon: Wrench },
        { label: 'Maintenance Schedule', href: '/facilities/maintenance-schedule', icon: Calendar },
        { label: 'Housekeeping', href: '/facilities/housekeeping', icon: ClipboardList },
        { label: 'Gardening', href: '/facilities/gardening', icon: Activity },
        { label: 'Waste Management', href: '/facilities/waste', icon: Truck },
      ],
    },
    {
      key: 'security',
      label: 'Security',
      items: [
        { label: 'Visitor Log', href: '/community/visitors', icon: Eye },
        { label: 'Daily Help Staff', href: '/community/daily-help', icon: Users },
        { label: 'Guard Patrol', href: '/guard/patrol', icon: Shield },
        { label: 'Parking', href: '/community/parking', icon: Car },
        { label: 'SOS Emergency', href: '/guard/sos', icon: ShieldAlert },
      ],
    },
    {
      key: 'utilities',
      label: 'Utilities',
      items: [
        { label: 'Meter Readings', href: '/utilities/meters', icon: Zap },
        { label: 'Tenant Meters', href: '/utilities/tenant-meters', icon: Gauge },
        { label: 'DG & Generator', href: '/utilities/dg', icon: Fuel },
        { label: 'Water', href: '/utilities/water', icon: Droplets },
        { label: 'Energy Dashboard', href: '/utilities/energy', icon: Activity },
      ],
    },
  ],
};

const MEGA_CATEGORIES = [CRM_CATEGORY, ERP_CATEGORY, FMS_CATEGORY];

const DASHBOARD_ITEM: NavItem = { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard };

const ANALYTICS_ITEMS: SubCategory = {
  key: 'analytics',
  label: 'Analytics & Reports',
  items: [
    { label: 'Comparative Analytics', href: '/analytics/compare', icon: BarChart3 },
    { label: 'Report Builder', href: '/reports/builder', icon: Table2 },
    { label: 'Saved Reports', href: '/reports/saved', icon: BookOpen },
  ],
};

const SETTINGS_ITEMS: SubCategory = {
  key: 'settings',
  label: 'Settings',
  items: [
    { label: 'Profile', href: '/settings/profile', icon: UserCog },
    { label: 'Organization', href: '/settings/organization', icon: Building2 },
    { label: 'Users & Roles', href: '/settings/users', icon: Users },
    { label: 'Subscription & Billing', href: '/settings/billing', icon: CreditCard },
    { label: 'CAM Components', href: '/settings/cam-components', icon: FileBarChart },
    { label: 'Audit Trail', href: '/settings/audit-log', icon: FileClock },
    { label: 'Document Expiry', href: '/settings/document-expiry', icon: AlertTriangle },
    { label: 'Scheduled Reports', href: '/settings/reports', icon: Calendar },
  ],
};

const ADMIN_ITEMS: SubCategory = {
  key: 'admin',
  label: 'Platform Admin',
  items: [
    { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Organizations', href: '/admin/organizations', icon: Building2 },
    { label: 'Licenses', href: '/admin/licenses', icon: KeyRound },
  ],
};

type ProjectType = 'RESIDENTIAL' | 'COMMERCIAL';
type UserRole = string;

function getVisibleSubcategories(
  category: MegaCategory,
  projectType: ProjectType | null,
  userRole: UserRole | null,
): SubCategory[] {
  return category.subcategories.filter((sub) => {
    if (category.key === 'crm') {
      if (projectType === 'RESIDENTIAL' && sub.key === 'leasing') return false;
      if (projectType === 'COMMERCIAL' && sub.key === 'sales') return false;
    }

    if (!userRole) return true;

    switch (userRole) {
      case 'SALES_EXEC':
      case 'SALES_HEAD':
        return category.key === 'crm' && (sub.key === 'sales' || sub.key === 'leasing');
      case 'SITE_ENGINEER':
        return category.key === 'erp' && (sub.key === 'construction' || sub.key === 'procurement');
      case 'FINANCE_MANAGER':
      case 'FINANCE_EXEC':
        return category.key === 'erp' && sub.key === 'finance';
      case 'COMMUNITY_MANAGER':
        return (category.key === 'crm' && sub.key === 'community') ||
               (category.key === 'fms' && sub.key === 'billing');
      case 'FACILITY_MANAGER':
        return category.key === 'fms';
      case 'SECURITY_GUARD':
        return category.key === 'fms' && sub.key === 'security';
      case 'TECHNICIAN':
        return category.key === 'fms' && sub.key === 'facilities';
      default:
        return true;
    }
  });
}

function isRoleRestricted(role: string | null): boolean {
  if (!role) return false;
  return ['SALES_EXEC', 'SALES_HEAD', 'SITE_ENGINEER', 'FINANCE_MANAGER', 'FINANCE_EXEC',
    'COMMUNITY_MANAGER', 'FACILITY_MANAGER', 'SECURITY_GUARD', 'TECHNICIAN'].includes(role);
}

export function Sidebar() {
  const pathname = usePathname();
  const collapsed = useSidebarStore((s) => s.collapsed);
  const toggle = useSidebarStore((s) => s.toggle);
  const currentProject = useProjectStore((s) => s.currentProject);
  const { plan } = usePlanInfo();
  const userRole = useAuthStore((s) => s.user?.role ?? null);

  const [expandedSubs, setExpandedSubs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const defaults: Record<string, boolean> = {};
    for (const cat of MEGA_CATEGORIES) {
      const subs = getVisibleSubcategories(cat, currentProject?.type ?? null, userRole);
      if (subs.length > 0) defaults[`${cat.key}:${subs[0].key}`] = true;
    }
    setExpandedSubs((prev) => {
      const hasAny = Object.values(prev).some(Boolean);
      return hasAny ? prev : defaults;
    });
  }, [currentProject?.type, userRole]);

  const toggleSub = useCallback((key: string) => {
    setExpandedSubs((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const projectType = currentProject?.type ?? null;
  const restricted = isRoleRestricted(userRole);

  const renderNavItem = (item: NavItem, locked: boolean) => {
    const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        className={cn(
          'mx-1 flex items-center gap-2.5 rounded-md px-3 py-1.5 text-[13px] transition-colors',
          isActive
            ? 'border-l-[3px] border-[var(--crm)] bg-blue-50 text-[var(--crm)] font-medium dark:bg-blue-950/40 dark:text-blue-300'
            : 'text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-slate-800',
          collapsed && 'justify-center px-0 mx-0'
        )}
        title={collapsed ? item.label : undefined}
      >
        <Icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-[var(--crm)]' : 'text-gray-400 dark:text-gray-500')} />
        {!collapsed && (
          <>
            <span className="truncate">{item.label}</span>
            {locked && <Lock className="ml-auto h-3 w-3 shrink-0 text-gray-300" />}
          </>
        )}
      </Link>
    );
  };

  const renderSubCategory = (cat: MegaCategory, sub: SubCategory) => {
    const key = `${cat.key}:${sub.key}`;
    const isExpanded = expandedSubs[key] ?? false;
    const locked = sub.feature ? !hasFeature(plan, sub.feature) : false;

    if (collapsed) {
      return sub.items.map((item) => renderNavItem(item, locked));
    }

    return (
      <div key={key} className="mb-0.5">
        <button
          onClick={() => toggleSub(key)}
          className="flex w-full items-center gap-2 px-4 py-1.5 text-[12px] font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
        >
          <ChevronDown className={cn('h-3 w-3 shrink-0 transition-transform duration-200', !isExpanded && '-rotate-90')} />
          <span className="uppercase tracking-wider">{sub.label}</span>
          {locked && <Lock className="ml-auto h-2.5 w-2.5 text-gray-300" />}
        </button>
        {isExpanded && (
          <div className="ml-2 space-y-0.5">
            {sub.items.map((item) => renderNavItem(item, locked))}
          </div>
        )}
      </div>
    );
  };

  const renderMegaCategory = (cat: MegaCategory) => {
    const subs = getVisibleSubcategories(cat, projectType, userRole);
    if (subs.length === 0) return null;
    const CatIcon = cat.icon;

    if (collapsed) {
      return (
        <div key={cat.key} className="mb-1">
          <div className={cn('mx-1 flex items-center justify-center py-2', cat.colorClass)} title={cat.shortLabel}>
            <CatIcon className="h-5 w-5" />
          </div>
          {subs.flatMap((sub) => sub.items.map((item) => renderNavItem(item, false)))}
        </div>
      );
    }

    return (
      <div key={cat.key} className="mb-1">
        <div className={cn('mx-2 mt-2 mb-1 flex items-center gap-2 rounded-md px-3 py-2', cat.bgClass, cat.darkBgClass)}>
          <CatIcon className={cn('h-4 w-4 shrink-0', cat.colorClass)} />
          <span className={cn('text-[12px] font-semibold uppercase tracking-wider', cat.colorClass)}>
            {cat.label}
          </span>
        </div>
        {subs.map((sub) => renderSubCategory(cat, sub))}
      </div>
    );
  };

  const renderSystemSection = (sub: SubCategory, show: boolean) => {
    if (!show) return null;
    const key = `sys:${sub.key}`;
    const isExpanded = expandedSubs[key] ?? false;

    if (collapsed) {
      return sub.items.map((item) => renderNavItem(item, false));
    }

    return (
      <div key={key} className="mb-1">
        <button
          onClick={() => toggleSub(key)}
          className="flex w-full items-center gap-2 px-4 py-2 text-[11px] font-medium uppercase tracking-wider text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
        >
          <ChevronDown className={cn('h-3 w-3 shrink-0 transition-transform duration-200', !isExpanded && '-rotate-90')} />
          <span>{sub.label}</span>
        </button>
        {isExpanded && (
          <div className="space-y-0.5">
            {sub.items.map((item) => renderNavItem(item, false))}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 flex h-screen flex-col border-r bg-white transition-[width] duration-200 ease-in-out dark:bg-slate-900',
        collapsed ? 'w-[68px]' : 'w-[280px]'
      )}
    >
      <div className={cn('flex h-14 items-center border-b px-4', collapsed && 'justify-center')}>
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-indigo-600 shadow-sm">
            <svg width="20" height="20" viewBox="0 0 32 32" fill="none"><rect x="6" y="23" width="20" height="2.5" rx="1" fill="rgba(255,255,255,0.5)"/><rect x="8" y="12" width="4" height="11" rx="1" fill="white"/><rect x="14" y="8" width="4" height="15" rx="1" fill="white"/><rect x="20" y="14" width="4" height="9" rx="1" fill="white" opacity="0.8"/></svg>
          </div>
          {!collapsed && (
            <span className="text-xl font-bold text-slate-900 dark:text-white font-serif tracking-tight">
              neev
            </span>
          )}
        </Link>
      </div>

      {currentProject && !collapsed && (
        <div className="border-b px-4 py-2.5">
          <p className="truncate text-sm font-medium text-gray-800 dark:text-gray-200">{currentProject.name}</p>
          <span className={cn(
            'mt-0.5 inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium',
            currentProject.type === 'RESIDENTIAL'
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
              : 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
          )}>
            {currentProject.type === 'RESIDENTIAL' ? 'RES' : 'COM'}
          </span>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto py-1 scrollbar-thin">
        {/* Dashboard — always visible */}
        <div className="mb-1 mt-1">
          {renderNavItem(DASHBOARD_ITEM, false)}
        </div>

        <div className="mx-3 my-1 border-t border-gray-100 dark:border-slate-700" />

        {/* Mega categories */}
        {MEGA_CATEGORIES.map(renderMegaCategory)}

        <div className="mx-3 my-1 border-t border-gray-100 dark:border-slate-700" />

        {/* Analytics & Reports */}
        {!restricted && renderSystemSection(ANALYTICS_ITEMS, true)}

        {/* Settings */}
        {renderSystemSection(SETTINGS_ITEMS, true)}

        {/* Platform Admin */}
        {userRole === 'SUPER_ADMIN' && renderSystemSection(ADMIN_ITEMS, true)}
      </nav>

      <button
        onClick={toggle}
        className="flex h-11 items-center justify-center border-t text-gray-400 transition-colors hover:text-gray-600 dark:hover:text-gray-200"
      >
        {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      </button>
    </aside>
  );
}
