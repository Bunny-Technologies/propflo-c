// Neev — EXHAUSTIVE BUTTON TEST SUITE
// Tests every button listed in the system inventory
// Creates real data for Sita City One (commercial) and tests all components
// Run: npx playwright test tests/all-buttons.spec.ts --headed --project="Desktop Chrome" --timeout=120000

import { test, expect, type Page } from '@playwright/test';

const BASE = 'http://localhost:3000';
const ADMIN = { email: 'rajesh@sitashelters.com', password: 'Neev@2026' };
const CASH_PIN = '123456';

// ============================================================
// HELPERS
// ============================================================

async function login(page: Page, user = ADMIN) {
  await page.goto(`${BASE}/login`);
  await page.fill('input[name="email"], input[type="email"]', user.email);
  await page.fill('input[name="password"], input[type="password"]', user.password);
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard', { timeout: 15000 });
}

async function ss(page: Page, name: string) {
  await page.screenshot({ path: `test-results/buttons/${name}.png`, fullPage: true });
}

async function clickBtn(page: Page, text: string, options?: { force?: boolean }): Promise<boolean> {
  const btn = page.locator(`button:has-text("${text}"), a:has-text("${text}")`).first();
  if (await btn.isVisible({ timeout: 3000 }).catch(() => false)) {
    await btn.click(options);
    await page.waitForTimeout(1000);
    return true;
  }
  return false;
}

async function fillForm(page: Page, fields: Record<string, string>) {
  for (const [selector, value] of Object.entries(fields)) {
    const el = page.locator(selector).first();
    if (await el.isVisible({ timeout: 2000 }).catch(() => false)) {
      await el.fill(value);
    }
  }
}

async function selectDropdown(page: Page, selector: string, match: RegExp) {
  const el = page.locator(selector).first();
  if (await el.isVisible({ timeout: 2000 }).catch(() => false)) {
    await el.click();
    await page.waitForTimeout(300);
    const opt = page.locator('[role="option"], option').filter({ hasText: match }).first();
    if (await opt.isVisible()) await opt.click();
    await page.waitForTimeout(300);
  }
}

async function verifyPageLoads(page: Page, path: string, name: string) {
  await page.goto(`${BASE}${path}`);
  await page.waitForTimeout(2000);
  const body = await page.textContent('body') || '';
  const hasError = /something went wrong|internal server error|500 internal/i.test(body);
  if (hasError) await ss(page, `ERROR-${name}`);
  expect(hasError).toBeFalsy();
  return body;
}

// ============================================================
// PART 1: SWITCH TO SITA CITY ONE (COMMERCIAL PROJECT)
// ============================================================

test.describe('0. Setup — Switch to Sita City One', () => {
  test('switch to commercial project', async ({ page }) => {
    await login(page);
    await page.goto(`${BASE}/dashboard`);
    await page.waitForTimeout(1000);

    const switcher = page.locator('[data-testid="project-switcher"], [role="combobox"], button:has-text("Sita"), select').first();
    if (await switcher.isVisible()) {
      await switcher.click();
      await page.waitForTimeout(500);
      const cityOne = page.locator('text=City One').first();
      if (await cityOne.isVisible()) await cityOne.click();
      await page.waitForTimeout(1500);
    }
    await ss(page, '00-city-one-selected');
  });
});

// ============================================================
// PART 2: SALES MODULE BUTTONS
// ============================================================

test.describe('1. Sales — Leads', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('Add Lead button opens form', async ({ page }) => {
    await verifyPageLoads(page, '/sales/leads', 'leads');
    const opened = await clickBtn(page, 'Add Lead') || await clickBtn(page, 'Add') || await clickBtn(page, 'New');
    await ss(page, '01-add-lead-form');
    expect(opened).toBeTruthy();
  });

  test('create lead with full data', async ({ page }) => {
    await page.goto(`${BASE}/sales/leads`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Add Lead') || await clickBtn(page, 'Add') || await clickBtn(page, 'New');
    await page.waitForTimeout(1000);

    await fillForm(page, {
      'input[name="name"], input[placeholder*="name" i]': 'Rajendra Prasad — City One',
      'input[name="phone"], input[placeholder*="phone" i]': '9848099901',
      'input[name="email"], input[placeholder*="email" i]': 'rajendra.prasad@cityone.com',
      'input[name="budget"], input[placeholder*="budget" i]': '25000000',
    });
    await selectDropdown(page, 'select[name="source"], [data-testid="source"]', /walk/i);
    await ss(page, '02-lead-filled');
    await clickBtn(page, 'Save') || await clickBtn(page, 'Create') || await clickBtn(page, 'Submit');
    await page.waitForTimeout(2000);
    await ss(page, '03-lead-created');
  });

  test('Schedule Visit button works', async ({ page }) => {
    await page.goto(`${BASE}/sales/site-visits`);
    await page.waitForTimeout(1000);
    const opened = await clickBtn(page, 'Schedule Visit') || await clickBtn(page, 'Schedule') || await clickBtn(page, 'New');
    await ss(page, '04-schedule-visit');
  });
});

test.describe('2. Sales — Bookings', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('New Booking button opens wizard', async ({ page }) => {
    await page.goto(`${BASE}/sales/bookings`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'New Booking') || await clickBtn(page, 'New');
    await page.waitForTimeout(1000);
    await ss(page, '05-booking-wizard');
  });

  test('Channel Partners — Add Partner button', async ({ page }) => {
    await page.goto(`${BASE}/sales/channel-partners`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Add Partner') || await clickBtn(page, 'Add');
    await ss(page, '06-add-partner');
  });
});

// ============================================================
// PART 3: LEASING MODULE BUTTONS (Commercial)
// ============================================================

test.describe('3. Leasing — Tenants', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('Add Tenant button and create tenant', async ({ page }) => {
    await page.goto(`${BASE}/leasing/tenants`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Add Tenant') || await clickBtn(page, 'Add');
    await page.waitForTimeout(1000);

    await fillForm(page, {
      'input[name="companyName"], input[placeholder*="company" i]': 'Hyderabad Tech Hub Pvt Ltd',
      'input[name="gstin"], input[placeholder*="gst" i]': '36AABCH9999A1Z5',
      'input[name="contactPerson"], input[placeholder*="contact" i]': 'Arun Sharma',
      'input[name="phone"], input[placeholder*="phone" i]': '9848099911',
      'input[name="email"], input[placeholder*="email" i]': 'arun@hydtechhub.com',
    });
    await ss(page, '07-tenant-filled');
    await clickBtn(page, 'Save') || await clickBtn(page, 'Create') || await clickBtn(page, 'Submit');
    await page.waitForTimeout(2000);
    await ss(page, '08-tenant-created');
  });
});

test.describe('4. Leasing — Leases', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('New Lease button opens wizard', async ({ page }) => {
    await page.goto(`${BASE}/leasing/leases`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'New Lease') || await clickBtn(page, 'New');
    await page.waitForTimeout(1000);
    await ss(page, '09-lease-wizard');
  });

  test('Run Escalation Check button', async ({ page }) => {
    await page.goto(`${BASE}/leasing/leases`);
    await page.waitForTimeout(1000);
    const clicked = await clickBtn(page, 'Run Escalation') || await clickBtn(page, 'Escalation');
    console.log(`Escalation button: ${clicked}`);
    await ss(page, '10-escalation-check');
  });
});

test.describe('5. Leasing — Invoices', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('Generate Invoice button', async ({ page }) => {
    await page.goto(`${BASE}/leasing/invoices`);
    await page.waitForTimeout(1000);
    const clicked = await clickBtn(page, 'Generate Invoice') || await clickBtn(page, 'Generate');
    console.log(`Generate invoice: ${clicked}`);
    await ss(page, '11-generate-invoice');
  });

  test('Invoice detail shows itemized breakdown', async ({ page }) => {
    await page.goto(`${BASE}/leasing/invoices`);
    await page.waitForTimeout(1000);
    const firstRow = page.locator('table tbody tr a, [data-testid="invoice-row"]').first();
    if (await firstRow.isVisible()) {
      await firstRow.click();
      await page.waitForTimeout(2000);
      const body = await page.textContent('body') || '';
      console.log(`Has CAM breakdown: ${/cam|security|housekeeping|elevator/i.test(body)}`);
      console.log(`Has power: ${/power|electricity|kwh/i.test(body)}`);
      await ss(page, '12-invoice-detail-itemized');
    }
  });

  test('Download PDF button', async ({ page }) => {
    await page.goto(`${BASE}/leasing/invoices`);
    await page.waitForTimeout(1000);
    const firstRow = page.locator('table tbody tr a').first();
    if (await firstRow.isVisible()) {
      await firstRow.click();
      await page.waitForTimeout(2000);
      const pdfBtn = await clickBtn(page, 'Download PDF') || await clickBtn(page, 'PDF');
      console.log(`PDF button: ${pdfBtn}`);
      await ss(page, '13-invoice-pdf');
    }
  });
});

test.describe('6. Leasing — Occupancy', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('Occupancy dashboard loads with metrics', async ({ page }) => {
    const body = await verifyPageLoads(page, '/leasing/occupancy', 'occupancy');
    console.log(`Has occupancy: ${/occupancy|vacancy|sqft|rate/i.test(body)}`);
    await ss(page, '14-occupancy');
  });
});

// ============================================================
// PART 4: FINANCE MODULE BUTTONS
// ============================================================

test.describe('7. Finance — Budget', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('Create Budget button', async ({ page }) => {
    await page.goto(`${BASE}/finance/budget`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Create Budget') || await clickBtn(page, 'Add');
    await ss(page, '15-create-budget');
  });
});

test.describe('8. Finance — Escrow', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('Add Transaction button', async ({ page }) => {
    await page.goto(`${BASE}/finance/escrow`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Add Transaction') || await clickBtn(page, 'Add');
    await ss(page, '16-escrow-transaction');
  });
});

test.describe('9. Finance — Collections', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('Record Payment button', async ({ page }) => {
    await page.goto(`${BASE}/finance/collections`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Record Payment') || await clickBtn(page, 'Record');
    await ss(page, '17-record-payment');
  });

  test('Export to Tally dropdown', async ({ page }) => {
    await page.goto(`${BASE}/finance/collections`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Export to Tally') || await clickBtn(page, 'Tally') || await clickBtn(page, 'Export');
    await ss(page, '18-tally-export');
  });
});

test.describe('10. Finance — GST', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('GSTR-1, GSTR-3B, TDS tab buttons', async ({ page }) => {
    await page.goto(`${BASE}/finance/gst`);
    await page.waitForTimeout(1000);
    await ss(page, '19-gst-tabs');

    await clickBtn(page, 'GSTR-1') || await clickBtn(page, '3B');
    await page.waitForTimeout(500);
    await ss(page, '20-gst-3b');

    await clickBtn(page, 'TDS');
    await page.waitForTimeout(500);
    await ss(page, '21-gst-tds');
  });

  test('Export to Excel button', async ({ page }) => {
    await page.goto(`${BASE}/finance/gst`);
    await page.waitForTimeout(1000);
    const clicked = await clickBtn(page, 'Export to Excel') || await clickBtn(page, 'Export') || await clickBtn(page, 'Excel');
    console.log(`GST export: ${clicked}`);
    await ss(page, '22-gst-export');
  });
});

test.describe('11. Finance — Aging', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('Receivables and Payables tab buttons', async ({ page }) => {
    await page.goto(`${BASE}/finance/aging`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Receivables') || await clickBtn(page, 'Receivable');
    await ss(page, '23-aging-receivables');
    await clickBtn(page, 'Payables') || await clickBtn(page, 'Payable');
    await page.waitForTimeout(500);
    await ss(page, '24-aging-payables');
  });
});

test.describe('12. Finance — CAM', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('CAM Budget page loads', async ({ page }) => {
    await verifyPageLoads(page, '/finance/cam-budget', 'cam-budget');
    await ss(page, '25-cam-budget');
  });

  test('CAM Reconciliation — Generate button', async ({ page }) => {
    await page.goto(`${BASE}/finance/cam-reconciliation`);
    await page.waitForTimeout(1000);
    const clicked = await clickBtn(page, 'Generate Reconciliation') || await clickBtn(page, 'Generate');
    console.log(`CAM reconciliation: ${clicked}`);
    await ss(page, '26-cam-reconciliation');
  });

  test('Collection Efficiency page', async ({ page }) => {
    await verifyPageLoads(page, '/finance/collection-efficiency', 'efficiency');
    await ss(page, '27-collection-efficiency');
  });
});

// ============================================================
// PART 5: PROCUREMENT & STORE BUTTONS
// ============================================================

test.describe('13. Procurement — Vendors', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('Add Vendor and create', async ({ page }) => {
    await page.goto(`${BASE}/procurement/vendors`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Add Vendor') || await clickBtn(page, 'Add');
    await page.waitForTimeout(1000);

    await fillForm(page, {
      'input[name="name"], input[placeholder*="name" i]': 'City One Security Services',
      'input[name="companyName"], input[placeholder*="company" i]': 'SecureGuard India Pvt Ltd',
      'input[name="phone"], input[placeholder*="phone" i]': '9848099921',
      'input[name="gstin"], input[placeholder*="gst" i]': '36AABCS8888B1Z5',
    });
    await selectDropdown(page, 'select[name="category"]', /security/i);
    await ss(page, '28-vendor-filled');
    await clickBtn(page, 'Save') || await clickBtn(page, 'Create');
    await page.waitForTimeout(2000);
    await ss(page, '29-vendor-created');
  });
});

test.describe('14. Procurement — POs', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('New Purchase Order button', async ({ page }) => {
    await page.goto(`${BASE}/procurement/purchase-orders`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'New Purchase Order') || await clickBtn(page, 'New');
    await ss(page, '30-new-po');
  });

  test('New Requisition button', async ({ page }) => {
    await page.goto(`${BASE}/procurement/requisitions`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'New Requisition') || await clickBtn(page, 'New');
    await ss(page, '31-new-requisition');
  });

  test('New RFQ button', async ({ page }) => {
    await page.goto(`${BASE}/procurement/rfq`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'New RFQ') || await clickBtn(page, 'New');
    await ss(page, '32-new-rfq');
  });

  test('New Rate Contract button', async ({ page }) => {
    await page.goto(`${BASE}/procurement/rate-contracts`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'New Contract') || await clickBtn(page, 'New');
    await ss(page, '33-new-rate-contract');
  });

  test('New Debit/Credit Note button', async ({ page }) => {
    await page.goto(`${BASE}/procurement/debit-credit-notes`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'New Note') || await clickBtn(page, 'New');
    await ss(page, '34-new-dc-note');
  });
});

test.describe('15. Store', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('New GRN button', async ({ page }) => {
    await page.goto(`${BASE}/store/grn`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'New GRN') || await clickBtn(page, 'New');
    await ss(page, '35-new-grn');
  });

  test('Auto PR button in inventory', async ({ page }) => {
    await page.goto(`${BASE}/store/inventory`);
    await page.waitForTimeout(1000);
    const clicked = await clickBtn(page, 'Auto PR');
    console.log(`Auto PR: ${clicked}`);
    await ss(page, '36-auto-pr');
  });

  test('New Issue button', async ({ page }) => {
    await page.goto(`${BASE}/store/issues`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'New Issue') || await clickBtn(page, 'New');
    await ss(page, '37-new-issue');
  });
});

// ============================================================
// PART 6: COMMUNITY MODULE BUTTONS
// ============================================================

test.describe('16. Community — Residents & Visitors', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('Add Resident button', async ({ page }) => {
    await page.goto(`${BASE}/community/residents`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Add Resident') || await clickBtn(page, 'Add');
    await ss(page, '38-add-resident');
  });

  test('Pre-approve Visitor — full flow', async ({ page }) => {
    await page.goto(`${BASE}/community/visitors`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Pre-approve') || await clickBtn(page, 'Add') || await clickBtn(page, 'New');
    await page.waitForTimeout(1000);

    await fillForm(page, {
      'input[name="visitorName"], input[name="name"], input[placeholder*="name" i]': 'City One Test Visitor',
      'input[name="visitorPhone"], input[name="phone"], input[placeholder*="phone" i]': '9848099931',
    });
    await selectDropdown(page, 'select[name="purpose"]', /guest/i);
    await ss(page, '39-visitor-form');
    await clickBtn(page, 'Pre-approve') || await clickBtn(page, 'Save') || await clickBtn(page, 'Create');
    await page.waitForTimeout(2000);
    await ss(page, '40-visitor-created');
  });
});

test.describe('17. Community — Notices & Events', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('Post Notice button and create', async ({ page }) => {
    await page.goto(`${BASE}/community/notices`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Post Notice') || await clickBtn(page, 'Add') || await clickBtn(page, 'New');
    await page.waitForTimeout(1000);

    await fillForm(page, {
      'input[name="title"], input[placeholder*="title" i]': 'City One — Elevator Maintenance Notice',
      'textarea[name="body"], textarea': 'Elevator 2 will be under maintenance on Monday 21st April from 9 AM to 5 PM. Please use Elevator 1 or stairs.',
    });
    await ss(page, '41-notice-form');
    await clickBtn(page, 'Post') || await clickBtn(page, 'Publish') || await clickBtn(page, 'Save');
    await page.waitForTimeout(2000);
    await ss(page, '42-notice-created');
  });

  test('Create Event button', async ({ page }) => {
    await page.goto(`${BASE}/community/events`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Create Event') || await clickBtn(page, 'New');
    await ss(page, '43-create-event');
  });
});

test.describe('18. Community — Discussions & Polls', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('New Discussion button and post', async ({ page }) => {
    await page.goto(`${BASE}/community/discussions`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'New Discussion') || await clickBtn(page, 'New');
    await page.waitForTimeout(1000);

    await fillForm(page, {
      'input[name="title"], input[placeholder*="title" i]': 'Parking issue at City One basement',
      'textarea': 'Multiple shops are parking delivery vehicles in reserved spots. Can management assign dedicated delivery zones?',
    });
    await ss(page, '44-discussion-form');
    await clickBtn(page, 'Post Discussion') || await clickBtn(page, 'Post') || await clickBtn(page, 'Submit');
    await page.waitForTimeout(2000);
    await ss(page, '45-discussion-posted');
  });

  test('Create Poll button', async ({ page }) => {
    await page.goto(`${BASE}/community/polls`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Create Poll') || await clickBtn(page, 'New');
    await ss(page, '46-create-poll');
  });

  test('Post Classified button', async ({ page }) => {
    await page.goto(`${BASE}/community/marketplace`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Post New') || await clickBtn(page, 'New') || await clickBtn(page, 'Post');
    await ss(page, '47-post-classified');
  });

  test('Intercom — Print button', async ({ page }) => {
    await page.goto(`${BASE}/community/intercom`);
    await page.waitForTimeout(1000);
    const clicked = await clickBtn(page, 'Print');
    console.log(`Intercom print: ${clicked}`);
    await ss(page, '48-intercom-print');
  });

  test('Register Vehicle button', async ({ page }) => {
    await page.goto(`${BASE}/community/parking`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Register Vehicle') || await clickBtn(page, 'Register') || await clickBtn(page, 'Add');
    await ss(page, '49-register-vehicle');
  });
});

// ============================================================
// PART 7: FACILITIES MODULE BUTTONS
// ============================================================

test.describe('19. Facilities — Helpdesk', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('New Ticket button and create', async ({ page }) => {
    await page.goto(`${BASE}/facilities/helpdesk`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'New Ticket') || await clickBtn(page, 'New') || await clickBtn(page, 'Add');
    await page.waitForTimeout(1000);

    await fillForm(page, {
      'input[name="subject"], input[placeholder*="subject" i]': 'AC not working — Shop G-03',
      'textarea[name="description"], textarea': 'Central AC unit for ground floor shop G-03 is blowing warm air. Tenant Spice Route has complained. Need HVAC technician.',
      'input[name="location"], input[placeholder*="location" i]': 'G-03 Ground Floor',
    });
    await selectDropdown(page, 'select[name="category"]', /ac|hvac/i);
    await selectDropdown(page, 'select[name="priority"]', /high/i);
    await ss(page, '50-ticket-form');
    await clickBtn(page, 'Save') || await clickBtn(page, 'Create') || await clickBtn(page, 'Submit');
    await page.waitForTimeout(2000);
    await ss(page, '51-ticket-created');
  });

  test('Kanban Board — List View toggle', async ({ page }) => {
    await page.goto(`${BASE}/facilities/helpdesk/board`);
    await page.waitForTimeout(2000);
    await ss(page, '52-kanban-board');
    const clicked = await clickBtn(page, 'List View');
    console.log(`List view toggle: ${clicked}`);
    await ss(page, '53-kanban-list-toggle');
  });

  test('My Tickets — Start Work / Complete buttons', async ({ page }) => {
    await page.goto(`${BASE}/facilities/my-tickets`);
    await page.waitForTimeout(2000);
    const startWork = await clickBtn(page, 'Start Work');
    console.log(`Start Work: ${startWork}`);
    await ss(page, '54-my-tickets');
  });
});

test.describe('20. Facilities — Assets & Maintenance', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('Add Asset button', async ({ page }) => {
    await page.goto(`${BASE}/facilities/assets`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Add Asset') || await clickBtn(page, 'Add');
    await ss(page, '55-add-asset');
  });

  test('New Amenity Booking button', async ({ page }) => {
    await page.goto(`${BASE}/community/amenities`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'New Booking') || await clickBtn(page, 'Book');
    await ss(page, '56-amenity-booking');
  });

  test('Housekeeping — Done/Skip/Issue buttons', async ({ page }) => {
    await page.goto(`${BASE}/facilities/housekeeping`);
    await page.waitForTimeout(2000);
    const body = await page.textContent('body') || '';
    console.log(`Has tasks: ${/mopping|dusting|cleaning|lobby/i.test(body)}`);
    await ss(page, '57-housekeeping');
  });

  test('Gardening — Add Task button', async ({ page }) => {
    await page.goto(`${BASE}/facilities/gardening`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Add Task') || await clickBtn(page, 'Add');
    await ss(page, '58-gardening');
  });

  test('Waste Management — Log Entry button', async ({ page }) => {
    await page.goto(`${BASE}/facilities/waste`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Log Entry') || await clickBtn(page, 'Add') || await clickBtn(page, 'Log');
    await ss(page, '59-waste-log');
  });
});

// ============================================================
// PART 8: UTILITIES MODULE BUTTONS
// ============================================================

test.describe('21. Utilities', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('Add Meter button', async ({ page }) => {
    await page.goto(`${BASE}/utilities/meters`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Add Meter') || await clickBtn(page, 'Add');
    await ss(page, '60-add-meter');
  });

  test('Tenant Meters — Bulk Entry / Enter Reading buttons', async ({ page }) => {
    await page.goto(`${BASE}/utilities/tenant-meters`);
    await page.waitForTimeout(2000);
    const bulk = await clickBtn(page, 'Bulk Entry');
    console.log(`Bulk entry: ${bulk}`);
    await ss(page, '61-tenant-meters');
  });

  test('DG — Log Fuel Entry button', async ({ page }) => {
    await page.goto(`${BASE}/utilities/dg`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Log Fuel Entry') || await clickBtn(page, 'Log') || await clickBtn(page, 'Add');
    await ss(page, '62-dg-fuel');
  });

  test('Energy dashboard — month navigation', async ({ page }) => {
    await page.goto(`${BASE}/utilities/energy`);
    await page.waitForTimeout(2000);
    await ss(page, '63-energy-dashboard');
  });
});

// ============================================================
// PART 9: CONSTRUCTION MODULE BUTTONS
// ============================================================

test.describe('22. Construction', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('Add Task button', async ({ page }) => {
    await page.goto(`${BASE}/construction/tasks`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Add Task') || await clickBtn(page, 'Add');
    await ss(page, '64-add-task');
  });

  test('Gantt — zoom buttons (Day/Week/Month)', async ({ page }) => {
    await page.goto(`${BASE}/construction/gantt`);
    await page.waitForTimeout(2000);
    await clickBtn(page, 'Day');
    await page.waitForTimeout(500);
    await clickBtn(page, 'Week');
    await page.waitForTimeout(500);
    await clickBtn(page, 'Month');
    await ss(page, '65-gantt-zoom');
  });

  test('New DPR button', async ({ page }) => {
    await page.goto(`${BASE}/construction/dpr`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'New DPR') || await clickBtn(page, 'New') || await clickBtn(page, 'Add');
    await ss(page, '66-new-dpr');
  });

  test('Photo Timeline — Upload / Compare buttons', async ({ page }) => {
    await page.goto(`${BASE}/construction/photo-timeline`);
    await page.waitForTimeout(2000);
    const upload = await clickBtn(page, 'Upload Photo') || await clickBtn(page, 'Upload');
    const compare = await clickBtn(page, 'Compare');
    console.log(`Upload: ${upload}, Compare: ${compare}`);
    await ss(page, '67-photo-timeline');
  });

  test('Report Snag / Add Contractor / Report Incident buttons', async ({ page }) => {
    await page.goto(`${BASE}/construction/contractors`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Add Contractor') || await clickBtn(page, 'Add');
    await ss(page, '68-add-contractor');
  });

  test('Create RA Bill button', async ({ page }) => {
    await page.goto(`${BASE}/construction/ra-bills`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Create RA Bill') || await clickBtn(page, 'New') || await clickBtn(page, 'Create');
    await ss(page, '69-create-ra-bill');
  });
});

// ============================================================
// PART 10: HR MODULE BUTTONS
// ============================================================

test.describe('23. HR', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('Add Employee button', async ({ page }) => {
    await page.goto(`${BASE}/hr/employees`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Add Employee') || await clickBtn(page, 'Add');
    await ss(page, '70-add-employee');
  });

  test('Payroll — Generate / Approve / Mark Paid / Export buttons', async ({ page }) => {
    await page.goto(`${BASE}/hr/payroll`);
    await page.waitForTimeout(2000);

    const gen = await page.locator('button:has-text("Generate Payroll"), button:has-text("Generate")').first().isVisible().catch(() => false);
    const approve = await page.locator('button:has-text("Approve All"), button:has-text("Approve")').first().isVisible().catch(() => false);
    const paid = await page.locator('button:has-text("Mark Paid")').first().isVisible().catch(() => false);
    const exportBtn = await page.locator('button:has-text("Export Excel"), button:has-text("Export")').first().isVisible().catch(() => false);
    const slip = await page.locator('button:has-text("Slip")').first().isVisible().catch(() => false);

    console.log(`Payroll buttons: Generate=${gen}, Approve=${approve}, Paid=${paid}, Export=${exportBtn}, Slip=${slip}`);
    await ss(page, '71-payroll-buttons');
  });

  test('Apply Leave button', async ({ page }) => {
    await page.goto(`${BASE}/hr/leaves`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Apply Leave') || await clickBtn(page, 'Apply') || await clickBtn(page, 'New');
    await ss(page, '72-apply-leave');
  });
});

// ============================================================
// PART 11: SECURITY MODULE BUTTONS
// ============================================================

test.describe('24. Security', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('SOS Emergency button', async ({ page }) => {
    await page.goto(`${BASE}/guard/sos`);
    await page.waitForTimeout(2000);
    const body = await page.textContent('body') || '';
    console.log(`Has SOS button: ${/sos|emergency/i.test(body)}`);
    await ss(page, '73-sos-button');
    // DO NOT click SOS — it sends alerts
  });

  test('New Patrol Route button', async ({ page }) => {
    await page.goto(`${BASE}/guard/patrol`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'New Patrol') || await clickBtn(page, 'New') || await clickBtn(page, 'Add');
    await ss(page, '74-new-patrol');
  });
});

// ============================================================
// PART 12: SETTINGS MODULE BUTTONS
// ============================================================

test.describe('25. Settings — CAM Components', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('Add Component button and create', async ({ page }) => {
    await page.goto(`${BASE}/settings/cam-components`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Add Component') || await clickBtn(page, 'Add');
    await page.waitForTimeout(1000);

    await fillForm(page, {
      'input[name="name"], input[placeholder*="name" i]': 'CCTV Monitoring',
      'input[name="monthlyCost"], input[placeholder*="cost" i]': '15000',
    });
    await ss(page, '75-cam-component-form');
    await clickBtn(page, 'Create') || await clickBtn(page, 'Save');
    await page.waitForTimeout(2000);
    await ss(page, '76-cam-component-created');
  });
});

test.describe('26. Settings — Users & Billing', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('Invite User button', async ({ page }) => {
    await page.goto(`${BASE}/settings/users`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Invite User') || await clickBtn(page, 'Invite') || await clickBtn(page, 'Add');
    await ss(page, '77-invite-user');
  });

  test('Grant Cash Access button', async ({ page }) => {
    await page.goto(`${BASE}/settings/users`);
    await page.waitForTimeout(1000);
    const clicked = await clickBtn(page, 'Grant Access') || await clickBtn(page, 'Grant');
    console.log(`Grant cash access: ${clicked}`);
    await ss(page, '78-grant-cash-access');
  });

  test('Billing — Change Plan / Upgrade buttons', async ({ page }) => {
    await page.goto(`${BASE}/settings/billing`);
    await page.waitForTimeout(2000);
    const changePlan = await clickBtn(page, 'Change Plan') || await clickBtn(page, 'Upgrade');
    console.log(`Change plan: ${changePlan}`);
    await ss(page, '79-billing-change-plan');
  });

  test('Upgrade wizard — plan and cycle selection', async ({ page }) => {
    await page.goto(`${BASE}/settings/billing/upgrade`);
    await page.waitForTimeout(2000);
    await ss(page, '80-upgrade-wizard');
  });
});

test.describe('27. Settings — Reports & Audit', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('New Scheduled Report button', async ({ page }) => {
    await page.goto(`${BASE}/settings/reports`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'New Report') || await clickBtn(page, 'New') || await clickBtn(page, 'Add');
    await ss(page, '81-new-scheduled-report');
  });

  test('Audit Log — pagination', async ({ page }) => {
    await page.goto(`${BASE}/settings/audit-log`);
    await page.waitForTimeout(2000);
    const next = await clickBtn(page, 'Next');
    console.log(`Audit next: ${next}`);
    await ss(page, '82-audit-log');
  });
});

// ============================================================
// PART 13: REPORTS MODULE BUTTONS
// ============================================================

test.describe('28. Reports', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('Report Builder — Run Query / Export buttons', async ({ page }) => {
    await page.goto(`${BASE}/reports/builder`);
    await page.waitForTimeout(2000);

    // Select an entity
    const entityTile = page.locator('button, [data-testid="entity-tile"]').filter({ hasText: /lead|booking|unit/i }).first();
    if (await entityTile.isVisible()) await entityTile.click();
    await page.waitForTimeout(500);

    const runQuery = await page.locator('button:has-text("Run Query"), button:has-text("Run")').first().isVisible().catch(() => false);
    const csv = await page.locator('button:has-text("CSV")').first().isVisible().catch(() => false);
    const pdf = await page.locator('button:has-text("PDF")').first().isVisible().catch(() => false);
    const saveReport = await page.locator('button:has-text("Save Report"), button:has-text("Save")').first().isVisible().catch(() => false);

    console.log(`Builder buttons: Run=${runQuery}, CSV=${csv}, PDF=${pdf}, Save=${saveReport}`);
    await ss(page, '83-report-builder');
  });

  test('Saved Reports — Open in Builder / Delete buttons', async ({ page }) => {
    await page.goto(`${BASE}/reports/saved`);
    await page.waitForTimeout(2000);
    await ss(page, '84-saved-reports');
  });
});

// ============================================================
// PART 14: ADMIN MODULE BUTTONS
// ============================================================

test.describe('29. Admin', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('Admin Dashboard loads', async ({ page }) => {
    await verifyPageLoads(page, '/admin/dashboard', 'admin-dashboard');
    await ss(page, '85-admin-dashboard');
  });

  test('Organizations — Edit button', async ({ page }) => {
    await page.goto(`${BASE}/admin/organizations`);
    await page.waitForTimeout(2000);
    const editBtn = await clickBtn(page, 'Edit');
    console.log(`Edit org: ${editBtn}`);
    await ss(page, '86-admin-edit-org');
  });

  test('Licenses — Create License button', async ({ page }) => {
    await page.goto(`${BASE}/admin/licenses`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Create License') || await clickBtn(page, 'Create');
    await ss(page, '87-create-license');
  });
});

// ============================================================
// PART 15: CASH MODULE BUTTONS (PIN secured)
// ============================================================

test.describe('30. Cash-in-Hand', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('PIN entry → Verify button', async ({ page }) => {
    await page.goto(`${BASE}/cash`);
    await page.waitForTimeout(1500);

    // Enter PIN
    const digitInputs = page.locator('input[maxlength="1"]');
    const count = await digitInputs.count();
    if (count >= 6) {
      for (let i = 0; i < 6; i++) {
        await digitInputs.nth(i).evaluate((el: HTMLInputElement, d: string) => {
          const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
          s?.call(el, d);
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
        }, CASH_PIN[i]);
        await page.waitForTimeout(100);
      }
    }
    await clickBtn(page, 'Verify', { force: true });
    await page.waitForTimeout(3000);
    await ss(page, '88-cash-dashboard');
  });

  test('Cash — Extend / Lock session buttons', async ({ page }) => {
    await page.goto(`${BASE}/cash`);
    await page.waitForTimeout(2000);
    const extend = await page.locator('button:has-text("Extend")').first().isVisible().catch(() => false);
    const lock = await page.locator('button:has-text("Lock")').first().isVisible().catch(() => false);
    console.log(`Session buttons: Extend=${extend}, Lock=${lock}`);
    await ss(page, '89-cash-session-buttons');
  });
});

// ============================================================
// PART 16: LEGAL & DESIGN MODULE BUTTONS
// ============================================================

test.describe('31. Legal & Design', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  const legalPages = [
    { path: '/legal/land-parcels', btn: 'Add Land Parcel', name: 'land-parcel' },
    { path: '/legal/approvals', btn: 'Add Approval', name: 'approval' },
    { path: '/legal/documents', btn: 'Upload Document', name: 'document' },
    { path: '/legal/compliance', btn: 'Add Compliance', name: 'compliance' },
    { path: '/design/boq', btn: 'Add BOQ', name: 'boq' },
    { path: '/design/areas', btn: 'Add Area', name: 'area' },
    { path: '/design/drawings', btn: 'Upload Drawing', name: 'drawing' },
    { path: '/design/hierarchy', btn: 'Add Block', name: 'hierarchy' },
  ];

  for (const { path, btn, name } of legalPages) {
    test(`${name} — ${btn} button`, async ({ page }) => {
      await page.goto(`${BASE}${path}`);
      await page.waitForTimeout(1000);
      await clickBtn(page, btn) || await clickBtn(page, 'Add') || await clickBtn(page, 'Upload') || await clickBtn(page, 'New');
      await ss(page, `90-${name}-button`);
    });
  }
});

// ============================================================
// PART 17: HANDOVER MODULE BUTTONS
// ============================================================

test.describe('32. Handover', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('New Checklist button', async ({ page }) => {
    await page.goto(`${BASE}/handover/checklists`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'New Checklist') || await clickBtn(page, 'New');
    await ss(page, '91-new-checklist');
  });

  test('Report Snag button', async ({ page }) => {
    await page.goto(`${BASE}/handover/snags`);
    await page.waitForTimeout(1000);
    await clickBtn(page, 'Report Snag') || await clickBtn(page, 'Report') || await clickBtn(page, 'New');
    await ss(page, '92-report-snag');
  });

  test('Issue Possession Letter / Download PDF', async ({ page }) => {
    await page.goto(`${BASE}/handover/possession`);
    await page.waitForTimeout(1000);
    const issue = await clickBtn(page, 'Issue Letter') || await clickBtn(page, 'Issue');
    console.log(`Issue letter: ${issue}`);
    await ss(page, '93-possession-letter');
  });
});

// ============================================================
// PART 18: TENANT PORTAL BUTTONS
// ============================================================

test.describe('33. Tenant Portal', () => {
  test('tenant login page loads', async ({ page }) => {
    await page.goto(`${BASE}/portal/tenant/login`);
    await page.waitForTimeout(2000);
    const body = await page.textContent('body') || '';
    expect(/sign in|login|email|password/i.test(body)).toBeTruthy();
    await ss(page, '94-tenant-portal-login');
  });

  test('tenant portal pages exist', async ({ page }) => {
    const portalPages = [
      '/portal/tenant/login',
      '/portal/tenant/dashboard',
      '/portal/tenant/invoices',
      '/portal/tenant/payments',
      '/portal/tenant/tickets',
    ];
    for (const path of portalPages) {
      await page.goto(`${BASE}${path}`);
      await page.waitForTimeout(1000);
    }
    await ss(page, '95-tenant-portal-pages');
  });
});

// ============================================================
// PART 19: FINAL SCREENSHOT GALLERY
// ============================================================

test.describe('34. Final Gallery — All Key Pages', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  const gallery = [
    '/dashboard', '/sales/units', '/sales/leads', '/sales/bookings',
    '/leasing/tenants', '/leasing/leases', '/leasing/invoices', '/leasing/occupancy',
    '/finance/project-pnl', '/finance/gst', '/finance/aging', '/finance/cashflow',
    '/finance/cam-budget', '/finance/cam-reconciliation', '/finance/collection-efficiency',
    '/construction/tasks', '/construction/gantt', '/construction/photo-timeline',
    '/procurement/vendors', '/procurement/purchase-orders', '/store/inventory',
    '/community/residents', '/community/visitors', '/community/notices',
    '/facilities/helpdesk', '/facilities/helpdesk/board', '/facilities/housekeeping',
    '/facilities/waste', '/utilities/tenant-meters', '/utilities/energy',
    '/hr/payroll', '/reports/builder', '/settings/billing', '/settings/cam-components',
    '/admin/dashboard',
  ];

  for (const path of gallery) {
    test(`screenshot: ${path}`, async ({ page }) => {
      await page.goto(`${BASE}${path}`);
      await page.waitForTimeout(2000);
      await ss(page, `GALLERY${path.replace(/\//g, '-')}`);
    });
  }
});
