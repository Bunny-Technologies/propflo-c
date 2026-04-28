import { test, expect, type Page } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BASE_URL = process.env.RUNBOOK_BASE_URL ?? 'https://app.neev.city';
const DEMO_EMAIL = process.env.RUNBOOK_EMAIL ?? 'atul.ruia@phoenixmalls.com';
const DEMO_PASSWORD = process.env.RUNBOOK_PASSWORD ?? 'Phoenix@2026';

const OUT_DIR = 'artifacts/runbook/screenshots';
const RUNBOOK_PATH = 'artifacts/runbook/CLIENT_RUNBOOK.md';

type ModuleShot = {
  section: string;
  title: string;
  path: string;
  filename: string;
  waitMs?: number;
};

const SHOTS: ModuleShot[] = [
  { section: 'Platform', title: 'Login', path: '/login', filename: '00-login.png', waitMs: 1500 },
  { section: 'Platform', title: 'Dashboard', path: '/dashboard', filename: '01-dashboard.png', waitMs: 2500 },
  { section: 'Platform', title: 'API Docs', path: '/api-docs', filename: '02-api-docs.png', waitMs: 2500 },

  { section: 'CRM - Sales', title: 'Units', path: '/sales/units', filename: '10-sales-units.png' },
  { section: 'CRM - Sales', title: 'Leads', path: '/sales/leads', filename: '11-sales-leads.png' },
  { section: 'CRM - Sales', title: 'Bookings', path: '/sales/bookings', filename: '12-sales-bookings.png' },
  { section: 'CRM - Sales', title: 'Channel Partners', path: '/sales/channel-partners', filename: '13-sales-channel-partners.png' },

  { section: 'CRM - Leasing', title: 'Tenants', path: '/leasing/tenants', filename: '20-leasing-tenants.png' },
  { section: 'CRM - Leasing', title: 'Leases', path: '/leasing/leases', filename: '21-leasing-leases.png' },
  { section: 'CRM - Leasing', title: 'Invoices', path: '/leasing/invoices', filename: '22-leasing-invoices.png' },
  { section: 'CRM - Leasing', title: 'Occupancy', path: '/leasing/occupancy', filename: '23-leasing-occupancy.png' },

  { section: 'CRM - Community', title: 'Residents', path: '/community/residents', filename: '30-community-residents.png' },
  { section: 'CRM - Community', title: 'Visitors', path: '/community/visitors', filename: '31-community-visitors.png' },
  { section: 'CRM - Community', title: 'Notices', path: '/community/notices', filename: '32-community-notices.png' },
  { section: 'CRM - Community', title: 'Events', path: '/community/events', filename: '33-community-events.png' },

  { section: 'ERP - Legal', title: 'Land Parcels', path: '/legal/land-parcels', filename: '40-legal-land-parcels.png' },
  { section: 'ERP - Legal', title: 'Approvals', path: '/legal/approvals', filename: '41-legal-approvals.png' },
  { section: 'ERP - Legal', title: 'Documents', path: '/legal/documents', filename: '42-legal-documents.png' },
  { section: 'ERP - Legal', title: 'Compliance', path: '/legal/compliance', filename: '43-legal-compliance.png' },

  { section: 'ERP - Design', title: 'Hierarchy', path: '/design/hierarchy', filename: '50-design-hierarchy.png' },
  { section: 'ERP - Design', title: 'Drawings', path: '/design/drawings', filename: '51-design-drawings.png' },
  { section: 'ERP - Design', title: 'BOQ', path: '/design/boq', filename: '52-design-boq.png' },
  { section: 'ERP - Design', title: 'Areas', path: '/design/areas', filename: '53-design-areas.png' },

  { section: 'ERP - Construction', title: 'Tasks', path: '/construction/tasks', filename: '60-construction-tasks.png' },
  { section: 'ERP - Construction', title: 'DPR', path: '/construction/dpr', filename: '61-construction-dpr.png' },
  { section: 'ERP - Construction', title: 'RA Bills', path: '/construction/ra-bills', filename: '62-construction-ra-bills.png' },
  { section: 'ERP - Construction', title: 'Quality', path: '/construction/quality', filename: '63-construction-quality.png' },
  { section: 'ERP - Construction', title: 'Safety', path: '/construction/safety', filename: '64-construction-safety.png' },

  { section: 'ERP - Procurement', title: 'Vendors', path: '/procurement/vendors', filename: '70-procurement-vendors.png' },
  { section: 'ERP - Procurement', title: 'Purchase Orders', path: '/procurement/purchase-orders', filename: '71-procurement-purchase-orders.png' },
  { section: 'ERP - Procurement', title: 'RFQ', path: '/procurement/rfq', filename: '72-procurement-rfq.png' },
  { section: 'ERP - Procurement', title: 'Rate Contracts', path: '/procurement/rate-contracts', filename: '73-procurement-rate-contracts.png' },

  { section: 'ERP - Store', title: 'Inventory', path: '/store/inventory', filename: '80-store-inventory.png' },
  { section: 'ERP - Store', title: 'GRN', path: '/store/grn', filename: '81-store-grn.png' },
  { section: 'ERP - Store', title: 'Issues', path: '/store/issues', filename: '82-store-issues.png' },

  { section: 'ERP - Finance', title: 'Collections', path: '/finance/collections', filename: '90-finance-collections.png' },
  { section: 'ERP - Finance', title: 'Aging', path: '/finance/aging', filename: '91-finance-aging.png' },
  { section: 'ERP - Finance', title: 'Cashflow', path: '/finance/cashflow', filename: '92-finance-cashflow.png' },
  { section: 'ERP - Finance', title: 'Project P&L', path: '/finance/project-pnl', filename: '93-finance-project-pnl.png' },

  { section: 'ERP - HR', title: 'Employees', path: '/hr/employees', filename: '100-hr-employees.png' },
  { section: 'ERP - HR', title: 'Attendance', path: '/hr/attendance', filename: '101-hr-attendance.png' },
  { section: 'ERP - HR', title: 'Payroll', path: '/hr/payroll', filename: '102-hr-payroll.png' },

  { section: 'ERP - Handover', title: 'Checklists', path: '/handover/checklists', filename: '110-handover-checklists.png' },
  { section: 'ERP - Handover', title: 'Snags', path: '/handover/snags', filename: '111-handover-snags.png' },
  { section: 'ERP - Handover', title: 'Possession', path: '/handover/possession', filename: '112-handover-possession.png' },

  { section: 'FMS - Billing', title: 'Maintenance Bills', path: '/billing/maintenance-bills', filename: '120-billing-maintenance-bills.png' },
  { section: 'FMS - Billing', title: 'Payments', path: '/billing/payments', filename: '121-billing-payments.png' },
  { section: 'FMS - Billing', title: 'Defaulters', path: '/billing/defaulters', filename: '122-billing-defaulters.png' },

  { section: 'FMS - Facilities', title: 'Helpdesk', path: '/facilities/helpdesk', filename: '130-facilities-helpdesk.png' },
  { section: 'FMS - Facilities', title: 'Assets', path: '/facilities/assets', filename: '131-facilities-assets.png' },
  { section: 'FMS - Facilities', title: 'Maintenance Schedule', path: '/facilities/maintenance-schedule', filename: '132-facilities-maintenance-schedule.png' },

  { section: 'FMS - Security', title: 'Patrol', path: '/guard/patrol', filename: '140-security-patrol.png' },
  { section: 'FMS - Security', title: 'Staff', path: '/guard/staff', filename: '141-security-staff.png' },
  { section: 'FMS - Security', title: 'SOS', path: '/guard/sos', filename: '142-security-sos.png' },

  { section: 'FMS - Utilities', title: 'Meters', path: '/utilities/meters', filename: '150-utilities-meters.png' },
  { section: 'FMS - Utilities', title: 'Tenant Meters', path: '/utilities/tenant-meters', filename: '151-utilities-tenant-meters.png' },
  { section: 'FMS - Utilities', title: 'Energy', path: '/utilities/energy', filename: '152-utilities-energy.png' },
  { section: 'FMS - Utilities', title: 'Solar', path: '/utilities/solar', filename: '153-utilities-solar.png' },

  { section: 'Analytics & Admin', title: 'Compare Analytics', path: '/analytics/compare', filename: '160-analytics-compare.png' },
  { section: 'Analytics & Admin', title: 'Report Builder', path: '/reports/builder', filename: '161-reports-builder.png' },
  { section: 'Analytics & Admin', title: 'Audit Log', path: '/settings/audit-log', filename: '162-settings-audit-log.png' },
  { section: 'Analytics & Admin', title: 'Users & Roles', path: '/settings/users', filename: '163-settings-users.png' },
  { section: 'Analytics & Admin', title: 'Admin Dashboard', path: '/admin/dashboard', filename: '164-admin-dashboard.png' },
];

async function login(page: Page): Promise<void> {
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);
  await page.getByLabel('Email address').fill(DEMO_EMAIL);
  await page.getByLabel('Password').fill(DEMO_PASSWORD);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL('**/dashboard', { timeout: 30000 });
  await page.waitForTimeout(1800);
}

async function capture(page: Page, shot: ModuleShot): Promise<void> {
  await page.goto(`${BASE_URL}${shot.path}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(shot.waitMs ?? 2200);
  await page.waitForSelector('.animate-spin', { state: 'detached', timeout: 7000 }).catch(() => undefined);
  await page.screenshot({
    path: join(OUT_DIR, shot.filename),
    fullPage: true,
    type: 'png',
  });
}

function generateRunbook(shots: ModuleShot[]): string {
  const lines: string[] = [];
  lines.push('# Neev Client Runbook (Auto-Generated)');
  lines.push('');
  lines.push(`- Base URL: ${BASE_URL}`);
  lines.push(`- Captured on: ${new Date().toISOString()}`);
  lines.push(`- Total screenshots: ${shots.length}`);
  lines.push('');
  lines.push('This runbook is generated from automated Playwright captures for all core and world-class modules.');
  lines.push('');

  let currentSection = '';
  for (const shot of shots) {
    if (shot.section !== currentSection) {
      currentSection = shot.section;
      lines.push(`## ${currentSection}`);
      lines.push('');
    }
    lines.push(`### ${shot.title}`);
    lines.push(`- Route: \`${shot.path}\``);
    lines.push(`![${shot.title}](./screenshots/${shot.filename})`);
    lines.push('');
  }
  return lines.join('\n');
}

test('capture all modules and generate client runbook', async ({ page }) => {
  mkdirSync(OUT_DIR, { recursive: true });
  mkdirSync('artifacts/runbook', { recursive: true });

  await login(page);
  await expect(page).toHaveURL(/dashboard/);

  for (const shot of SHOTS) {
    await capture(page, shot);
    console.log(`Captured: ${shot.filename}`);
  }

  const content = generateRunbook(SHOTS);
  writeFileSync(RUNBOOK_PATH, content, 'utf8');
  console.log(`Runbook written to ${RUNBOOK_PATH}`);
});

