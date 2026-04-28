# Neev — Complete Demo Guide

> **URL:** [https://app.neev.city](https://app.neev.city)
> **Organization:** The Phoenix Malls Limited
> **Demo password (all users):** `Phoenix@2026`

---

## Table of Contents

1. [Login Credentials](#1-login-credentials)
2. [Project Context](#2-project-context)
3. [Dashboard](#3-dashboard)
4. [CRM — Sales Pipeline](#4-crm--sales-pipeline)
5. [CRM — Leasing](#5-crm--leasing)
6. [CRM — Community](#6-crm--community)
7. [ERP — Legal & Land](#7-erp--legal--land)
8. [ERP — Design & Planning](#8-erp--design--planning)
9. [ERP — Construction](#9-erp--construction)
10. [ERP — Procurement](#10-erp--procurement)
11. [ERP — Store & Inventory](#11-erp--store--inventory)
12. [ERP — Finance](#12-erp--finance)
13. [ERP — HR & Payroll](#13-erp--hr--payroll)
14. [ERP — Handover](#14-erp--handover)
15. [FMS — Billing](#15-fms--billing)
16. [FMS — Facilities](#16-fms--facilities)
17. [FMS — Security](#17-fms--security)
18. [FMS — Utilities](#18-fms--utilities)
19. [Cash Management](#19-cash-management)
20. [Analytics & Reports](#20-analytics--reports)
21. [Settings & Administration](#21-settings--administration)
22. [External Portals](#22-external-portals)
23. [Role-Based Demo Scripts](#23-role-based-demo-scripts)
24. [Technical Architecture](#24-technical-architecture)

---

## 1. Login Credentials

### Staff Users

| # | Email | Role | Name | Sidebar Access |
|---|-------|------|------|----------------|
| 1 | `atul.ruia@phoenixmalls.com` | ORG_ADMIN | Atul Ruia (MD) | Full access — all modules |
| 2 | `shishir.desai@phoenixmalls.com` | PROJECT_MANAGER | Shishir Desai | Full access — all modules |
| 3 | `rajiv.mangla@phoenixmalls.com` | SALES_HEAD | Rajiv Mangla | CRM only (Sales or Leasing based on project type) |
| 4 | `priya.sharma@phoenixmalls.com` | SALES_EXEC | Priya Sharma | CRM only (Sales or Leasing based on project type) |
| 5 | `vikram.mehta@phoenixmalls.com` | FINANCE_MANAGER | Vikram Mehta | ERP — Finance only |
| 6 | `neha.patil@phoenixmalls.com` | FINANCE_EXEC | Neha Patil | ERP — Finance only |
| 7 | `arun.iyer@phoenixmalls.com` | SITE_ENGINEER | Arun Iyer | ERP — Construction + Procurement |
| 8 | `kavita.nair@phoenixmalls.com` | COMMUNITY_MANAGER | Kavita Nair | CRM — Community + FMS — Billing |
| 9 | `suresh.pillai@phoenixmalls.com` | FACILITY_MANAGER | Suresh Pillai | FMS — all subsections |
| 10 | `dinesh.kumar@phoenixmalls.com` | STORE_MANAGER | Dinesh Kumar | Full access (default role) |
| 11 | `ramesh.guard@phoenixmalls.com` | SECURITY_GUARD | Ramesh Yadav | FMS — Security only |
| 12 | `naresh.tech@phoenixmalls.com` | TECHNICIAN | Naresh Babu | FMS — Facilities only |
| 13 | `meera.hr@phoenixmalls.com` | COMMUNITY_MANAGER | Meera Reddy | CRM — Community + FMS — Billing |
| 14 | `admin@phoenixmalls.com` | SUPER_ADMIN | System Admin | Full access + Platform Admin |

### Portal Users

| Email | Role | Linked To |
|-------|------|-----------|
| `tenant@zara.com` | RESIDENT_USER | Zara India tenant record |
| `anand@cbreindia.com` | SALES_EXEC | CBRE India channel partner |

### Cash Management PIN

| User | PIN |
|------|-----|
| Atul Ruia | `123456` |
| Vikram Mehta | `123456` |

---

## 2. Project Context

The platform has three projects. The **project selector** in the sidebar/topbar determines which data is shown on every page.

| Project | Type | Status | City | Units | Best For Demoing |
|---------|------|--------|------|-------|------------------|
| **Phoenix Palladium Mumbai** | COMMERCIAL | COMPLETED | Mumbai | 25 units | Leasing, Community, FMS, Billing, Utilities |
| **Phoenix MarketCity Pune** | COMMERCIAL | COMPLETED | Pune | 20 units | Additional project context |
| **Phoenix Mall of Asia Bangalore** | COMMERCIAL | ONGOING | Bangalore | 50 units | Sales CRM, Construction, Legal, Procurement, Handover |

**Key:** Switch projects using the project dropdown in the topbar. Most pages are project-scoped — changing the project refreshes the data.

### Project Type Behavior

Since all three projects are `COMMERCIAL`:
- The **Sales Pipeline** section appears in the sidebar (for commercial, sales = leasing new spaces)
- The **Leasing** section also appears
- For `RESIDENTIAL` projects, Leasing would be hidden; for `COMMERCIAL`, both appear

---

## 3. Dashboard

**Route:** `/dashboard`
**Login as:** `atul.ruia@phoenixmalls.com` (full view) or any role-specific user

### What You See

The dashboard is an **action-first decision engine**, not just a stats page.

#### Row 1: Greeting + Urgency Banner
- Time-aware greeting: "Good morning/afternoon/evening, Atul"
- Red/amber urgency banner showing the most critical items:
  - **CRITICAL (red):** SLA-breached helpdesk tickets, overdue payments > 30 days, leads not contacted in 48 hours
  - **WARNING (amber):** Payments due in 3 days, expiring leases/AMCs, unsent maintenance bills
  - **INFO (blue):** New leads, pending approvals, missing DPR
- Click any alert to navigate directly to the relevant page

#### Row 2: Action Cards (4 color-coded cards)
Each card shows a number, an action description, a trend arrow, and a CTA button:
1. **Leads needing follow-up** (red/green border) → navigates to leads page
2. **Overdue payments** with total amount → navigates to finance
3. **Conversion rate** with trend vs last month → navigates to funnel
4. **SLA-breached tickets** → navigates to helpdesk

#### Row 3: Sales Funnel + Financial Summary
- **Left 60%:** Visual funnel chart (Leads → Contacted → Site Visits → Bookings → Closed) with drop-off percentages at each stage. Time period selector: This Month / Quarter / Year / All Time
- **Right 40%:** Financial snapshot — total sales value, collected amount, outstanding, overdue (>30 days), progress bar showing collection percentage, this month's collection

#### Row 4: Activity Feed + Alerts Panel
- **Activity feed:** Last 10 actions across the system with relative timestamps
- **Alerts panel:** Categorized alerts (Critical / Warning / Info) with action buttons

#### Row 5: Cost Alerts Widget
- Fetches from `/api/finance/cost-alerts` when a project is selected
- Shows budget variance warnings

### Role-Based Dashboard

When logging in as a role-restricted user (e.g., `SALES_EXEC`, `SITE_ENGINEER`, `FINANCE_MANAGER`, `FACILITY_MANAGER`, `SECURITY_GUARD`), the dashboard shows an **Agent Dashboard** instead:

**Sales Executive view:**
- Personal target vs achievement with progress bar
- "My Today" cards: assigned leads, follow-ups due, visits today, pending bookings
- Follow-up list with Call/WhatsApp/Note buttons
- Site visits scheduled today
- Personal performance metrics and ranking

**Demo tip:** Log in as `priya.sharma@phoenixmalls.com` to see the sales agent dashboard, then switch to `atul.ruia@phoenixmalls.com` to see the admin dashboard.

---

## 4. CRM — Sales Pipeline

**Best project:** Phoenix Mall of Asia Bangalore (ONGOING — has active sales data)

### 4.1 Units (`/sales/units`)

**What it shows:** A visual **floor-plan grid** — units displayed as colored cells organized by tower and floor.

**How to demo:**
1. Select "Phoenix Mall of Asia Bangalore" from the project dropdown
2. You'll see tower/zone tabs at the top: "Retail Block A", "Retail Block B", "Multiplex & Entertainment"
3. Click each tab to see units arranged by floor
4. Each cell is color-coded:
   - 🟢 Green = AVAILABLE
   - 🔵 Blue = BOOKED
   - 🟣 Purple = SOLD/LEASED
   - 🟡 Amber = BLOCKED
5. Click any unit cell to see details (unit number, type, area, price, status)
6. Summary bar at bottom shows: "Total: 50 units | Available: X | Booked: Y | Leased: Z | Blocked: W"

**Seed data:** 50 units across 3 zones (MBA-G01 to MBA-G15, MBA-101 to MBA-115, MBB-G01 to MBB-10, MBE-01 to MBE-10) with a mix of statuses. Unit types include Shop, Showroom, Office, Food Court, Entertainment.

### 4.2 Leads (`/sales/leads`)

**What it shows:** A searchable data table of all leads (potential tenants) with status badges, lead scores, and quick communication buttons.

**How to demo:**
1. 30 leads are seeded with real brand names (Zara, H&M, Starbucks, PVR INOX, Nykaa, IKEA, etc.)
2. Each row shows: name, phone, source, status badge, lead score (progress bar)
3. **Quick actions on each row:**
   - 📞 Phone icon → opens device dialer with the lead's number
   - 💬 WhatsApp icon → opens WhatsApp web with pre-filled message
4. Click any lead name to open the **Lead Detail Page**
5. Use the search bar to filter by name

**Lead statuses in data:** NEW, CONTACTED, SITE_VISIT_SCHEDULED, SITE_VISIT_DONE, NEGOTIATION, BOOKING_INITIATED, CONVERTED

**Lead Detail Page** (`/sales/leads/[id]`):
- Full lead profile with contact info
- **Communication tab** showing all interactions (calls, emails, WhatsApp messages, notes) with timestamps
- Quick action buttons: Log Call, Send WhatsApp, Send Email, Add Note
- WhatsApp templates: pre-built messages that open WhatsApp with filled text
- Activity history with 3-5 activities per lead

### 4.3 Site Visits (`/sales/site-visits`)

**Status:** Page structure exists with header and empty state. Data is seeded (20 site visits) but the page UI doesn't fetch/display them yet.

**Seed data available:** 20 site visits for various leads with feedback, ratings, and completion status. These are visible from the Lead Detail Page's activity history.

### 4.4 Bookings (`/sales/bookings`)

**What it shows:** Data table of active bookings with booking numbers, customer names, unit details, amounts, and status badges.

**How to demo:**
1. 5 bookings are seeded (e.g., Marks & Spencer, Haldiram's, Starbucks Coffee)
2. Booking numbers follow format `BK-2026-XXXX`
3. Click any booking number to see the **Booking Detail Page**
4. Each booking has payment milestones (Token → Agreement → Construction-linked → Possession)
5. Click "New Booking" to navigate to the booking creation form

**Booking Detail Page** (`/sales/bookings/[id]`):
- Customer info, unit details, booking amount
- Payment milestone tracker showing status of each milestone
- Payment history
- Cancel booking option (releases the unit back to AVAILABLE)

### 4.5 Channel Partners (`/sales/channel-partners`)

**Status:** Page header exists with "Add Partner" button. The API has data (5 channel partners: CBRE India, JLL India, Cushman & Wakefield, Knight Frank India, Colliers India) but the page UI is a placeholder.

---

## 5. CRM — Leasing

**Best project:** Phoenix Palladium Mumbai (COMPLETED — has operational lease data)

### 5.1 Available Spaces (`/leasing/units`)

Shows leasable unit inventory for the selected project. Similar to the sales units grid but filtered for leasing context.

### 5.2 Tenants (`/leasing/tenants`)

**Status:** Page header with "Add Tenant" button. API has 25 tenants seeded (Gucci, Louis Vuitton, Zara, H&M, Apple Premium Reseller, Starbucks, PVR INOX, Nykaa Luxe, etc.) but the page UI is a placeholder.

**Seed data highlights:**
- 25 real luxury/retail brand tenants for Phoenix Palladium
- Each with contact person, GSTIN, category (Luxury Fashion, F&B, Entertainment, etc.)

### 5.3 Leases (`/leasing/leases`)

**What it shows:** Page with lease management and an **Escalation Check** feature.

**How to demo:**
1. Click "Run Escalation Check" to trigger automatic rent escalation processing
2. The system checks all leases for upcoming escalation dates and applies the configured percentage increase
3. A feedback strip shows how many leases were escalated

**Seed data:** 25 leases with realistic terms:
- Lease periods: 3-9 years
- Monthly rent: ₹1.5L to ₹25L depending on tenant size
- CAM charges: ₹80-120/sqft/month
- Security deposits: 6-10 months' rent
- Status mix: 20 ACTIVE, 3 RENEWED, 2 EXPIRED

### 5.4 Invoices (`/leasing/invoices`)

**What it shows:** Paginated list of lease invoices with status filters, amounts, and expandable line item details.

**How to demo:**
1. Select Phoenix Palladium Mumbai
2. 75 invoices are seeded (3 months × 25 tenants: Jan, Feb, Mar 2026)
3. Use **status filter** to see: PAID (50), PARTIALLY_PAID (15), OVERDUE (10)
4. Use **month/year filter** to isolate a specific billing period
5. Click any invoice to expand and see line items:
   - Base rent
   - CAM components (Security, Housekeeping, Elevator, Common Area Electricity, Water, Insurance, Property Tax, Management Fee)
   - Power and water consumption
   - Parking charges
   - GST on rent (18%) and GST on CAM (18%)
   - TDS deduction (10% on rent)
6. Click "Generate Invoices" to create a new month's invoices (select month/year → POST to API)
7. Navigate pages with Previous/Next

### 5.5 Occupancy (`/leasing/occupancy`)

**What it shows:** Occupancy dashboard with metrics, charts, and tenant lists.

**How to demo:**
1. Select a project from the dropdown
2. See key metrics: occupancy rate (92% for Palladium), revenue per sqft, active vs vacant unit lists
3. Uses `formatINR` for revenue display

---

## 6. CRM — Community

**Best project:** Phoenix Palladium Mumbai

### 6.1 Residents (`/community/residents`)

Shows resident/tenant directory for the property. 25 residents are seeded (mapped to the 25 tenants at Palladium — each tenant's primary contact is registered as a resident).

### 6.2 Visitors (`/community/visitors`)

**What it shows:** Visitor management with entry/exit logging, purpose tracking, and real-time status.

**How to demo:**
1. 50 visitor entries are seeded over the last 7 days
2. Mix of purposes: delivery (Amazon, Flipkart, Swiggy), service vendors, brand representatives, corporate guests, contractors
3. Each entry shows: name, phone, purpose, check-in time, check-out time
4. Some visitors are still marked as "checked in" (no checkout time)
5. Status badges: EXPECTED, CHECKED_IN, CHECKED_OUT, EXPIRED
6. Delivery and cab provider tracking (delivery company, cab service)
7. The form supports creating new visitor entries with all fields

### 6.3 Notices (`/community/notices`)

**Status:** Page header with "Post Notice" button exists. 10 notices are seeded in the database:
1. Annual fire drill (EMERGENCY, HIGH)
2. Escalator maintenance (MAINTENANCE, MEDIUM)
3. Diwali decoration setup (EVENT, LOW)
4. Parking tariff revision (GENERAL, HIGH)
5. Water supply interruption (MAINTENANCE, URGENT)
6. New CCTV installation (SECURITY, MEDIUM)
7. Monthly pest control (MAINTENANCE, LOW)
8. Summer carnival (EVENT, MEDIUM)
9. Property tax deadline (FINANCIAL, HIGH)
10. Emergency exit signage (SAFETY, MEDIUM)

### 6.4 Polls & Voting (`/community/polls`)

**What it shows:** Interactive polls with create form, expand/collapse for results, and vote counts.

**How to demo:**
1. 3 polls are seeded:
   - "Preferred timing for annual maintenance shutdown" (Weekday / Weekend / Public Holiday)
   - "Should we add EV charging stations in B3?" (Yes / No / Need more info)
   - "Food court operating hours extension to 11 PM?" (Support / Against / Neutral)
2. Click any poll to expand and see option vote counts
3. Click "Create Poll" to open the form: enter question, add options, set end date, toggle secret voting
4. Secret polls hide results until the poll closes

### 6.5 Events (`/community/events`)

**Status:** Page header exists. 5 events are seeded:
1. Summer Carnival 2026 (May 1-15, Mall Atrium)
2. Phoenix Fashion Week (June 10-12, ₹2,000/entry)
3. Diwali Mela (Oct 20-25)
4. Christmas Winter Wonderland (Dec 15-31)
5. Republic Day Cultural Programme (Jan 26)

### 6.6 Discussions (`/community/discussions`)

**What it shows:** Forum-style discussion threads with category badges, pinned posts, reply counts, and timeAgo.

**How to demo:**
1. 5 discussion threads seeded:
   - "Parking congestion during weekends — solutions?"
   - "Request for additional restrooms on Level 3"
   - "Wi-Fi coverage issues in Skyzone area"
   - "Loading bay timing conflicts between tenants"
   - "Suggestion: Dedicated delivery riders waiting area"
2. Each thread has replies from other users
3. Category filter to narrow by: GENERAL, COMPLAINT, SUGGESTION, EVENT
4. Click any thread to see the full discussion with replies
5. Create new threads with title, body, and category

### 6.7 Marketplace (`/community/marketplace`)

**What it shows:** Classifieds board where tenants can buy/sell items.

**How to demo:**
1. 5 listings seeded:
   - Display racks for sale (Shoppers Stop closing section, ₹5,000 each)
   - Interior designer needed (Steve Madden renovation)
   - Surplus AC units (Zara store refit, 3× Daikin 2-ton)
   - Part-time staff needed (Blue Tokai Coffee)
   - LED signage for sale (Lenskart switching to digital)
2. Category filter, interest tracking ("I'm interested" button)
3. Create new listings with photos, price, category

### 6.8 Daily Help (`/community/daily-help`)

10 daily help staff seeded: 4 maids, 2 electricians, 1 plumber, 1 gardener, 1 waste collector, 1 security vendor staff. Each with 7 days of attendance records.

### 6.9 Parking (`/community/parking`)

30 allocated parking slots: 10 tenant-reserved, 15 visitor, 5 management. 20 vehicles currently parked with entry timestamps.

---

## 7. ERP — Legal & Land

**Best project:** Phoenix Mall of Asia Bangalore (ONGOING)

### 7.1 Land Parcels (`/legal/land-parcels`)

**Seed data:** 2 land parcels for Mall of Asia:
- Survey No. 45/1, Yelahanka Hobli — 8.5 acres — ₹180 Cr — Commercial zoning
- Survey No. 45/2, Yelahanka Hobli — 4.5 acres — ₹95 Cr — Commercial zoning
- Land owners: Prestige Group (JV partner), Phoenix Malls Ltd

**Page:** Header + "Add Land Parcel" button (placeholder UI)

### 7.2 Approvals & NOCs (`/legal/approvals`)

**Seed data:** 8 regulatory approvals:
- BBMP Plan Sanction → APPROVED
- BWSSB Water Connection → APPROVED
- BESCOM Power → APPROVED
- Environmental Clearance → APPROVED
- Fire NOC → IN_REVIEW
- RERA Registration → APPROVED
- Airport Authority Height Clearance → APPROVED
- Traffic Impact Assessment → PENDING

**Page:** Header + "Add Approval" button (placeholder UI)

### 7.3 Documents (`/legal/documents`)

**Seed data:** 15 legal documents: sale deed, title search report, EC, Khata extract, RERA certificate, BBMP plan approval, building permit, environmental clearance, fire layout plan, structural stability certificate, soil test report, traffic study, JV agreement, power of attorney, commencement certificate.

**Page:** Header + "Upload Document" button (placeholder UI)

### 7.4 Compliance (`/legal/compliance`)

**Seed data:** 6 compliance items with expiry tracking:
- RERA renewal (due June 2026)
- Fire NOC renewal (due Aug 2026)
- Lift inspection (due May 2026)
- Pollution consent (valid)
- Labour license (valid)
- Building insurance (due Dec 2026)

---

## 8. ERP — Design & Planning

**Best project:** Phoenix Mall of Asia Bangalore

### 8.1 BOQ — Bill of Quantities (`/design/boq`)

**Seed data:** 20 BOQ items with HSN codes and quantities:
- Foundation concrete M40 (12,000 cu.m)
- Structural steel (3,500 MT)
- Rebar Fe500D (4,200 MT)
- Glass facade (45,000 sqft)
- Granite flooring (120,000 sqft)
- False ceiling (85,000 sqft)
- HVAC 800 TR, 12 elevators, 24 escalators
- Parking for 2,000 cars
- DG sets 4×1000 KVA, STP 200 KLD, Solar 500 KW

**Page:** Header + "Add BOQ Item" button (placeholder UI)

### 8.2 Drawings (`/design/drawings`)

**Seed data:** 10 drawings: architectural floor plans, structural design, MEP layout, fire escape plan, parking layout, facade elevation, landscape plan, interior layout, HVAC duct routing, electrical SLD.

**Page:** Header + "Upload Drawing" button (placeholder UI)

### 8.3 Area Statements (`/design/areas`)

GLA breakdown per zone with carpet, common area, balcony, and terrace calculations.

### 8.4 Project Hierarchy (`/design/hierarchy`)

Visual representation of the project structure (zones/towers/floors/units).

---

## 9. ERP — Construction

**Best project:** Phoenix Mall of Asia Bangalore (ONGOING)

### 9.1 Work Packages / Tasks (`/construction/tasks`)

**Seed data:** 25 hierarchical construction tasks organized by phase:
- **Foundation:** Pile driving (COMPLETED), Pile cap (COMPLETED), Raft foundation (COMPLETED)
- **Basement:** B3 excavation (COMPLETED), B2 structure (COMPLETED), B1 structure (IN_PROGRESS)
- **Superstructure:** Ground floor slab (COMPLETED), 1st floor slab (IN_PROGRESS), 2nd floor columns (NOT_STARTED), 3rd floor (NOT_STARTED)
- **MEP:** Underground drainage (COMPLETED), Electrical conduit (IN_PROGRESS), HVAC duct rough-in (NOT_STARTED)
- **Facade:** Glass mock-up approval (COMPLETED), Procurement (IN_PROGRESS), Installation (NOT_STARTED)
- **Interior:** Design finalization (IN_PROGRESS), Common area flooring (NOT_STARTED), Ceiling (NOT_STARTED)

Each task has planned vs actual dates, % complete, and assigned engineer.

**Page:** Header + "Add Task" button (placeholder UI)

### 9.2 Gantt Chart (`/construction/gantt`)

Visual timeline view of construction tasks with dependencies. Uses the same task data to render a Gantt chart.

### 9.3 Daily Progress Report (`/construction/dpr`)

**Seed data:** 15 DPR entries (last 15 working days) with:
- Weather conditions
- Skilled/unskilled labour count (150-400 workers per day)
- Activities performed (concrete pouring, rebar work, formwork)
- Photographs
- Engineer remarks

**Page:** Header + "New DPR" button (placeholder UI). Also has a DPR History page at `/construction/dpr/history`.

### 9.4 Photo Timeline (`/construction/photo-timeline`)

20 construction photos with geo-tagged entries covering foundation, basement, slab casting, and steel work phases.

### 9.5 Contractors (`/construction/contractors`)

**Seed data:** 8 major contractors:

| Contractor | Work | Contract Value | Rating |
|-----------|------|---------------|--------|
| L&T Construction | Civil works | ₹85 Cr | 4.5/5 |
| Shapoorji Pallonji | Structural steel | ₹32 Cr | 4.2/5 |
| Voltas India | HVAC | ₹18 Cr | 4.0/5 |
| Otis Elevator India | Elevators + Escalators | ₹12 Cr | 4.8/5 |
| Havells India | Electrical | ₹8 Cr | 3.8/5 |
| Supreme Industries | Plumbing | ₹5 Cr | 4.1/5 |
| Saint-Gobain India | Glass facade | ₹15 Cr | 4.3/5 |
| Grundfos India | Pumps + STP | ₹4 Cr | 4.5/5 |

Each with GSTIN, PAN, bank details, and work orders.

**Page:** Header + "Add Contractor" button (placeholder UI)

### 9.6 Running Account Bills (`/construction/ra-bills`)

**Seed data:** 12 RA bills (4 contractors × 3 bills each) at different approval stages:
- DRAFT → SUBMITTED → SITE_APPROVED → PM_APPROVED → FINANCE_APPROVED → PAID
- Each bill has line items showing work quantities and amounts

**Page:** Header + "Create RA Bill" button (placeholder UI)

### 9.7 Quality Inspections (`/construction/quality`)

**Seed data:** 5 inspections: concrete cube test, rebar inspection, waterproofing test, soil compaction test, MEP inspection.

### 9.8 Safety Incidents (`/construction/safety`)

**Seed data:** 3 incidents:
1. Scaffolding bracket loose — MINOR — resolved
2. Worker dehydration — MINOR — first aid given
3. Material fell from height — NEAR_MISS — safety net caught it

### 9.9 Snags (`/construction/snags`)

12 construction snags found during inspections:
- Tile chipping (3), paint touch-up (4), door alignment (2), AC issues (1), water pressure (1), electrical (1)
- Status mix: 4 RECTIFIED, 3 IN_PROGRESS, 5 IDENTIFIED

---

## 10. ERP — Procurement

**Best project:** Phoenix Mall of Asia Bangalore

### 10.1 Materials (`/procurement/materials`)

**Seed data:** 20 materials with HSN codes:
- Cement OPC 53 Grade (2523), TMT Bar Fe500D (7214), River Sand (2505), M-Sand (2517), Ready-mix Concrete M40 (3824), Structural Steel (7216), Plywood BWR (4412), Glass 12mm Tempered (7007), Granite (6802), Vitrified Tiles (6907), PVC Pipes (3917), Copper Wire (7408), XLPE Cable (8544), MS Pipe (7306), Paint Exterior (3209), Waterproofing membrane (6807), GI Sheet (7210), Aluminum Section (7604), Sanitary fixtures (6910), Fire extinguisher (8424)

**Page:** Header + "Add Material" button (placeholder UI)

### 10.2 Vendors (`/procurement/vendors`)

**Seed data:** 15 material suppliers: UltraTech Cement, JSW Steel, ACC Concrete, Saint-Gobain, Kajaria Tiles, Supreme Pipes, Havells Cable, Asian Paints, Dr. Fixit (Pidilite), Godrej Locks, Anchor Electricals, Jaquar Sanitaryware, Grundfos Pumps, Crompton Greaves, Schneider Electric.

**Page:** Header + "Add Vendor" button (placeholder UI)

### 10.3 Purchase Orders (`/procurement/purchase-orders`)

**Seed data:** 10 POs worth ₹12 Cr total:
- 3 APPROVED, 3 PARTIALLY_RECEIVED, 2 RECEIVED, 1 DRAFT, 1 PENDING_APPROVAL

**Page:** Header + "New Purchase Order" button (placeholder UI)

### 10.4 Requisitions (`/procurement/requisitions`)

**Seed data:** 8 open requisitions for upcoming work: 2nd floor concrete, facade glass, HVAC equipment, electrical cables, fire fighting pipes.

### 10.5 RFQ & Comparison (`/procurement/rfq`)

**What it shows:** Active RFQ (Request for Quotation) list with expandable vendor responses, sorting, and comparison.

**How to demo:**
1. 3 active RFQs seeded:
   - Facade glass — sent to Saint-Gobain, AIS Glass, Gujarat Guardian (2 responses received)
   - Elevator modernization — sent to Otis, Schindler, KONE (all 3 responded)
   - HVAC chillers — sent to Voltas, Daikin, Carrier (1 response)
2. Click any RFQ to expand and see vendor responses with quoted rates and delivery timelines
3. Sort responses by rate or delivery days for comparison
4. Create new RFQ with material, quantity, unit, and due date

### 10.6 Rate Contracts (`/procurement/rate-contracts`)

**Seed data:** 4 active contracts:
- Cement (UltraTech, ₹380/bag, valid till Dec 2026)
- TMT (JSW, ₹62,000/MT)
- Sand (Local, ₹2,200/cu.m)
- Ready-mix (ACC, ₹6,500/cu.m)

---

## 11. ERP — Store & Inventory

### 11.1 GRN — Goods Received Notes (`/store/grn`)

**Seed data:** 15 GRNs over the last 30 days against various POs, with quality check status.

**Page:** Header + "New GRN" button (placeholder UI)

### 11.2 Stock / Inventory (`/store/inventory`)

**What it shows:** Inventory dashboard with stock levels and a **predictive forecast** feature.

**How to demo:**
1. Select a project from the dropdown
2. See 20 inventory items with current stock levels, reorder points, and consumption rates
3. **Forecast view:** shows predicted stock depletion, recommended order quantities, and alerts for items running low
4. Metrics: current stock, BOQ quantity, issued in last 30 days, daily consumption rate, days remaining, predicted need for next 30 days

### 11.3 Material Issues (`/store/issues`)

**Seed data:** 10 material issues to site over the last 15 days.

**Page:** Header + "New Issue" button (placeholder UI)

---

## 12. ERP — Finance

**Best project:** Phoenix Palladium Mumbai (for operational finance) or Mall of Asia (for project finance)

### 12.1 Collections (`/finance/collections`)

**What it shows:** Collection records with a **Revenue Leakage** detection panel and **Tally Export** feature.

**How to demo:**
1. 50 payment records seeded over last 3 months (lease rent via Razorpay + bank transfer, security deposits, booking advances)
2. **Revenue Leakage panel:** amber alert cards showing detected leakage issues (undercharged rent, missed escalations, etc.) with links to investigate
3. **Export to Tally:** Select date range → choose export type (maintenance bills, vendor invoices, or payments) → downloads CSV compatible with Tally accounting software

### 12.2 Project P&L (`/finance/project-pnl`)

**What it shows:** Profit & Loss statement per project with bar charts and expandable cost breakdowns.

**How to demo:**
1. See revenue vs cost comparison across projects:
   - Mall of Asia: Revenue ₹45 Cr (advances) vs Cost ₹120 Cr (ongoing construction)
   - Palladium: Revenue ₹180 Cr/year vs Operating cost ₹52 Cr/year (profitable)
2. **Bar chart** shows revenue vs cost per project (Recharts)
3. Expand any project row to see cost breakdown by category
4. **Date presets:** This Month, This Quarter, This FY, Custom range
5. **Export CSV** for offline analysis

### 12.3 Cost Tracking (`/finance/cost-tracking`)

Budget variance monitoring across cost categories.

### 12.4 Vendor Payments (`/finance/vendor-payments`)

**Seed data:** 50 vendor payment records (20 pending + 30 completed) against RA bills, POs, and AMC invoices.

**Page:** Header + "New Payment" button (placeholder UI)

### 12.5 Budget (`/finance/budget`)

**Seed data:** Annual budget: ₹450 Cr total across: Land (₹275 Cr), Construction (₹120 Cr), MEP (₹30 Cr), Interior (₹15 Cr), Contingency (₹10 Cr). 10 budget categories with monthly breakdowns.

**Page:** Header + "Create Budget" button (placeholder UI)

### 12.6 Cash Flow Forecast (`/finance/cashflow`)

**What it shows:** 6-month cash flow projection with inflows vs outflows, area chart, and warning indicators.

**How to demo:**
1. Select a project
2. See monthly breakdown table: month, inflow (tenant advances, lease deposits), outflow (construction, vendor, statutory), net, cumulative balance
3. **Area chart** visualizes the trend (Recharts)
4. Warning indicators flag months with projected negative cash flow

### 12.7 Aging Report (`/finance/aging`)

**What it shows:** Receivables/Payables aging with bucket analysis and export.

**How to demo:**
1. **Two tabs:** Receivables vs Payables
2. Summary stat cards: total outstanding, total overdue
3. **Data table** with aging buckets: Current, 0-30 days, 31-60, 61-90, 90+ days
4. Color-coded cells for high-aging buckets
5. Seed data: Current ₹2.1 Cr, 30 days ₹85L, 60 days ₹42L, 90 days ₹28L, 120+ ₹15L
6. **Export to Excel** (uses XLSX library)

### 12.8 GST (`/finance/gst`)

**What it shows:** Three-tab GST compliance dashboard.

**How to demo:**
1. **GSTR-1 tab:** Outward supply invoice table (B2B/B2C) — 75 invoices with HSN code 997212 (commercial leasing). Filter by month/year. Export CSV.
2. **GSTR-3B tab:** Monthly summary: output tax liability, input tax credit (from construction materials), net GST payable. Select month/year.
3. **TDS tab:** TDS deducted at source — 10% on rent received from tenants, 2% on contractor payments. Select financial year/quarter.

### 12.9 RERA Escrow (`/finance/escrow`)

**What it shows:** RERA escrow account management with 70% compliance tracking.

**How to demo:**
1. Select Mall of Asia (the project under construction)
2. Summary: Total deposits ₹32 Cr, Withdrawals ₹24 Cr, Balance ₹8 Cr, Compliance 71%
3. **Warning banner** appears when compliance drops below 70% ("RERA violation risk")
4. Transaction list with running balance (9 seeded transactions)
5. **Add Transaction** form: select type (Deposit/Withdrawal/Collection), enter amount, description

### 12.10 CAM Budget (`/finance/cam-budget`)

**What it shows:** Budget vs actual comparison for Common Area Maintenance components.

**How to demo:**
1. Select Phoenix Palladium Mumbai
2. 11 CAM components with monthly budgets and 3 months of actuals:
   - Security: ₹28L/month
   - Housekeeping: ₹18L/month
   - Elevator & Escalator: ₹8.5L/month
   - Common Area Electricity: ₹22L/month
   - Water Supply: ₹4.5L/month
   - STP Operation: ₹2.8L/month
   - DG Backup: ₹12L/month
   - Landscaping: ₹3.5L/month
   - Pest Control: ₹1.2L/month
   - Insurance: ₹6L/month
   - Property Tax: ₹15L/month
   - Management Fee (8%): ₹9.8L/month
3. Total CAM budget: ₹1.31 Cr/month
4. Select financial year to see different periods

### 12.11 CAM Reconciliation (`/finance/cam-reconciliation`)

**What it shows:** End-of-year reconciliation between estimated CAM charged to tenants vs actual spending.

**How to demo:**
1. FY 2025-26: Estimated collected ₹14.2 Cr, Actual spent ₹13.8 Cr, Surplus ₹40L
2. Component-level breakdown: estimated vs actual vs variance
3. Click "Generate" to run reconciliation for a financial year

### 12.12 Collection Efficiency (`/finance/collection-efficiency`)

**What it shows:** How efficiently rent and CAM charges are being collected from tenants.

**How to demo:**
1. Three summary cards: total billed, total collected, overall efficiency (94%)
2. Monthly table with billed/collected/outstanding/efficiency per month
3. Color-coded progress bars: green (≥90%), amber (70-90%), red (<70%)
4. Best performer: Gucci (100%), Worst: Miniso (72%)
5. Project dropdown to switch between properties

---

## 13. ERP — HR & Payroll

### 13.1 Employees (`/hr/employees`)

**Seed data:** 15 employees: 3 facility managers, 2 security supervisors, 2 housekeeping supervisors, 4 maintenance technicians, 2 admin, 2 accounts. Salary range ₹18,000 to ₹85,000/month with full breakup (Basic + HRA + DA + Special Allowance, PF, ESI, PT deductions).

**Page:** Header + "Add Employee" button (placeholder UI)

### 13.2 Attendance (`/hr/attendance`)

**Seed data:** 30 days of attendance for all 15 employees. Mix of Present, Absent, Half Day, Weekly Off, Holiday.

**Page:** Header exists (placeholder UI)

### 13.3 Payroll (`/hr/payroll`)

**What it shows:** Monthly payroll processing with earnings/deductions table, stat cards, bar chart trend, and bulk actions.

**How to demo:**
1. Select month/year (data available for Jan, Feb, Mar 2026)
2. 45 payroll records (15 employees × 3 months) with full salary breakup
3. **Stat cards:** total earnings, total deductions, total net pay
4. **Bar chart:** 6-month net pay trend (Recharts)
5. **Actions:**
   - Generate payroll for a new month
   - Approve all records
   - Mark as paid with payment reference
6. Status badges: GENERATED, APPROVED, PAID

### 13.4 Leave Requests (`/hr/leaves`)

**Seed data:** 8 leave requests — mix of approved, pending, rejected — casual, sick, and earned leave types.

**Page:** Header + "Apply Leave" button (placeholder UI)

### 13.5 Statutory Remittances

**Seed data:** 3 months of PF, ESI, and Professional Tax deposits with challan numbers.

---

## 14. ERP — Handover

**Best project:** Phoenix Mall of Asia Bangalore (units being handed over to tenants)

### 14.1 Checklists (`/handover/checklists`)

**What it shows:** Per-unit handover readiness dashboard with progress rings and score bars.

**How to demo:**
1. See readiness scores for units being handed over
2. Each unit shows: checklist completion %, snag resolution %, payment clearance %
3. Progress rings and score bars visualize readiness
4. Summary: X units ready, Y with pending snags, Z with pending payments
5. 3 checklists seeded for 3 units with 20+ inspection items each (flooring, electrical, plumbing, HVAC, fire system, glass, ceiling, painting, doors, locks, washroom fixtures)

### 14.2 Snags (`/handover/snags`)

**What it shows:** Paginated snag list with filters, expandable details, and aging indicators.

**How to demo:**
1. 12 snags seeded across categories:
   - Tile chipping (3), paint touch-up (4), door alignment (2), AC not cooling (1), water pressure low (1), electrical socket loose (1)
2. **Filters:** status (IDENTIFIED, IN_PROGRESS, RECTIFIED), category (Plumbing, Electrical, Civil, etc.), tower
3. Expandable rows show photos and detailed descriptions
4. **Aging badge** shows how long since the snag was reported
5. Status mix: 4 RECTIFIED, 3 IN_PROGRESS, 5 IDENTIFIED

### 14.3 Possession Letters (`/handover/possession`)

**What it shows:** Possession letter management with PDF generation.

**How to demo:**
1. 2 possession letters generated for Marks & Spencer and Haldiram's
2. Each shows: booking reference, letter date, possession date, handover status
3. **Download PDF** button generates a formal possession letter document
4. Click "Issue Letter" to create new possession letters

---

## 15. FMS — Billing

**Best project:** Phoenix Palladium Mumbai

### 15.1 Maintenance Bills (`/billing/maintenance-bills`)

**What it shows:** Paginated list of monthly maintenance/CAM bills with expandable line items and filters.

**How to demo:**
1. 75 bills seeded (25 tenants × 3 months)
2. Each bill shows: tenant, unit, total amount, status badge
3. **Expand any bill** to see line items matching CAM components (security, housekeeping, elevator, electricity, water, etc.)
4. **Status filter:** PAID (55), PARTIALLY_PAID (10), OVERDUE (7), GENERATED (3)
5. **Month/year filter** to isolate billing periods
6. Pagination with Previous/Next

### 15.2 Bill Payments (`/billing/payments`)

**Seed data:** 60 payment records — mix of Razorpay (UPI), bank transfer (NEFT/RTGS), and cheque payments.

**Page:** Header + "Record Payment" button (placeholder UI)

### 15.3 Defaulters (`/billing/defaulters`)

**Seed data:** 5 tenants with overdue amounts:
- Miniso India (₹4.2L, 45 days overdue)
- Hamleys India (₹3.8L, 32 days overdue)
- Diesel India (₹2.1L, 28 days overdue)

**Page:** Header exists (placeholder UI)

---

## 16. FMS — Facilities

**Best project:** Phoenix Palladium Mumbai

### 16.1 Helpdesk (`/facilities/helpdesk`)

**What it shows:** Paginated helpdesk ticket list with SLA countdown, priority badges, and category labels.

**How to demo:**
1. 30 tickets seeded covering common mall maintenance issues:
   - AC not working (Gucci store) — URGENT — RESOLVED
   - Water leakage (Level 2 washroom) — HIGH — IN_PROGRESS
   - Escalator grinding noise — URGENT — ASSIGNED
   - Parking barrier stuck — HIGH — OPEN
   - Electrical short (Starbucks kitchen) — URGENT — RESOLVED
   - Broken tile, pest sighting, CCTV offline, fire alarm false trigger, etc.
2. **SLA tracking:** 5 tickets have breached SLA, 8 within SLA warning
3. Ticket numbers follow format `HD-2026-XXXX`
4. Each ticket has comments from staff
5. Click ticket number to see full detail page with assignment, resolution, and comment history

### 16.2 Kanban Board (`/facilities/helpdesk/board`)

**What it shows:** Drag-and-drop Kanban board for ticket workflow management.

**How to demo:**
1. Same 30 tickets displayed as cards in columns: OPEN → ASSIGNED → IN_PROGRESS → RESOLVED → CLOSED
2. **Drag tickets** between columns to update status (PATCH API call)
3. **Filter by:** category, priority, assignee
4. Link to switch back to list view

### 16.3 Assets & AMC (`/facilities/assets`)

**What it shows:** Asset register with predictive maintenance alerts.

**How to demo:**
1. 25 assets seeded:
   - 4 DG Sets (Cummins, 1000 KVA each) — 2 operational, 1 under maintenance, 1 operational
   - 12 Elevators (Otis) — 10 operational, 2 under maintenance
   - 24 Escalators (Otis) — 22 operational, 2 under maintenance
   - 2 STP plants, 3 Transformers, 50 CCTV cameras (48 working, 2 breakdown)
   - 4 Fire pump sets, 2 Chiller plants (Voltas, 400 TR), 1 Solar plant (500 KW)
2. Each asset has: make, model, serial number, install date, warranty status, AMC vendor, AMC expiry, last service date, next service date
3. **Predictive Alerts:** cards showing assets likely to need service within 7 days (based on ticket complaint volume)
4. Click any asset to see full detail page with maintenance log history

### 16.4 Housekeeping (`/facilities/housekeeping`)

**What it shows:** Today's housekeeping checklist with area-grouped tasks, completion tracking, and compliance scoring.

**How to demo:**
1. 30 housekeeping tasks seeded for the last 7 days:
   - Lobby mopping (4× daily), washroom cleaning (6× daily), food court cleaning (3× daily)
   - Glass cleaning (weekly), parking sweeping (daily), escalator/elevator cleaning
2. Tasks grouped by area (Lobby, Washrooms, Food Court, Parking, etc.)
3. **Stats bar:** today's date, completed count, compliance percentage with progress bar
4. **Per-task actions:** Mark as Done / Skip / Flag Issue (sends POST to API)
5. **Add Task** form: specify area, task description, frequency, shift, assigned staff

### 16.5 Gardening (`/facilities/gardening`)

**What it shows:** Gardening task schedule grouped by zone with frequency labels.

**How to demo:**
1. 8 tasks seeded: lobby plant maintenance, outdoor landscaping, fountain area, terrace garden, entrance planting, pest treatment for plants
2. Grouped by zone for easy navigation
3. Add new tasks with zone, activity, frequency, assigned staff, next due date
4. Delete individual tasks

### 16.6 Waste Management (`/facilities/waste`)

**What it shows:** Daily waste collection logs with type badges and cost tracking.

**How to demo:**
1. 62 waste log entries (30 days of data) seeded:
   - Daily: dry waste (800-1200 kg), wet waste (400-600 kg)
   - Monthly: e-waste (~50 kg)
   - Construction debris: 2000 kg/day (for Mall of Asia)
2. Color-coded waste type badges (DRY, WET, E_WASTE, HAZARDOUS, CONSTRUCTION)
3. Cost tracking in INR per entry (vendor, vehicle, remarks)
4. **Add entry** with cost stored in paise

### 16.7 Maintenance Schedule (`/facilities/maintenance-schedule`)

**What it shows:** Monthly preventive maintenance calendar with color-coded schedule types.

**How to demo:**
1. Calendar view showing maintenance events for the selected month
2. **Legend:** overdue (red), due this week (amber), scheduled (blue)
3. Schedule types with icons: housekeeping, pest control, landscaping, DG maintenance, pump service, elevator maintenance, fire drill, STP chemical treatment, chiller maintenance, CCTV audit
4. Navigate between months with Prev/Next buttons
5. Each entry linked to its asset

### 16.8 Amenity Booking (`/facilities/amenity-booking`)

**Seed data:** 5 amenity records with sample bookings.

**Page:** Header + "New Booking" button (placeholder UI for clubhouse, pool, sports facility booking)

---

## 17. FMS — Security

### 17.1 Patrol Checkpoints (`/guard/patrol`)

**Seed data:** 15 checkpoints for Phoenix Palladium: Main Gate, B1/B2/B3 Parking, Ground Floor East/West, Level 1-3 areas, Terrace, Loading Bay, Fire Control Room, Server Room. ~315 patrol logs (3 shifts × 15 checkpoints × 7 days) with realistic scan timestamps and some missed checkpoints (5-8 per day).

**Page:** Header + "New Patrol Route" button (placeholder UI)

### 17.2 Guard Staff (`/guard/staff`)

**Seed data:** 12 guards across 3 shifts (4 guards per shift) with shift assignments.

**Page:** Header + "Add Staff" button (placeholder UI)

### 17.3 SOS Emergency (`/guard/sos`)

**What it shows:** Large SOS panic button with confirmation banner and alert history.

**How to demo:**
1. Centered emergency UI with prominent **SOS button**
2. Press to trigger alert — shows confirmation with number of supervisors notified
3. **SOS History:** list of past alerts with timestamps
4. 2 alerts seeded: medical emergency in food court, child separated from parents (reunited)
5. 5 guard incidents also seeded: unauthorized vendor entry, medical emergency, fire alarm false trigger, suspicious package, theft attempt

---

## 18. FMS — Utilities

### 18.1 Utility Meters (`/utilities/meters`)

**Seed data:** 45 utility meters (common area electricity meters × 4 zones, DG meters × 4, water meters × 4, plus tenant sub-meters).

**Page:** Header + "Add Meter" button (placeholder UI)

### 18.2 Tenant Meters (`/utilities/tenant-meters`)

**What it shows:** Tenant sub-meters grouped by type with reading entry and billing.

**How to demo:**
1. 25 tenant meters (one per tenant at Palladium) with 3 months of readings
2. Meters grouped by type: own consumption, common area, DG backup, water
3. **Add reading** for individual meters or use **bulk submit** mode
4. Consumption varies realistically: Shoppers Stop 8,000 kWh/month, Blue Tokai 2,000 kWh, Gucci 3,500 kWh
5. Rates stored in paise for billing calculations
6. Pagination for large meter lists

### 18.3 DG Fuel Logs (`/utilities/dg`)

**Seed data:** 15 DG fuel entries over 3 months:
- Diesel purchases: 5,000-8,000 liters per refill
- Rate: ₹85-92/liter
- Vendors: Indian Oil, BPCL, HPCL
- Running hours: 40-80 hrs/month (backup only)

**Page:** Header + "Log Fuel Entry" button (placeholder UI)

### 18.4 Water Management (`/utilities/water`)

**Seed data:** 30 days of water logs covering tanker deliveries, borewell output, and STP recycled water volumes.

**Page:** Header + "Add Reading" button (placeholder UI)

### 18.5 Energy Dashboard (`/utilities/energy`)

**What it shows:** Comprehensive energy consumption dashboard with charts and metrics.

**How to demo:**
1. Select a project and month
2. **Stat cards:** electricity consumption (kWh), water (kL), DG running hours, costs
3. **Charts:** Recharts bar/line charts showing consumption trends (dynamic import, no SSR)
4. Monthly split: BESCOM grid 85%, DG 12%, Solar 3%
5. Peak demand: 2.8 MW, average: 1.6 MW
6. Cost per kWh: Grid ₹9.20, DG ₹22.50, Solar ₹0
7. Navigate months with Prev/Next

---

## 19. Cash Management

**Route:** `/cash` (accessed via user menu → "Private")
**PIN required:** `123456`
**Authorized users:** Atul Ruia (ORG_ADMIN), Vikram Mehta (FINANCE_MANAGER)

### How to Access

1. Log in as `atul.ruia@phoenixmalls.com`
2. Click your avatar/name in the topbar
3. Look for "Private" link in the dropdown
4. Enter PIN: `123456`
5. You're now in the Cash Management module

### What It Shows

**Summary panel:** Cash in hand, monthly cash in/out, pending approvals count.

**Cash Ledger** (`/cash`):
- Data table of all cash transactions: date, type, category, party name, cash in, cash out, running balance, approval status, formalization status
- 10 ledger entries seeded:
  - Cash IN: token advances (Zara ₹5L, Starbucks ₹3L, KFC ₹1.5L), scrap sale (₹45K)
  - Cash OUT: petty cash (₹25K), labour payment (₹85K), material purchase (₹12K), government fees (₹35K), office expenses (₹8K)
  - Transfer to bank: ₹5L deposit to HDFC Bank
- Filter by type and category
- Pagination

**Petty Cash** (`/cash/petty-cash`):
- Imprest held by Dinesh Kumar: ₹50,000 limit, ₹32,000 current balance
- 5 expense records: auto fare (₹350), tea/snacks (₹1,200), photocopies (₹500), first aid (₹850), courier (₹600)

**New Entry** (`/cash/new`): Form to create new cash transactions.

**Audit Trail** (`/cash/audit`): Cash-specific audit log showing who approved/formalized each entry.

---

## 20. Analytics & Reports

### 20.1 Comparative Analytics (`/analytics/compare`)

**What it shows:** Side-by-side comparison with two modes.

**How to demo:**
1. **Tower comparison:** Bar charts comparing sales velocity, collections, and tickets across towers/zones within a project
2. **Period comparison:** Month-over-month or quarter-over-quarter comparison of bookings, leads, and tickets
3. Toggle between modes with the compare type selector
4. Variance indicators show improvement or decline

### 20.2 Report Builder (`/reports/builder`)

**What it shows:** Multi-step wizard for creating custom reports from any entity in the system.

**How to demo:**
1. **Step 1 — Entity:** Choose what to report on (Leads, Bookings, Units, Tenants, Tickets, Payments, etc.)
2. **Step 2 — Columns:** Select which fields to include
3. **Step 3 — Filters:** Add conditions (equals, contains, greater than, less than, between)
4. **Step 4 — Group By:** Optionally group results
5. **Step 5 — Aggregates:** Add SUM, COUNT, AVG, MIN, MAX
6. **Step 6 — Sort:** Define sort order
7. **Step 7 — Preview:** See the report output
8. **Actions:** Download CSV, Save report for later

### 20.3 Saved Reports (`/reports/saved`)

5 saved reports:
1. "Monthly Lease Collection Report" — Finance
2. "Tenant Occupancy Trend" — Leasing
3. "Helpdesk SLA Compliance" — FMS
4. "Construction Progress — Mall of Asia" — ERP
5. "Vendor Payment Aging" — Finance

**Visibility:** Analytics & Reports section is hidden for restricted roles (SALES_EXEC, SITE_ENGINEER, etc.) — only visible for admins and managers.

---

## 21. Settings & Administration

### 21.1 Profile (`/settings/profile`)

Personal profile management for the logged-in user.

### 21.2 Organization (`/settings/organization`)

Organization details: The Phoenix Malls Limited, GSTIN, PAN, address, contact info.

### 21.3 Users & Roles (`/settings/users`)

User management — add, edit, deactivate users. Shows all 16 seeded users with their roles.

### 21.4 Subscription & Billing (`/settings/billing`)

Plan management: current plan (ENTERPRISE), usage metrics, upgrade options.

### 21.5 CAM Components (`/settings/cam-components`)

**What it shows:** CRUD interface for configuring CAM charge components.

**How to demo:**
1. 11 CAM components seeded for Palladium
2. Each shows: name, monthly cost, allocation method (by sqft, fixed, per unit), recoverable flag, vendor category, active status
3. Add new components, edit existing ones, delete unused ones
4. Allocation methods: BY_SQFT, FIXED, PER_UNIT

### 21.6 Audit Trail (`/settings/audit-log`)

**What it shows:** System-wide audit log with search, filters, and inline diff viewer.

**How to demo:**
1. 50 recent audit entries seeded (logins, lead creation, bookings, payments, ticket creation, approvals over last 7 days)
2. **Search** by keyword
3. **Filter by:** entity type (Lead, Booking, Unit, Payment, etc.), action type (CREATE, UPDATE, DELETE, LOGIN)
4. **Date range** filter
5. **Inline diff viewer** (`ChangeDiff`): shows old vs new values for updates with strikethrough/green highlighting
6. Each entry shows: user, action, entity, timestamp in IST

### 21.7 Document Expiry (`/settings/document-expiry`)

**What it shows:** Pipeline view of documents approaching or past expiry.

**How to demo:**
1. Documents organized by status: EXPIRED, CRITICAL (<7 days), WARNING (<30 days), OK
2. Seeded items:
   - Fire NOC (expires Aug 2026)
   - Lift license (expires May 2026)
   - RERA certificate (expires Jun 2026)
   - Building insurance (expires Dec 2026)
   - Pollution consent (expires Mar 2027)
   - Various AMC contracts
3. **Category filter:** RERA, Fire NOC, Lift, Insurance, Pollution, AMC
4. Click any item to navigate to the related record

### 21.8 Scheduled Reports (`/settings/reports`)

Configure automated report delivery schedules.

### 21.9 Platform Admin (SUPER_ADMIN only)

**Login as:** `admin@phoenixmalls.com`

- **Admin Dashboard** (`/admin/dashboard`): Organization stats, system health
- **Organizations** (`/admin/organizations`): Manage all organizations on the platform
- **Licenses** (`/admin/licenses`): License management and allocation

---

## 22. External Portals

### 22.1 Tenant Portal

**Login:** `tenant@zara.com` / `Phoenix@2026`
**Route:** `/portal/tenant/login`

Features:
- **Dashboard** (`/portal/tenant/dashboard`): Tenant-specific overview
- **Invoices** (`/portal/tenant/invoices`): View lease invoices and line items
- **Payments** (`/portal/tenant/payments`): Payment history and online payment
- **Tickets** (`/portal/tenant/tickets`): Raise and track maintenance tickets
- **Profile** (`/portal/tenant/profile`): Update tenant profile

### 22.2 Broker Portal

**Login:** `anand@cbreindia.com` / `Phoenix@2026`
**Route:** `/portal/broker`

Features: View referred leads, track commission, submit new leads.

### 22.3 Buyer/Customer Portal

**Route:** `/portal/[bookingId]`

Booking-specific portal for customers to track their unit, payments, and construction progress.

---

## 23. Role-Based Demo Scripts

### Script 1: Full Admin Walkthrough (10-15 min)

**Login:** `atul.ruia@phoenixmalls.com`

1. **Dashboard** → Show urgency banner, action cards, sales funnel, financial summary
2. **Switch to Mall of Asia** → Units grid (50 units, color-coded)
3. **Leads** → 30 brand leads, click one to show detail with communication tab
4. **Switch to Palladium** → Leasing invoices (75 invoices with line items)
5. **Finance** → Project P&L, Aging report, GST tabs, Escrow compliance
6. **Facilities** → Helpdesk tickets, Kanban board (drag to resolve)
7. **Assets** → 25 assets with predictive alerts
8. **Energy Dashboard** → Consumption charts
9. **Settings** → Audit log, Document expiry pipeline
10. **Cash Management** → Enter PIN 123456, show ledger and petty cash

### Script 2: Sales Team Demo (5 min)

**Login:** `priya.sharma@phoenixmalls.com` (SALES_EXEC)

1. See **Agent Dashboard** with personal targets and follow-up list
2. Navigate to **Units** → color-coded inventory grid
3. Open **Leads** → search for "Zara", click to see detail
4. Show **WhatsApp/Call** quick actions on lead cards
5. Open a **Booking** → show milestone tracker

### Script 3: Finance Demo (5 min)

**Login:** `vikram.mehta@phoenixmalls.com` (FINANCE_MANAGER)

1. See **Agent Dashboard** with collections and approvals
2. **Collections** → Revenue leakage detection + Tally export
3. **Project P&L** → Bar chart, expand cost breakdowns
4. **Aging** → Switch between Receivables/Payables, export to Excel
5. **GST** → GSTR-1 invoices, GSTR-3B summary, TDS
6. **Escrow** → 70% compliance check

### Script 4: Facility Manager Demo (5 min)

**Login:** `suresh.pillai@phoenixmalls.com` (FACILITY_MANAGER)

1. See **Agent Dashboard** with open tickets and SLA status
2. **Helpdesk** → 30 tickets with SLA countdown
3. **Kanban Board** → Drag tickets between status columns
4. **Assets** → 25 assets with AMC tracking, predictive alerts
5. **Housekeeping** → Today's checklist, mark tasks Done/Skip/Issue
6. **Energy Dashboard** → Monthly consumption with charts
7. **Maintenance Schedule** → Calendar view of upcoming maintenance

### Script 5: Security Guard Demo (2 min)

**Login:** `ramesh.guard@phoenixmalls.com` (SECURITY_GUARD)

1. See restricted sidebar (FMS — Security only)
2. **SOS** → Show emergency button, review alert history
3. **Visitor Log** (links to `/community/visitors`) → Show visitor entries

---

## 24. Technical Architecture

### Stack
- **Framework:** Next.js 16 (App Router, Turbopack)
- **UI:** React 19, Tailwind CSS, Lucide React icons
- **State:** Zustand (auth store, project store, notification store, cash session store)
- **Database:** PostgreSQL (Supabase) via Prisma 7 ORM
- **Charts:** Recharts (dynamic import, no SSR)
- **Auth:** JWT cookie (`neev-token`), bcrypt password hashing

### Conventions
- **Money:** Stored as paise (BigInt) in database and API. Displayed as INR with Indian comma formatting (₹XX,XX,XXX)
- **Dates:** Stored as UTC in database. Displayed in IST (India Standard Time) in UI
- **Phone numbers:** Stored and displayed with +91 prefix
- **IDs:** Prisma `cuid()` string IDs
- **Enums:** UPPERCASE in database (e.g., AVAILABLE, BOOKED, PAID)

### API Pattern
All APIs follow: `src/app/api/**/route.ts`
- Import `NextRequest`/`NextResponse` + `prisma` from `@/lib/prisma`
- Return JSON with status codes: 200 (success), 400 (bad input), 404 (not found), 500 (server error)
- Standardized responses via `apiSuccess`, `apiError`, `apiServerError`

### Key Files
| File | Purpose |
|------|---------|
| `src/components/layout/sidebar.tsx` | Navigation structure + role-based visibility |
| `src/components/layout/topbar.tsx` | Top bar with project selector + notifications |
| `src/stores/auth-store.ts` | Auth state (user, role, cash access) |
| `prisma/schema.prisma` | Database schema (60+ models, 50+ enums) |
| `prisma/seed.ts` | Demo data seeding (~2400 lines, 1500+ records) |

---

## Quick Reference Card

| What | Where |
|------|-------|
| App URL | https://app.neev.city |
| Admin login | `atul.ruia@phoenixmalls.com` / `Phoenix@2026` |
| Cash PIN | `123456` |
| Best project for Sales/Construction | Phoenix Mall of Asia Bangalore |
| Best project for Leasing/FMS | Phoenix Palladium Mumbai |
| Total seeded records | ~1,500+ across 60+ tables |
| Tenant portal | `/portal/tenant/login` → `tenant@zara.com` / `Phoenix@2026` |
| Broker portal | `/portal/broker` → `anand@cbreindia.com` / `Phoenix@2026` |
