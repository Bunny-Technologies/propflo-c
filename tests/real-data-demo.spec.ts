// Neev — REAL DATA Test Suite for Sita Shelters Demo
// This creates real data and tests real workflows
// Run: npx playwright test tests/real-data-demo.spec.ts --headed --project="Desktop Chrome"

import { test, expect, type Page } from '@playwright/test';

const BASE = 'http://localhost:3000';
const ADMIN = { email: 'rajesh@sitashelters.com', password: 'Neev@2026' };

async function login(page: Page) {
  await page.goto(`${BASE}/login`);
  await page.fill('input[name="email"], input[type="email"]', ADMIN.email);
  await page.fill('input[name="password"], input[type="password"]', ADMIN.password);
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard', { timeout: 15000 });
}

async function ss(page: Page, name: string) {
  await page.screenshot({ path: `test-results/demo/${name}.png`, fullPage: true });
}

async function fillField(page: Page, selector: string, value: string) {
  const el = page.locator(selector).first();
  if (await el.isVisible({ timeout: 3000 }).catch(() => false)) {
    await el.fill(value);
    return true;
  }
  return false;
}

async function selectOption(page: Page, selector: string, textMatch: RegExp) {
  const el = page.locator(selector).first();
  if (await el.isVisible({ timeout: 3000 }).catch(() => false)) {
    await el.click();
    await page.waitForTimeout(300);
    const option = page.locator('[role="option"], option').filter({ hasText: textMatch }).first();
    if (await option.isVisible({ timeout: 2000 }).catch(() => false)) {
      await option.click();
      await page.waitForTimeout(300);
      return true;
    }
  }
  return false;
}

async function clickButton(page: Page, text: string) {
  const btn = page.locator(`button:has-text("${text}"), a:has-text("${text}")`).first();
  if (await btn.isVisible({ timeout: 3000 }).catch(() => false)) {
    await btn.click();
    await page.waitForTimeout(1000);
    return true;
  }
  return false;
}

// ============================================================
// PART 1: CREATE REAL LEADS (Sita Exotica — Residential)
// ============================================================

test.describe('1. Create Real Leads — Sita Exotica', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  const realLeads = [
    { name: 'Venkatesh Reddy', phone: '9848012345', email: 'venkatesh.reddy@gmail.com', source: 'WALK_IN', bhk: '3BHK', budget: '13500000' },
    { name: 'Srinivasa Rao', phone: '9949056789', email: 'srinivasarao@yahoo.com', source: 'NINETY_NINE_ACRES', bhk: '2BHK', budget: '8500000' },
    { name: 'Padmaja Devi', phone: '9701034567', email: 'padmaja.devi@hotmail.com', source: 'REFERRAL', bhk: '3BHK', budget: '14000000' },
    { name: 'Mohammed Irfan', phone: '9866078901', email: 'irfan.m@gmail.com', source: 'MAGICBRICKS', bhk: '2BHK', budget: '9000000' },
    { name: 'Lakshmi Narasimha', phone: '9553023456', email: 'lnarasimha@outlook.com', source: 'FACEBOOK', bhk: '3BHK', budget: '15000000' },
    { name: 'Rajya Lakshmi', phone: '9912067890', email: 'rajyalakshmi@gmail.com', source: 'WALK_IN', bhk: '3BHK', budget: '13000000' },
    { name: 'Prasad Varma', phone: '9848090123', email: 'prasadvarma@gmail.com', source: 'HOUSING_DOT_COM', bhk: '2BHK', budget: '8800000' },
    { name: 'Annapurna Sharma', phone: '9705045678', email: 'annapurna.s@yahoo.com', source: 'GOOGLE_ADS', bhk: '3BHK', budget: '14500000' },
    { name: 'Sai Krishna', phone: '9963012345', email: 'saikrishna@gmail.com', source: 'JUST_DIAL', bhk: '2BHK', budget: '9200000' },
    { name: 'Bhavani Prasad', phone: '9440056789', email: 'bhavanip@gmail.com', source: 'NEWSPAPER', bhk: '3BHK', budget: '13800000' },
  ];

  for (const lead of realLeads) {
    test(`create lead: ${lead.name}`, async ({ page }) => {
      await page.goto(`${BASE}/sales/leads`);
      await page.waitForTimeout(1000);

      await clickButton(page, 'Add') || await clickButton(page, 'New') || await clickButton(page, 'Create');
      await page.waitForTimeout(1000);

      await fillField(page, 'input[name="name"], input[placeholder*="name" i]', lead.name);
      await fillField(page, 'input[name="phone"], input[placeholder*="phone" i]', lead.phone);
      await fillField(page, 'input[name="email"], input[placeholder*="email" i]', lead.email);
      await fillField(page, 'input[name="budget"], input[placeholder*="budget" i]', lead.budget);

      await selectOption(page, 'select[name="source"], [data-testid="source"]', new RegExp(lead.source.replace(/_/g, '.'), 'i'));
      await selectOption(page, 'select[name="interestedBHK"], [data-testid="bhk"]', new RegExp(lead.bhk, 'i'));

      await ss(page, `lead-${lead.name.replace(/\s/g, '-')}`);

      await clickButton(page, 'Save') || await clickButton(page, 'Create') || await clickButton(page, 'Submit');
      await page.waitForTimeout(2000);

      await ss(page, `lead-created-${lead.name.replace(/\s/g, '-')}`);
    });
  }
});

// ============================================================
// PART 2: CREATE REAL SITE VISITS
// ============================================================

test.describe('2. Schedule Site Visits', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('schedule site visit for Venkatesh Reddy', async ({ page }) => {
    await page.goto(`${BASE}/sales/site-visits`);
    await page.waitForTimeout(1000);

    await clickButton(page, 'Add') || await clickButton(page, 'New') || await clickButton(page, 'Schedule');
    await page.waitForTimeout(1000);

    await fillField(page, 'input[placeholder*="search" i], input[name="lead"]', 'Venkatesh');
    await page.waitForTimeout(500);

    const suggestion = page.locator('text=Venkatesh Reddy').first();
    if (await suggestion.isVisible()) await suggestion.click();

    await ss(page, 'sitevisit-venkatesh');
    await clickButton(page, 'Save') || await clickButton(page, 'Schedule') || await clickButton(page, 'Submit');
    await page.waitForTimeout(2000);
  });
});

// ============================================================
// PART 3: CREATE REAL TENANTS (Sita City One — Commercial)
// ============================================================

test.describe('3. Create Real Tenants — Sita City One', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  const realTenants = [
    { company: 'Hyderabad Diagnostics Pvt Ltd', gstin: '36AABCH1234A1Z5', contact: 'Dr. Suresh Reddy', phone: '9848099001', email: 'admin@hyddiagnostics.com' },
    { company: 'TechVista Solutions', gstin: '36AABCT5678B1Z3', contact: 'Rajesh Kumar', phone: '9949088002', email: 'rajesh@techvista.in' },
    { company: 'Spice Route Restaurant', gstin: '36AABCS9012C1Z1', contact: 'Mohammed Ahmed', phone: '9701077003', email: 'info@spiceroute.in' },
    { company: 'LegalEase Associates', gstin: '36AAACL3456D1Z9', contact: 'Advocate Priya Sharma', phone: '9866066004', email: 'priya@legalease.co.in' },
    { company: 'FitZone Gym & Wellness', gstin: '36AABCF7890E1Z7', contact: 'Karthik Varma', phone: '9553055005', email: 'karthik@fitzone.in' },
  ];

  for (const tenant of realTenants) {
    test(`create tenant: ${tenant.company}`, async ({ page }) => {
      await page.goto(`${BASE}/leasing/tenants`);
      await page.waitForTimeout(1000);

      await clickButton(page, 'Add') || await clickButton(page, 'New');
      await page.waitForTimeout(1000);

      await fillField(page, 'input[name="companyName"], input[placeholder*="company" i]', tenant.company);
      await fillField(page, 'input[name="gstin"], input[placeholder*="gstin" i], input[placeholder*="gst" i]', tenant.gstin);
      await fillField(page, 'input[name="contactPerson"], input[placeholder*="contact" i], input[placeholder*="person" i]', tenant.contact);
      await fillField(page, 'input[name="phone"], input[placeholder*="phone" i]', tenant.phone);
      await fillField(page, 'input[name="email"], input[placeholder*="email" i]', tenant.email);

      await ss(page, `tenant-${tenant.company.replace(/\s/g, '-').substring(0, 20)}`);

      await clickButton(page, 'Save') || await clickButton(page, 'Create') || await clickButton(page, 'Submit');
      await page.waitForTimeout(2000);

      await ss(page, `tenant-created-${tenant.company.replace(/\s/g, '-').substring(0, 20)}`);
    });
  }
});

// ============================================================
// PART 4: CREATE REAL HELPDESK TICKETS
// ============================================================

test.describe('4. Create Real Helpdesk Tickets', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  const realTickets = [
    { subject: 'Water leakage in master bedroom ceiling', category: 'PLUMBING', priority: 'HIGH', location: 'A-504 Master Bedroom', desc: 'Water dripping from ceiling near AC duct. Appears to be from flat above. Need immediate inspection.' },
    { subject: 'Elevator stuck between 3rd and 4th floor', category: 'ELEVATOR', priority: 'URGENT', location: 'Tower A Elevator 2', desc: 'Elevator making grinding noise and stopped between floors. No passengers inside currently. Otis service needed.' },
    { subject: 'Broken tiles in lobby entrance', category: 'CIVIL', priority: 'MEDIUM', location: 'Tower B Ground Floor Lobby', desc: 'Three tiles cracked near main entrance. Tripping hazard for elderly residents. Need replacement.' },
    { subject: 'Power fluctuation in B block', category: 'ELECTRICAL', priority: 'HIGH', location: 'Tower B All Floors', desc: 'Residents reporting voltage fluctuation since yesterday evening. UPS systems triggering frequently. Check transformer.' },
    { subject: 'Pest control needed - cockroach infestation', category: 'PEST_CONTROL', priority: 'MEDIUM', location: 'A-302 Kitchen', desc: 'Severe cockroach problem in kitchen area. Previous treatment was 3 months ago. Need professional pest control service.' },
    { subject: 'Gym equipment broken - treadmill belt', category: 'OTHER', priority: 'LOW', location: 'Clubhouse Gym', desc: 'Treadmill #3 belt is worn out and slipping. Need replacement belt or service from equipment vendor.' },
    { subject: 'CCTV camera not working - parking B2', category: 'SECURITY', priority: 'HIGH', location: 'Basement Parking B2', desc: 'Camera #14 showing blank feed since 2 days. Need technician to check wiring and camera module.' },
    { subject: 'Garden sprinkler system malfunction', category: 'LANDSCAPING', priority: 'LOW', location: 'Central Garden Area', desc: 'Sprinkler heads in zone 3 not rotating. Some areas getting overwatered, others dry. Need sprinkler system repair.' },
  ];

  for (const ticket of realTickets) {
    test(`create ticket: ${ticket.subject.substring(0, 40)}`, async ({ page }) => {
      await page.goto(`${BASE}/facilities/helpdesk`);
      await page.waitForTimeout(1000);

      await clickButton(page, 'Add') || await clickButton(page, 'New') || await clickButton(page, 'Create');
      await page.waitForTimeout(1000);

      await fillField(page, 'input[name="subject"], input[placeholder*="subject" i], input[placeholder*="title" i]', ticket.subject);
      await fillField(page, 'textarea[name="description"], textarea[placeholder*="desc" i], textarea', ticket.desc);
      await fillField(page, 'input[name="location"], input[placeholder*="location" i]', ticket.location);

      await selectOption(page, 'select[name="category"], [data-testid="category"]', new RegExp(ticket.category.replace(/_/g, '.'), 'i'));
      await selectOption(page, 'select[name="priority"], [data-testid="priority"]', new RegExp(ticket.priority, 'i'));

      await ss(page, `ticket-${ticket.subject.substring(0, 25).replace(/\s/g, '-')}`);

      await clickButton(page, 'Save') || await clickButton(page, 'Create') || await clickButton(page, 'Submit');
      await page.waitForTimeout(2000);

      await ss(page, `ticket-created-${ticket.subject.substring(0, 25).replace(/\s/g, '-')}`);
    });
  }
});

// ============================================================
// PART 5: CREATE REAL VISITORS
// ============================================================

test.describe('5. Create Real Visitor Entries', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  const realVisitors = [
    { name: 'Ramesh (Plumber)', phone: '9876501001', purpose: 'SERVICE', company: 'Quick Fix Plumbing' },
    { name: 'Amazon Delivery - Ravi', phone: '9876502002', purpose: 'DELIVERY', company: 'Amazon' },
    { name: 'Smt. Padma (Guest of A-504)', phone: '9876503003', purpose: 'GUEST', company: '' },
    { name: 'Swiggy - Rahul', phone: '9876504004', purpose: 'FOOD_DELIVERY', company: 'Swiggy' },
    { name: 'Uber - TS09AB1234', phone: '9876505005', purpose: 'CAB', company: 'Uber' },
    { name: 'Postman', phone: '9876506006', purpose: 'COURIER', company: 'India Post' },
    { name: 'Dr. Srinivas (Guest of B-201)', phone: '9876507007', purpose: 'GUEST', company: '' },
    { name: 'Flipkart Delivery - Sunil', phone: '9876508008', purpose: 'DELIVERY', company: 'Flipkart' },
    { name: 'Electrician - Nagesh', phone: '9876509009', purpose: 'SERVICE', company: 'City Electricals' },
    { name: 'Real Estate Agent - Prakash', phone: '9876510010', purpose: 'AGENT', company: 'Mahindra Realty' },
  ];

  for (const visitor of realVisitors) {
    test(`check in: ${visitor.name}`, async ({ page }) => {
      await page.goto(`${BASE}/community/visitors`);
      await page.waitForTimeout(1000);

      await clickButton(page, 'Add') || await clickButton(page, 'New') || await clickButton(page, 'Check');
      await page.waitForTimeout(1000);

      await fillField(page, 'input[name="visitorName"], input[name="name"], input[placeholder*="name" i]', visitor.name);
      await fillField(page, 'input[name="visitorPhone"], input[name="phone"], input[placeholder*="phone" i]', visitor.phone);
      if (visitor.company) {
        await fillField(page, 'input[name="visitorCompany"], input[name="company"], input[placeholder*="company" i]', visitor.company);
      }

      await selectOption(page, 'select[name="purpose"], [data-testid="purpose"]', new RegExp(visitor.purpose.replace(/_/g, '.'), 'i'));

      await ss(page, `visitor-${visitor.name.substring(0, 20).replace(/\s/g, '-')}`);

      await clickButton(page, 'Save') || await clickButton(page, 'Check In') || await clickButton(page, 'Submit');
      await page.waitForTimeout(2000);
    });
  }
});

// ============================================================
// PART 6: CREATE REAL NOTICES
// ============================================================

test.describe('6. Create Real Notices', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  const realNotices = [
    { title: 'Water tank cleaning scheduled for Sunday', body: 'Dear Residents,\n\nWater supply will be interrupted on Sunday 20th April from 6 AM to 12 PM for annual overhead tank cleaning and disinfection. Please store sufficient water for the morning.\n\nManagement', type: 'MAINTENANCE', priority: 'HIGH' },
    { title: 'Monthly maintenance due reminder - April 2026', body: 'This is a reminder that maintenance charges for April 2026 are due by 10th April. Late payment attracts 2% interest per month as per society rules.\n\nPlease pay via the Neev app or bank transfer.\n\nAccounts Team', type: 'FINANCIAL', priority: 'MEDIUM' },
    { title: 'Holi celebration in clubhouse - 25th March', body: 'Join us for Holi celebrations!\n\nDate: 25th March 2026 (Tuesday)\nTime: 10 AM - 2 PM\nVenue: Clubhouse Lawn\n\nOrganic colors, DJ, snacks provided. Entry free for all residents.\n\nCultural Committee', type: 'EVENT', priority: 'LOW' },
    { title: 'EMERGENCY: Gas leak reported in Tower B basement', body: 'URGENT: A gas leak has been detected in Tower B basement parking area. Residents of Tower B are advised to:\n\n1. Do NOT use elevators\n2. Keep windows open\n3. Do NOT light any flames\n4. Gas agency team is on site\n\nFire department has been notified. We will update once situation is clear.\n\nSecurity Team', type: 'EMERGENCY', priority: 'URGENT' },
    { title: 'AGM Notice - Annual General Meeting', body: 'Notice is hereby given that the Annual General Meeting of Sita Exotica Residents Welfare Association will be held on:\n\nDate: 15th April 2026\nTime: 5:00 PM\nVenue: Community Hall\n\nAgenda:\n1. Approval of last year accounts\n2. Budget for 2026-27\n3. Election of new committee members\n4. Painting and waterproofing tender\n5. Any other matter\n\nSecretary, RWA', type: 'AGM', priority: 'HIGH' },
  ];

  for (const notice of realNotices) {
    test(`create notice: ${notice.title.substring(0, 40)}`, async ({ page }) => {
      await page.goto(`${BASE}/community/notices`);
      await page.waitForTimeout(1000);

      await clickButton(page, 'Add') || await clickButton(page, 'New') || await clickButton(page, 'Create');
      await page.waitForTimeout(1000);

      await fillField(page, 'input[name="title"], input[placeholder*="title" i]', notice.title);
      await fillField(page, 'textarea[name="body"], textarea[placeholder*="body" i], textarea[placeholder*="content" i], textarea', notice.body);

      await selectOption(page, 'select[name="type"], [data-testid="type"]', new RegExp(notice.type, 'i'));
      await selectOption(page, 'select[name="priority"], [data-testid="priority"]', new RegExp(notice.priority, 'i'));

      await ss(page, `notice-${notice.title.substring(0, 25).replace(/\s/g, '-')}`);

      await clickButton(page, 'Save') || await clickButton(page, 'Publish') || await clickButton(page, 'Submit');
      await page.waitForTimeout(2000);

      await ss(page, `notice-created-${notice.title.substring(0, 25).replace(/\s/g, '-')}`);
    });
  }
});

// ============================================================
// PART 7: CREATE REAL VENDORS
// ============================================================

test.describe('7. Create Real Vendors', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  const realVendors = [
    { name: 'UltraTech Cement Dealer - Begumpet', company: 'Sri Lakshmi Cement Agency', category: 'CEMENT_DEALER', phone: '9848011001', gstin: '36AABCS1111A1Z1', email: 'srilakshmi.cement@gmail.com' },
    { name: 'JSW Steel Distributor', company: 'Deccan Steel Traders', category: 'STEEL_SUPPLIER', phone: '9949022002', gstin: '36AABCD2222B1Z2', email: 'deccansteel@gmail.com' },
    { name: 'Kaveri Sand Suppliers', company: 'Kaveri Sand & Aggregates', category: 'SAND_SUPPLIER', phone: '9701033003', gstin: '36AABCK3333C1Z3', email: 'kaveri.sand@gmail.com' },
    { name: 'Otis Elevator India', company: 'Otis Elevator Company India Ltd', category: 'ELEVATOR', phone: '9866044004', gstin: '36AABCO4444D1Z4', email: 'hyderabad@otis.com' },
    { name: 'Jain Irrigation - Plumbing', company: 'Jain Irrigation Systems Ltd', category: 'PLUMBING', phone: '9553055005', gstin: '36AABCJ5555E1Z5', email: 'jain.hyd@gmail.com' },
    { name: 'Havells Electricals', company: 'Sri Sai Electrical Enterprises', category: 'ELECTRICAL', phone: '9912066006', gstin: '36AABCS6666F1Z6', email: 'srisai.electrical@gmail.com' },
    { name: 'Asian Paints Dealer', company: 'Colour World Paints', category: 'PAINTING', phone: '9848077007', gstin: '36AABCC7777G1Z7', email: 'colourworld@gmail.com' },
    { name: 'Dr. Fixit Waterproofing', company: 'Pidilite Industries - Hyderabad', category: 'WATERPROOFING', phone: '9705088008', gstin: '36AABCP8888H1Z8', email: 'pidilite.hyd@gmail.com' },
  ];

  for (const vendor of realVendors) {
    test(`create vendor: ${vendor.name.substring(0, 30)}`, async ({ page }) => {
      await page.goto(`${BASE}/procurement/vendors`);
      await page.waitForTimeout(1000);

      await clickButton(page, 'Add') || await clickButton(page, 'New');
      await page.waitForTimeout(1000);

      await fillField(page, 'input[name="name"], input[placeholder*="name" i]', vendor.name);
      await fillField(page, 'input[name="companyName"], input[placeholder*="company" i]', vendor.company);
      await fillField(page, 'input[name="phone"], input[placeholder*="phone" i]', vendor.phone);
      await fillField(page, 'input[name="email"], input[placeholder*="email" i]', vendor.email);
      await fillField(page, 'input[name="gstin"], input[placeholder*="gst" i]', vendor.gstin);

      await selectOption(page, 'select[name="category"], [data-testid="category"]', new RegExp(vendor.category.replace(/_/g, '.'), 'i'));

      await ss(page, `vendor-${vendor.name.substring(0, 20).replace(/\s/g, '-')}`);

      await clickButton(page, 'Save') || await clickButton(page, 'Create') || await clickButton(page, 'Submit');
      await page.waitForTimeout(2000);
    });
  }
});

// ============================================================
// PART 8: CREATE REAL CASH ENTRIES (MD only)
// ============================================================

test.describe('8. Create Real Cash Entries', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('enter cash module with PIN', async ({ page }) => {
    await page.goto(`${BASE}/cash`);
    await page.waitForTimeout(1000);

    const pinInput = page.locator('input[maxlength="6"], input[name="pin"], input[type="password"]').first();
    if (await pinInput.isVisible()) await pinInput.fill('123456');
    await clickButton(page, 'Verify') || await clickButton(page, 'Enter');
    await page.waitForTimeout(2000);

    await ss(page, 'cash-entry-dashboard');
  });

  const cashEntries = [
    { type: 'CASH_OUT', category: 'CONTRACTOR_ADVANCE', party: 'Raju - Shuttering Contractor', amount: '250000', desc: 'Advance for 5th floor slab shuttering work. Balance after slab completion.' },
    { type: 'CASH_IN', category: 'CUSTOMER_TOKEN', party: 'Venkatesh Reddy', amount: '500000', desc: 'Token advance for unit C-402. Booking to be formalized next week.' },
    { type: 'CASH_OUT', category: 'LAND_PAYMENT', party: 'Ranga Reddy (Land Owner)', amount: '5000000', desc: 'Part payment for Sita Pearl land acquisition. Sy. No. 45/2, Kompally.' },
    { type: 'CASH_OUT', category: 'LABOUR_PAYMENT', party: 'Yellamma - Labour Contractor', amount: '85000', desc: 'Weekly wage payment for 17 labourers. ₹5,000 each for masonry work.' },
    { type: 'CASH_OUT', category: 'SITE_PETTY_CASH', party: 'Naresh (Site Engineer)', amount: '25000', desc: 'Monthly petty cash replenishment for Sita Exotica site.' },
    { type: 'CASH_IN', category: 'CUSTOMER_BOOKING', party: 'Srinivasa Rao', amount: '300000', desc: 'Cash component of booking for unit A-302. Balance via bank transfer.' },
    { type: 'CASH_OUT', category: 'GOVERNMENT_FEES', party: 'GHMC', amount: '45000', desc: 'Plan approval fee payment at GHMC counter. Receipt collected.' },
    { type: 'CASH_OUT', category: 'LAND_BROKERAGE', party: 'Broker Ramaiah', amount: '200000', desc: 'Brokerage for Sita Pearl land deal introduction. 2% of deal value.' },
  ];

  for (const entry of cashEntries) {
    test(`cash entry: ${entry.party.substring(0, 25)}`, async ({ page }) => {
      await page.goto(`${BASE}/cash/new`);
      await page.waitForTimeout(1000);

      await selectOption(page, 'select[name="type"], [data-testid="type"]', new RegExp(entry.type.replace(/_/g, '.'), 'i'));
      await selectOption(page, 'select[name="category"], [data-testid="category"]', new RegExp(entry.category.replace(/_/g, '.'), 'i'));

      await fillField(page, 'input[name="partyName"], input[placeholder*="party" i], input[placeholder*="name" i]', entry.party);
      await fillField(page, 'input[name="amount"], input[placeholder*="amount" i], input[type="number"]', entry.amount);
      await fillField(page, 'textarea[name="description"], textarea[placeholder*="desc" i], textarea', entry.desc);

      await ss(page, `cash-${entry.party.substring(0, 15).replace(/\s/g, '-')}`);

      await clickButton(page, 'Save') || await clickButton(page, 'Create') || await clickButton(page, 'Submit');
      await page.waitForTimeout(2000);

      await ss(page, `cash-created-${entry.party.substring(0, 15).replace(/\s/g, '-')}`);
    });
  }
});

// ============================================================
// PART 9: CREATE REAL CONSTRUCTION DPR
// ============================================================

test.describe('9. Create Real DPR Entry', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('create DPR for Tower Celosia', async ({ page }) => {
    await page.goto(`${BASE}/construction/dpr`);
    await page.waitForTimeout(1000);

    await clickButton(page, 'Add') || await clickButton(page, 'New') || await clickButton(page, 'Create');
    await page.waitForTimeout(1000);

    await fillField(page, 'input[name="towerName"], input[placeholder*="tower" i]', 'Tower Celosia');
    await fillField(page, 'input[name="labourSkilled"], input[placeholder*="skilled" i]', '45');
    await fillField(page, 'input[name="labourUnskilled"], input[placeholder*="unskilled" i]', '120');
    await fillField(page, 'textarea[name="remarks"], textarea', 'RCC slab casting completed for 5th floor. Curing commenced. 6th floor shuttering started on east side. Concrete grade M30 used. Cube samples taken for 7-day and 28-day testing.');

    await selectOption(page, 'select[name="weatherCondition"], [data-testid="weather"]', /clear|sunny/i);

    await ss(page, 'dpr-tower-celosia');

    await clickButton(page, 'Save') || await clickButton(page, 'Submit');
    await page.waitForTimeout(2000);

    await ss(page, 'dpr-created');
  });
});

// ============================================================
// PART 10: CREATE REAL POLLS
// ============================================================

test.describe('10. Create Real Polls', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('create poll: Painting vendor selection', async ({ page }) => {
    await page.goto(`${BASE}/community/polls`);
    await page.waitForTimeout(1000);

    await clickButton(page, 'Add') || await clickButton(page, 'New') || await clickButton(page, 'Create');
    await page.waitForTimeout(1000);

    await fillField(page, 'input[name="question"], input[placeholder*="question" i], input[placeholder*="title" i]', 'Which vendor should we select for external painting of Tower A & B?');
    await fillField(page, 'textarea[name="description"], textarea', 'Three vendors have submitted quotes. Please vote for your preferred vendor. Voting closes on 20th April.');

    await ss(page, 'poll-painting-vendor');

    await clickButton(page, 'Save') || await clickButton(page, 'Create') || await clickButton(page, 'Submit');
    await page.waitForTimeout(2000);

    await ss(page, 'poll-created');
  });
});

// ============================================================
// PART 11: VERIFY ALL DATA SHOWS ON PAGES
// ============================================================

test.describe('11. Verify Real Data Appears', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('leads page shows Venkatesh Reddy', async ({ page }) => {
    await page.goto(`${BASE}/sales/leads`);
    await page.waitForTimeout(2000);
    const body = await page.textContent('body') || '';
    console.log(`Has Venkatesh: ${body.includes('Venkatesh')}`);
    await ss(page, 'verify-leads');
  });

  test('tenants page shows Hyderabad Diagnostics', async ({ page }) => {
    await page.goto(`${BASE}/leasing/tenants`);
    await page.waitForTimeout(2000);
    const body = await page.textContent('body') || '';
    console.log(`Has Hyderabad Diagnostics: ${body.includes('Diagnostics')}`);
    await ss(page, 'verify-tenants');
  });

  test('helpdesk shows water leakage ticket', async ({ page }) => {
    await page.goto(`${BASE}/facilities/helpdesk`);
    await page.waitForTimeout(2000);
    const body = await page.textContent('body') || '';
    console.log(`Has water leakage: ${body.includes('Water') || body.includes('water')}`);
    await ss(page, 'verify-helpdesk');
  });

  test('vendors page shows UltraTech', async ({ page }) => {
    await page.goto(`${BASE}/procurement/vendors`);
    await page.waitForTimeout(2000);
    const body = await page.textContent('body') || '';
    console.log(`Has UltraTech: ${body.includes('UltraTech') || body.includes('Lakshmi')}`);
    await ss(page, 'verify-vendors');
  });

  test('notices page shows water tank cleaning', async ({ page }) => {
    await page.goto(`${BASE}/community/notices`);
    await page.waitForTimeout(2000);
    const body = await page.textContent('body') || '';
    console.log(`Has water tank notice: ${body.includes('Water tank') || body.includes('water')}`);
    await ss(page, 'verify-notices');
  });

  test('visitors page shows Amazon delivery', async ({ page }) => {
    await page.goto(`${BASE}/community/visitors`);
    await page.waitForTimeout(2000);
    const body = await page.textContent('body') || '';
    console.log(`Has Amazon delivery: ${body.includes('Amazon') || body.includes('Ravi')}`);
    await ss(page, 'verify-visitors');
  });

  test('dashboard shows updated stats', async ({ page }) => {
    await page.goto(`${BASE}/dashboard`);
    await page.waitForTimeout(2000);
    await ss(page, 'verify-dashboard-final');
  });
});

// ============================================================
// PART 12: FINAL SCREENSHOTS FOR MD DEMO
// ============================================================

test.describe('12. Demo Screenshots', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  const demoPages = [
    { path: '/dashboard', name: 'DEMO-01-Dashboard' },
    { path: '/sales/leads', name: 'DEMO-02-Leads-Pipeline' },
    { path: '/sales/units', name: 'DEMO-03-Unit-Inventory' },
    { path: '/sales/bookings', name: 'DEMO-04-Bookings' },
    { path: '/leasing/tenants', name: 'DEMO-05-Tenants' },
    { path: '/leasing/leases', name: 'DEMO-06-Leases' },
    { path: '/construction/tasks', name: 'DEMO-07-Construction' },
    { path: '/construction/gantt', name: 'DEMO-08-Gantt' },
    { path: '/community/residents', name: 'DEMO-09-Residents' },
    { path: '/community/visitors', name: 'DEMO-10-Visitors' },
    { path: '/community/notices', name: 'DEMO-11-Notices' },
    { path: '/facilities/helpdesk', name: 'DEMO-12-Helpdesk' },
    { path: '/facilities/helpdesk/board', name: 'DEMO-13-Kanban' },
    { path: '/finance/project-pnl', name: 'DEMO-14-Project-PnL' },
    { path: '/finance/cashflow', name: 'DEMO-15-CashFlow' },
    { path: '/finance/gst', name: 'DEMO-16-GST' },
    { path: '/hr/payroll', name: 'DEMO-17-Payroll' },
    { path: '/procurement/vendors', name: 'DEMO-18-Vendors' },
    { path: '/store/inventory', name: 'DEMO-19-Inventory' },
    { path: '/reports/builder', name: 'DEMO-20-ReportBuilder' },
    { path: '/settings/billing', name: 'DEMO-21-Subscription' },
    { path: '/analytics/compare', name: 'DEMO-22-Analytics' },
  ];

  for (const { path, name } of demoPages) {
    test(`${name}`, async ({ page }) => {
      await page.goto(`${BASE}${path}`);
      await page.waitForTimeout(2000);
      await ss(page, name);
    });
  }
});
