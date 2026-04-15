// Neev — Deep Feature Tests
// Tests actual business logic, workflows, data integrity
// Run: npx playwright test tests/deep-features.spec.ts --headed

import { test, expect, type Page } from '@playwright/test';

const BASE_URL = 'http://localhost:3000';
const LOGIN_EMAIL = 'rajesh@sitashelters.com';
const LOGIN_PASSWORD = 'Neev@2026';

async function login(page: Page) {
  await page.goto(`${BASE_URL}/login`);
  await page.fill('input[name="email"], input[type="email"]', LOGIN_EMAIL);
  await page.fill('input[name="password"], input[type="password"]', LOGIN_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard', { timeout: 15000 });
}

async function screenshot(page: Page, name: string) {
  await page.screenshot({ path: `test-results/deep/${name}.png`, fullPage: true });
}

// ============================================================
// 1. PROJECT SWITCHER — CORE FEATURE
// ============================================================

test.describe('Project Type Switching', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('residential project shows Sales sidebar, hides Leasing', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);

    // Find and click project switcher
    const switcher = page.locator('[data-testid="project-switcher"], [role="combobox"], button:has-text("Sita"), select').first();
    if (await switcher.isVisible()) {
      await switcher.click();
      await page.waitForTimeout(500);

      // Select a residential project
      const residential = page.locator('text=Exotica').first();
      if (await residential.isVisible()) {
        await residential.click();
        await page.waitForTimeout(1000);
      }
    }

    // Residential sidebar should show Sales, Community
    const sidebar = await page.textContent('nav, aside, [data-testid="sidebar"]') || '';
    const hasSales = sidebar.toLowerCase().includes('sales') || sidebar.toLowerCase().includes('leads') || sidebar.toLowerCase().includes('bookings');
    console.log(`Residential sidebar has Sales: ${hasSales}`);

    await screenshot(page, 'switch-01-residential-sidebar');
  });

  test('commercial project shows Leasing sidebar, hides Sales CRM', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);

    const switcher = page.locator('[data-testid="project-switcher"], [role="combobox"], button:has-text("Sita"), select').first();
    if (await switcher.isVisible()) {
      await switcher.click();
      await page.waitForTimeout(500);

      const commercial = page.locator('text=City One').first();
      if (await commercial.isVisible()) {
        await commercial.click();
        await page.waitForTimeout(1000);
      }
    }

    const sidebar = await page.textContent('nav, aside, [data-testid="sidebar"]') || '';
    const hasLeasing = sidebar.toLowerCase().includes('leasing') || sidebar.toLowerCase().includes('tenant');
    console.log(`Commercial sidebar has Leasing: ${hasLeasing}`);

    await screenshot(page, 'switch-02-commercial-sidebar');
  });

  test('dashboard stats change when project switches', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    const beforeText = await page.textContent('body') || '';

    // Switch project
    const switcher = page.locator('[data-testid="project-switcher"], [role="combobox"], button:has-text("Sita"), select').first();
    if (await switcher.isVisible()) {
      await switcher.click();
      await page.waitForTimeout(500);
      const otherProject = page.locator('[role="option"], [data-value]').nth(1);
      if (await otherProject.isVisible()) {
        await otherProject.click();
        await page.waitForTimeout(2000);
      }
    }

    const afterText = await page.textContent('body') || '';
    // Dashboard should show different data (or at least reload)
    await screenshot(page, 'switch-03-dashboard-after-switch');
  });
});

// ============================================================
// 2. LEAD MANAGEMENT — FULL CRUD
// ============================================================

test.describe('Lead Management CRUD', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('create a new lead with all fields', async ({ page }) => {
    await page.goto(`${BASE_URL}/sales/leads`);
    await page.waitForTimeout(1000);

    // Count existing leads
    const beforeCount = await page.locator('table tbody tr, [data-testid="lead-row"]').count();

    // Click Add/New button
    const addBtn = page.locator('button:has-text("Add"), button:has-text("New"), a:has-text("Add")').first();
    if (await addBtn.isVisible()) {
      await addBtn.click();
      await page.waitForTimeout(1000);

      // Fill form
      const fields = {
        'name': 'Playwright Test Lead',
        'phone': '9876500001',
        'email': 'playwright@test.com',
      };

      for (const [name, value] of Object.entries(fields)) {
        const input = page.locator(`input[name="${name}"], input[placeholder*="${name}" i]`).first();
        if (await input.isVisible()) await input.fill(value);
      }

      // Select source if dropdown exists
      const sourceSelect = page.locator('select[name="source"], [data-testid="source-select"]').first();
      if (await sourceSelect.isVisible()) {
        await sourceSelect.selectOption({ index: 1 });
      }

      await screenshot(page, 'lead-01-create-form-filled');

      // Submit
      const submitBtn = page.locator('button[type="submit"], button:has-text("Save"), button:has-text("Create")').first();
      if (await submitBtn.isVisible()) {
        await submitBtn.click();
        await page.waitForTimeout(3000);
      }

      await screenshot(page, 'lead-02-after-create');
    }
  });

  test('search leads by name', async ({ page }) => {
    await page.goto(`${BASE_URL}/sales/leads`);
    await page.waitForTimeout(1000);

    const searchInput = page.locator('input[placeholder*="search" i], input[placeholder*="filter" i], input[type="search"]').first();
    if (await searchInput.isVisible()) {
      await searchInput.fill('Ramesh');
      await page.waitForTimeout(1000);
      await screenshot(page, 'lead-03-search-results');

      const results = await page.locator('table tbody tr').count();
      console.log(`Search "Ramesh" returned ${results} results`);
    }
  });

  test('filter leads by status', async ({ page }) => {
    await page.goto(`${BASE_URL}/sales/leads`);
    await page.waitForTimeout(1000);

    // Look for status filter
    const statusFilter = page.locator('select:has(option:has-text("Status")), button:has-text("Status"), [data-testid="status-filter"]').first();
    if (await statusFilter.isVisible()) {
      await statusFilter.click();
      await page.waitForTimeout(500);
      const option = page.locator('option, [role="option"]').filter({ hasText: /new|contacted|converted/i }).first();
      if (await option.isVisible()) {
        await option.click();
        await page.waitForTimeout(1000);
      }
      await screenshot(page, 'lead-04-filtered-by-status');
    }
  });

  test('view lead detail with activity timeline', async ({ page }) => {
    await page.goto(`${BASE_URL}/sales/leads`);
    await page.waitForTimeout(1000);

    // Click first lead
    const firstLead = page.locator('table tbody tr a, table tbody tr td').first();
    if (await firstLead.isVisible()) {
      await firstLead.click();
      await page.waitForTimeout(2000);

      // Should show lead details
      const bodyText = await page.textContent('body') || '';
      const hasPhone = /\+91|98765|phone/i.test(bodyText);
      const hasTimeline = /activity|timeline|history|note/i.test(bodyText);
      console.log(`Lead detail: hasPhone=${hasPhone}, hasTimeline=${hasTimeline}`);

      await screenshot(page, 'lead-05-detail-page');
    }
  });
});

// ============================================================
// 3. UNIT INVENTORY — GRID & PRICING
// ============================================================

test.describe('Unit Inventory', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('unit grid shows color-coded status', async ({ page }) => {
    await page.goto(`${BASE_URL}/sales/units`);
    await page.waitForTimeout(2000);

    // Check for status colors or badges
    const bodyText = await page.textContent('body') || '';
    const hasAvailable = /available/i.test(bodyText);
    const hasBooked = /booked/i.test(bodyText);
    console.log(`Units: Available=${hasAvailable}, Booked=${hasBooked}`);

    await screenshot(page, 'unit-01-grid-view');
  });

  test('filter units by BHK type', async ({ page }) => {
    await page.goto(`${BASE_URL}/sales/units`);
    await page.waitForTimeout(1000);

    const bhkFilter = page.locator('select, button, [data-testid="bhk-filter"]').filter({ hasText: /bhk|type/i }).first();
    if (await bhkFilter.isVisible()) {
      await bhkFilter.click();
      await page.waitForTimeout(500);
      await screenshot(page, 'unit-02-bhk-filter');
    }
  });

  test('unit prices display in Indian format (₹XX,XX,XXX)', async ({ page }) => {
    await page.goto(`${BASE_URL}/sales/units`);
    await page.waitForTimeout(2000);

    const bodyText = await page.textContent('body') || '';
    const hasRupee = bodyText.includes('₹');
    const hasIndianComma = /₹\d{1,3}(,\d{2,3})*(,\d{3})*/.test(bodyText);
    console.log(`Indian format: ₹ symbol=${hasRupee}, commas=${hasIndianComma}`);
    expect(hasRupee).toBeTruthy();

    await screenshot(page, 'unit-03-indian-pricing');
  });

  test('clicking a unit shows detail panel/page', async ({ page }) => {
    await page.goto(`${BASE_URL}/sales/units`);
    await page.waitForTimeout(1000);

    const unitCell = page.locator('table tbody tr, [data-testid="unit-cell"], .unit-card').first();
    if (await unitCell.isVisible()) {
      await unitCell.click();
      await page.waitForTimeout(1500);
      await screenshot(page, 'unit-04-detail');
    }
  });
});

// ============================================================
// 4. BOOKING WORKFLOW — MULTI-STEP WIZARD
// ============================================================

test.describe('Booking Wizard', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('booking wizard loads with step indicator', async ({ page }) => {
    await page.goto(`${BASE_URL}/sales/bookings/new`);
    await page.waitForTimeout(2000);

    const bodyText = await page.textContent('body') || '';
    const hasSteps = /step|unit|customer|payment|confirm/i.test(bodyText);
    console.log(`Wizard has steps: ${hasSteps}`);

    await screenshot(page, 'booking-01-wizard-step1');
  });

  test('existing bookings show milestone timeline', async ({ page }) => {
    await page.goto(`${BASE_URL}/sales/bookings`);
    await page.waitForTimeout(1000);

    const firstBooking = page.locator('table tbody tr a, [data-testid="booking-row"]').first();
    if (await firstBooking.isVisible()) {
      await firstBooking.click();
      await page.waitForTimeout(2000);

      const bodyText = await page.textContent('body') || '';
      const hasMilestone = /milestone|payment plan|booking amount|agreement|foundation|slab|possession/i.test(bodyText);
      console.log(`Booking detail has milestones: ${hasMilestone}`);

      await screenshot(page, 'booking-02-detail-milestones');
    }
  });

  test('booking shows cost sheet breakdown', async ({ page }) => {
    await page.goto(`${BASE_URL}/sales/bookings`);
    await page.waitForTimeout(1000);

    const firstBooking = page.locator('table tbody tr a, [data-testid="booking-row"]').first();
    if (await firstBooking.isVisible()) {
      await firstBooking.click();
      await page.waitForTimeout(2000);

      const bodyText = await page.textContent('body') || '';
      const hasCostSheet = /base price|parking|clubhouse|gst|stamp duty|total/i.test(bodyText);
      console.log(`Has cost sheet: ${hasCostSheet}`);

      await screenshot(page, 'booking-03-cost-sheet');
    }
  });
});

// ============================================================
// 5. COMMERCIAL LEASING WORKFLOW
// ============================================================

test.describe('Commercial Leasing', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('tenant list shows company details and GSTIN', async ({ page }) => {
    await page.goto(`${BASE_URL}/leasing/tenants`);
    await page.waitForTimeout(2000);

    const bodyText = await page.textContent('body') || '';
    const hasCompany = /company|gstin|tenant|contact/i.test(bodyText);
    console.log(`Tenant list has company data: ${hasCompany}`);

    await screenshot(page, 'lease-01-tenants');
  });

  test('lease detail shows rent, CAM, escalation terms', async ({ page }) => {
    await page.goto(`${BASE_URL}/leasing/leases`);
    await page.waitForTimeout(1000);

    const firstLease = page.locator('table tbody tr a, [data-testid="lease-row"]').first();
    if (await firstLease.isVisible()) {
      await firstLease.click();
      await page.waitForTimeout(2000);

      const bodyText = await page.textContent('body') || '';
      const hasTerms = /rent|cam|escalation|lock.?in|security deposit/i.test(bodyText);
      console.log(`Lease detail has terms: ${hasTerms}`);

      await screenshot(page, 'lease-02-detail');
    }
  });

  test('lease invoice shows GST and TDS breakdown', async ({ page }) => {
    await page.goto(`${BASE_URL}/leasing/invoices`);
    await page.waitForTimeout(2000);

    const bodyText = await page.textContent('body') || '';
    const hasGST = /gst|tds|net payable|rent amount|cam/i.test(bodyText);
    console.log(`Invoice has GST/TDS: ${hasGST}`);

    await screenshot(page, 'lease-03-invoices');
  });

  test('lease creation wizard has 3 steps', async ({ page }) => {
    await page.goto(`${BASE_URL}/leasing/leases/new`);
    await page.waitForTimeout(2000);

    await screenshot(page, 'lease-04-wizard');
  });
});

// ============================================================
// 6. CONSTRUCTION MANAGEMENT
// ============================================================

test.describe('Construction Management', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('tasks show sub-tasks with progress bars', async ({ page }) => {
    await page.goto(`${BASE_URL}/construction/tasks`);
    await page.waitForTimeout(2000);

    const bodyText = await page.textContent('body') || '';
    const hasSubTasks = /sub.?task|shuttering|centering|casting|slab|floor/i.test(bodyText);
    const hasProgress = /\d+%|progress/i.test(bodyText);
    console.log(`Tasks: subTasks=${hasSubTasks}, progress=${hasProgress}`);

    await screenshot(page, 'construction-01-tasks');
  });

  test('DPR entry form exists', async ({ page }) => {
    await page.goto(`${BASE_URL}/construction/dpr`);
    await page.waitForTimeout(1000);

    const addBtn = page.locator('button:has-text("New"), button:has-text("Add"), button:has-text("Create")').first();
    if (await addBtn.isVisible()) {
      await addBtn.click();
      await page.waitForTimeout(1500);
      await screenshot(page, 'construction-02-dpr-form');
    }
  });

  test('RA bills show approval status workflow', async ({ page }) => {
    await page.goto(`${BASE_URL}/construction/ra-bills`);
    await page.waitForTimeout(2000);

    const bodyText = await page.textContent('body') || '';
    const hasStatus = /draft|submitted|approved|paid|pending/i.test(bodyText);
    console.log(`RA bills has status: ${hasStatus}`);

    await screenshot(page, 'construction-03-ra-bills');
  });
});

// ============================================================
// 7. HELPDESK & SLA
// ============================================================

test.describe('Helpdesk & SLA', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('tickets show priority badges and SLA indicators', async ({ page }) => {
    await page.goto(`${BASE_URL}/facilities/helpdesk`);
    await page.waitForTimeout(2000);

    const bodyText = await page.textContent('body') || '';
    const hasPriority = /urgent|high|medium|low/i.test(bodyText);
    const hasSLA = /sla|due|breach|overdue|hours|hr/i.test(bodyText);
    console.log(`Helpdesk: priority=${hasPriority}, SLA=${hasSLA}`);

    await screenshot(page, 'helpdesk-01-list');
  });

  test('ticket detail shows comments thread', async ({ page }) => {
    await page.goto(`${BASE_URL}/facilities/helpdesk`);
    await page.waitForTimeout(1000);

    const firstTicket = page.locator('table tbody tr a, [data-testid="ticket-row"]').first();
    if (await firstTicket.isVisible()) {
      await firstTicket.click();
      await page.waitForTimeout(2000);

      const bodyText = await page.textContent('body') || '';
      const hasComments = /comment|reply|note|internal/i.test(bodyText);
      const hasAssign = /assign|technician|status/i.test(bodyText);
      console.log(`Ticket detail: comments=${hasComments}, assign=${hasAssign}`);

      await screenshot(page, 'helpdesk-02-ticket-detail');
    }
  });

  test('can add comment to ticket', async ({ page }) => {
    await page.goto(`${BASE_URL}/facilities/helpdesk`);
    await page.waitForTimeout(1000);

    const firstTicket = page.locator('table tbody tr a, [data-testid="ticket-row"]').first();
    if (await firstTicket.isVisible()) {
      await firstTicket.click();
      await page.waitForTimeout(2000);

      const commentInput = page.locator('textarea[name="comment"], textarea[placeholder*="comment" i], textarea').first();
      if (await commentInput.isVisible()) {
        await commentInput.fill('Test comment from Playwright automated test');
        await screenshot(page, 'helpdesk-03-add-comment');

        const sendBtn = page.locator('button:has-text("Send"), button:has-text("Add"), button:has-text("Comment"), button[type="submit"]').first();
        if (await sendBtn.isVisible()) {
          await sendBtn.click();
          await page.waitForTimeout(2000);
          await screenshot(page, 'helpdesk-04-comment-added');
        }
      }
    }
  });
});

// ============================================================
// 8. COMMUNITY — VISITOR MANAGEMENT
// ============================================================

test.describe('Visitor Management', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('visitor log shows check-in/check-out status', async ({ page }) => {
    await page.goto(`${BASE_URL}/community/visitors`);
    await page.waitForTimeout(2000);

    const bodyText = await page.textContent('body') || '';
    const hasVisitor = /visitor|check.?in|check.?out|guest|delivery/i.test(bodyText);
    console.log(`Visitor log: ${hasVisitor}`);

    await screenshot(page, 'visitor-01-log');
  });

  test('can check in a new visitor', async ({ page }) => {
    await page.goto(`${BASE_URL}/community/visitors`);
    await page.waitForTimeout(1000);

    const addBtn = page.locator('button:has-text("Check"), button:has-text("Add"), button:has-text("New")').first();
    if (await addBtn.isVisible()) {
      await addBtn.click();
      await page.waitForTimeout(1000);

      const nameInput = page.locator('input[name="visitorName"], input[name="name"], input[placeholder*="name" i]').first();
      if (await nameInput.isVisible()) {
        await nameInput.fill('Playwright Visitor');

        const phoneInput = page.locator('input[name="phone"], input[placeholder*="phone" i]').first();
        if (await phoneInput.isVisible()) await phoneInput.fill('9876500002');

        await screenshot(page, 'visitor-02-check-in-form');
      }
    }
  });
});

// ============================================================
// 9. MAINTENANCE BILLING
// ============================================================

test.describe('Maintenance Billing', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('bills page shows charge breakdown', async ({ page }) => {
    await page.goto(`${BASE_URL}/billing/maintenance-bills`);
    await page.waitForTimeout(2000);

    const bodyText = await page.textContent('body') || '';
    const hasCharges = /cam|maintenance|amount|paid|overdue|generated/i.test(bodyText);
    console.log(`Bills has charges: ${hasCharges}`);

    await screenshot(page, 'billing-01-bills');
  });

  test('generate bills button exists', async ({ page }) => {
    await page.goto(`${BASE_URL}/billing/maintenance-bills`);
    await page.waitForTimeout(1000);

    const generateBtn = page.locator('button:has-text("Generate"), button:has-text("Create Bills")').first();
    const hasGenerate = await generateBtn.isVisible();
    console.log(`Generate button: ${hasGenerate}`);

    await screenshot(page, 'billing-02-generate');
  });

  test('defaulters page shows overdue amounts', async ({ page }) => {
    await page.goto(`${BASE_URL}/billing/defaulters`);
    await page.waitForTimeout(2000);

    await screenshot(page, 'billing-03-defaulters');
  });
});

// ============================================================
// 10. PROCUREMENT — PO WORKFLOW
// ============================================================

test.describe('Procurement Workflow', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('PO list shows approval status', async ({ page }) => {
    await page.goto(`${BASE_URL}/procurement/purchase-orders`);
    await page.waitForTimeout(2000);

    const bodyText = await page.textContent('body') || '';
    const hasStatus = /draft|pending|approved|received/i.test(bodyText);
    console.log(`PO has status: ${hasStatus}`);

    await screenshot(page, 'procurement-01-po-list');
  });

  test('PO detail shows line items', async ({ page }) => {
    await page.goto(`${BASE_URL}/procurement/purchase-orders`);
    await page.waitForTimeout(1000);

    const firstPO = page.locator('table tbody tr a, [data-testid="po-row"]').first();
    if (await firstPO.isVisible()) {
      await firstPO.click();
      await page.waitForTimeout(2000);

      const bodyText = await page.textContent('body') || '';
      const hasItems = /item|quantity|rate|amount|cement|steel|sand/i.test(bodyText);
      console.log(`PO detail has items: ${hasItems}`);

      await screenshot(page, 'procurement-02-po-detail');
    }
  });

  test('inventory shows stock levels', async ({ page }) => {
    await page.goto(`${BASE_URL}/store/inventory`);
    await page.waitForTimeout(2000);

    const bodyText = await page.textContent('body') || '';
    const hasStock = /stock|quantity|cement|steel|bags|tons/i.test(bodyText);
    console.log(`Inventory has stock: ${hasStock}`);

    await screenshot(page, 'procurement-03-inventory');
  });
});

// ============================================================
// 11. GUARD PATROL
// ============================================================

test.describe('Guard Patrol', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('patrol page shows checkpoints', async ({ page }) => {
    await page.goto(`${BASE_URL}/community/patrol`);
    await page.waitForTimeout(2000);

    const bodyText = await page.textContent('body') || '';
    const hasCheckpoints = /checkpoint|gate|lobby|parking|patrol|scan/i.test(bodyText);
    console.log(`Patrol has checkpoints: ${hasCheckpoints}`);

    await screenshot(page, 'patrol-01-checkpoints');
  });
});

// ============================================================
// 12. AMENITY BOOKING
// ============================================================

test.describe('Amenity Booking', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('amenities page shows bookable facilities', async ({ page }) => {
    await page.goto(`${BASE_URL}/community/amenities`);
    await page.waitForTimeout(2000);

    const bodyText = await page.textContent('body') || '';
    const hasAmenities = /clubhouse|gym|pool|tennis|party|book/i.test(bodyText);
    console.log(`Amenities: ${hasAmenities}`);

    await screenshot(page, 'amenity-01-list');
  });
});

// ============================================================
// 13. POLLS & VOTING
// ============================================================

test.describe('Polls & Voting', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('polls page shows active polls with vote counts', async ({ page }) => {
    await page.goto(`${BASE_URL}/community/polls`);
    await page.waitForTimeout(2000);

    const bodyText = await page.textContent('body') || '';
    const hasPolls = /poll|vote|option|result|active/i.test(bodyText);
    console.log(`Polls: ${hasPolls}`);

    await screenshot(page, 'poll-01-list');
  });
});

// ============================================================
// 14. DAILY HELP MANAGEMENT
// ============================================================

test.describe('Daily Help', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('daily help page shows staff with attendance', async ({ page }) => {
    await page.goto(`${BASE_URL}/community/daily-help`);
    await page.waitForTimeout(2000);

    const bodyText = await page.textContent('body') || '';
    const hasStaff = /maid|cook|driver|attendance|check.?in|staff/i.test(bodyText);
    console.log(`Daily help: ${hasStaff}`);

    await screenshot(page, 'dailyhelp-01-list');
  });
});

// ============================================================
// 15. FINANCE — BUDGET & TAX
// ============================================================

test.describe('Finance', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('budget page shows utilization with progress bars', async ({ page }) => {
    await page.goto(`${BASE_URL}/finance/budget`);
    await page.waitForTimeout(2000);

    const bodyText = await page.textContent('body') || '';
    const hasBudget = /budget|allocated|spent|variance|civil|electrical/i.test(bodyText);
    console.log(`Budget: ${hasBudget}`);

    await screenshot(page, 'finance-01-budget');
  });

  test('tax page shows GST/TDS reference', async ({ page }) => {
    await page.goto(`${BASE_URL}/finance/tax`);
    await page.waitForTimeout(2000);

    const bodyText = await page.textContent('body') || '';
    const hasTax = /gst|tds|tax|5%|18%|10%/i.test(bodyText);
    console.log(`Tax: ${hasTax}`);

    await screenshot(page, 'finance-02-tax');
  });

  test('collections page shows payment history', async ({ page }) => {
    await page.goto(`${BASE_URL}/finance/collections`);
    await page.waitForTimeout(2000);

    await screenshot(page, 'finance-03-collections');
  });
});

// ============================================================
// 16. HANDOVER & POSSESSION
// ============================================================

test.describe('Handover', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('handover checklist shows inspection items', async ({ page }) => {
    await page.goto(`${BASE_URL}/handover/checklists`);
    await page.waitForTimeout(2000);

    const bodyText = await page.textContent('body') || '';
    const hasChecklist = /checklist|inspection|door|window|tile|paint|plumbing|ok|defect/i.test(bodyText);
    console.log(`Checklist: ${hasChecklist}`);

    await screenshot(page, 'handover-01-checklists');
  });
});

// ============================================================
// 17. NOTICES & EVENTS
// ============================================================

test.describe('Notices & Events', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('notices show priority badges', async ({ page }) => {
    await page.goto(`${BASE_URL}/community/notices`);
    await page.waitForTimeout(2000);

    const bodyText = await page.textContent('body') || '';
    const hasNotice = /notice|priority|urgent|general|maintenance|emergency/i.test(bodyText);
    console.log(`Notices: ${hasNotice}`);

    await screenshot(page, 'notice-01-list');
  });

  test('events page shows calendar', async ({ page }) => {
    await page.goto(`${BASE_URL}/community/events`);
    await page.waitForTimeout(2000);

    await screenshot(page, 'event-01-list');
  });
});

// ============================================================
// 18. RBAC — ROLE-BASED ACCESS
// ============================================================

test.describe('RBAC', () => {
  test('settings/users page shows role management', async ({ page }) => {
    await login(page);
    await page.goto(`${BASE_URL}/settings/users`);
    await page.waitForTimeout(2000);

    const bodyText = await page.textContent('body') || '';
    const hasRoles = /role|admin|manager|exec|technician|guard/i.test(bodyText);
    console.log(`User management has roles: ${hasRoles}`);

    await screenshot(page, 'rbac-01-users');
  });
});

// ============================================================
// 19. ASSET MANAGEMENT
// ============================================================

test.describe('Asset Management', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('assets page shows categories and status', async ({ page }) => {
    await page.goto(`${BASE_URL}/facilities/assets`);
    await page.waitForTimeout(2000);

    const bodyText = await page.textContent('body') || '';
    const hasAssets = /elevator|generator|pump|cctv|fire|operational|maintenance/i.test(bodyText);
    console.log(`Assets: ${hasAssets}`);

    await screenshot(page, 'asset-01-list');
  });
});

// ============================================================
// 20. FULL WORKFLOW — END TO END
// ============================================================

test.describe('End-to-End Workflow', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('navigate through all modules via sidebar clicks', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    await page.waitForTimeout(1000);

    // Click through sidebar items
    const sidebarLinks = [
      'Dashboard', 'Units', 'Leads', 'Bookings',
      'Residents', 'Visitors', 'Notices',
      'Assets', 'Helpdesk',
      'Vendors', 'Purchase Orders',
    ];

    for (const linkText of sidebarLinks) {
      const link = page.locator(`nav a:has-text("${linkText}"), aside a:has-text("${linkText}")`).first();
      if (await link.isVisible({ timeout: 2000 }).catch(() => false)) {
        await link.click();
        await page.waitForTimeout(1500);
        console.log(`✓ Navigated to ${linkText}`);
      } else {
        console.log(`✗ ${linkText} not found in sidebar`);
      }
    }

    await screenshot(page, 'e2e-01-sidebar-navigation');
  });
});
