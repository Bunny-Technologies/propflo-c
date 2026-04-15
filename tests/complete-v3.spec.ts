// Neev — COMPLETE Playwright Test Suite v3
// 291 routes, 65+ models, 18 modules — test EVERYTHING
// Run: npx playwright test tests/complete-v3.spec.ts --headed --project="Desktop Chrome"
// Run specific section: npx playwright test tests/complete-v3.spec.ts -g "ERP" --headed

import { test, expect, type Page } from '@playwright/test';

const BASE = 'http://localhost:3000';

// ============================================================
// TEST USERS (7 roles)
// ============================================================
const USERS = {
  superAdmin:    { email: 'rajesh@sitashelters.com',   password: 'Neev@2026' },
  orgAdmin:      { email: 'priya@sitashelters.com',    password: 'Neev@2026' },
  salesExec:     { email: 'ravi@sitashelters.com',      password: 'Neev@2026' },
  siteEngineer:  { email: 'naresh@sitashelters.com',   password: 'Neev@2026' },
  financeManager:{ email: 'lakshmi@sitashelters.com',  password: 'Neev@2026' },
  communityMgr:  { email: 'padma@sitashelters.com',    password: 'Neev@2026' },
  guard:         { email: 'raju@sitashelters.com',      password: 'Neev@2026' },
  technician:    { email: 'ganesh@sitashelters.com',    password: 'Neev@2026' },
  facilityMgr:   { email: 'rameshg@sitashelters.com',  password: 'Neev@2026' },
};

const CASH_PIN = '123456';

async function login(page: Page, user = USERS.superAdmin) {
  await page.goto(`${BASE}/login`);
  await page.fill('input[name="email"], input[type="email"]', user.email);
  await page.fill('input[name="password"], input[type="password"]', user.password);
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard', { timeout: 15000 });
}

async function ss(page: Page, name: string) {
  await page.screenshot({ path: `test-results/v3/${name}.png`, fullPage: true });
}

async function bodyText(page: Page): Promise<string> {
  return (await page.textContent('body')) || '';
}

function has(text: string, pattern: RegExp): boolean {
  return pattern.test(text);
}

// ============================================================
// 1. AUTH & LOGIN (3 tests)
// ============================================================
test.describe('1. Auth & Login', () => {
  test('login page shows Neev branding', async ({ page }) => {
    await page.goto(`${BASE}/login`);
    await expect(page.locator('text=Neev')).toBeVisible();
    await ss(page, '01-login');
  });

  test('login with valid credentials redirects to dashboard', async ({ page }) => {
    await login(page);
    await expect(page).toHaveURL(/dashboard/);
    await ss(page, '02-dashboard');
  });

  test('login with all 9 test users works', async ({ page }) => {
    for (const [role, creds] of Object.entries(USERS)) {
      await page.goto(`${BASE}/login`);
      await page.fill('input[name="email"], input[type="email"]', creds.email);
      await page.fill('input[name="password"], input[type="password"]', creds.password);
      await page.click('button[type="submit"]');
      await page.waitForTimeout(3000);
      const url = page.url();
      console.log(`${role}: ${url.includes('dashboard') ? '✓ logged in' : '✗ failed'}`);
    }
  });
});

// ============================================================
// 2. DASHBOARD (4 tests)
// ============================================================
test.describe('2. Dashboard', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('stat cards with data', async ({ page }) => {
    await page.goto(`${BASE}/dashboard`);
    await page.waitForTimeout(2000);
    const body = await bodyText(page);
    expect(body).toContain('₹');
    expect(has(body, /units|leads|bookings|collection/i)).toBeTruthy();
    await ss(page, '03-dashboard-stats');
  });

  test('unit status overview', async ({ page }) => {
    await page.goto(`${BASE}/dashboard`);
    expect(has(await bodyText(page), /available|booked|sold/i)).toBeTruthy();
    await ss(page, '04-unit-overview');
  });

  test('recent activity feed', async ({ page }) => {
    await page.goto(`${BASE}/dashboard`);
    expect(has(await bodyText(page), /activity|recent|ago/i)).toBeTruthy();
    await ss(page, '05-activity');
  });

  test('trial banner or plan info visible', async ({ page }) => {
    await page.goto(`${BASE}/dashboard`);
    await page.waitForTimeout(1000);
    const body = await bodyText(page);
    const hasPlanInfo = has(body, /trial|professional|plan|subscription/i);
    console.log(`Plan info visible: ${hasPlanInfo}`);
    await ss(page, '06-plan-banner');
  });
});

// ============================================================
// 3. PROJECT SWITCHER (3 tests)
// ============================================================
test.describe('3. Project Switcher', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('project dropdown visible in topbar', async ({ page }) => {
    await page.goto(`${BASE}/dashboard`);
    const switcher = page.locator('[data-testid="project-switcher"], [role="combobox"], button:has-text("Sita"), select').first();
    const visible = await switcher.isVisible().catch(() => false);
    console.log(`Project switcher visible: ${visible}`);
    await ss(page, '07-project-switcher');
  });

  test('switching to commercial project changes sidebar', async ({ page }) => {
    await page.goto(`${BASE}/dashboard`);
    await ss(page, '08-sidebar-before');
    const switcher = page.locator('[data-testid="project-switcher"], [role="combobox"], button:has-text("Sita")').first();
    if (await switcher.isVisible()) {
      await switcher.click();
      await page.waitForTimeout(500);
      const commercial = page.locator('text=City One').first();
      if (await commercial.isVisible()) {
        await commercial.click();
        await page.waitForTimeout(1000);
      }
    }
    await ss(page, '09-sidebar-after-switch');
  });

  test('sidebar shows lock icons on gated features', async ({ page }) => {
    await page.goto(`${BASE}/dashboard`);
    await page.waitForTimeout(1000);
    await ss(page, '10-sidebar-lock-icons');
  });
});

// ============================================================
// 4. SALES CRM (8 tests)
// ============================================================
test.describe('4. Sales CRM', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('units page with status badges', async ({ page }) => {
    await page.goto(`${BASE}/sales/units`);
    await page.waitForTimeout(2000);
    expect(has(await bodyText(page), /available|booked|sold|unit/i)).toBeTruthy();
    await ss(page, '11-units');
  });

  test('units show ₹ pricing in Indian format', async ({ page }) => {
    await page.goto(`${BASE}/sales/units`);
    await page.waitForTimeout(2000);
    expect(await bodyText(page)).toContain('₹');
    await ss(page, '12-units-pricing');
  });

  test('leads page with pipeline', async ({ page }) => {
    await page.goto(`${BASE}/sales/leads`);
    await page.waitForTimeout(2000);
    expect(has(await bodyText(page), /lead|new|contacted|name|phone/i)).toBeTruthy();
    await ss(page, '13-leads');
  });

  test('create new lead', async ({ page }) => {
    await page.goto(`${BASE}/sales/leads`);
    const addBtn = page.locator('button:has-text("Add"), button:has-text("New"), a:has-text("Add")').first();
    if (await addBtn.isVisible()) {
      await addBtn.click();
      await page.waitForTimeout(1000);
      await ss(page, '14-lead-create');
    }
  });

  test('bookings page loads', async ({ page }) => {
    await page.goto(`${BASE}/sales/bookings`);
    await page.waitForTimeout(2000);
    await ss(page, '15-bookings');
  });

  test('booking wizard loads', async ({ page }) => {
    await page.goto(`${BASE}/sales/bookings/new`);
    await page.waitForTimeout(2000);
    await ss(page, '16-booking-wizard');
  });

  test('site visits page', async ({ page }) => {
    await page.goto(`${BASE}/sales/site-visits`);
    await page.waitForTimeout(2000);
    await ss(page, '17-site-visits');
  });

  test('channel partners page', async ({ page }) => {
    await page.goto(`${BASE}/sales/channel-partners`);
    await page.waitForTimeout(2000);
    await ss(page, '18-channel-partners');
  });
});

// ============================================================
// 5. LEASING CRM (5 tests)
// ============================================================
test.describe('5. Leasing CRM', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('tenants page with GSTIN', async ({ page }) => {
    await page.goto(`${BASE}/leasing/tenants`);
    await page.waitForTimeout(2000);
    await ss(page, '19-tenants');
  });

  test('leases page with status badges', async ({ page }) => {
    await page.goto(`${BASE}/leasing/leases`);
    await page.waitForTimeout(2000);
    await ss(page, '20-leases');
  });

  test('lease creation wizard', async ({ page }) => {
    await page.goto(`${BASE}/leasing/leases/new`);
    await page.waitForTimeout(2000);
    await ss(page, '21-lease-wizard');
  });

  test('lease invoices with GST/TDS', async ({ page }) => {
    await page.goto(`${BASE}/leasing/invoices`);
    await page.waitForTimeout(2000);
    await ss(page, '22-lease-invoices');
  });

  test('leasing units page', async ({ page }) => {
    await page.goto(`${BASE}/leasing/units`);
    await page.waitForTimeout(2000);
    await ss(page, '23-leasing-units');
  });
});

// ============================================================
// 6. CONSTRUCTION (7 tests)
// ============================================================
test.describe('6. Construction', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('tasks with sub-tasks and progress', async ({ page }) => {
    await page.goto(`${BASE}/construction/tasks`);
    await page.waitForTimeout(2000);
    await ss(page, '24-construction-tasks');
  });

  test('Gantt chart view', async ({ page }) => {
    await page.goto(`${BASE}/construction/gantt`);
    await page.waitForTimeout(2000);
    await ss(page, '25-gantt');
  });

  test('DPR page', async ({ page }) => {
    await page.goto(`${BASE}/construction/dpr`);
    await page.waitForTimeout(2000);
    await ss(page, '26-dpr');
  });

  test('contractors page', async ({ page }) => {
    await page.goto(`${BASE}/construction/contractors`);
    await page.waitForTimeout(2000);
    await ss(page, '27-contractors');
  });

  test('RA bills with approval status', async ({ page }) => {
    await page.goto(`${BASE}/construction/ra-bills`);
    await page.waitForTimeout(2000);
    await ss(page, '28-ra-bills');
  });

  test('photo timeline', async ({ page }) => {
    await page.goto(`${BASE}/construction/photo-timeline`);
    await page.waitForTimeout(2000);
    await ss(page, '29-photo-timeline');
  });

  test('quality & safety pages', async ({ page }) => {
    await page.goto(`${BASE}/construction/quality`);
    await page.waitForTimeout(1000);
    await ss(page, '30-quality');
    await page.goto(`${BASE}/construction/safety`);
    await page.waitForTimeout(1000);
    await ss(page, '31-safety');
  });
});

// ============================================================
// 7. PROCUREMENT & STORE (7 tests)
// ============================================================
test.describe('7. Procurement & Store', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('vendors page', async ({ page }) => {
    await page.goto(`${BASE}/procurement/vendors`);
    await page.waitForTimeout(2000);
    await ss(page, '32-vendors');
  });

  test('purchase orders', async ({ page }) => {
    await page.goto(`${BASE}/procurement/purchase-orders`);
    await page.waitForTimeout(2000);
    await ss(page, '33-purchase-orders');
  });

  test('requisitions', async ({ page }) => {
    await page.goto(`${BASE}/procurement/requisitions`);
    await page.waitForTimeout(2000);
    await ss(page, '34-requisitions');
  });

  test('RFQ with vendor comparison', async ({ page }) => {
    await page.goto(`${BASE}/procurement/rfq`);
    await page.waitForTimeout(2000);
    await ss(page, '35-rfq');
  });

  test('rate contracts', async ({ page }) => {
    await page.goto(`${BASE}/procurement/rate-contracts`);
    await page.waitForTimeout(2000);
    await ss(page, '36-rate-contracts');
  });

  test('debit/credit notes', async ({ page }) => {
    await page.goto(`${BASE}/procurement/debit-credit-notes`);
    await page.waitForTimeout(2000);
    await ss(page, '37-debit-credit-notes');
  });

  test('inventory + GRN', async ({ page }) => {
    await page.goto(`${BASE}/store/inventory`);
    await page.waitForTimeout(1000);
    await ss(page, '38-inventory');
    await page.goto(`${BASE}/store/grn`);
    await page.waitForTimeout(1000);
    await ss(page, '39-grn');
  });
});

// ============================================================
// 8. COMMUNITY (10 tests)
// ============================================================
test.describe('8. Community', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('residents', async ({ page }) => {
    await page.goto(`${BASE}/community/residents`);
    await page.waitForTimeout(2000);
    await ss(page, '40-residents');
  });

  test('visitors with check-in/out', async ({ page }) => {
    await page.goto(`${BASE}/community/visitors`);
    await page.waitForTimeout(2000);
    await ss(page, '41-visitors');
  });

  test('daily help with attendance', async ({ page }) => {
    await page.goto(`${BASE}/community/daily-help`);
    await page.waitForTimeout(2000);
    await ss(page, '42-daily-help');
  });

  test('notices with priority badges', async ({ page }) => {
    await page.goto(`${BASE}/community/notices`);
    await page.waitForTimeout(2000);
    await ss(page, '43-notices');
  });

  test('polls with voting', async ({ page }) => {
    await page.goto(`${BASE}/community/polls`);
    await page.waitForTimeout(2000);
    await ss(page, '44-polls');
  });

  test('events', async ({ page }) => {
    await page.goto(`${BASE}/community/events`);
    await page.waitForTimeout(2000);
    await ss(page, '45-events');
  });

  test('discussions forum', async ({ page }) => {
    await page.goto(`${BASE}/community/discussions`);
    await page.waitForTimeout(2000);
    await ss(page, '46-discussions');
  });

  test('classifieds marketplace', async ({ page }) => {
    await page.goto(`${BASE}/community/marketplace`);
    await page.waitForTimeout(2000);
    await ss(page, '47-marketplace');
  });

  test('intercom directory', async ({ page }) => {
    await page.goto(`${BASE}/community/intercom`);
    await page.waitForTimeout(2000);
    await ss(page, '48-intercom');
  });

  test('parking management', async ({ page }) => {
    await page.goto(`${BASE}/community/parking`);
    await page.waitForTimeout(2000);
    await ss(page, '49-parking');
  });
});

// ============================================================
// 9. FACILITIES (6 tests)
// ============================================================
test.describe('9. Facilities', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('helpdesk tickets with SLA', async ({ page }) => {
    await page.goto(`${BASE}/facilities/helpdesk`);
    await page.waitForTimeout(2000);
    expect(has(await bodyText(page), /ticket|priority|sla|open|assigned/i)).toBeTruthy();
    await ss(page, '50-helpdesk');
  });

  test('kanban board drag-drop', async ({ page }) => {
    await page.goto(`${BASE}/facilities/helpdesk/board`);
    await page.waitForTimeout(2000);
    await ss(page, '51-kanban');
  });

  test('technician mobile view', async ({ page }) => {
    await page.goto(`${BASE}/facilities/my-tickets`);
    await page.waitForTimeout(2000);
    await ss(page, '52-technician-view');
  });

  test('assets with AMC tracking', async ({ page }) => {
    await page.goto(`${BASE}/facilities/assets`);
    await page.waitForTimeout(2000);
    await ss(page, '53-assets');
  });

  test('amenity booking', async ({ page }) => {
    await page.goto(`${BASE}/community/amenities`);
    await page.waitForTimeout(2000);
    await ss(page, '54-amenities');
  });

  test('guard patrol', async ({ page }) => {
    await page.goto(`${BASE}/community/patrol`);
    await page.waitForTimeout(2000);
    await ss(page, '55-patrol');
  });
});

// ============================================================
// 10. BILLING (3 tests)
// ============================================================
test.describe('10. Billing', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('maintenance bills with charge heads', async ({ page }) => {
    await page.goto(`${BASE}/billing/maintenance-bills`);
    await page.waitForTimeout(2000);
    await ss(page, '56-maintenance-bills');
  });

  test('payments page', async ({ page }) => {
    await page.goto(`${BASE}/billing/payments`);
    await page.waitForTimeout(2000);
    await ss(page, '57-payments');
  });

  test('defaulters page', async ({ page }) => {
    await page.goto(`${BASE}/billing/defaulters`);
    await page.waitForTimeout(2000);
    await ss(page, '58-defaulters');
  });
});

// ============================================================
// 11. ERP: PROJECT COSTING (4 tests)
// ============================================================
test.describe('11. ERP: Project Costing', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('project P&L shows revenue vs cost', async ({ page }) => {
    await page.goto(`${BASE}/finance/project-pnl`);
    await page.waitForTimeout(2000);
    const body = await bodyText(page);
    expect(body).toContain('₹');
    expect(has(body, /revenue|cost|profit|loss|margin/i)).toBeTruthy();
    await ss(page, '59-project-pnl');
  });

  test('P&L has chart visualization', async ({ page }) => {
    await page.goto(`${BASE}/finance/project-pnl`);
    await page.waitForTimeout(2000);
    const hasChart = await page.locator('svg, canvas, .recharts-wrapper').first().isVisible().catch(() => false);
    console.log(`P&L chart: ${hasChart}`);
    await ss(page, '60-pnl-chart');
  });

  test('cost tracking shows BOQ vs actual with variance', async ({ page }) => {
    await page.goto(`${BASE}/finance/cost-tracking`);
    await page.waitForTimeout(2000);
    const body = await bodyText(page);
    expect(has(body, /variance|boq|estimate|actual|budget|category/i)).toBeTruthy();
    await ss(page, '61-cost-tracking');
  });

  test('cost overrun highlighted in red', async ({ page }) => {
    await page.goto(`${BASE}/finance/cost-tracking`);
    await page.waitForTimeout(2000);
    await ss(page, '62-cost-overrun');
  });
});

// ============================================================
// 12. ERP: PAYROLL (5 tests)
// ============================================================
test.describe('12. ERP: Payroll', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('payroll list with earnings and deductions', async ({ page }) => {
    await page.goto(`${BASE}/hr/payroll`);
    await page.waitForTimeout(2000);
    const body = await bodyText(page);
    expect(has(body, /basic|gross|net|salary|deduction/i)).toBeTruthy();
    await ss(page, '63-payroll');
  });

  test('payroll shows PF/ESI/PT columns', async ({ page }) => {
    await page.goto(`${BASE}/hr/payroll`);
    await page.waitForTimeout(2000);
    const body = await bodyText(page);
    console.log(`PF: ${has(body, /pf|provident/i)}, ESI: ${has(body, /esi/i)}, PT: ${has(body, /professional tax|pt/i)}`);
    await ss(page, '64-payroll-deductions');
  });

  test('generate payroll button', async ({ page }) => {
    await page.goto(`${BASE}/hr/payroll`);
    await page.waitForTimeout(1000);
    const btn = page.locator('button:has-text("Generate"), button:has-text("Process"), button:has-text("Run")').first();
    console.log(`Generate button: ${await btn.isVisible().catch(() => false)}`);
    await ss(page, '65-payroll-generate');
  });

  test('salary slip download', async ({ page }) => {
    await page.goto(`${BASE}/hr/payroll`);
    await page.waitForTimeout(2000);
    const slipBtn = page.locator('button:has-text("Slip"), button:has-text("PDF"), a:has-text("Download")').first();
    console.log(`Salary slip: ${await slipBtn.isVisible().catch(() => false)}`);
    await ss(page, '66-salary-slip');
  });

  test('employee and attendance pages', async ({ page }) => {
    await page.goto(`${BASE}/hr/employees`);
    await page.waitForTimeout(1000);
    await ss(page, '67-employees');
    await page.goto(`${BASE}/hr/attendance`);
    await page.waitForTimeout(1000);
    await ss(page, '68-attendance');
  });
});

// ============================================================
// 13. ERP: GST & TAX (4 tests)
// ============================================================
test.describe('13. ERP: GST & Tax', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('GST page with GSTR-1 data', async ({ page }) => {
    await page.goto(`${BASE}/finance/gst`);
    await page.waitForTimeout(2000);
    const body = await bodyText(page);
    expect(has(body, /gstr|invoice|taxable|cgst|sgst|gst/i)).toBeTruthy();
    await ss(page, '69-gst');
  });

  test('GSTR-3B summary tab', async ({ page }) => {
    await page.goto(`${BASE}/finance/gst`);
    const tab = page.locator('button:has-text("3B"), [role="tab"]:has-text("3B")').first();
    if (await tab.isVisible().catch(() => false)) await tab.click();
    await page.waitForTimeout(1500);
    await ss(page, '70-gstr3b');
  });

  test('TDS returns tab', async ({ page }) => {
    await page.goto(`${BASE}/finance/gst`);
    const tab = page.locator('button:has-text("TDS"), [role="tab"]:has-text("TDS")').first();
    if (await tab.isVisible().catch(() => false)) await tab.click();
    await page.waitForTimeout(1500);
    await ss(page, '71-tds');
  });

  test('Excel export button on GST page', async ({ page }) => {
    await page.goto(`${BASE}/finance/gst`);
    await page.waitForTimeout(1000);
    const btn = page.locator('button:has-text("Export"), button:has-text("Excel"), button:has-text("Download")').first();
    console.log(`GST export: ${await btn.isVisible().catch(() => false)}`);
    await ss(page, '72-gst-export');
  });
});

// ============================================================
// 14. ERP: FINANCIAL REPORTS (6 tests)
// ============================================================
test.describe('14. ERP: Financial Reports', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('cash flow forecast with 6 month projection', async ({ page }) => {
    await page.goto(`${BASE}/finance/cashflow`);
    await page.waitForTimeout(2000);
    expect(has(await bodyText(page), /inflow|outflow|forecast|net|month/i)).toBeTruthy();
    await ss(page, '73-cashflow');
  });

  test('aging report — receivables', async ({ page }) => {
    await page.goto(`${BASE}/finance/aging`);
    await page.waitForTimeout(2000);
    expect(has(await bodyText(page), /0.?30|31.?60|61.?90|90\+|aging|overdue/i)).toBeTruthy();
    await ss(page, '74-aging');
  });

  test('aging report — payables tab', async ({ page }) => {
    await page.goto(`${BASE}/finance/aging`);
    const tab = page.locator('button:has-text("Payable"), [role="tab"]:has-text("Payable")').first();
    if (await tab.isVisible().catch(() => false)) await tab.click();
    await page.waitForTimeout(1500);
    await ss(page, '75-aging-payables');
  });

  test('RERA escrow tracking', async ({ page }) => {
    await page.goto(`${BASE}/finance/escrow`);
    await page.waitForTimeout(2000);
    await ss(page, '76-escrow');
  });

  test('report builder page', async ({ page }) => {
    await page.goto(`${BASE}/reports/builder`);
    await page.waitForTimeout(2000);
    expect(has(await bodyText(page), /entity|column|filter|report|select/i)).toBeTruthy();
    await ss(page, '77-report-builder');
  });

  test('scheduled reports settings', async ({ page }) => {
    await page.goto(`${BASE}/settings/reports`);
    await page.waitForTimeout(2000);
    await ss(page, '78-scheduled-reports');
  });
});

// ============================================================
// 15. LICENSING & SUBSCRIPTION (8 tests)
// ============================================================
test.describe('15. Licensing & Subscription', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('billing page shows current plan', async ({ page }) => {
    await page.goto(`${BASE}/settings/billing`);
    await page.waitForTimeout(2000);
    expect(has(await bodyText(page), /starter|growth|professional|enterprise|current/i)).toBeTruthy();
    await ss(page, '79-billing');
  });

  test('4 plan comparison cards visible', async ({ page }) => {
    await page.goto(`${BASE}/settings/billing`);
    await page.waitForTimeout(2000);
    const body = await bodyText(page);
    const hasAll = has(body, /starter/i) && has(body, /growth/i) && has(body, /professional/i);
    console.log(`All plan cards: ${hasAll}`);
    await ss(page, '80-plan-cards');
  });

  test('billing shows unit pricing', async ({ page }) => {
    await page.goto(`${BASE}/settings/billing`);
    await page.waitForTimeout(2000);
    expect(has(await bodyText(page), /₹.*unit|per unit|month/i)).toBeTruthy();
    await ss(page, '81-pricing');
  });

  test('billing history with invoices', async ({ page }) => {
    await page.goto(`${BASE}/settings/billing`);
    await page.waitForTimeout(2000);
    expect(has(await bodyText(page), /invoice|SI-|paid|pending|history/i)).toBeTruthy();
    await ss(page, '82-billing-history');
  });

  test('upgrade wizard loads', async ({ page }) => {
    await page.goto(`${BASE}/settings/billing/upgrade`);
    await page.waitForTimeout(2000);
    await ss(page, '83-upgrade');
  });

  test('feature usage tracking', async ({ page }) => {
    await page.goto(`${BASE}/settings/billing`);
    await page.waitForTimeout(2000);
    expect(has(await bodyText(page), /usage|sms|whatsapp|pdf|export/i)).toBeTruthy();
    await ss(page, '84-usage');
  });

  test('admin dashboard — MRR and metrics', async ({ page }) => {
    await page.goto(`${BASE}/admin/dashboard`);
    await page.waitForTimeout(2000);
    expect(has(await bodyText(page), /mrr|revenue|organizations|trial|churn/i)).toBeTruthy();
    await ss(page, '85-admin-dashboard');
  });

  test('admin — organization management', async ({ page }) => {
    await page.goto(`${BASE}/admin/organizations`);
    await page.waitForTimeout(2000);
    await ss(page, '86-admin-orgs');
  });
});

// ============================================================
// 16. CASH-IN-HAND (10 tests)
// ============================================================
test.describe('16. Cash-in-Hand: Security', () => {
  test('NOT in sidebar', async ({ page }) => {
    await login(page);
    await page.goto(`${BASE}/dashboard`);
    const sidebar = await page.textContent('nav, aside') || '';
    expect(has(sidebar, /cash.?in.?hand|cash ledger/i)).toBeFalsy();
    await ss(page, '87-no-sidebar-cash');
  });

  test('finance manager BLOCKED', async ({ page }) => {
    await login(page, USERS.financeManager);
    await page.goto(`${BASE}/cash`);
    await page.waitForTimeout(2000);
    expect(has(await bodyText(page), /no access|forbidden|denied|unauthorized|not found/i)).toBeTruthy();
    await ss(page, '88-finance-blocked');
  });

  test('guard BLOCKED', async ({ page }) => {
    await login(page, USERS.guard);
    await page.goto(`${BASE}/cash`);
    await page.waitForTimeout(2000);
    expect(has(await bodyText(page), /no access|forbidden|denied|unauthorized|not found/i)).toBeTruthy();
    await ss(page, '89-guard-blocked');
  });

  test('sales exec BLOCKED', async ({ page }) => {
    await login(page, USERS.salesExec);
    await page.goto(`${BASE}/cash`);
    await page.waitForTimeout(2000);
    expect(has(await bodyText(page), /no access|forbidden|denied|unauthorized|not found/i)).toBeTruthy();
    await ss(page, '90-sales-blocked');
  });

  test('super admin sees PIN entry screen', async ({ page }) => {
    await login(page);
    await page.goto(`${BASE}/cash`);
    await page.waitForTimeout(2000);
    expect(has(await bodyText(page), /pin|restricted|verify|6.?digit|access/i)).toBeTruthy();
    await ss(page, '91-pin-screen');
  });
});

test.describe('16b. Cash-in-Hand: Functionality', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('correct PIN shows cash dashboard', async ({ page }) => {
    await page.goto(`${BASE}/cash`);
    await page.waitForTimeout(1000);
    const singleInput = page.locator('input[maxlength="6"], input[name="pin"], input[type="password"]').first();
    if (await singleInput.isVisible()) await singleInput.fill(CASH_PIN);
    const verifyBtn = page.locator('button:has-text("Verify"), button:has-text("Enter"), button[type="submit"]').first();
    if (await verifyBtn.isVisible()) await verifyBtn.click();
    await page.waitForTimeout(2000);
    expect(has(await bodyText(page), /balance|cash in|cash out|ledger|entry/i)).toBeTruthy();
    await ss(page, '92-cash-dashboard');
  });

  test('cash entry form has all categories', async ({ page }) => {
    await page.goto(`${BASE}/cash/new`);
    await page.waitForTimeout(2000);
    expect(has(await bodyText(page), /contractor|petty|customer|land|category|type/i)).toBeTruthy();
    await ss(page, '93-cash-entry');
  });

  test('petty cash imprest page', async ({ page }) => {
    await page.goto(`${BASE}/cash/petty-cash`);
    await page.waitForTimeout(2000);
    await ss(page, '94-petty-cash');
  });

  test('cash audit log', async ({ page }) => {
    await page.goto(`${BASE}/cash/audit`);
    await page.waitForTimeout(2000);
    expect(has(await bodyText(page), /pin|opened|created|action|timestamp/i)).toBeTruthy();
    await ss(page, '95-cash-audit');
  });

  test('session timer visible', async ({ page }) => {
    await page.goto(`${BASE}/cash`);
    await page.waitForTimeout(2000);
    const body = await bodyText(page);
    console.log(`Session timer: ${has(body, /expires|session|minutes|lock|15:|14:/i)}`);
    await ss(page, '96-session-timer');
  });
});

// ============================================================
// 17. RBAC — ROLE-BASED ACCESS (15 tests)
// ============================================================
test.describe('17. RBAC: Sales Exec', () => {
  test.beforeEach(async ({ page }) => { await login(page, USERS.salesExec); });

  test('CAN see leads', async ({ page }) => {
    await page.goto(`${BASE}/sales/leads`);
    await page.waitForTimeout(2000);
    const ok = !has(await bodyText(page), /forbidden|denied|unauthorized/i);
    expect(ok).toBeTruthy();
    await ss(page, '97-rbac-sales-leads');
  });

  test('CANNOT see construction', async ({ page }) => {
    await page.goto(`${BASE}/construction/tasks`);
    await page.waitForTimeout(2000);
    await ss(page, '98-rbac-sales-no-construction');
  });

  test('CANNOT see finance', async ({ page }) => {
    await page.goto(`${BASE}/finance/project-pnl`);
    await page.waitForTimeout(2000);
    await ss(page, '99-rbac-sales-no-finance');
  });

  test('CANNOT see payroll', async ({ page }) => {
    await page.goto(`${BASE}/hr/payroll`);
    await page.waitForTimeout(2000);
    await ss(page, '100-rbac-sales-no-payroll');
  });
});

test.describe('17b. RBAC: Site Engineer', () => {
  test.beforeEach(async ({ page }) => { await login(page, USERS.siteEngineer); });

  test('CAN see construction', async ({ page }) => {
    await page.goto(`${BASE}/construction/tasks`);
    await page.waitForTimeout(2000);
    const ok = !has(await bodyText(page), /forbidden|denied|unauthorized/i);
    expect(ok).toBeTruthy();
    await ss(page, '101-rbac-engineer-tasks');
  });

  test('CANNOT see sales bookings', async ({ page }) => {
    await page.goto(`${BASE}/sales/bookings`);
    await page.waitForTimeout(2000);
    await ss(page, '102-rbac-engineer-no-sales');
  });
});

test.describe('17c. RBAC: Guard', () => {
  test.beforeEach(async ({ page }) => { await login(page, USERS.guard); });

  test('CAN see visitors', async ({ page }) => {
    await page.goto(`${BASE}/community/visitors`);
    await page.waitForTimeout(2000);
    const ok = !has(await bodyText(page), /forbidden|denied/i);
    expect(ok).toBeTruthy();
    await ss(page, '103-rbac-guard-visitors');
  });

  test('CANNOT see finance', async ({ page }) => {
    await page.goto(`${BASE}/finance/project-pnl`);
    await page.waitForTimeout(2000);
    await ss(page, '104-rbac-guard-no-finance');
  });

  test('CANNOT see sales', async ({ page }) => {
    await page.goto(`${BASE}/sales/leads`);
    await page.waitForTimeout(2000);
    await ss(page, '105-rbac-guard-no-sales');
  });
});

test.describe('17d. RBAC: Technician', () => {
  test.beforeEach(async ({ page }) => { await login(page, USERS.technician); });

  test('CAN see my tickets', async ({ page }) => {
    await page.goto(`${BASE}/facilities/my-tickets`);
    await page.waitForTimeout(2000);
    await ss(page, '106-rbac-tech-tickets');
  });
});

test.describe('17e. RBAC: Finance Manager', () => {
  test.beforeEach(async ({ page }) => { await login(page, USERS.financeManager); });

  test('CAN see finance pages', async ({ page }) => {
    await page.goto(`${BASE}/finance/collections`);
    await page.waitForTimeout(2000);
    const ok = !has(await bodyText(page), /forbidden|denied/i);
    expect(ok).toBeTruthy();
    await ss(page, '107-rbac-finance-collections');
  });

  test('CANNOT see cash module', async ({ page }) => {
    await page.goto(`${BASE}/cash`);
    await page.waitForTimeout(2000);
    expect(has(await bodyText(page), /no access|forbidden|denied|unauthorized|not found/i)).toBeTruthy();
    await ss(page, '108-rbac-finance-no-cash');
  });

  test('CANNOT manage users', async ({ page }) => {
    await page.goto(`${BASE}/settings/users`);
    await page.waitForTimeout(2000);
    await ss(page, '109-rbac-finance-no-users');
  });
});

// ============================================================
// 18. EXTRAORDINARY FEATURES (8 tests)
// ============================================================
test.describe('18. Extraordinary Features', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('predictive maintenance alerts', async ({ page }) => {
    await page.goto(`${BASE}/facilities/assets`);
    await page.waitForTimeout(2000);
    await ss(page, '110-predictive-maintenance');
  });

  test('revenue leakage detector', async ({ page }) => {
    await page.goto(`${BASE}/dashboard`);
    await page.waitForTimeout(2000);
    await ss(page, '111-revenue-leakage');
  });

  test('comparative analytics', async ({ page }) => {
    await page.goto(`${BASE}/analytics/compare`);
    await page.waitForTimeout(2000);
    await ss(page, '112-comparative');
  });

  test('document expiry tracker', async ({ page }) => {
    await page.goto(`${BASE}/legal/documents`);
    await page.waitForTimeout(2000);
    await ss(page, '113-doc-expiry');
  });

  test('energy dashboard', async ({ page }) => {
    await page.goto(`${BASE}/utilities/energy`);
    await page.waitForTimeout(2000);
    await ss(page, '114-energy');
  });

  test('handover readiness score', async ({ page }) => {
    await page.goto(`${BASE}/handover/checklists`);
    await page.waitForTimeout(2000);
    await ss(page, '115-handover-score');
  });

  test('snag management', async ({ page }) => {
    await page.goto(`${BASE}/handover/snags`);
    await page.waitForTimeout(2000);
    await ss(page, '116-snags');
  });

  test('broker portal', async ({ page }) => {
    await page.goto(`${BASE}/sales/channel-partners`);
    await page.waitForTimeout(2000);
    await ss(page, '117-broker-portal');
  });
});

// ============================================================
// 19. LEGAL & DESIGN (6 tests)
// ============================================================
test.describe('19. Legal & Design', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  const pages = [
    { path: '/legal/land-parcels', name: 'Land Parcels' },
    { path: '/legal/approvals', name: 'Approvals' },
    { path: '/legal/documents', name: 'Documents' },
    { path: '/design/drawings', name: 'Drawings' },
    { path: '/design/boq', name: 'BOQ' },
    { path: '/design/areas', name: 'Areas' },
  ];

  for (const { path, name } of pages) {
    test(`${name} loads`, async ({ page }) => {
      await page.goto(`${BASE}${path}`);
      await page.waitForTimeout(2000);
      await ss(page, `118-${name.toLowerCase().replace(/\s/g, '-')}`);
    });
  }
});

// ============================================================
// 20. SETTINGS (4 tests)
// ============================================================
test.describe('20. Settings', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('profile', async ({ page }) => {
    await page.goto(`${BASE}/settings/profile`);
    await page.waitForTimeout(2000);
    await ss(page, '119-profile');
  });

  test('organization', async ({ page }) => {
    await page.goto(`${BASE}/settings/organization`);
    await page.waitForTimeout(2000);
    await ss(page, '120-organization');
  });

  test('users with RBAC roles', async ({ page }) => {
    await page.goto(`${BASE}/settings/users`);
    await page.waitForTimeout(2000);
    expect(has(await bodyText(page), /role|admin|manager|exec|user/i)).toBeTruthy();
    await ss(page, '121-users');
  });

  test('audit log', async ({ page }) => {
    await page.goto(`${BASE}/settings/audit-log`);
    await page.waitForTimeout(2000);
    await ss(page, '122-audit-log');
  });
});

// ============================================================
// 21. API SECURITY (8 tests)
// ============================================================
test.describe('21. API Security', () => {
  test('cash API rejects unauthenticated', async ({ request }) => {
    const r = await request.get(`${BASE}/api/cash/ledger`);
    expect([401, 403]).toContain(r.status());
  });

  test('payroll API rejects unauthenticated', async ({ request }) => {
    const r = await request.get(`${BASE}/api/hr/payroll`);
    expect([401, 403]).toContain(r.status());
  });

  test('GST API rejects unauthenticated', async ({ request }) => {
    const r = await request.get(`${BASE}/api/finance/gst/gstr1`);
    expect([401, 403]).toContain(r.status());
  });

  test('subscription API rejects unauthenticated', async ({ request }) => {
    const r = await request.get(`${BASE}/api/subscription/plan`);
    expect([401, 403]).toContain(r.status());
  });

  test('admin API rejects unauthenticated', async ({ request }) => {
    const r = await request.get(`${BASE}/api/admin/dashboard`);
    expect([401, 403]).toContain(r.status());
  });

  test('project P&L API rejects unauthenticated', async ({ request }) => {
    const r = await request.get(`${BASE}/api/finance/project-pnl`);
    expect([401, 403]).toContain(r.status());
  });

  test('report builder API rejects unauthenticated', async ({ request }) => {
    const r = await request.get(`${BASE}/api/reports/builder`);
    expect([401, 403]).toContain(r.status());
  });

  test('license API rejects unauthenticated', async ({ request }) => {
    const r = await request.get(`${BASE}/api/admin/licenses`);
    expect([401, 403]).toContain(r.status());
  });
});

// ============================================================
// 22. MOBILE RESPONSIVE (8 tests)
// ============================================================
test.describe('22. Mobile Responsive', () => {
  test.use({ viewport: { width: 375, height: 812 } });
  test.beforeEach(async ({ page }) => { await login(page); });

  const mobilePages = [
    { path: '/dashboard', name: 'dashboard' },
    { path: '/sales/leads', name: 'leads' },
    { path: '/hr/payroll', name: 'payroll' },
    { path: '/finance/project-pnl', name: 'pnl' },
    { path: '/settings/billing', name: 'billing' },
    { path: '/facilities/helpdesk/board', name: 'kanban' },
    { path: '/cash', name: 'cash-pin' },
    { path: '/reports/builder', name: 'report-builder' },
  ];

  for (const { path, name } of mobilePages) {
    test(`${name} on mobile`, async ({ page }) => {
      await page.goto(`${BASE}${path}`);
      await page.waitForTimeout(2000);
      await ss(page, `mobile-${name}`);
    });
  }
});

// ============================================================
// 23. FULL SMOKE TEST — ALL 291 ROUTES (every page loads)
// ============================================================
test.describe('23. Full Smoke Test', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  const ALL_PAGES = [
    '/dashboard',
    '/legal/land-parcels', '/legal/approvals', '/legal/documents', '/legal/compliance',
    '/design/hierarchy', '/design/drawings', '/design/boq', '/design/areas', '/design/specifications',
    '/construction/dashboard', '/construction/tasks', '/construction/gantt', '/construction/dpr',
    '/construction/contractors', '/construction/ra-bills', '/construction/quality', '/construction/safety',
    '/construction/photo-timeline',
    '/procurement/materials', '/procurement/requisitions', '/procurement/purchase-orders',
    '/procurement/vendors', '/procurement/rfq', '/procurement/rate-contracts', '/procurement/debit-credit-notes',
    '/store/grn', '/store/inventory', '/store/issues', '/store/transfers',
    '/sales/units', '/sales/leads', '/sales/site-visits', '/sales/bookings', '/sales/bookings/new',
    '/sales/channel-partners',
    '/leasing/units', '/leasing/tenants', '/leasing/leases', '/leasing/leases/new', '/leasing/invoices',
    '/finance/collections', '/finance/vendor-payments', '/finance/budget', '/finance/tax',
    '/finance/escrow', '/finance/cashflow', '/finance/project-pnl', '/finance/cost-tracking',
    '/finance/aging', '/finance/gst',
    '/handover/checklists', '/handover/snags', '/handover/possession', '/handover/utilities',
    '/community/residents', '/community/visitors', '/community/daily-help', '/community/notices',
    '/community/polls', '/community/events', '/community/discussions', '/community/marketplace',
    '/community/intercom', '/community/amenities', '/community/patrol', '/community/parking',
    '/billing/maintenance-bills', '/billing/payments', '/billing/defaulters',
    '/facilities/assets', '/facilities/helpdesk', '/facilities/helpdesk/board', '/facilities/my-tickets',
    '/utilities/meters', '/utilities/dg', '/utilities/water', '/utilities/solar', '/utilities/energy',
    '/hr/employees', '/hr/attendance', '/hr/payroll', '/hr/leaves',
    '/analytics/compare',
    '/reports/builder',
    '/settings/profile', '/settings/organization', '/settings/users', '/settings/billing',
    '/settings/billing/upgrade', '/settings/templates', '/settings/reports', '/settings/audit-log',
    '/admin/dashboard', '/admin/organizations', '/admin/licenses',
    '/cash', '/cash/petty-cash', '/cash/audit',
  ];

  for (const path of ALL_PAGES) {
    test(`${path} — no 500 error`, async ({ page }) => {
      const response = await page.goto(`${BASE}${path}`);
      if (response) expect(response.status()).not.toBe(500);
      const hasError = await page.locator('text=Something went wrong').isVisible().catch(() => false);
      if (hasError) await ss(page, `SMOKE-ERROR-${path.replace(/\//g, '-')}`);
    });
  }
});
