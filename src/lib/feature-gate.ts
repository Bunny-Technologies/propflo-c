export type Feature =
  | 'sales_crm' | 'bookings' | 'site_visits' | 'channel_partners'
  | 'leasing' | 'tenants' | 'leases' | 'lease_invoices'
  | 'construction' | 'tasks' | 'dpr' | 'contractors' | 'ra_bills' | 'gantt'
  | 'procurement' | 'requisitions' | 'rfq' | 'rate_contracts'
  | 'store' | 'grn' | 'inventory'
  | 'community_full' | 'daily_help' | 'patrol' | 'amenity_booking'
  | 'discussions' | 'marketplace' | 'polls_advanced'
  | 'billing_full' | 'billing_itemized'
  | 'facilities_full' | 'sla_tracking' | 'kanban'
  | 'finance_full' | 'project_pnl' | 'cost_tracking' | 'gst_returns'
  | 'cashflow' | 'aging_reports' | 'report_builder' | 'scheduled_reports'
  | 'hr_payroll' | 'salary_slips'
  | 'handover' | 'possession_letters'
  | 'sms' | 'whatsapp' | 'push_notifications'
  | 'excel_export' | 'tally_export' | 'pdf_generation'
  | 'white_label' | 'custom_domain'
  | 'broker_portal' | 'customer_portal'
  | 'photo_timeline' | 'predictive_maintenance' | 'revenue_leakage'
  | 'comparative_analytics' | 'energy_dashboard'
  | 'api_access' | 'sso' | 'ai_assistant'
  | 'unlimited_users' | 'unlimited_projects' | 'unlimited_units';

const GROWTH_FEATURES: Feature[] = [
  'sales_crm', 'bookings', 'site_visits', 'channel_partners',
  'community_full', 'daily_help', 'patrol', 'amenity_booking',
  'polls_advanced', 'billing_full',
  'facilities_full', 'sla_tracking',
];

const PROFESSIONAL_FEATURES: Feature[] = [
  ...GROWTH_FEATURES,
  'leasing', 'tenants', 'leases', 'lease_invoices',
  'construction', 'tasks', 'dpr', 'contractors', 'ra_bills', 'gantt',
  'procurement', 'requisitions', 'rfq', 'rate_contracts',
  'store', 'grn', 'inventory',
  'discussions', 'marketplace',
  'billing_itemized', 'kanban',
  'finance_full', 'project_pnl', 'cost_tracking', 'gst_returns',
  'cashflow', 'aging_reports', 'report_builder', 'scheduled_reports',
  'hr_payroll', 'salary_slips',
  'handover', 'possession_letters',
  'sms', 'whatsapp', 'push_notifications',
  'excel_export', 'tally_export', 'pdf_generation',
  'white_label',
  'broker_portal', 'customer_portal',
  'photo_timeline', 'predictive_maintenance', 'revenue_leakage',
  'comparative_analytics', 'energy_dashboard',
];

const PLAN_FEATURES: Record<string, Feature[]> = {
  STARTER: [],
  GROWTH: GROWTH_FEATURES,
  PROFESSIONAL: PROFESSIONAL_FEATURES,
  ENTERPRISE: PROFESSIONAL_FEATURES,
};

export function hasFeature(plan: string, feature: Feature): boolean {
  if (plan === 'ENTERPRISE') return true;
  return PLAN_FEATURES[plan]?.includes(feature) ?? false;
}

export function getMinimumPlan(feature: Feature): string {
  if (GROWTH_FEATURES.includes(feature)) return 'Growth';
  if (PROFESSIONAL_FEATURES.includes(feature)) return 'Professional';
  return 'Enterprise';
}

export function getPlanLimits(plan: string): {
  maxProjects: number;
  maxUnits: number;
  maxUsers: number;
  maxLeads: number;
} {
  switch (plan) {
    case 'STARTER':
      return { maxProjects: 1, maxUnits: 50, maxUsers: 5, maxLeads: 100 };
    case 'GROWTH':
      return { maxProjects: 3, maxUnits: 500, maxUsers: 25, maxLeads: -1 };
    case 'PROFESSIONAL':
      return { maxProjects: -1, maxUnits: -1, maxUsers: 100, maxLeads: -1 };
    case 'ENTERPRISE':
      return { maxProjects: -1, maxUnits: -1, maxUsers: -1, maxLeads: -1 };
    default:
      return { maxProjects: 1, maxUnits: 50, maxUsers: 5, maxLeads: 100 };
  }
}

/** Returns per-unit monthly price in paise */
export function getPlanPrice(plan: string): number {
  switch (plan) {
    case 'STARTER':
      return 0;
    case 'GROWTH':
      return 1500;
    case 'PROFESSIONAL':
      return 3500;
    default:
      return 0;
  }
}
