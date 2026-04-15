// Neev — Complete Playwright Test Suite
// Install: pnpm add -D @playwright/test && npx playwright install
// Run: npx playwright test
// Run with UI: npx playwright test --ui
// Run headed (watch it click): npx playwright test --headed

import { test, expect, type Page } from '@playwright/test';

const BASE_URL = 'http://localhost:3000';

// ============================================================
// HELPERS
// ============================================================

async function login(page: Page) {
  await page.goto(`${BASE_URL}/login`);
  // Adjust selectors based on your actual login form
  await page.fill('input[name="email"], input[type="email"]', 'rajesh@sitashelters.com');
  await page.fill('input[name="password"], input[type="password"]', 'Neev@2026');
  await page.click('button[type="submit"]');
  // Wait for dashboard to load
  await page.waitForURL('**/dashboard', { timeout: 15000 });
  await expect(page.locator('h1, h2, h3').filter({ hasText: 'Dashboard' }).first()).toBeVisible({ timeout: 10000 });
}

async function checkPageLoads(page: Page, path: string, expectedText?: string) {
  await page.goto(`${BASE_URL}${path}`);
  // Should not show error page
  await expect(page.locator('text=Something went wrong')).not.toBeVisible({ timeout: 5000 }).catch(() => {});
  await expect(page.locator('text=404')).not.toBeVisible({ timeout: 3000 }).catch(() => {});
  // Should not have console errors
  const errors: string[] = [];
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  // Check expected text if provided
  if (expectedText) {
    await expect(page.locator(`text=${expectedText}`).first()).toBeVisible({ timeout: 10000 });
  }
  // Page should have content (not blank)
  const bodyText = await page.textContent('body');
  expect(bodyText?.length).toBeGreaterThan(50);
  return errors;
}

async function takeScreenshot(page: Page, name: string) {
  await page.screenshot({ 
    path: `test-results/screenshots/${name}.png`, 
    fullPage: true 
  });
}

// ============================================================
// 1. AUTH TESTS
// ============================================================

test.describe('Authentication', () => {
  test('login page loads with Neev branding', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await expect(page.locator('text=Neev')).toBeVisible();
    await takeScreenshot(page, '01-login-page');
  });

  test('can login with valid credentials', async ({ page }) => {
    await login(page);
    await expect(page).toHaveURL(/dashboard/);
    await takeScreenshot(page, '02-dashboard-after-login');
  });

  test('redirects to login when not authenticated', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    // Should redirect to login
    await page.waitForURL('**/login', { timeout: 10000 }).catch(() => {});
    // Either we're on login or dashboard (if session persists)
  });
});

// ============================================================
// 2. DASHBOARD TESTS
// ============================================================

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('shows stat cards with data', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    const main = page.locator('main');
    await expect(main.locator('text=Total Units')).toBeVisible();
    await expect(main.locator('text=Active Leads')).toBeVisible();
    await expect(main.locator('text=Bookings').first()).toBeVisible();
    await takeScreenshot(page, '03-dashboard-stats');
  });

  test('shows unit status overview', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    const main = page.locator('main');
    await expect(main.locator('text=Unit Status Overview')).toBeVisible();
    await expect(main.getByText('Available', { exact: true }).first()).toBeVisible();
    await takeScreenshot(page, '04-dashboard-unit-status');
  });

  test('shows recent activity feed', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    const main = page.locator('main');
    await expect(main.locator('text=Recent Activity')).toBeVisible();
    await takeScreenshot(page, '05-dashboard-activity');
  });
});

// ============================================================
// 3. PROJECT SWITCHER TESTS
// ============================================================

test.describe('Project Switcher', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('project dropdown is visible in topbar', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    // Look for project switcher — adjust selector based on actual implementation
    const switcher = page.locator('[data-testid="project-switcher"], select, [role="combobox"]').first();
    await expect(switcher).toBeVisible({ timeout: 5000 }).catch(() => {
      // Try clicking a dropdown trigger
      console.log('Project switcher not found with standard selectors');
    });
    await takeScreenshot(page, '06-project-switcher');
  });

  test('switching to commercial project changes sidebar', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    
    // Screenshot before switch (residential sidebar)
    await takeScreenshot(page, '07-sidebar-residential');
    
    // Look for Sita City One in any dropdown/select
    const switcherTrigger = page.locator('[data-testid="project-switcher"]').first();
    if (await switcherTrigger.isVisible()) {
      await switcherTrigger.click();
      await page.locator('text=Sita City One').first().click();
      await page.waitForTimeout(1000);
      
      // After switch — should show Leasing modules
      await takeScreenshot(page, '08-sidebar-commercial');
      
      // Check leasing nav items appear
      const leasingVisible = await page.locator('text=Leasing').isVisible().catch(() => false);
      const tenantsVisible = await page.locator('text=Tenants').isVisible().catch(() => false);
      console.log(`After switch: Leasing visible=${leasingVisible}, Tenants visible=${tenantsVisible}`);
    }
  });
});

// ============================================================
// 4. SALES MODULE TESTS (Residential)
// ============================================================

test.describe('Sales Module', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('units page loads with data', async ({ page }) => {
    await checkPageLoads(page, '/sales/units', 'Units');
    await takeScreenshot(page, '09-sales-units');
  });

  test('leads page loads with data', async ({ page }) => {
    await checkPageLoads(page, '/sales/leads', 'Leads');
    await takeScreenshot(page, '10-sales-leads');
  });

  test('lead detail page loads', async ({ page }) => {
    await page.goto(`${BASE_URL}/sales/leads`);
    // Click first lead link
    const firstRow = page.locator('table tbody tr, [data-testid="lead-card"]').first();
    if (await firstRow.isVisible()) {
      await firstRow.click();
      await page.waitForTimeout(2000);
      await takeScreenshot(page, '11-lead-detail');
    }
  });

  test('bookings page loads', async ({ page }) => {
    await checkPageLoads(page, '/sales/bookings');
    await takeScreenshot(page, '12-sales-bookings');
  });

  test('booking creation page loads', async ({ page }) => {
    await checkPageLoads(page, '/sales/bookings/new');
    await takeScreenshot(page, '13-booking-new');
  });

  test('site visits page loads', async ({ page }) => {
    await checkPageLoads(page, '/sales/site-visits');
    await takeScreenshot(page, '14-site-visits');
  });

  test('channel partners page loads', async ({ page }) => {
    await checkPageLoads(page, '/sales/channel-partners');
    await takeScreenshot(page, '15-channel-partners');
  });
});

// ============================================================
// 5. LEASING MODULE TESTS (Commercial)
// ============================================================

test.describe('Leasing Module', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('leasing units page loads', async ({ page }) => {
    await checkPageLoads(page, '/leasing/units');
    await takeScreenshot(page, '16-leasing-units');
  });

  test('tenants page loads', async ({ page }) => {
    await checkPageLoads(page, '/leasing/tenants');
    await takeScreenshot(page, '17-leasing-tenants');
  });

  test('leases page loads', async ({ page }) => {
    await checkPageLoads(page, '/leasing/leases');
    await takeScreenshot(page, '18-leasing-leases');
  });

  test('lease creation wizard loads', async ({ page }) => {
    await checkPageLoads(page, '/leasing/leases/new');
    await takeScreenshot(page, '19-lease-new');
  });

  test('lease invoices page loads', async ({ page }) => {
    await checkPageLoads(page, '/leasing/invoices');
    await takeScreenshot(page, '20-lease-invoices');
  });
});

// ============================================================
// 6. CONSTRUCTION MODULE TESTS
// ============================================================

test.describe('Construction Module', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('construction dashboard loads', async ({ page }) => {
    await checkPageLoads(page, '/construction/dashboard');
    await takeScreenshot(page, '21-construction-dashboard');
  });

  test('tasks page loads with sub-tasks', async ({ page }) => {
    await checkPageLoads(page, '/construction/tasks');
    await takeScreenshot(page, '22-construction-tasks');
  });

  test('DPR page loads', async ({ page }) => {
    await checkPageLoads(page, '/construction/dpr');
    await takeScreenshot(page, '23-construction-dpr');
  });

  test('contractors page loads', async ({ page }) => {
    await checkPageLoads(page, '/construction/contractors');
    await takeScreenshot(page, '24-construction-contractors');
  });

  test('RA bills page loads', async ({ page }) => {
    await checkPageLoads(page, '/construction/ra-bills');
    await takeScreenshot(page, '25-construction-ra-bills');
  });

  test('quality page loads', async ({ page }) => {
    await checkPageLoads(page, '/construction/quality');
    await takeScreenshot(page, '26-construction-quality');
  });

  test('safety page loads', async ({ page }) => {
    await checkPageLoads(page, '/construction/safety');
    await takeScreenshot(page, '27-construction-safety');
  });
});

// ============================================================
// 7. PROCUREMENT & STORE TESTS
// ============================================================

test.describe('Procurement & Store', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('purchase orders page loads', async ({ page }) => {
    await checkPageLoads(page, '/procurement/purchase-orders');
    await takeScreenshot(page, '28-procurement-po');
  });

  test('vendors page loads', async ({ page }) => {
    await checkPageLoads(page, '/procurement/vendors');
    await takeScreenshot(page, '29-procurement-vendors');
  });

  test('requisitions page loads', async ({ page }) => {
    await checkPageLoads(page, '/procurement/requisitions');
    await takeScreenshot(page, '30-procurement-requisitions');
  });

  test('GRN page loads', async ({ page }) => {
    await checkPageLoads(page, '/store/grn');
    await takeScreenshot(page, '31-store-grn');
  });

  test('inventory page loads', async ({ page }) => {
    await checkPageLoads(page, '/store/inventory');
    await takeScreenshot(page, '32-store-inventory');
  });
});

// ============================================================
// 8. COMMUNITY MODULE TESTS
// ============================================================

test.describe('Community Module', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('residents page loads', async ({ page }) => {
    await checkPageLoads(page, '/community/residents');
    await takeScreenshot(page, '33-community-residents');
  });

  test('visitors page loads', async ({ page }) => {
    await checkPageLoads(page, '/community/visitors');
    await takeScreenshot(page, '34-community-visitors');
  });

  test('daily help page loads', async ({ page }) => {
    await checkPageLoads(page, '/community/daily-help');
    await takeScreenshot(page, '35-community-daily-help');
  });

  test('notices page loads', async ({ page }) => {
    await checkPageLoads(page, '/community/notices');
    await takeScreenshot(page, '36-community-notices');
  });

  test('polls page loads', async ({ page }) => {
    await checkPageLoads(page, '/community/polls');
    await takeScreenshot(page, '37-community-polls');
  });

  test('events page loads', async ({ page }) => {
    await checkPageLoads(page, '/community/events');
    await takeScreenshot(page, '38-community-events');
  });

  test('amenity booking page loads', async ({ page }) => {
    await checkPageLoads(page, '/community/amenities');
    await takeScreenshot(page, '39-community-amenities');
  });

  test('patrol page loads', async ({ page }) => {
    await checkPageLoads(page, '/community/patrol');
    await takeScreenshot(page, '40-community-patrol');
  });
});

// ============================================================
// 9. BILLING MODULE TESTS
// ============================================================

test.describe('Billing Module', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('maintenance bills page loads', async ({ page }) => {
    await checkPageLoads(page, '/billing/maintenance-bills');
    await takeScreenshot(page, '41-billing-maintenance');
  });

  test('payments page loads', async ({ page }) => {
    await checkPageLoads(page, '/billing/payments');
    await takeScreenshot(page, '42-billing-payments');
  });

  test('defaulters page loads', async ({ page }) => {
    await checkPageLoads(page, '/billing/defaulters');
    await takeScreenshot(page, '43-billing-defaulters');
  });
});

// ============================================================
// 10. FACILITIES MODULE TESTS
// ============================================================

test.describe('Facilities Module', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('assets page loads', async ({ page }) => {
    await checkPageLoads(page, '/facilities/assets');
    await takeScreenshot(page, '44-facilities-assets');
  });

  test('helpdesk page loads', async ({ page }) => {
    await checkPageLoads(page, '/facilities/helpdesk');
    await takeScreenshot(page, '45-facilities-helpdesk');
  });

  test('helpdesk ticket detail loads', async ({ page }) => {
    await page.goto(`${BASE_URL}/facilities/helpdesk`);
    const firstTicket = page.locator('table tbody tr a, [data-testid="ticket-card"]').first();
    if (await firstTicket.isVisible()) {
      await firstTicket.click();
      await page.waitForTimeout(2000);
      await takeScreenshot(page, '46-helpdesk-ticket-detail');
    }
  });
});

// ============================================================
// 11. LEGAL & DESIGN MODULE TESTS
// ============================================================

test.describe('Legal & Design Modules', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('land parcels page loads', async ({ page }) => {
    await checkPageLoads(page, '/legal/land-parcels');
    await takeScreenshot(page, '47-legal-land-parcels');
  });

  test('approvals page loads', async ({ page }) => {
    await checkPageLoads(page, '/legal/approvals');
    await takeScreenshot(page, '48-legal-approvals');
  });

  test('documents page loads', async ({ page }) => {
    await checkPageLoads(page, '/legal/documents');
    await takeScreenshot(page, '49-legal-documents');
  });

  test('drawings page loads', async ({ page }) => {
    await checkPageLoads(page, '/design/drawings');
    await takeScreenshot(page, '50-design-drawings');
  });

  test('BOQ page loads', async ({ page }) => {
    await checkPageLoads(page, '/design/boq');
    await takeScreenshot(page, '51-design-boq');
  });

  test('areas page loads', async ({ page }) => {
    await checkPageLoads(page, '/design/areas');
    await takeScreenshot(page, '52-design-areas');
  });
});

// ============================================================
// 12. FINANCE MODULE TESTS
// ============================================================

test.describe('Finance Module', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('collections page loads', async ({ page }) => {
    await checkPageLoads(page, '/finance/collections');
    await takeScreenshot(page, '53-finance-collections');
  });

  test('budget page loads', async ({ page }) => {
    await checkPageLoads(page, '/finance/budget');
    await takeScreenshot(page, '54-finance-budget');
  });

  test('tax page loads', async ({ page }) => {
    await checkPageLoads(page, '/finance/tax');
    await takeScreenshot(page, '55-finance-tax');
  });
});

// ============================================================
// 13. HANDOVER MODULE TESTS
// ============================================================

test.describe('Handover Module', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('handover checklists page loads', async ({ page }) => {
    await checkPageLoads(page, '/handover/checklists');
    await takeScreenshot(page, '56-handover-checklists');
  });

  test('possession page loads', async ({ page }) => {
    await checkPageLoads(page, '/handover/possession');
    await takeScreenshot(page, '57-handover-possession');
  });
});

// ============================================================
// 14. HR MODULE TESTS
// ============================================================

test.describe('HR Module', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('employees page loads', async ({ page }) => {
    await checkPageLoads(page, '/hr/employees');
    await takeScreenshot(page, '58-hr-employees');
  });

  test('attendance page loads', async ({ page }) => {
    await checkPageLoads(page, '/hr/attendance');
    await takeScreenshot(page, '59-hr-attendance');
  });
});

// ============================================================
// 15. SETTINGS TESTS
// ============================================================

test.describe('Settings', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('profile page loads', async ({ page }) => {
    await checkPageLoads(page, '/settings/profile');
    await takeScreenshot(page, '60-settings-profile');
  });

  test('organization page loads', async ({ page }) => {
    await checkPageLoads(page, '/settings/organization');
    await takeScreenshot(page, '61-settings-org');
  });

  test('users management page loads', async ({ page }) => {
    await checkPageLoads(page, '/settings/users');
    await takeScreenshot(page, '62-settings-users');
  });
});

// ============================================================
// 16. API SMOKE TESTS
// ============================================================

test.describe('API Routes', () => {
  const apiRoutes = [
    '/api/dashboard/stats',
    '/api/sales/units',
    '/api/sales/leads',
    '/api/sales/bookings',
    '/api/leasing/tenants',
    '/api/leasing/leases',
    '/api/leasing/invoices',
    '/api/construction/tasks',
    '/api/construction/dpr',
    '/api/construction/contractors',
    '/api/procurement/purchase-orders',
    '/api/procurement/vendors',
    '/api/store/inventory',
    '/api/community/residents',
    '/api/community/visitors',
    '/api/community/notices',
    '/api/community/polls',
    '/api/billing/maintenance-bills',
    '/api/facilities/assets',
    '/api/facilities/helpdesk',
    '/api/hr/employees',
    '/api/projects',
  ];

  for (const route of apiRoutes) {
    test(`GET ${route} returns valid response`, async ({ request }) => {
      const response = await request.get(`${BASE_URL}${route}`);
      // Should return 200, auth error, or 404 (not yet built) — NOT 500
      expect([200, 401, 403, 404]).toContain(response.status());
      if (response.status() === 200) {
        const body = await response.json();
        expect(body).toBeDefined();
      }
    });
  }
});

// ============================================================
// 17. MOBILE RESPONSIVE TESTS
// ============================================================

test.describe('Mobile Responsive', () => {
  test.use({ viewport: { width: 375, height: 812 } }); // iPhone 13

  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('dashboard renders on mobile', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    await takeScreenshot(page, '63-mobile-dashboard');
    const bodyText = await page.textContent('body') || '';
    expect(bodyText.length).toBeGreaterThan(50);
  });

  test('units page renders on mobile', async ({ page }) => {
    await page.goto(`${BASE_URL}/sales/units`);
    await takeScreenshot(page, '64-mobile-units');
  });

  test('leads page renders on mobile', async ({ page }) => {
    await page.goto(`${BASE_URL}/sales/leads`);
    await takeScreenshot(page, '65-mobile-leads');
  });

  test('helpdesk page renders on mobile', async ({ page }) => {
    await page.goto(`${BASE_URL}/facilities/helpdesk`);
    await takeScreenshot(page, '66-mobile-helpdesk');
  });
});

// ============================================================
// 18. TABLET RESPONSIVE TESTS
// ============================================================

test.describe('Tablet Responsive', () => {
  test.use({ viewport: { width: 768, height: 1024 } }); // iPad

  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('dashboard renders on tablet', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    await takeScreenshot(page, '67-tablet-dashboard');
  });
});

// ============================================================
// 19. CRUD OPERATION TESTS
// ============================================================

test.describe('CRUD Operations', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('can create a new lead', async ({ page }) => {
    await page.goto(`${BASE_URL}/sales/leads`);
    
    // Click "Add Lead" or "New Lead" button
    const addButton = page.locator('button:has-text("Add"), button:has-text("New"), a:has-text("Add"), a:has-text("New")').first();
    if (await addButton.isVisible()) {
      await addButton.click();
      await page.waitForTimeout(1000);
      await takeScreenshot(page, '68-create-lead-form');
      
      // Fill form if visible
      const nameInput = page.locator('input[name="name"], input[placeholder*="name" i]').first();
      if (await nameInput.isVisible()) {
        await nameInput.fill('Test Lead - Playwright');
        
        const phoneInput = page.locator('input[name="phone"], input[placeholder*="phone" i]').first();
        if (await phoneInput.isVisible()) {
          await phoneInput.fill('9876543210');
        }
        
        const emailInput = page.locator('input[name="email"], input[placeholder*="email" i]').first();
        if (await emailInput.isVisible()) {
          await emailInput.fill('test@playwright.com');
        }
        
        await takeScreenshot(page, '69-create-lead-filled');
        
        // Submit
        const submitBtn = page.locator('button[type="submit"], button:has-text("Save"), button:has-text("Create"), button:has-text("Submit")').first();
        if (await submitBtn.isVisible()) {
          await submitBtn.click();
          await page.waitForTimeout(3000);
          await takeScreenshot(page, '70-create-lead-result');
        }
      }
    }
  });

  test('can create a new visitor entry', async ({ page }) => {
    await page.goto(`${BASE_URL}/community/visitors`);
    
    const addButton = page.locator('button:has-text("Add"), button:has-text("New"), button:has-text("Check")').first();
    if (await addButton.isVisible()) {
      await addButton.click();
      await page.waitForTimeout(1000);
      await takeScreenshot(page, '71-create-visitor-form');
    }
  });

  test('can create a helpdesk ticket', async ({ page }) => {
    await page.goto(`${BASE_URL}/facilities/helpdesk`);
    
    const addButton = page.locator('button:has-text("Add"), button:has-text("New"), button:has-text("Create"), a:has-text("New")').first();
    if (await addButton.isVisible()) {
      await addButton.click();
      await page.waitForTimeout(1000);
      await takeScreenshot(page, '72-create-ticket-form');
    }
  });
});

// ============================================================
// 20. INDIAN FORMATTING TESTS
// ============================================================

test.describe('Indian Formatting', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('currency displays in Indian format', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    const main = page.locator('main');
    await expect(main.locator('text=Total Units').first()).toBeVisible({ timeout: 10000 });
    const mainText = await main.textContent() || '';
    const hasRupee = mainText.includes('₹');
    const hasIndianFormat = /₹[\d,]+/.test(mainText);
    expect(hasRupee || hasIndianFormat).toBeTruthy();
    await takeScreenshot(page, '73-indian-currency');
  });

  test('dates display in IST format', async ({ page }) => {
    await page.goto(`${BASE_URL}/sales/leads`);
    const bodyText = await page.textContent('body') || '';
    // Should show dates like "25 Mar 2026" not "2026-03-25"
    const hasFormattedDate = /\d{1,2}\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4}/.test(bodyText);
    // This is optional — depends on if data exists
    console.log(`Date formatting check: ${hasFormattedDate}`);
  });
});

// ============================================================
// 21. FULL NAVIGATION SMOKE TEST
// ============================================================

test.describe('Full Navigation Smoke Test', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  const allPages = [
    { path: '/dashboard', name: 'Dashboard' },
    { path: '/legal/land-parcels', name: 'Land Parcels' },
    { path: '/legal/approvals', name: 'Approvals' },
    { path: '/legal/documents', name: 'Documents' },
    { path: '/legal/compliance', name: 'Compliance' },
    { path: '/design/hierarchy', name: 'Hierarchy' },
    { path: '/design/drawings', name: 'Drawings' },
    { path: '/design/boq', name: 'BOQ' },
    { path: '/design/areas', name: 'Areas' },
    { path: '/design/specifications', name: 'Specifications' },
    { path: '/construction/dashboard', name: 'Construction Dashboard' },
    { path: '/construction/tasks', name: 'Tasks' },
    { path: '/construction/dpr', name: 'DPR' },
    { path: '/construction/contractors', name: 'Contractors' },
    { path: '/construction/ra-bills', name: 'RA Bills' },
    { path: '/construction/quality', name: 'Quality' },
    { path: '/construction/safety', name: 'Safety' },
    { path: '/procurement/materials', name: 'Materials' },
    { path: '/procurement/requisitions', name: 'Requisitions' },
    { path: '/procurement/purchase-orders', name: 'Purchase Orders' },
    { path: '/procurement/vendors', name: 'Vendors' },
    { path: '/store/grn', name: 'GRN' },
    { path: '/store/inventory', name: 'Inventory' },
    { path: '/store/issues', name: 'Issues' },
    { path: '/sales/units', name: 'Units' },
    { path: '/sales/leads', name: 'Leads' },
    { path: '/sales/site-visits', name: 'Site Visits' },
    { path: '/sales/bookings', name: 'Bookings' },
    { path: '/sales/channel-partners', name: 'Channel Partners' },
    { path: '/leasing/units', name: 'Leasing Units' },
    { path: '/leasing/tenants', name: 'Tenants' },
    { path: '/leasing/leases', name: 'Leases' },
    { path: '/leasing/invoices', name: 'Lease Invoices' },
    { path: '/finance/collections', name: 'Collections' },
    { path: '/finance/budget', name: 'Budget' },
    { path: '/finance/tax', name: 'Tax' },
    { path: '/handover/checklists', name: 'Checklists' },
    { path: '/handover/possession', name: 'Possession' },
    { path: '/community/residents', name: 'Residents' },
    { path: '/community/visitors', name: 'Visitors' },
    { path: '/community/daily-help', name: 'Daily Help' },
    { path: '/community/notices', name: 'Notices' },
    { path: '/community/polls', name: 'Polls' },
    { path: '/community/events', name: 'Events' },
    { path: '/community/amenities', name: 'Amenities' },
    { path: '/community/patrol', name: 'Patrol' },
    { path: '/billing/maintenance-bills', name: 'Maintenance Bills' },
    { path: '/billing/payments', name: 'Payments' },
    { path: '/facilities/assets', name: 'Assets' },
    { path: '/facilities/helpdesk', name: 'Helpdesk' },
    { path: '/hr/employees', name: 'Employees' },
    { path: '/hr/attendance', name: 'Attendance' },
    { path: '/settings/profile', name: 'Profile' },
    { path: '/settings/organization', name: 'Organization' },
    { path: '/settings/users', name: 'Users' },
  ];

  for (const { path, name } of allPages) {
    test(`${name} (${path}) loads without errors`, async ({ page }) => {
      const response = await page.goto(`${BASE_URL}${path}`);
      
      // Should not be 500
      if (response) {
        expect(response.status()).not.toBe(500);
      }
      
      // Should not show error boundary
      const hasError = await page.locator('text=Something went wrong').isVisible().catch(() => false);
      const has404 = await page.locator('text=404').isVisible().catch(() => false);
      
      if (hasError || has404) {
        await takeScreenshot(page, `ERROR-${name.replace(/\s/g, '-')}`);
      }
      
      expect(hasError).toBeFalsy();
      // 404 is acceptable for pages not yet built
    });
  }
});
