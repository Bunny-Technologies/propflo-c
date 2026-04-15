# Neev — Enterprise Real Estate Operating System

## Complete Feature Documentation

**Version:** 1.0  
**Last Updated:** April 2026  
**Platform:** Web (Progressive Web App)  
**Stack:** Next.js 16 · React 19 · Prisma 7 · PostgreSQL (Supabase) · Tailwind CSS 4 · TypeScript 5

---

## Table of Contents

1. [Platform Overview](#1-platform-overview)
2. [Architecture & Technology](#2-architecture--technology)
3. [Authentication & Access Control](#3-authentication--access-control)
4. [Dashboard](#4-dashboard)
5. [CRM — Customer & Leasing](#5-crm--customer--leasing)
   - 5.1 [Sales Pipeline](#51-sales-pipeline)
   - 5.2 [Leasing Management](#52-leasing-management)
   - 5.3 [Community Management](#53-community-management)
6. [ERP — Operations & Finance](#6-erp--operations--finance)
   - 6.1 [Legal & Land](#61-legal--land)
   - 6.2 [Design & Planning](#62-design--planning)
   - 6.3 [Construction Management](#63-construction-management)
   - 6.4 [Procurement](#64-procurement)
   - 6.5 [Store & Inventory](#65-store--inventory)
   - 6.6 [Finance](#66-finance)
   - 6.7 [HR & Payroll](#67-hr--payroll)
   - 6.8 [Handover & Possession](#68-handover--possession)
7. [FMS — Building Operations](#7-fms--building-operations)
   - 7.1 [Maintenance Billing](#71-maintenance-billing)
   - 7.2 [Facilities Management](#72-facilities-management)
   - 7.3 [Security & Access Control](#73-security--access-control)
   - 7.4 [Utilities Management](#74-utilities-management)
8. [Analytics & Reports](#8-analytics--reports)
9. [Settings & Administration](#9-settings--administration)
10. [External Portals](#10-external-portals)
11. [Platform Administration](#11-platform-administration)
12. [Notifications & Communication](#12-notifications--communication)
13. [Cash & Petty Cash Management](#13-cash--petty-cash-management)
14. [Data Model Summary](#14-data-model-summary)
15. [API Reference Summary](#15-api-reference-summary)
16. [Deployment & Infrastructure](#16-deployment--infrastructure)

---

## 1. Platform Overview

Neev is an end-to-end enterprise operating system purpose-built for Indian real estate developers, property managers, and facility management companies. It unifies the entire real estate lifecycle — from land acquisition and construction through sales, leasing, community management, and ongoing facility operations — into a single, integrated platform.

### Target Users

| User Type | Description |
|-----------|-------------|
| **Real Estate Developers** | Manage residential and commercial projects end-to-end |
| **Project Managers** | Oversee construction, procurement, and handover |
| **Sales Teams** | Manage leads, site visits, bookings, and payments |
| **Finance Teams** | Handle collections, budgets, vendor payments, GST, and RERA escrow |
| **Facility Managers** | Manage post-possession building operations |
| **Community Managers** | Handle resident relations, visitors, events, and notices |
| **Security Staff** | Manage guard patrols, visitor access, parking, and SOS |
| **HR Teams** | Handle employee attendance, payroll, and leave |
| **Residents** | Access community features, pay maintenance, raise tickets |
| **Tenants (Commercial)** | Self-service portal for invoices, payments, and tickets |
| **Channel Partners / Brokers** | Track referred leads and commissions |

### Project Types

Neev supports two distinct project types, each with tailored feature sets:

- **Residential** — Apartments, villas, plotted developments. Features: Sales CRM, booking workflows, milestone-based payments, community management, maintenance billing.
- **Commercial** — Office spaces, retail, malls, warehouses. Features: Leasing workflows, tenant management, lease invoicing, CAM reconciliation, fit-out deposits, tenant sub-metering.

The sidebar dynamically adapts based on the selected project type — residential projects hide leasing menus and commercial projects hide sales menus.

### Branding & Identity

- **Product Name:** Neev
- **Tagline:** "Building foundations, empowering futures"
- **Primary Color:** Deep indigo (#4338CA)
- **Mega-Category Colors:** CRM (Blue #2563EB), ERP (Amber #D97706), FMS (Emerald #059669)

---

## 2. Architecture & Technology

### Frontend

| Technology | Purpose |
|------------|---------|
| **Next.js 16** (App Router) | Server-side rendering, API routes, file-based routing |
| **React 19** | Component-based UI with hooks |
| **Tailwind CSS 4** | Utility-first styling with custom CSS variables |
| **Zustand** | Lightweight global state management |
| **@tanstack/react-table** | Data table rendering with sorting, filtering, pagination |
| **Recharts** | Dashboard charts and analytics visualizations |
| **React Hook Form + Zod** | Form handling with schema-based validation |
| **Lucide React** | Icon library (consistent line-icon style) |
| **date-fns** | Date formatting and manipulation |

### Backend

| Technology | Purpose |
|------------|---------|
| **Next.js API Routes** | RESTful API handlers (`src/app/api/**/route.ts`) |
| **Prisma 7** | ORM for PostgreSQL with type-safe queries |
| **PostgreSQL** (Supabase) | Primary relational database |
| **Jose** | JWT token creation and verification |
| **bcryptjs** | Password hashing |
| **Razorpay** | Payment gateway integration |
| **web-push** | Browser push notifications |
| **@react-pdf/renderer** | Server-side PDF generation (invoices, possession letters) |
| **xlsx** | Excel export for reports and data |
| **qrcode** | QR code generation (visitor passes, patrol checkpoints) |

### State Management

The application uses multiple Zustand stores:

| Store | Purpose |
|-------|---------|
| `useProjectStore` | Currently selected project, project list, project switching |
| `useSidebarStore` | Sidebar expanded/collapsed state, active section |
| `useAuthStore` | Cached authenticated user data, role, and cash access permissions |
| `useNotificationStore` | Unread notification count and notification state |

### Key Conventions

- **Money:** Stored in **paise** (integer) in the database and APIs; formatted as INR with `en-IN` locale in the UI.
- **Dates:** Stored in UTC; displayed in IST (Indian Standard Time) using `dd MMM yyyy` format.
- **Phone Numbers:** Stored and displayed with `+91` prefix.
- **IDs:** Generated using `cuid()` (Prisma default).
- **Enum Values:** Stored as uppercase strings (e.g., `AVAILABLE`, `BOOKED`, `PAID`).
- **API Responses:** Standardized using `apiSuccess()`, `apiError()`, `apiServerError()`, `apiNotFound()` helpers.

---

## 3. Authentication & Access Control

### Authentication Flow

| Route | Method | Description |
|-------|--------|-------------|
| `/api/auth/register` | POST | New user registration with org creation |
| `/api/auth/login` | POST | Email + password authentication; returns JWT |
| `/api/auth/logout` | POST | Clears session cookie |
| `/api/auth/me` | GET | Returns current authenticated user profile |

**Pages:**
- `/login` — Email and password login form with show/hide password toggle
- `/register` — Organization registration with admin user creation
- `/forgot-password` — Password reset request

**Token Management:**
- JWT tokens are stored in an HTTP-only cookie named `neev-token`
- Tokens are verified using the `jose` library
- Session data is cached client-side via `useAuthStore` to prevent redundant API calls

### Role-Based Access Control (RBAC)

Neev implements 14 distinct user roles:

| Role | Access Level | Description |
|------|-------------|-------------|
| `SUPER_ADMIN` | Full platform | Platform-level administration across all organizations |
| `ORG_ADMIN` | Full organization | Organization owner with all permissions |
| `PROJECT_MANAGER` | Project-wide | Manages construction, design, procurement, handover |
| `SALES_HEAD` | Sales CRM | Manages sales team, lead assignment, booking approvals |
| `SALES_EXEC` | Sales CRM (limited) | Individual lead management, site visits, bookings |
| `SITE_ENGINEER` | Construction | Daily progress reports, quality inspections, safety |
| `FINANCE_MANAGER` | Finance & Billing | Collections, budgets, vendor payments, escrow, GST |
| `FINANCE_EXEC` | Finance (limited) | Payment processing, invoice verification |
| `COMMUNITY_MANAGER` | Community & FMS | Residents, visitors, notices, events, helpdesk |
| `FACILITY_MANAGER` | FMS | Assets, housekeeping, maintenance scheduling |
| `STORE_MANAGER` | Procurement & Store | Inventory, GRN, material issues, transfers |
| `TECHNICIAN` | Tickets only | Helpdesk ticket resolution, maintenance tasks |
| `SECURITY_GUARD` | Security features | Patrol scans, visitor check-in, SOS, parking |
| `RESIDENT_USER` | Community portal | Personal tickets, amenity booking, community features |

The sidebar visibility adapts based on the user's role — security guards see only guard-related sections, sales executives see only CRM features, etc.

---

## 4. Dashboard

**Page:** `/dashboard`  
**API Routes:** `/api/dashboard/sales`, `/api/dashboard/community`, `/api/dashboard/facility`, `/api/dashboard/leasing`, `/api/dashboard/finance`, `/api/dashboard/construction`, `/api/dashboard/executive`

The main dashboard provides a time-aware greeting ("Good morning/afternoon/evening, {userName}") and displays real-time KPI cards organized by module:

### Sales Dashboard Metrics
- Total revenue collected (sum of successful payments)
- Number of active bookings
- Units sold vs. available
- New leads this month
- Conversion rate (leads to bookings)

### Community Dashboard Metrics
- Total registered residents
- Active visitor entries (checked in, not yet checked out)
- Upcoming events count
- Active notices

### Facility Dashboard Metrics
- Open helpdesk tickets
- Overdue tickets (beyond SLA)
- Assets under maintenance
- Pending maintenance bills

### Finance Dashboard Metrics
- Total collections this month
- Outstanding receivables
- Budget utilization percentage
- Vendor payment pending amount

Each metric is displayed in a `StatCard` component with a colored left accent border, trend indicators (up/down percentage), and formatted currency values.

---

## 5. CRM — Customer & Leasing

The CRM mega-category handles all customer-facing operations — from lead capture through sales closure for residential projects, and from tenant onboarding through lease management for commercial projects.

### 5.1 Sales Pipeline

#### 5.1.1 Unit Inventory

**Page:** `/sales/units`  
**API:** `/api/sales/units`, `/api/sales/units/[id]`, `/api/sales/units/[id]/lock`, `/api/sales/bulk-price`

The unit inventory is the foundational module for sales. Units are organized hierarchically: **Organization → Project → Tower → Unit**.

**Unit Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `unitNumber` | String | Unique identifier within a tower (e.g., "A-101") |
| `towerId` | Reference | Parent tower |
| `floor` | Integer | Floor number |
| `bhk` | Enum | BHK type: 1BHK, 2BHK, 3BHK, 4BHK, Penthouse, Studio |
| `superArea` | Float | Super built-up area in sqft |
| `carpetArea` | Float | RERA carpet area in sqft |
| `balconyArea` | Float | Balcony area in sqft |
| `facing` | Enum | N, S, E, W, NE, NW, SE, SW |
| `basePrice` | BigInt (paise) | Base price per sqft |
| `currentPrice` | BigInt (paise) | Current effective price (after premiums) |
| `floorPremium` | BigInt (paise) | Higher-floor surcharge |
| `facingPremium` | BigInt (paise) | Premium facing surcharge |
| `cornerPremium` | BigInt (paise) | Corner unit surcharge |
| `status` | Enum | AVAILABLE, BLOCKED, BOOKED, SOLD, LEASED, OCCUPIED |
| `parkingSlots` | Integer | Number of allocated parking slots |

**Commercial Unit Types:** Shop, Office, Showroom, Warehouse, Food Court — used when the project type is `COMMERCIAL`.

**Key Features:**
- **Unit Status Management:** Units transition through statuses: Available → Blocked → Booked → Sold. Blocking temporarily reserves a unit for a prospect.
- **Unit Locking:** A unit can be soft-locked for a duration (with expiry timestamp) during negotiation. Lock records track who locked it and why.
- **Price Revision History:** Every price change is recorded with old price, new price, reason, effective date, and who revised it.
- **Bulk Price Update:** The `/api/sales/bulk-price` endpoint allows mass-updating prices across multiple units (e.g., floor-wise or tower-wise revisions).
- **Lease Rate & CAM Rate:** For commercial units — monthly lease rate and Common Area Maintenance charge rate per sqft.

#### 5.1.2 Lead Management

**Page:** `/sales/leads`, `/sales/leads/[id]`  
**API:** `/api/sales/leads`, `/api/sales/leads/[id]`, `/api/sales/leads/[id]/activities`, `/api/sales/leads/[id]/site-visits`

Comprehensive lead tracking from first inquiry through conversion or loss.

**Lead Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `name` | String | Prospect name |
| `email` | String | Contact email |
| `phone` | String | Contact number with +91 |
| `source` | Enum | Where the lead came from |
| `status` | Enum | Current pipeline stage |
| `budget` | BigInt (paise) | Stated budget range |
| `preferredBHK` | Enum | Preferred unit type |
| `preferredFloor` | String | Floor preference |
| `lostReason` | Enum | Reason if marked as lost |
| `assignedToId` | Reference | Sales executive handling this lead |
| `channelPartnerId` | Reference | Referring broker, if any |
| `score` | Integer | Lead score (0-100) |

**Lead Sources:** Website, Walk-in, Referral, Broker, 99acres, MagicBricks, Housing.com, Facebook, Google Ads, JustDial, Cold Call, Newspaper, SMS Campaign.

**Lead Statuses (Pipeline Stages):**
1. **New** — Just captured, not yet contacted
2. **Contacted** — First outreach made
3. **Site Visit Scheduled** — Visit appointment set
4. **Site Visit Done** — Prospect has visited the site
5. **Negotiation** — Pricing and terms being discussed
6. **Booking Initiated** — Token payment process started
7. **Converted** — Successfully booked a unit
8. **Lost** — Did not convert (with reason)
9. **Junk** — Invalid or duplicate lead

**Lead Activities:**  
Every interaction with a lead is logged as an activity:
- Call, Email, SMS, WhatsApp, Meeting, Note, Site Visit, Document
- Each activity records: type, title, description, timestamp, and the user who logged it

**Lead Detail Page (`/sales/leads/[id]`):**
- Contact information and preferences
- Activity timeline with chronological history
- Site visit history
- Quick actions: schedule visit, log activity, convert to booking
- Status transition controls

#### 5.1.3 Site Visits

**Page:** `/sales/site-visits`  
**API:** `/api/sales/leads/[id]/site-visits`

Track and manage prospective buyer site visits.

**Site Visit Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `leadId` | Reference | Associated lead |
| `projectId` | Reference | Project being visited |
| `scheduledAt` | DateTime | Visit appointment time |
| `conductedById` | Reference | Sales executive conducting the visit |
| `status` | Enum | SCHEDULED, COMPLETED, NO_SHOW, CANCELLED, RESCHEDULED |
| `feedback` | String | Prospect feedback after visit |
| `rating` | Integer | Visit rating (1-5) |
| `unitsShown` | String | Which units were shown |
| `remarks` | String | Internal notes |

**Statuses:** Scheduled → Completed / No-Show / Cancelled / Rescheduled

#### 5.1.4 Bookings

**Page:** `/sales/bookings`, `/sales/bookings/new`, `/sales/bookings/[id]`  
**API:** `/api/sales/bookings`, `/api/sales/bookings/[id]`, `/api/sales/bookings/[id]/cancel`, `/api/sales/bookings/[id]/cost-sheet`

The booking module manages the full lifecycle from token payment through registration.

**Booking Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `bookingNumber` | String | Auto-generated: `BK-2026-0001` format |
| `leadId` | Reference | Originating lead |
| `unitId` | Reference | Booked unit |
| `projectId` | Reference | Project |
| `status` | Enum | Current booking stage |
| `bookingDate` | DateTime | When booking was initiated |
| `agreementValue` | BigInt (paise) | Total agreement amount |
| `stampDuty` | BigInt (paise) | Stamp duty amount |
| `registration` | BigInt (paise) | Registration charges |
| `gstAmount` | BigInt (paise) | GST component |
| `legalCharges` | BigInt (paise) | Legal/documentation fees |
| `otherCharges` | BigInt (paise) | Miscellaneous charges |
| `totalAmount` | BigInt (paise) | Grand total payable |
| `discount` | BigInt (paise) | Any discount applied |
| `notes` | String | Internal notes |

**Booking Statuses (Lifecycle):**
1. **Initiated** — Booking form submitted
2. **Token Paid** — Token/earnest money received
3. **Agreement Draft** — Sale agreement being drafted
4. **Agreement Signed** — Both parties have signed
5. **Loan Applied** — Home loan application submitted
6. **Loan Approved** — Bank has sanctioned the loan
7. **Loan Rejected** — Loan application was rejected
8. **Registration Pending** — Awaiting sub-registrar appointment
9. **Registered** — Sale deed registered
10. **Cancelled** — Booking cancelled (triggers unit release)
11. **Refund Initiated** — Refund process started
12. **Refund Completed** — Refund processed

**Business Rules:**
- A unit can only be booked when its status is `AVAILABLE`
- Creating a booking automatically changes unit status to `BOOKED`
- Cancelling a booking releases the unit back to `AVAILABLE`
- Booking numbers follow the pattern `BK-{YEAR}-{SEQUENCE}`

**Cost Sheet (`/api/sales/bookings/[id]/cost-sheet`):**  
Generates an itemized cost breakdown for a booking including base price, premiums, taxes, stamp duty, registration, legal charges, and other charges.

#### 5.1.5 Payment Milestones & Payments

**API:** `/api/sales/payments/create-order`, `/api/sales/payments/verify`, `/api/sales/payments/webhook`, `/api/sales/payments/manual`

Each booking has a structured payment plan consisting of milestones.

**Payment Milestone Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `bookingId` | Reference | Parent booking |
| `name` | String | Milestone description (e.g., "On Booking", "On Slab Completion") |
| `percentage` | Float | % of total agreement value |
| `amount` | BigInt (paise) | Calculated milestone amount |
| `dueDate` | DateTime | Payment due date |
| `status` | Enum | UPCOMING, DUE, OVERDUE, PARTIALLY_PAID, PAID |
| `paidAmount` | BigInt (paise) | Amount received so far |

**Payment Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `milestoneId` | Reference | Associated milestone |
| `bookingId` | Reference | Parent booking |
| `amount` | BigInt (paise) | Payment amount |
| `method` | Enum | RAZORPAY, BANK_TRANSFER, CHEQUE, DD, CASH, UPI |
| `status` | Enum | PENDING, SUCCESS, FAILED, REFUNDED |
| `reference` | String | Transaction reference number |
| `razorpayOrderId` | String | Razorpay order ID (if online) |
| `razorpayPaymentId` | String | Razorpay payment ID (if online) |
| `paymentDate` | DateTime | When payment was received |
| `receiptUrl` | String | Generated receipt URL |

**Payment Integration:**
- **Razorpay** for online payments (order creation → client-side checkout → webhook verification)
- **Manual recording** for bank transfers, cheques, DDs, cash, and UPI payments
- Milestone `paidAmount` is kept in sync with received payments

#### 5.1.6 Channel Partners

**Page:** `/sales/channel-partners`  
**API:** `/api/sales/channel-partners`

Manage broker and referral partner relationships.

**Channel Partner Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `name` | String | Partner name |
| `companyName` | String | Brokerage firm |
| `reraNumber` | String | RERA registration of the broker |
| `phone` | String | Contact number |
| `email` | String | Contact email |
| `commissionPercent` | Float | Agreed commission percentage |
| `panNumber` | String | PAN for TDS |

---

### 5.2 Leasing Management

> **Visibility:** Only visible when the selected project type is `COMMERCIAL`. Hidden for residential projects.

#### 5.2.1 Available Spaces

**Page:** `/leasing/units`

Displays commercial units available for leasing with filters for unit type (Shop, Office, Showroom, etc.), floor, area range, and lease rate. Shows current occupancy status.

#### 5.2.2 Tenant Management

**Page:** `/leasing/tenants`, `/leasing/tenants/[id]`  
**API:** `/api/leasing/tenants`, `/api/leasing/tenants/[id]`

**Tenant Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `name` | String | Tenant / company name |
| `contactPerson` | String | Primary contact |
| `email` | String | Contact email |
| `phone` | String | Contact number |
| `gstin` | String | GST registration number |
| `pan` | String | PAN number |
| `tradeName` | String | Name of business operating in the space |
| `category` | String | Business category |
| `securityDeposit` | BigInt (paise) | Security deposit held |
| `projectId` | Reference | Project the tenant belongs to |

**Tenant Activity Tracking:**  
Logs all interactions with tenants — escalation calls, maintenance follow-ups, renewal discussions.

#### 5.2.3 Lease Management

**Page:** `/leasing/leases`, `/leasing/leases/new`, `/leasing/leases/[id]`  
**API:** `/api/leasing/leases`, `/api/leasing/leases/[id]`, `/api/leasing/leases/[id]/renew`, `/api/leasing/leases/[id]/terminate`, `/api/leasing/leases/escalate`

**Lease Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `leaseNumber` | String | Auto-generated lease reference |
| `tenantId` | Reference | Tenant entity |
| `unitId` | Reference | Leased unit |
| `startDate` | DateTime | Lease commencement |
| `endDate` | DateTime | Lease expiry |
| `monthlyRent` | BigInt (paise) | Base monthly rent |
| `camCharges` | BigInt (paise) | Monthly CAM charges |
| `escalationPercent` | Float | Annual rent escalation % |
| `escalationFrequency` | Integer | Months between escalations |
| `securityDeposit` | BigInt (paise) | Deposit amount |
| `lockInPeriod` | Integer | Lock-in months |
| `noticePeriod` | Integer | Notice period in months |
| `status` | Enum | DRAFT, ACTIVE, EXPIRED, TERMINATED, RENEWED |
| `fitOutPeriod` | Integer | Rent-free fit-out days |

**Lease Lifecycle Actions:**
- **Create** — New lease with all commercial terms
- **Renew** — Extend with updated terms; original lease status becomes `RENEWED`
- **Terminate** — Early termination with exit date and settlement
- **Escalate** — Batch-process rent escalations based on contractual terms

#### 5.2.4 Lease Invoicing

**Page:** `/leasing/invoices`, `/leasing/invoices/[id]`  
**API:** `/api/leasing/invoices`, `/api/leasing/invoices/[id]`, `/api/leasing/invoices/generate`

**Lease Invoice Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `invoiceNumber` | String | Auto-generated invoice number |
| `leaseId` | Reference | Parent lease |
| `billingMonth` | DateTime | Month being billed |
| `rentAmount` | BigInt (paise) | Rent component |
| `camAmount` | BigInt (paise) | CAM component |
| `utilityAmount` | BigInt (paise) | Utility charges |
| `taxAmount` | BigInt (paise) | GST |
| `totalAmount` | BigInt (paise) | Grand total |
| `dueDate` | DateTime | Payment due date |
| `paidAmount` | BigInt (paise) | Amount received |
| `paidDate` | DateTime | Payment date |
| `status` | Enum | GENERATED, SENT, PAID, OVERDUE, PARTIALLY_PAID, DISPUTED, WAIVED |

**Line Items:** Each invoice can have multiple line items for detailed billing (rent, CAM, parking, utilities, electricity, water, etc.).

**Invoice Generation:** The `/api/leasing/invoices/generate` endpoint batch-generates invoices for all active leases for a given billing month.

#### 5.2.5 Occupancy Analytics

**Page:** `/leasing/occupancy`  
**API:** `/api/leasing/occupancy`

Provides occupancy metrics:
- Overall occupancy percentage
- Floor-wise occupancy breakdown
- Unit-type-wise analysis
- Vacancy trend over time
- Revenue per sqft analysis

#### 5.2.6 Fit-Out Deposits

**API:** `/api/leasing/fit-out-deposits`, `/api/leasing/fit-out-deposits/[id]`

Tracks refundable fit-out deposits collected from tenants before they commence interior work. Deposit lifecycle: collected → held → refunded (after fit-out inspection).

---

### 5.3 Community Management

#### 5.3.1 Resident Directory

**Page:** `/community/residents`  
**API:** `/api/community/residents`, `/api/community/residents/[id]`

**Resident Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `name` | String | Resident name |
| `phone` | String | Primary phone |
| `email` | String | Email address |
| `unitId` | Reference | Assigned unit |
| `projectId` | Reference | Project |
| `type` | Enum | OWNER, TENANT, FAMILY_MEMBER |
| `moveInDate` | DateTime | Date of occupancy |
| `moveOutDate` | DateTime | Date of vacating (if applicable) |
| `emergencyContact` | String | Emergency phone |
| `emergencyName` | String | Emergency contact name |
| `aadhaar` | String | Aadhaar number |
| `pan` | String | PAN number |
| `isActive` | Boolean | Currently residing |

#### 5.3.2 Visitor Management

**Page:** `/community/visitors`  
**API:** `/api/community/visitors`, `/api/community/visitors/[id]/checkout`

**Visitor Entry Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `visitorName` | String | Visitor's full name |
| `phone` | String | Contact number |
| `purpose` | Enum | GUEST, DELIVERY, SERVICE, CAB, FOOD_DELIVERY, COURIER, AGENT, OTHER |
| `unitId` | Reference | Unit being visited |
| `vehicleNumber` | String | Vehicle plate (if applicable) |
| `idType` | String | ID proof type |
| `idNumber` | String | ID proof number |
| `photoUrl` | String | Visitor photo capture |
| `checkInTime` | DateTime | Gate entry time |
| `checkOutTime` | DateTime | Gate exit time |
| `status` | Enum | EXPECTED, APPROVED, CHECKED_IN, CHECKED_OUT, REJECTED, EXPIRED |
| `approvedById` | Reference | Who approved the entry |

**Visitor Workflow:**
1. Security creates entry at the gate (or pre-approved by resident)
2. Status: Expected → Approved → Checked In
3. On departure, security stamps checkout time → Checked Out

#### 5.3.3 Notices & Announcements

**Page:** `/community/notices`  
**API:** `/api/community/notices`

**Notice Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `title` | String | Notice heading |
| `content` | String | Full content |
| `type` | Enum | GENERAL, MAINTENANCE, EMERGENCY, EVENT, RULE, AGM, FINANCIAL |
| `priority` | Enum | LOW, MEDIUM, HIGH, URGENT |
| `projectId` | Reference | Target project |
| `publishedAt` | DateTime | When the notice goes live |
| `expiresAt` | DateTime | Auto-expiry date |
| `isPublished` | Boolean | Publication status |

#### 5.3.4 Polls & Voting

**Page:** `/community/polls`  
**API:** `/api/community/polls`, `/api/community/polls/[id]/vote`

Democratic decision-making for resident communities — AGM resolutions, amenity preferences, maintenance priority voting.

**Poll Model:**
- Question text with multiple options
- Each resident casts one vote per poll
- Results aggregated with vote counts and percentages
- Time-bound polls with start and end dates

#### 5.3.5 Events

**Page:** `/community/events`  
**API:** `/api/community/events`, `/api/community/events/[id]/register`, `/api/community/events/[id]/registrations`

Manage community events — festivals, sports tournaments, cultural programs, AGMs.

**Event Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `title` | String | Event name |
| `description` | String | Details |
| `eventDate` | DateTime | Event date and time |
| `venue` | String | Location |
| `maxAttendees` | Integer | Capacity limit |
| `registrationDeadline` | DateTime | Last date to register |
| `fee` | BigInt (paise) | Participation fee (0 for free events) |

Residents can register for events, and organizers can view registration lists.

#### 5.3.6 Discussions Forum

**Page:** `/community/discussions`, `/community/discussions/[id]`  
**API:** `/api/community/discussions`, `/api/community/discussions/[id]`

Threaded discussion forum for resident community communication.

**Features:**
- Topic creation with title and body
- Threaded replies to discussions
- Author attribution and timestamps

#### 5.3.7 Marketplace / Classifieds

**Page:** `/community/marketplace`  
**API:** `/api/community/marketplace`

Peer-to-peer classified listings within the community — furniture, electronics, services, etc.

**Classified Model:**
- Title, description, price, category
- Photos
- Seller contact
- Status: Active, Sold, Expired

#### 5.3.8 Intercom & Chat

**Page:** `/community/intercom`, `/community/chat`  
**API:** `/api/community/broadcasts`, `/api/community/broadcasts/[id]`

**Broadcast Messaging:**
- Management-to-resident announcements
- Group chat-style communication
- Read receipts tracked per user
- Reply threads

#### 5.3.9 Parking Management

**Page:** `/community/parking`  
**API:** `/api/community/parking`

**Parking Slot Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `slotNumber` | String | Parking bay identifier (e.g., "B1-042") |
| `floor` | String | Basement level (B1, B2, Ground) |
| `type` | Enum | TWO_WHEELER, FOUR_WHEELER, EV |
| `projectId` | Reference | Project |
| `residentId` | Reference | Assigned resident (nullable for unallocated) |
| `isAllocated` | Boolean | Whether currently assigned |

**Vehicle Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `registrationNumber` | String | Vehicle plate number |
| `type` | Enum | TWO_WHEELER, FOUR_WHEELER, EV |
| `make` | String | Vehicle make/model |
| `color` | String | Vehicle color |
| `residentId` | Reference | Owner |
| `parkingSlotId` | Reference | Assigned slot |

#### 5.3.10 Daily Help Staff

**Page:** `/community/daily-help`  
**API:** `/api/community/daily-help`, `/api/community/daily-help/[id]/attendance`

Manage regular domestic help staff — maids, cooks, drivers — who visit the community daily.

**Daily Help Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `name` | String | Staff name |
| `phone` | String | Contact number |
| `role` | String | Role (Maid, Cook, Driver, etc.) |
| `photoUrl` | String | Photo for identification |
| `idNumber` | String | Aadhaar or ID |
| `projectId` | Reference | Project |
| `isActive` | Boolean | Currently active |

**Attendance Tracking:** Daily check-in/check-out logs for each staff member via the attendance endpoint.

---

## 6. ERP — Operations & Finance

The ERP mega-category covers the entire project delivery lifecycle — from land acquisition and regulatory approvals through design, construction, procurement, and unit handover.

### 6.1 Legal & Land

#### 6.1.1 Land Parcels

**Page:** `/legal/land-parcels`  
**API:** `/api/legal/land-parcels`

**Land Parcel Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `surveyNumber` | String | Government survey number |
| `extent` | Float | Land area |
| `extentUnit` | String | Unit of measurement (sqyds, sqft, acres) |
| `zoning` | String | Zoning classification |
| `village` | String | Revenue village |
| `mandal` | String | Mandal / tehsil |
| `district` | String | District |
| `state` | String | State (default: Telangana) |
| `gpsLat` / `gpsLng` | Float | GPS coordinates |
| `landCost` | BigInt (paise) | Total acquisition cost |
| `stampDutyPaid` | BigInt (paise) | Stamp duty paid |
| `registrationDate` | DateTime | Registration date |

**Land Owners:** Multiple owners per parcel with ownership percentage, contact details, and ID documents.

#### 6.1.2 Approvals & NOCs

**Page:** `/legal/approvals`  
**API:** `/api/legal/approvals`

Track all regulatory approvals required for a project.

**Approval Application Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `authority` | String | Issuing authority (GHMC, HMDA, RERA, etc.) |
| `applicationType` | String | Type of approval |
| `applicationNumber` | String | Filing/reference number |
| `status` | Enum | PENDING, SUBMITTED, IN_REVIEW, APPROVED, REJECTED, EXPIRED |
| `submittedDate` | DateTime | Application date |
| `approvedDate` | DateTime | Approval date |
| `expiryDate` | DateTime | Validity expiry |
| `documentUrl` | String | Uploaded approval document |

#### 6.1.3 Document Repository

**Page:** `/legal/documents`  
**API:** `/api/legal/documents`

Centralized document management with versioning.

**Document Types:** PAN Card, Aadhaar, Photo, Address Proof, Bank Statement, Allotment Letter, Agreement, Sale Deed, Possession Letter, NOC, Legal Opinion, Drawing, Invoice, Receipt, Other.

Each document tracks: name, file URL, MIME type, file size, upload date, uploader, version number, and entity linkage (which project/booking/vendor it belongs to).

#### 6.1.4 Compliance Tracking

**Page:** `/legal/compliance`

Dashboard view of all regulatory compliance deadlines — RERA renewals, building permits, environmental clearances, fire NOCs, lift inspections, etc.

---

### 6.2 Design & Planning

#### 6.2.1 Project Hierarchy

**Page:** `/design/hierarchy`

Visual representation of the project structure: Project → Towers → Floors → Units. Provides a bird's-eye view of the physical layout.

#### 6.2.2 Drawing Register

**Page:** `/design/drawings`  
**API:** `/api/design/drawings`

**Drawing Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `title` | String | Drawing name |
| `category` | String | Category (Architectural, Structural, MEP, etc.) |
| `version` | Integer | Revision number |
| `fileUrl` | String | Uploaded drawing file |
| `status` | Enum | PENDING, SUBMITTED, IN_REVIEW, APPROVED, REJECTED |
| `uploadedById` | Reference | Who uploaded |
| `approvedById` | Reference | Who approved |
| `approvedAt` | DateTime | Approval timestamp |

#### 6.2.3 Bill of Quantities (BOQ)

**Page:** `/design/boq`  
**API:** `/api/design/boq`

**BOQ Item Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `activity` | String | Work activity description |
| `unit` | String | Unit of measurement (sqft, cu.m, rmt, nos) |
| `quantity` | Float | Estimated quantity |
| `materialRate` | BigInt (paise) | Material rate per unit |
| `labourRate` | BigInt (paise) | Labour rate per unit |
| `overheadRate` | BigInt (paise) | Overhead rate per unit |
| `totalRate` | BigInt (paise) | Combined rate |
| `totalAmount` | BigInt (paise) | Quantity × totalRate |

#### 6.2.4 Area Statements

**Page:** `/design/areas`  
**API:** `/api/design/areas`

Area calculation sheets showing super built-up, carpet, common area, and balcony computations as per RERA requirements.

---

### 6.3 Construction Management

#### 6.3.1 Work Packages / Tasks

**Page:** `/construction/tasks`  
**API:** `/api/construction/tasks`

Hierarchical task management for construction activities.

**Construction Task Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `title` | String | Task name |
| `description` | String | Scope of work |
| `stage` | Enum | Construction stage (Excavation through Handover) |
| `status` | Enum | NOT_STARTED, IN_PROGRESS, COMPLETED, DELAYED, ON_HOLD |
| `parentTaskId` | Reference | Parent task (for sub-tasks) |
| `dependsOnId` | Reference | Dependency on another task |
| `assignedToId` | Reference | Assigned person |
| `plannedStart` / `plannedEnd` | DateTime | Scheduled dates |
| `actualStart` / `actualEnd` | DateTime | Actual dates |
| `percentComplete` | Float | Progress (0-100) |
| `towerName` | String | Which tower this applies to |
| `floorNumber` | Integer | Which floor |

**Construction Stages:** Excavation → Foundation → Basement → Slab → Brickwork → Plastering → Electrical → Plumbing → Interior Finishing → Handover

#### 6.3.2 Gantt Chart

**Page:** `/construction/gantt`

Visual Gantt chart view of all construction tasks with planned vs actual timelines, dependencies, and critical path highlighting.

#### 6.3.3 Daily Progress Reports (DPR)

**Page:** `/construction/dpr`, `/construction/dpr/history`  
**API:** `/api/construction/dpr`

**DPR Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `reportDate` | Date | Day being reported |
| `towerName` | String | Tower reference |
| `weatherCondition` | String | Weather that day |
| `labourSkilled` | Integer | Skilled labour count |
| `labourUnskilled` | Integer | Unskilled labour count |
| `remarks` | String | General remarks |

Each DPR contains multiple entries (activities worked on that day with progress percentages) and photos.

#### 6.3.4 Photo Timeline

**Page:** `/construction/photo-timeline`  
**API:** `/api/construction/photos`

Chronological photo documentation of construction progress — geo-tagged, timestamped site photos with captions, organized by tower and date.

#### 6.3.5 Contractors

**Page:** `/construction/contractors`  
**API:** `/api/construction/contractors`

**Contractor Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `name` | String | Contractor name |
| `companyName` | String | Firm name |
| `trade` | String | Specialty (civil, electrical, plumbing, etc.) |
| `gstin` | String | GST number |
| `pan` | String | PAN number |
| `phone` | String | Contact |
| `bankName` / `bankAccount` / `bankIfsc` | String | Bank details for payments |
| `licenseNumber` | String | Trade license |
| `rating` | Float | Performance rating (0-5) |

**Work Orders:** Each contractor can have one or more work orders specifying scope, timeline, total amount, and retention percentage.

#### 6.3.6 Running Account Bills (RA Bills)

**Page:** `/construction/ra-bills`  
**API:** `/api/construction/ra-bills`

Progressive payment billing for contractors based on work completion.

**RA Bill Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `raBillNumber` | String | Unique bill reference |
| `workOrderId` | Reference | Parent work order |
| `contractorId` | Reference | Contractor |
| `billPeriodStart` / `billPeriodEnd` | DateTime | Billing period |
| `grossAmount` | BigInt (paise) | Total work done this period |
| `retentionAmount` | BigInt (paise) | Retention deducted |
| `previousBilled` | BigInt (paise) | Cumulative previously billed |
| `netPayable` | BigInt (paise) | Amount payable this bill |
| `status` | Enum | Multi-level approval: DRAFT → SUBMITTED → SITE_APPROVED → PM_APPROVED → FINANCE_APPROVED → PAID / REJECTED |

Each RA bill contains line items detailing individual activities, quantities, rates, and amounts.

#### 6.3.7 Quality Inspections

**Page:** `/construction/quality`  
**API:** `/api/construction/quality`

Track quality checks at various construction stages with pass/fail results, observations, and corrective actions.

#### 6.3.8 Safety Management

**Page:** `/construction/safety`  
**API:** `/api/construction/safety`

**Safety Incident Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `incidentDate` | DateTime | When it occurred |
| `description` | String | What happened |
| `severity` | Enum | NEAR_MISS, MINOR, MAJOR, FATAL |
| `location` | String | Where on site |
| `actionTaken` | String | Immediate response |
| `rootCause` | String | Root cause analysis |
| `reportedById` | Reference | Who reported |

#### 6.3.9 Snag Management

**Page:** `/construction/snags`  
**API:** `/api/construction/snags`, `/api/construction/snags/[id]`

**Snag Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `snagNumber` | String | Reference number |
| `title` | String | Snag description |
| `location` | String | Where the snag is |
| `category` | String | Type of defect |
| `severity` | String | Impact level |
| `status` | Enum | IDENTIFIED → ASSIGNED → IN_PROGRESS → RECTIFIED → VERIFIED → CLOSED |
| `photoUrl` | String | Photo evidence |
| `assignedToId` | Reference | Assigned for rectification |
| `rectifiedAt` | DateTime | When fixed |
| `verifiedAt` | DateTime | When verified fixed |

---

### 6.4 Procurement

#### 6.4.1 Materials Master

**Page:** `/procurement/materials`  
**API:** `/api/procurement/materials`

Centralized catalogue of all construction materials with specifications, units of measurement, HSN codes, and preferred vendors.

#### 6.4.2 Purchase Requisitions

**Page:** `/procurement/requisitions`  
**API:** `/api/procurement/requisitions`

Internal requests for materials with quantity, required-by date, and justification. Requisitions flow into purchase orders upon approval.

#### 6.4.3 Purchase Orders

**Page:** `/procurement/purchase-orders`, `/procurement/purchase-orders/[id]`  
**API:** `/api/procurement/purchase-orders`, `/api/procurement/purchase-orders/[id]`, `/api/procurement/purchase-orders/[id]/approve`

**PO Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `poNumber` | String | Unique PO reference |
| `vendorId` | Reference | Supplier |
| `projectId` | Reference | Project |
| `totalAmount` | BigInt (paise) | Total PO value |
| `taxAmount` | BigInt (paise) | GST |
| `discount` | BigInt (paise) | Discount |
| `netAmount` | BigInt (paise) | Net payable |
| `status` | Enum | DRAFT → PENDING_APPROVAL → APPROVED → PARTIALLY_RECEIVED → RECEIVED → CANCELLED |
| `deliveryDate` | DateTime | Expected delivery |
| `termsAndConditions` | String | T&C text |
| `approvedById` | Reference | Approver |
| `approvedAt` | DateTime | Approval timestamp |

**PO Items:** Each PO contains line items with material reference, quantity, rate, tax, and total.

#### 6.4.4 Vendor Management

**Page:** `/procurement/vendors`, `/procurement/vendors/[id]`  
**API:** `/api/procurement/vendors`, `/api/procurement/vendors/[id]`

**Vendor Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `name` | String | Vendor name |
| `companyName` | String | Legal entity name |
| `category` | Enum | CIVIL, ELECTRICAL, PLUMBING, PAINTING, FLOORING, ELEVATOR, HVAC, SECURITY, LANDSCAPING, INTERIORS, and more |
| `gstin` | String | GST registration |
| `pan` | String | PAN |
| `phone` | String | Contact |
| `email` | String | Email |
| `bankName` / `bankAccount` / `bankIfsc` | String | Payment details |
| `rating` | Float | Performance rating |
| `paymentTerms` | String | Payment terms (e.g., "Net 30") |

#### 6.4.5 Request for Quotation (RFQ)

**Page:** `/procurement/rfq`  
**API:** `/api/procurement/rfq`, `/api/procurement/rfq/[id]`

Create RFQs for materials, send to multiple vendors, compare responses side-by-side, and convert the winning quote into a purchase order.

**RFQ Response:** Each vendor response captures item-wise pricing, delivery timeline, and terms.

#### 6.4.6 Rate Contracts

**Page:** `/procurement/rate-contracts`  
**API:** `/api/procurement/rate-contracts`

Long-term pre-negotiated pricing agreements with vendors for frequently purchased materials.

#### 6.4.7 Debit/Credit Notes

**Page:** `/procurement/debit-credit-notes`  
**API:** `/api/procurement/debit-credit-notes`

Adjustments against vendor accounts — quality rejections, short deliveries, pricing corrections.

---

### 6.5 Store & Inventory

#### 6.5.1 Goods Received Notes (GRN)

**Page:** `/store/grn`  
**API:** `/api/store/grn`

Record material arrivals against purchase orders with quantity verification, quality check status, and storage location.

#### 6.5.2 Stock Register

**Page:** `/store/inventory`  
**API:** `/api/store/inventory`, `/api/store/forecast`

Real-time inventory tracking with current stock levels, reorder points, and consumption history. The forecast API predicts future material requirements based on construction schedule.

#### 6.5.3 Material Issues

**Page:** `/store/issues`  
**API:** `/api/store/issues`

Record materials issued from store to construction site with issuer, receiver, quantity, and purpose.

#### 6.5.4 Inter-Store Transfers

**Page:** `/store/transfers`  
**API:** `/api/store/transfers`

Transfer materials between project stores or warehouses.

---

### 6.6 Finance

#### 6.6.1 Collections

**Page:** `/finance/collections`  
**API:** `/api/finance/collections`

Dashboard view of all incoming payments — sales milestone collections, maintenance payments, lease rentals — with filters for date range, payment method, and status.

#### 6.6.2 Project P&L

**Page:** `/finance/project-pnl`  
**API:** `/api/finance/project-pnl`

Project-level profit and loss statement showing revenue (bookings, leases) vs costs (construction, procurement, overheads, interest).

#### 6.6.3 Cost Tracking

**Page:** `/finance/cost-tracking`  
**API:** `/api/finance/cost-tracking`, `/api/finance/cost-alerts`

Track actual costs against budgeted amounts with variance analysis and automated alerts when spending exceeds thresholds.

#### 6.6.4 Vendor Payments

**Page:** `/finance/vendor-payments`  
**API:** `/api/finance/vendor-payments`

Accounts payable management — pending vendor invoices, payment scheduling, and payment advice generation (`/api/procurement/vendor-payments/[id]/advice`).

#### 6.6.5 Budget Management

**Page:** `/finance/budget`  
**API:** `/api/finance/budget`

**Budget Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `projectId` | Reference | Project |
| `category` | String | Budget category |
| `estimatedAmount` | BigInt (paise) | Budgeted amount |
| `actualAmount` | BigInt (paise) | Spent so far |
| `variance` | BigInt (paise) | Over/under budget |
| `fiscalYear` | String | Financial year |

#### 6.6.6 Cash Flow

**Page:** `/finance/cashflow`  
**API:** `/api/finance/cashflow`

Cash flow forecasting showing expected inflows (upcoming payment milestones, lease renewals) and outflows (vendor payments, contractor bills, statutory dues).

#### 6.6.7 Receivables Aging

**Page:** `/finance/aging`  
**API:** `/api/finance/aging`

Aging analysis of outstanding receivables bucketed by age: current, 30 days, 60 days, 90 days, 120+ days.

#### 6.6.8 GST Management

**Page:** `/finance/gst`  
**API:** `/api/finance/gst/gstr1`, `/api/finance/gst/gstr3b`

Generate GST return data in GSTR-1 (outward supplies) and GSTR-3B (summary) formats, with invoice-level detail for filing.

#### 6.6.9 Tax & TDS

**Page:** `/finance/tax`  
**API:** `/api/finance/tax`, `/api/finance/tds`

Track TDS deducted on vendor payments, generate TDS certificates, and monitor compliance deadlines.

#### 6.6.10 RERA Escrow

**Page:** `/finance/escrow`  
**API:** `/api/finance/escrow`

Track RERA-mandated escrow account transactions — 70% of buyer payments must be deposited in a project-specific escrow account.

**Escrow Transaction Model:** Records deposits, withdrawals (for construction costs only), and running balance with RERA compliance percentage.

#### 6.6.11 CAM Budget & Reconciliation

**Page:** `/finance/cam-budget`, `/finance/cam-reconciliation`  
**API:** `/api/finance/cam-budget`, `/api/finance/cam-reconciliation`

**CAM (Common Area Maintenance) Management:**

CAM Component Model:

| Field | Type | Description |
|-------|------|-------------|
| `name` | String | Component name (e.g., Security, Housekeeping, Electricity) |
| `budgetAmount` | BigInt (paise) | Annual budgeted amount |
| `frequency` | String | Monthly, quarterly, annual |

Reconciliation compares budgeted CAM charges collected from tenants against actual expenses incurred, producing surplus/deficit reports.

#### 6.6.12 Collection Efficiency

**Page:** `/finance/collection-efficiency`  
**API:** `/api/finance/collection-efficiency`

Metrics on payment collection performance — demand vs collection ratio, days-to-collect averages, and defaulter trends.

#### 6.6.13 Tally Export

**API:** `/api/finance/tally-export`

Export financial transactions in Tally-compatible XML format for accounting software integration.

#### 6.6.14 Revenue Leakage Detection

**API:** `/api/finance/revenue-leakage`

Automated detection of potential revenue leakages — unbilled units, missing escalations, overdue invoices without follow-up.

---

### 6.7 HR & Payroll

#### 6.7.1 Employees

**Page:** `/hr/employees`  
**API:** `/api/hr/employees`

Employee master data — personal details, job role, department, date of joining, salary structure, bank details, ID documents.

#### 6.7.2 Attendance

**Page:** `/hr/attendance`  
**API:** `/api/hr/attendance`

Daily attendance tracking with shift assignments. Supports multiple shift patterns.

**Shift Model:** Define shift timings (start, end, break duration, grace period) and assign employees to shifts.

#### 6.7.3 Payroll Processing

**Page:** `/hr/payroll`  
**API:** `/api/hr/payroll`, `/api/hr/payroll/[id]/slip`

Monthly payroll computation with:
- Basic salary, HRA, DA, special allowances
- PF, ESI, professional tax deductions
- Overtime, incentives, bonus
- TDS calculation
- Net pay computation
- Pay slip generation (PDF via `@react-pdf/renderer`)

#### 6.7.4 Leave Management

**Page:** `/hr/leaves`

Leave request and approval workflow. Types: casual leave, sick leave, earned leave, compensatory off.

#### 6.7.5 Statutory Compliance

**API:** `/api/hr/statutory`

Track and manage statutory remittances — PF (Provident Fund), ESI (Employee State Insurance), professional tax, and labour welfare fund.

---

### 6.8 Handover & Possession

#### 6.8.1 Inspection Checklists

**Page:** `/handover/checklists`  
**API:** `/api/handover/checklists`

Pre-possession inspection checklists with room-wise, item-wise quality verification points. Templates with configurable items.

**Inspection Template Model:**

| Field | Type | Description |
|-------|------|-------------|
| `name` | String | Template name (e.g., "2BHK Pre-possession") |
| `category` | String | Category |
| `items` | Array | Checklist items with descriptions and pass/fail status |

#### 6.8.2 Snag Register (Handover)

**Page:** `/handover/snags`  
**API:** `/api/handover/readiness`

Post-inspection defect tracking specific to handover — different from construction snags in that these are buyer-reported.

#### 6.8.3 Possession Letters

**Page:** `/handover/possession`  
**API:** `/api/handover/possession`, `/api/handover/possession/[id]/letter`

Generate formal possession letters for buyers with:
- Unit details and booking reference
- Payment clearance confirmation
- Key handover date
- Utility meter readings at handover
- PDF generation for printing

#### 6.8.4 Utility Handover

**Page:** `/handover/utilities`

Record utility connections (electricity, water, gas, internet) handed over to buyers with meter numbers and initial readings.

---

## 7. FMS — Building Operations

The FMS (Facility Management System) mega-category covers all post-possession building operations including maintenance billing, helpdesk, asset management, security, housekeeping, and utilities.

### 7.1 Maintenance Billing

#### 7.1.1 Maintenance Bill Generation

**Page:** `/billing/maintenance-bills`  
**API:** `/api/billing/maintenance-bills`, `/api/billing/maintenance-bills/[id]`, `/api/billing/maintenance-bills/generate`

**Maintenance Bill Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `billNumber` | String | Auto-generated bill reference |
| `residentId` | Reference | Billed resident |
| `unitId` | Reference | Unit |
| `projectId` | Reference | Project |
| `billingMonth` | DateTime | Month being billed |
| `totalAmount` | BigInt (paise) | Total bill amount |
| `paidAmount` | BigInt (paise) | Amount paid |
| `dueDate` | DateTime | Payment due date |
| `paidAt` | DateTime | When payment was received |
| `status` | Enum | GENERATED, SENT, PARTIALLY_PAID, PAID, OVERDUE, WAIVED |
| `lateFee` | BigInt (paise) | Late payment penalty |
| `discount` | BigInt (paise) | Early payment discount |

**Bill Line Items:** Each bill contains itemized charges:

| Field | Type | Description |
|-------|------|-------------|
| `description` | String | Charge description (e.g., "Maintenance Charges", "Sinking Fund") |
| `amount` | BigInt (paise) | Line item amount |
| `category` | String | Charge category |

**Business Rules:**
- Monthly generation must skip duplicate bills (same unit + same billing month)
- Bill totals remain as paise integers
- Marking as PAID automatically sets `paidAt` timestamp
- Late fee calculations based on days overdue

#### 7.1.2 Bill Payments

**Page:** `/billing/payments`  
**API:** `/api/billing/payments`

Record and track maintenance bill payments with payment method, reference number, and date.

#### 7.1.3 Defaulter Management

**Page:** `/billing/defaulters`  
**API:** `/api/billing/send-reminders`

Identify residents with overdue bills and send payment reminders. View defaulter lists with outstanding amounts and aging.

---

### 7.2 Facilities Management

#### 7.2.1 Helpdesk / Ticket Management

**Page:** `/facilities/helpdesk`, `/facilities/helpdesk/[id]`, `/facilities/helpdesk/board`, `/facilities/my-tickets`  
**API:** `/api/facilities/helpdesk`, `/api/facilities/helpdesk/[id]`, `/api/facilities/helpdesk/[id]/assign`, `/api/facilities/helpdesk/[id]/resolve`, `/api/facilities/helpdesk/[id]/comments`

**Helpdesk Ticket Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `ticketNumber` | String | Auto-generated: `HD-2026-0001` format |
| `subject` | String | Issue title |
| `description` | String | Detailed description |
| `category` | Enum | PLUMBING, ELECTRICAL, CIVIL, CARPENTRY, PEST_CONTROL, ELEVATOR, SECURITY, HOUSEKEEPING, LANDSCAPING, PAINTING, WATERPROOFING, AC_HVAC, INTERCOM, PARKING, OTHER |
| `priority` | Enum | URGENT, HIGH, MEDIUM, LOW |
| `status` | Enum | OPEN → ASSIGNED → IN_PROGRESS → ON_HOLD → RESOLVED → CLOSED → REOPENED |
| `assignedToId` | Reference | Assigned technician |
| `createdById` | Reference | Ticket creator |
| `projectId` | Reference | Project |
| `unitNumber` | String | Affected unit |
| `residentId` | Reference | Reporting resident |
| `slaDueAt` | DateTime | SLA deadline |
| `resolvedAt` | DateTime | Resolution timestamp |
| `closedAt` | DateTime | Closure timestamp |
| `rating` | Integer | Post-resolution rating (1-5) |
| `feedback` | String | Resident feedback |

**SLA Computation:**  
SLA due time is calculated from ticket priority:
- Urgent: 4 hours
- High: 8 hours
- Medium: 24 hours
- Low: 48 hours

**Ticket Comments:**  
Threaded comments on each ticket for communication between residents, facility managers, and technicians.

**Views:**
- **List View** (`/facilities/helpdesk`) — Tabular view with filters for status, priority, category, and assignment
- **Kanban Board** (`/facilities/helpdesk/board`) — Visual board with columns for each status
- **Ticket Detail** (`/facilities/helpdesk/[id]`) — Full ticket information with activity timeline and comments
- **My Tickets** (`/facilities/my-tickets`) — Filtered view showing only the current user's assigned tickets

#### 7.2.2 Amenity Booking

**Page:** `/facilities/amenity-booking`  
**API:** `/api/facilities/amenities`, `/api/facilities/amenities/[id]/book`, `/api/facilities/amenity-booking/pay`

**Amenity Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `name` | String | Amenity name (Clubhouse, Swimming Pool, Banquet Hall, etc.) |
| `description` | String | Details and rules |
| `projectId` | Reference | Project |
| `hourlyRate` | BigInt (paise) | Hourly booking charge |
| `dailyRate` | BigInt (paise) | Full-day charge |
| `advanceRequired` | Boolean | Whether advance payment is needed |
| `maxCapacity` | Integer | Maximum occupancy |
| `operatingHours` | String | Available timings |

**Facility Booking:** Residents book time slots for amenities with date, start time, end time, purpose, and payment.

#### 7.2.3 Asset Management

**Page:** `/facilities/assets`, `/facilities/assets/[id]`  
**API:** `/api/facilities/assets`, `/api/facilities/assets/[id]`, `/api/facilities/assets/[id]/maintenance`

**Asset Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `name` | String | Asset name |
| `category` | Enum | ELEVATOR, GENERATOR, PUMP, STP, WTP, TRANSFORMER, CCTV, FIRE_SYSTEM, GYM_EQUIPMENT, POOL_EQUIPMENT, SOLAR_PANEL, INTERCOM, ACCESS_CONTROL, BOOM_BARRIER, WATER_HEATER, AC_SYSTEM, LANDSCAPE_EQUIPMENT |
| `make` | String | Manufacturer |
| `model` | String | Model number |
| `serialNumber` | String | Serial/asset number |
| `location` | String | Physical location in the complex |
| `installDate` | DateTime | Installation date |
| `warrantyExpiry` | DateTime | Warranty end date |
| `status` | Enum | OPERATIONAL, UNDER_MAINTENANCE, BREAKDOWN, DECOMMISSIONED |
| `purchaseCost` | BigInt (paise) | Original purchase cost |
| `amcVendor` | String | AMC provider name |
| `amcExpiry` | DateTime | AMC contract expiry |
| `amcCost` | BigInt (paise) | Annual AMC cost |
| `lastServiceDate` | DateTime | Last servicing date |
| `nextServiceDate` | DateTime | Upcoming service date |

**Asset Maintenance Log:**

| Field | Type | Description |
|-------|------|-------------|
| `assetId` | Reference | Asset |
| `maintenanceType` | Enum | PREVENTIVE, CORRECTIVE, BREAKDOWN, AMC |
| `description` | String | Work performed |
| `cost` | BigInt (paise) | Maintenance cost |
| `performedById` | String | Technician/vendor |
| `performedAt` | DateTime | When maintained |
| `nextDueDate` | DateTime | Next maintenance due |
| `remarks` | String | Notes |

#### 7.2.4 Maintenance Schedule

**Page:** `/facilities/maintenance-schedule`  
**API:** `/api/facilities/maintenance-schedule`

Calendar-based view of upcoming preventive maintenance tasks across all assets — elevator servicing, DG set maintenance, fire system testing, STP/WTP servicing.

#### 7.2.5 Housekeeping Management

**Page:** `/facilities/housekeeping`  
**API:** `/api/facilities/housekeeping`, `/api/facilities/housekeeping/[id]`

**Housekeeping Task Model:**

| Field | Type | Description |
|-------|------|-------------|
| `taskName` | String | Task description (e.g., "Lobby Mopping", "Staircase Cleaning") |
| `area` | String | Area covered |
| `frequency` | String | Daily, Weekly, Monthly |
| `assignedTo` | String | Staff member |
| `projectId` | Reference | Project |

**Housekeeping Completion Log:**  
Daily completion records with timestamp, staff name, supervisor verification, and quality rating.

#### 7.2.6 Gardening & Landscaping

**Page:** `/facilities/gardening`  
**API:** `/api/facilities/gardening`, `/api/facilities/gardening/[id]`

Task management for gardening and landscaping work — watering schedules, plant replacement, lawn mowing, pest treatment, fertilization.

#### 7.2.7 Waste Management

**Page:** `/facilities/waste`  
**API:** `/api/facilities/waste`

Track daily waste collection — wet waste, dry waste, e-waste — with weight logs, disposal method, and vendor details.

#### 7.2.8 Predictive Maintenance

**API:** `/api/facilities/predictive`

AI-assisted maintenance predictions based on asset age, service history, and failure patterns to proactively schedule maintenance before breakdowns occur.

---

### 7.3 Security & Access Control

#### 7.3.1 Guard Patrol Management

**Page:** `/guard/patrol`  
**API:** `/api/guard/patrol`, `/api/guard/patrol/scan`

**Patrol Checkpoint Model:**

| Field | Type | Description |
|-------|------|-------------|
| `name` | String | Checkpoint name (e.g., "Main Gate", "Basement B2", "Terrace") |
| `location` | String | Location description |
| `qrCode` | String | QR code for checkpoint scanning |
| `projectId` | Reference | Project |
| `isActive` | Boolean | Active/inactive |

**Patrol Log Model:**

| Field | Type | Description |
|-------|------|-------------|
| `checkpointId` | Reference | Scanned checkpoint |
| `guardId` | Reference | Guard who scanned |
| `scannedAt` | DateTime | Scan timestamp |
| `shiftType` | String | Day/Night shift |
| `remarks` | String | Observations noted |
| `photoUrl` | String | Photo evidence (if required) |

Guards scan QR codes at checkpoints during patrol rounds. The system tracks:
- Whether all checkpoints were covered per shift
- Scan timestamps vs expected patrol schedule
- Missed checkpoints and late scans
- 30 days of patrol history

#### 7.3.2 Guard Incident Reporting

**Guard Incident Model:**

| Field | Type | Description |
|-------|------|-------------|
| `title` | String | Incident summary |
| `description` | String | Details |
| `incidentType` | String | Type (unauthorized entry, theft, medical emergency, etc.) |
| `severity` | String | LOW, MEDIUM, HIGH, CRITICAL |
| `location` | String | Where it occurred |
| `reportedById` | Reference | Reporting guard |
| `reportedAt` | DateTime | When reported |
| `resolvedAt` | DateTime | Resolution time |
| `actionTaken` | String | Response action |
| `photoUrl` | String | Evidence photo |
| `projectId` | Reference | Project |

#### 7.3.3 SOS Emergency

**Page:** `/guard/sos`  
**API:** `/api/guard/sos`

Emergency alert system for residents and security — panic button triggers, medical emergencies, fire alerts. Logs incident type, location, reporter, and response time.

#### 7.3.4 Guard Staff

**Page:** `/guard/staff`

Roster management for security guards — shift assignments, duty schedules, and contact information.

---

### 7.4 Utilities Management

#### 7.4.1 Common Area Meters

**Page:** `/utilities/meters`  
**API:** `/api/utilities/meters`, `/api/utilities/readings`

**Utility Meter Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `meterNumber` | String | Meter serial number |
| `meterType` | String | ELECTRICITY, WATER, GAS, DG |
| `location` | String | Where installed |
| `projectId` | Reference | Project |
| `installedAt` | DateTime | Installation date |
| `lastReadingDate` | DateTime | Last reading taken |
| `isActive` | Boolean | Active/decommissioned |

**Meter Reading Model:**

| Field | Type | Description |
|-------|------|-------------|
| `meterId` | Reference | Meter |
| `readingDate` | DateTime | Reading date |
| `reading` | Float | Meter value |
| `consumption` | Float | Calculated consumption (current - previous reading) |
| `photoUrl` | String | Photo of meter reading |
| `recordedById` | String | Who took the reading |

#### 7.4.2 Tenant Sub-Metering

**Page:** `/utilities/tenant-meters`  
**API:** `/api/utilities/tenant-meters`, `/api/utilities/tenant-meters/[id]`, `/api/utilities/calculate-power`

Commercial tenant-specific electricity/water metering for accurate billing based on actual consumption. Power calculation API computes charges based on configurable tariff rates.

#### 7.4.3 DG (Diesel Generator) Management

**Page:** `/utilities/dg`

**DG Fuel Log Model:**

| Field | Type | Description |
|-------|------|-------------|
| `projectId` | Reference | Project |
| `fuelDate` | DateTime | Refueling date |
| `quantity` | Float | Litres filled |
| `cost` | BigInt (paise) | Fuel cost |
| `runningHours` | Float | DG running hours |
| `vendorName` | String | Fuel supplier |
| `remarks` | String | Notes |

Track DG runtime hours, fuel consumption, per-unit generation cost, and maintenance logs.

#### 7.4.4 Water Management

**Page:** `/utilities/water`

Track water supply — tanker deliveries, borewell output, municipal supply, STP recycled water — with daily consumption and cost analysis.

#### 7.4.5 Energy Dashboard

**Page:** `/utilities/energy`  
**API:** `/api/utilities/energy`

Consolidated energy analytics — electricity consumption patterns, DG vs grid split, solar generation (if applicable), peak demand analysis, and cost-per-unit trends.

#### 7.4.6 Solar Monitoring

**Page:** `/utilities/solar`

Track solar panel generation, grid export, self-consumption, and ROI calculations.

---

## 8. Analytics & Reports

### 8.1 Comparative Analytics

**Page:** `/analytics/compare`  
**API:** `/api/analytics/compare`

Cross-project or cross-period comparison dashboards — compare sales velocity, occupancy rates, collection efficiency, or cost metrics across projects or time periods.

### 8.2 Report Builder

**Page:** `/reports/builder`  
**API:** `/api/reports/builder`

Ad-hoc report creation with:
- Data source selection (sales, finance, FMS, construction)
- Column picker
- Filter and grouping options
- Aggregation functions (sum, count, average)
- Chart visualization (bar, line, pie via Recharts)
- Export to Excel (XLSX) or PDF

### 8.3 Saved Reports

**Page:** `/reports/saved`  
**API:** `/api/reports/saved`

Save report configurations for repeated use. Each saved report stores the query definition, filters, groupings, and visualization preferences.

### 8.4 Scheduled Reports

**Page:** `/settings/reports`  
**API:** `/api/reports/schedule`

Automate report delivery on a schedule — daily, weekly, or monthly — via email with attached PDF or Excel files.

---

## 9. Settings & Administration

### 9.1 User Profile

**Page:** `/settings/profile`

Edit personal information — name, phone, avatar, password change.

### 9.2 Organization Settings

**Page:** `/settings/organization`

Organization details — name, GSTIN, PAN, address, logo, contact information.

### 9.3 Users & Roles

**Page:** `/settings/users`  
**API:** `/api/org/members`

Manage organization members — invite users, assign roles, activate/deactivate accounts. Admin-only access.

### 9.4 Subscription & Billing

**Page:** `/settings/billing`, `/settings/billing/upgrade`  
**API:** `/api/subscription/plan`, `/api/subscription/upgrade`, `/api/subscription/invoices`, `/api/subscription/invoices/[id]/pay`, `/api/subscription/invoices/[id]/pdf`, `/api/subscription/usage`

**Subscription Plans:**

| Plan | Description |
|------|-------------|
| **Starter** | Small projects, basic features, limited units |
| **Growth** | Mid-size, more modules and users |
| **Professional** | Full feature set, priority support |
| **Enterprise** | Unlimited, custom integrations, dedicated support |

**Billing Cycles:** Monthly, Quarterly, Annual

Features: plan comparison, upgrade flow, invoice history with PDF download, usage tracking (units, users, projects against plan limits).

### 9.5 CAM Component Configuration

**Page:** `/settings/cam-components`  
**API:** `/api/settings/cam-components`, `/api/settings/cam-components/[id]`

Define and manage CAM charge components (Security, Housekeeping, Electricity, Water, Lift, Insurance, Management Fee, Sinking Fund, etc.) with their annual budgets.

### 9.6 Audit Trail

**Page:** `/settings/audit-log`  
**API:** `/api/settings/audit-log`

Complete audit trail of all system actions — who did what, when, and from which IP. Records: action type, entity type, entity ID, old value, new value, user, timestamp.

### 9.7 Document Expiry Tracker

**Page:** `/settings/document-expiry`  
**API:** `/api/settings/document-expiry`

Monitor expiry dates of critical documents — RERA registration, fire NOC, lift certifications, insurance policies, AMC contracts — with advance alerts.

### 9.8 Templates

**Page:** `/settings/templates`

Configurable templates for: allotment letters, demand letters, possession letters, invoice formats, and email communications.

### 9.9 Power Rate Configuration

**API:** `/api/settings/power-rates`

Configure electricity tariff slabs for tenant power billing — per-unit rates, demand charges, power factor adjustments.

---

## 10. External Portals

### 10.1 Customer Booking Portal

**Page:** `/portal/[bookingId]`  
**API:** `/api/portal/[bookingId]`

Self-service portal for home buyers accessible via a unique booking-specific URL.

**Features:**
- View booking details and unit information
- Payment milestone timeline with status
- Make online payments via Razorpay
- Download receipts and documents
- View construction progress updates

### 10.2 Broker Portal

**Page:** `/portal/broker`  
**API:** `/api/portal/broker`

Self-service portal for channel partners / brokers.

**Features:**
- View referred leads and their status
- Track bookings from referred leads
- Commission statement and payouts
- Submit new lead referrals

### 10.3 Tenant Portal

**Page:** `/portal/tenant/login`, `/portal/tenant/dashboard`, `/portal/tenant/profile`, `/portal/tenant/invoices`, `/portal/tenant/invoices/[id]`, `/portal/tenant/payments`, `/portal/tenant/tickets`  
**API:** `/api/portal/tenant/auth`, `/api/portal/tenant/invoices`, `/api/portal/tenant/payments`, `/api/portal/tenant/tickets`

Self-service portal for commercial tenants with dedicated authentication.

**Features:**
- Dashboard with key metrics (outstanding dues, upcoming renewals)
- Invoice listing and detail view
- Payment history and online payment
- Raise and track helpdesk tickets
- Profile management

---

## 11. Platform Administration

> **Access:** `SUPER_ADMIN` role only

### 11.1 Admin Dashboard

**Page:** `/admin/dashboard`  
**API:** `/api/admin/dashboard`

Platform-wide metrics — total organizations, users, projects, revenue, system health.

### 11.2 Organization Management

**Page:** `/admin/organizations`  
**API:** `/api/admin/organizations`, `/api/admin/organizations/[id]`

Manage all organizations on the platform — create, edit, activate/deactivate, adjust plan limits.

### 11.3 License Management

**Page:** `/admin/licenses`  
**API:** `/api/admin/licenses`, `/api/admin/licenses/[id]`

Issue and manage license keys for organizations — activation codes, expiry management, feature toggles.

---

## 12. Notifications & Communication

**API:** `/api/notifications`, `/api/notifications/send`, `/api/notifications/subscribe`

### In-App Notifications

Real-time notification system tracking unread counts, with bell icon in the topbar.

**Notification Types:**
- New lead assigned
- Booking status change
- Payment received
- Ticket assigned / updated
- Maintenance bill generated
- Lease expiry warning
- Document expiry alert
- Approval pending
- SOS emergency alert

### Push Notifications

Browser push notifications via the Web Push API (`web-push` library) with VAPID keys. Residents and staff can subscribe via the browser prompt.

### SMS Notifications

SMS logging and delivery tracking via the `SMSLog` model for critical communications (OTPs, payment confirmations, visitor approvals).

---

## 13. Cash & Petty Cash Management

> **Restricted Access:** Requires PIN verification and explicit cash access grants.

**API Routes:**  
`/api/cash/summary`, `/api/cash/verify-pin`, `/api/cash/access`, `/api/cash/access/check`, `/api/cash/access/grant`, `/api/cash/access/[userId]`, `/api/cash/ledger`, `/api/cash/ledger/[id]`, `/api/cash/ledger/[id]/approve`, `/api/cash/ledger/[id]/formalize`, `/api/cash/petty-cash`, `/api/cash/petty-cash/[id]/expense`, `/api/cash/petty-cash/[id]/replenish`, `/api/cash/petty-cash/[id]/settle`, `/api/cash/export`, `/api/cash/audit-log`

### Cash Ledger

Record and track cash transactions with:
- Transaction type (receipt, payment)
- Amount, purpose, counterparty
- Approval workflow (record → approve → formalize)
- Export functionality

### Petty Cash Imprest

Petty cash fund management:
- Issue imprest to authorized holders
- Record expenses against imprest
- Replenish fund
- Settlement and reconciliation

### Cash Audit

Dedicated audit trail for all cash transactions, separate from the general audit log, for enhanced financial control.

### Access Control

Cash features require:
1. Explicit access grant from an admin (`/api/cash/access/grant`)
2. PIN verification on each session (`/api/cash/verify-pin`)
3. Separate audit logging (`/api/cash/audit-log`)

---

## 14. Data Model Summary

The platform uses **90+ Prisma models** organized across domains:

| Domain | Models | Key Tables |
|--------|--------|------------|
| **Core** | 6 | Organization, User, Project, Tower, Unit, UnitLock, PriceRevision |
| **Legal** | 4 | LandParcel, LandOwner, ApprovalApplication, DocumentFile |
| **Design** | 2 | Drawing, BOQItem |
| **Construction** | 12 | ConstructionTask, DPR, DPREntry, DPRPhoto, Contractor, WorkOrder, RABill, RABillItem, QualityInspection, SafetyIncident, Snag, ConstructionPhoto |
| **Procurement** | 10 | Material, PurchaseRequisition, PRItem, Vendor, PurchaseOrder, POItem, GRN, GRNItem, VendorInvoice, RateContract, RFQ, RFQResponse, DebitCreditNote |
| **Store** | 3 | InventoryStock, MaterialIssue, (GRN/GRNItem shared with procurement) |
| **Sales** | 7 | ChannelPartner, Lead, LeadActivity, SiteVisit, Booking, CostSheet, PaymentPlan, PaymentMilestone, Payment, BookingDocument |
| **Leasing** | 5 | Tenant, TenantActivity, Lease, LeaseInvoice, LeaseInvoiceLineItem, FitOutDeposit |
| **Finance** | 5 | Budget, EscrowTransaction, CAMComponent, CAMActual, CAMReconciliation |
| **Community** | 14 | Resident, Vehicle, ParkingSlot, VisitorEntry, DailyHelp, DailyHelpAttendance, Notice, Poll, PollOption, PollVote, Event, EventRegistration, Discussion, DiscussionReply, Classified, Broadcast |
| **Maintenance** | 2 | MaintenanceBill, BillLineItem |
| **FMS** | 10 | Amenity, FacilityBooking, Asset, AssetMaintenanceLog, HelpdeskTicket, TicketComment, HousekeepingTask, HousekeepingCompletion, GardeningTask, WasteLog, InspectionTemplate |
| **Security** | 3 | PatrolCheckpoint, PatrolLog, GuardIncident |
| **Utilities** | 3 | UtilityMeter, MeterReading, DGFuelLog |
| **HR** | 5 | Employee, Shift, EmployeeAttendance, LeaveRequest, PayrollRecord, StatutoryRemittance |
| **Handover** | 4 | HandoverChecklist, HandoverChecklistItem, PossessionLetter, UtilityConnection |
| **System** | 8 | AuditLog, Notification, SMSLog, PushSubscription, ScheduledReport, SavedReport, FeatureUsage, SubscriptionInvoice, LicenseKey |
| **Cash** | 4 | CashLedger, CashAccessGrant, CashAuditLog, PettyCashImprest, PettyCashExpense |

### Enum Types

The schema defines **35+ enums** covering statuses, categories, and types for every domain:

- Project types & statuses
- User roles (14 roles)
- Unit statuses, BHK types, facing directions, commercial unit types
- Lead sources (13 sources) and statuses (9 stages)
- Booking statuses (12 stages)
- Payment methods and statuses
- Vendor categories (18 categories)
- PO statuses, invoice statuses
- Lease and lease invoice statuses
- Resident types, vehicle types
- Visitor purposes and statuses
- Notice types and priorities
- Bill statuses
- Asset categories (17 types) and statuses
- Maintenance types
- Ticket categories (15 categories), priorities, and statuses (7 statuses)
- Construction stages (10 stages) and task statuses
- RA bill statuses (multi-level approval)
- Safety incident severities
- Snag statuses (6 stages)
- Approval statuses
- Subscription plans, billing cycles, and subscription statuses

---

## 15. API Reference Summary

The platform exposes **197 API route handlers** organized under `/api/`:

| Category | Count | Base Path |
|----------|-------|-----------|
| Auth | 4 | `/api/auth/` |
| Sales | 17 | `/api/sales/` |
| Leasing | 14 | `/api/leasing/` |
| Community | 18 | `/api/community/` |
| Billing | 5 | `/api/billing/` |
| Facilities | 19 | `/api/facilities/` |
| Guard | 3 | `/api/guard/` |
| Construction | 10 | `/api/construction/` |
| Design | 3 | `/api/design/` |
| Legal | 3 | `/api/legal/` |
| Procurement | 14 | `/api/procurement/` |
| Store | 5 | `/api/store/` |
| Finance | 18 | `/api/finance/` |
| HR | 5 | `/api/hr/` |
| Handover | 4 | `/api/handover/` |
| Utilities | 6 | `/api/utilities/` |
| Dashboard | 8 | `/api/dashboard/` |
| Analytics | 1 | `/api/analytics/` |
| Reports | 3 | `/api/reports/` |
| Settings | 5 | `/api/settings/` |
| Admin | 5 | `/api/admin/` |
| Subscription | 6 | `/api/subscription/` |
| Notifications | 3 | `/api/notifications/` |
| Cash | 16 | `/api/cash/` |
| Portal | 7 | `/api/portal/` |
| Organization | 1 | `/api/org/` |

### Standard API Response Format

All APIs follow a consistent response structure:

```json
{
  "success": true,
  "data": { ... }
}
```

Error responses:

```json
{
  "success": false,
  "error": "Human-readable error message"
}
```

**HTTP Status Codes:**
- `200` — Success
- `201` — Created
- `400` — Bad request / validation error
- `401` — Unauthorized
- `404` — Resource not found
- `500` — Internal server error

---

## 16. Deployment & Infrastructure

### Production Deployment

| Component | Service |
|-----------|---------|
| **Application Hosting** | Vercel (Next.js optimized) |
| **Database** | Supabase (Managed PostgreSQL) |
| **Payment Gateway** | Razorpay |
| **Push Notifications** | Web Push API (VAPID) |

### Environment Variables

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string (Supabase pooler) |
| `DIRECT_URL` | Direct PostgreSQL connection (for Prisma migrations) |
| `JWT_SECRET` | JWT signing key |
| `RAZORPAY_KEY_ID` | Razorpay API key |
| `RAZORPAY_KEY_SECRET` | Razorpay secret |
| `VAPID_PUBLIC_KEY` | Push notification public key |
| `VAPID_PRIVATE_KEY` | Push notification private key |

### Build Process

```bash
# Development
pnpm dev

# Production build
pnpm build    # Runs: prisma generate && next build

# Database operations
pnpm exec prisma db push        # Sync schema to database
pnpm exec prisma db seed        # Populate demo data
pnpm exec prisma generate       # Generate Prisma client

# Type checking
pnpm tsc --noEmit

# Testing
pnpm exec playwright test
```

### Demo Credentials

| Email | Password | Role |
|-------|----------|------|
| `rajesh@sitashelters.com` | `Neev@2026` | ORG_ADMIN |

### Progressive Web App (PWA)

Neev is configured as a PWA with:
- `public/manifest.json` with app metadata
- Installable on mobile devices
- Mobile-optimized bottom tab bar navigation
- Responsive design from 320px to 4K

---

## Appendix: UI Components

### Shared Components

| Component | Location | Purpose |
|-----------|----------|---------|
| `DataTable` | `src/components/shared/data-table.tsx` | Paginated, sortable data tables |
| `StatCard` | `src/components/shared/stat-card.tsx` | KPI metric cards with trends |
| `StatusBadge` | `src/components/shared/status-badge.tsx` | Color-coded status indicators |
| `EmptyState` | `src/components/shared/empty-state.tsx` | Empty data placeholders |
| `PageHeader` | `src/components/shared/page-header.tsx` | Page titles with action buttons |
| `LoadingSkeleton` | `src/components/shared/loading-skeleton.tsx` | Content loading placeholders |

### Layout Components

| Component | Location | Purpose |
|-----------|----------|---------|
| `Sidebar` | `src/components/layout/sidebar.tsx` | Main navigation with mega-categories |
| `Topbar` | `src/components/layout/topbar.tsx` | Header with project selector, search, notifications |
| `MobileNav` | `src/components/layout/mobile-nav.tsx` | Mobile bottom tab bar |

### UI Primitives

| Component | Location | Purpose |
|-----------|----------|---------|
| `Button` | `src/components/ui/button.tsx` | Styled button variants |
| `Input` | `src/components/ui/input.tsx` | Form input fields |
| `Skeleton` | `src/components/ui/skeleton.tsx` | Skeleton loading animation |

---

*This documentation covers all v1 modules of the Neev platform. For technical implementation details, refer to the source code and Prisma schema.*
