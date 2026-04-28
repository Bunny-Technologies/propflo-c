// NEEV — Screenshot Every Page for Booklet
// Run: npx playwright test tests/booklet-screenshots.spec.ts --project="Desktop Chrome" --timeout=300000
// Then run: python compile-booklet.py

import { test, type Page } from '@playwright/test';

const BASE = 'https://app.neev.city';
const ADMIN = { email: 'rajesh@sitashelters.com', password: 'Neev@2026' };

async function login(page: Page) {
  await page.goto(`${BASE}/login`);
  await page.waitForTimeout(2000);
  await page.fill('input[name="email"], input[type="email"]', ADMIN.email);
  await page.fill('input[name="password"], input[type="password"]', ADMIN.password);
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard', { timeout: 15000 });
  await page.waitForTimeout(2000);
}

async function capture(page: Page, path: string, name: string, waitMs = 3000) {
  await page.goto(`${BASE}${path}`);
  await page.waitForTimeout(waitMs);
  // Wait for any loading spinners to finish
  await page.waitForSelector('.animate-spin, .skeleton', { state: 'detached', timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(1000);
  await page.screenshot({ 
    path: `test-results/booklet/${name}.png`, 
    fullPage: true,
    type: 'png'
  });
  console.log(`✓ ${name}`);
}

test.describe('Booklet Screenshots', () => {
  test('capture all pages', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await login(page);

    // ─── LOGIN ───
    await page.goto(`${BASE}/login`);
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'test-results/booklet/00-login.png', fullPage: true });

    // Re-login after screenshot
    await login(page);

    // ─── DASHBOARD ───
    await capture(page, '/dashboard', '01-dashboard');

    // ─── CRM: SALES ───
    await capture(page, '/sales/units', '02-crm-units');
    await capture(page, '/sales/leads', '03-crm-leads');
    await capture(page, '/sales/site-visits', '04-crm-site-visits');
    await capture(page, '/sales/bookings', '05-crm-bookings');
    await capture(page, '/sales/channel-partners', '06-crm-channel-partners');

    // ─── CRM: LEASING ───
    await capture(page, '/leasing/tenants', '07-crm-tenants');
    await capture(page, '/leasing/leases', '08-crm-leases');
    await capture(page, '/leasing/invoices', '09-crm-invoices');
    await capture(page, '/leasing/occupancy', '10-crm-occupancy');

    // Click into first invoice detail if exists
    await page.goto(`${BASE}/leasing/invoices`);
    await page.waitForTimeout(2000);
    const firstInvoice = page.locator('table tbody tr a, [data-testid="invoice-row"]').first();
    if (await firstInvoice.isVisible().catch(() => false)) {
      await firstInvoice.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/booklet/09b-crm-invoice-detail.png', fullPage: true });
    }

    // ─── CRM: COMMUNITY ───
    await capture(page, '/community/residents', '11-crm-residents');
    await capture(page, '/community/visitors', '12-crm-visitors');
    await capture(page, '/community/notices', '13-crm-notices');
    await capture(page, '/community/polls', '14-crm-polls');
    await capture(page, '/community/events', '15-crm-events');
    await capture(page, '/community/discussions', '16-crm-discussions');
    await capture(page, '/community/marketplace', '17-crm-marketplace');
    await capture(page, '/community/intercom', '18-crm-intercom');
    await capture(page, '/community/parking', '19-crm-parking');
    await capture(page, '/community/daily-help', '20-crm-daily-help');

    // ─── ERP: LEGAL ───
    await capture(page, '/legal/land-parcels', '21-erp-land-parcels');
    await capture(page, '/legal/approvals', '22-erp-approvals');
    await capture(page, '/legal/documents', '23-erp-documents');
    await capture(page, '/legal/compliance', '24-erp-compliance');

    // ─── ERP: DESIGN ───
    await capture(page, '/design/hierarchy', '25-erp-hierarchy');
    await capture(page, '/design/drawings', '26-erp-drawings');
    await capture(page, '/design/boq', '27-erp-boq');
    await capture(page, '/design/areas', '28-erp-areas');

    // ─── ERP: CONSTRUCTION ───
    await capture(page, '/construction/tasks', '29-erp-tasks');
    await capture(page, '/construction/gantt', '30-erp-gantt', 5000);
    await capture(page, '/construction/dpr', '31-erp-dpr');
    await capture(page, '/construction/photo-timeline', '32-erp-photo-timeline');
    await capture(page, '/construction/contractors', '33-erp-contractors');
    await capture(page, '/construction/ra-bills', '34-erp-ra-bills');
    await capture(page, '/construction/quality', '35-erp-quality');
    await capture(page, '/construction/safety', '36-erp-safety');

    // ─── ERP: PROCUREMENT ───
    await capture(page, '/procurement/materials', '37-erp-materials');
    await capture(page, '/procurement/requisitions', '38-erp-requisitions');
    await capture(page, '/procurement/purchase-orders', '39-erp-purchase-orders');
    await capture(page, '/procurement/vendors', '40-erp-vendors');
    await capture(page, '/procurement/rfq', '41-erp-rfq');
    await capture(page, '/procurement/rate-contracts', '42-erp-rate-contracts');
    await capture(page, '/procurement/debit-credit-notes', '43-erp-dc-notes');

    // ─── ERP: STORE ───
    await capture(page, '/store/grn', '44-erp-grn');
    await capture(page, '/store/inventory', '45-erp-inventory');
    await capture(page, '/store/issues', '46-erp-issues');

    // ─── ERP: FINANCE ───
    await capture(page, '/finance/collections', '47-erp-collections');
    await capture(page, '/finance/project-pnl', '48-erp-project-pnl');
    await capture(page, '/finance/cost-tracking', '49-erp-cost-tracking');
    await capture(page, '/finance/vendor-payments', '50-erp-vendor-payments');
    await capture(page, '/finance/budget', '51-erp-budget');
    await capture(page, '/finance/cashflow', '52-erp-cashflow');
    await capture(page, '/finance/aging', '53-erp-aging');
    await capture(page, '/finance/gst', '54-erp-gst');
    await capture(page, '/finance/tax', '55-erp-tax');
    await capture(page, '/finance/escrow', '56-erp-escrow');
    await capture(page, '/finance/cam-budget', '57-erp-cam-budget');
    await capture(page, '/finance/cam-reconciliation', '58-erp-cam-reconciliation');
    await capture(page, '/finance/collection-efficiency', '59-erp-collection-efficiency');

    // ─── ERP: HR ───
    await capture(page, '/hr/employees', '60-erp-employees');
    await capture(page, '/hr/attendance', '61-erp-attendance');
    await capture(page, '/hr/payroll', '62-erp-payroll');
    await capture(page, '/hr/leaves', '63-erp-leaves');

    // ─── ERP: HANDOVER ───
    await capture(page, '/handover/checklists', '64-erp-checklists');
    await capture(page, '/handover/snags', '65-erp-snags');
    await capture(page, '/handover/possession', '66-erp-possession');
    await capture(page, '/handover/utilities', '67-erp-utility-handover');

    // ─── FMS: BILLING ───
    await capture(page, '/billing/maintenance-bills', '68-fms-maintenance-bills');
    await capture(page, '/billing/payments', '69-fms-payments');
    await capture(page, '/billing/defaulters', '70-fms-defaulters');

    // ─── FMS: FACILITIES ───
    await capture(page, '/facilities/helpdesk', '71-fms-helpdesk');
    await capture(page, '/facilities/helpdesk/board', '72-fms-kanban');
    await capture(page, '/facilities/my-tickets', '73-fms-my-tickets');
    await capture(page, '/facilities/amenity-booking', '74-fms-amenity-booking');
    await capture(page, '/facilities/assets', '75-fms-assets');
    await capture(page, '/facilities/maintenance-schedule', '76-fms-maintenance-schedule');
    await capture(page, '/facilities/housekeeping', '77-fms-housekeeping');
    await capture(page, '/facilities/gardening', '78-fms-gardening');
    await capture(page, '/facilities/waste', '79-fms-waste');

    // ─── FMS: SECURITY ───
    await capture(page, '/guard/patrol', '80-fms-patrol');
    await capture(page, '/guard/staff', '81-fms-guard-staff');
    await capture(page, '/guard/sos', '82-fms-sos');

    // ─── FMS: UTILITIES ───
    await capture(page, '/utilities/meters', '83-fms-meters');
    await capture(page, '/utilities/tenant-meters', '84-fms-tenant-meters');
    await capture(page, '/utilities/dg', '85-fms-dg');
    await capture(page, '/utilities/water', '86-fms-water');
    await capture(page, '/utilities/energy', '87-fms-energy');

    // ─── ANALYTICS & REPORTS ───
    await capture(page, '/analytics/compare', '88-analytics-compare');
    await capture(page, '/reports/builder', '89-reports-builder');
    await capture(page, '/reports/saved', '90-reports-saved');

    // ─── SETTINGS ───
    await capture(page, '/settings/profile', '91-settings-profile');
    await capture(page, '/settings/organization', '92-settings-organization');
    await capture(page, '/settings/users', '93-settings-users');
    await capture(page, '/settings/billing', '94-settings-billing');
    await capture(page, '/settings/cam-components', '95-settings-cam');
    await capture(page, '/settings/audit-log', '96-settings-audit');
    await capture(page, '/settings/document-expiry', '97-settings-doc-expiry');

    // ─── ADMIN ───
    await capture(page, '/admin/dashboard', '98-admin-dashboard');
    await capture(page, '/admin/organizations', '99-admin-organizations');
    await capture(page, '/admin/licenses', '100-admin-licenses');

    console.log('\n✅ All 100 screenshots captured in test-results/booklet/');
  });
});
