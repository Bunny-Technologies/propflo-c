# PropFlo — Complete Production Specification
## Enterprise Real Estate Platform: MyGate (community) + 4QT (construction ERP) + Commercial Leasing + SaaS Billing
## For Sita Shelters Pvt. Ltd., Hyderabad

---

# SECTION 1: TECH STACK (use exactly these — no substitutions)

```
Framework:      Next.js 14+ (App Router, Server Components, Route Handlers)
Language:       TypeScript 5+ strict mode (no `any`, no `as` casting, no @ts-ignore)
Styling:        Tailwind CSS 3.4+ (utility classes only, no inline styles, no CSS modules)
UI Components:  shadcn/ui (install ALL components: button, card, table, dialog, sheet, tabs,
                badge, input, select, textarea, calendar, popover, command, dropdown-menu,
                tooltip, avatar, skeleton, toast, alert, form, label, separator, scroll-area,
                checkbox, radio-group, switch, progress, slider, accordion, breadcrumb,
                pagination, data-table, date-picker, combobox, sheet, sonner)
Database:       Supabase PostgreSQL via Prisma ORM (connection pooling via pgbouncer)
Auth:           Supabase Auth (email+password login, phone OTP, magic link)
File Storage:   Supabase Storage (documents, photos, drawings)
Realtime:       Supabase Realtime (visitor notifications, ticket updates)
Payments:       Razorpay (test mode — key_id: rzp_test_xxx)
State:          Zustand (client-side stores for UI state, filters, sidebar collapse)
Tables:         @tanstack/react-table v8 (sorting, filtering, pagination, column visibility)
Charts:         Recharts (BarChart, LineChart, PieChart, AreaChart, RadialBarChart)
Forms:          react-hook-form + zod (every form validated, every field typed)
Icons:          lucide-react (no other icon library)
Dates:          date-fns (format, parseISO, differenceInDays, addMonths, startOfMonth)
PDF Gen:        @react-pdf/renderer (payment receipts, cost sheets, allotment letters)
Excel Export:   xlsx (SheetJS) for report downloads
Mobile:         PWA with next-pwa (manifest.json, service worker, installable)
Email:          Resend or Supabase Edge Functions for transactional emails
SMS:            MSG91 API integration (payment reminders, OTP, visitor alerts)
```

### Folder Structure (EXACTLY this — do not invent different paths)

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   ├── forgot-password/page.tsx
│   │   └── layout.tsx                    # Centered card layout, no sidebar
│   ├── (dashboard)/
│   │   ├── layout.tsx                    # Sidebar + topbar + breadcrumb layout
│   │   ├── dashboard/page.tsx
│   │   ├── legal/
│   │   │   ├── land-parcels/page.tsx
│   │   │   ├── approvals/page.tsx
│   │   │   ├── documents/page.tsx
│   │   │   └── compliance/page.tsx
│   │   ├── design/
│   │   │   ├── hierarchy/page.tsx
│   │   │   ├── drawings/page.tsx
│   │   │   ├── boq/page.tsx
│   │   │   ├── areas/page.tsx
│   │   │   └── specifications/page.tsx
│   │   ├── construction/
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── tasks/page.tsx
│   │   │   ├── gantt/page.tsx
│   │   │   ├── dpr/page.tsx
│   │   │   ├── dpr/history/page.tsx
│   │   │   ├── contractors/page.tsx
│   │   │   ├── ra-bills/page.tsx
│   │   │   ├── quality/page.tsx
│   │   │   ├── snags/page.tsx
│   │   │   └── safety/page.tsx
│   │   ├── procurement/
│   │   │   ├── materials/page.tsx
│   │   │   ├── requisitions/page.tsx
│   │   │   ├── rfq/page.tsx
│   │   │   ├── purchase-orders/page.tsx
│   │   │   ├── purchase-orders/[id]/page.tsx
│   │   │   └── vendors/page.tsx
│   │   │   └── vendors/[id]/page.tsx
│   │   ├── store/
│   │   │   ├── grn/page.tsx
│   │   │   ├── inventory/page.tsx
│   │   │   ├── issues/page.tsx
│   │   │   └── transfers/page.tsx
│   │   ├── sales/
│   │   │   ├── units/page.tsx
│   │   │   ├── leads/page.tsx
│   │   │   ├── leads/[id]/page.tsx
│   │   │   ├── site-visits/page.tsx
│   │   │   ├── bookings/page.tsx
│   │   │   ├── bookings/new/page.tsx
│   │   │   ├── bookings/[id]/page.tsx
│   │   │   └── channel-partners/page.tsx
│   │   ├── leasing/
│   │   │   ├── units/page.tsx
│   │   │   ├── tenants/page.tsx
│   │   │   ├── tenants/[id]/page.tsx
│   │   │   ├── leases/page.tsx
│   │   │   ├── leases/new/page.tsx
│   │   │   ├── leases/[id]/page.tsx
│   │   │   └── invoices/page.tsx
│   │   ├── finance/
│   │   │   ├── collections/page.tsx
│   │   │   ├── vendor-payments/page.tsx
│   │   │   ├── budget/page.tsx
│   │   │   ├── tax/page.tsx
│   │   │   ├── escrow/page.tsx
│   │   │   └── cashflow/page.tsx
│   │   ├── handover/
│   │   │   ├── checklists/page.tsx
│   │   │   ├── snags/page.tsx
│   │   │   ├── possession/page.tsx
│   │   │   └── utilities/page.tsx
│   │   ├── community/
│   │   │   ├── residents/page.tsx
│   │   │   ├── visitors/page.tsx
│   │   │   ├── daily-help/page.tsx
│   │   │   ├── notices/page.tsx
│   │   │   ├── polls/page.tsx
│   │   │   ├── events/page.tsx
│   │   │   └── discussions/page.tsx
│   │   ├── billing/
│   │   │   ├── maintenance-bills/page.tsx
│   │   │   ├── payments/page.tsx
│   │   │   └── defaulters/page.tsx
│   │   ├── facilities/
│   │   │   ├── amenity-booking/page.tsx
│   │   │   ├── assets/page.tsx
│   │   │   ├── helpdesk/page.tsx
│   │   │   └── helpdesk/[id]/page.tsx
│   │   ├── guard/
│   │   │   ├── patrol/page.tsx
│   │   │   └── staff/page.tsx
│   │   ├── utilities/
│   │   │   ├── meters/page.tsx
│   │   │   ├── dg/page.tsx
│   │   │   ├── water/page.tsx
│   │   │   └── solar/page.tsx
│   │   ├── hr/
│   │   │   ├── employees/page.tsx
│   │   │   ├── attendance/page.tsx
│   │   │   ├── payroll/page.tsx
│   │   │   └── leaves/page.tsx
│   │   └── settings/
│   │       ├── profile/page.tsx
│   │       ├── organization/page.tsx
│   │       ├── users/page.tsx
│   │       ├── billing/page.tsx
│   │       └── templates/page.tsx
│   ├── api/
│   │   ├── auth/[...supabase]/route.ts
│   │   ├── legal/
│   │   │   ├── land-parcels/route.ts
│   │   │   ├── approvals/route.ts
│   │   │   └── documents/route.ts
│   │   ├── design/
│   │   │   ├── drawings/route.ts
│   │   │   ├── boq/route.ts
│   │   │   └── areas/route.ts
│   │   ├── construction/
│   │   │   ├── tasks/route.ts
│   │   │   ├── dpr/route.ts
│   │   │   ├── contractors/route.ts
│   │   │   ├── ra-bills/route.ts
│   │   │   ├── quality/route.ts
│   │   │   ├── snags/route.ts
│   │   │   └── safety/route.ts
│   │   ├── procurement/
│   │   │   ├── materials/route.ts
│   │   │   ├── requisitions/route.ts
│   │   │   ├── purchase-orders/route.ts
│   │   │   ├── purchase-orders/[id]/route.ts
│   │   │   ├── purchase-orders/[id]/approve/route.ts
│   │   │   ├── vendors/route.ts
│   │   │   └── vendors/[id]/route.ts
│   │   ├── store/
│   │   │   ├── grn/route.ts
│   │   │   ├── inventory/route.ts
│   │   │   ├── issues/route.ts
│   │   │   └── transfers/route.ts
│   │   ├── sales/
│   │   │   ├── units/route.ts
│   │   │   ├── units/[id]/route.ts
│   │   │   ├── units/[id]/lock/route.ts
│   │   │   ├── units/bulk-price/route.ts
│   │   │   ├── leads/route.ts
│   │   │   ├── leads/[id]/route.ts
│   │   │   ├── leads/[id]/activities/route.ts
│   │   │   ├── leads/[id]/site-visits/route.ts
│   │   │   ├── bookings/route.ts
│   │   │   ├── bookings/[id]/route.ts
│   │   │   ├── bookings/[id]/cancel/route.ts
│   │   │   ├── bookings/[id]/cost-sheet/route.ts
│   │   │   ├── payments/create-order/route.ts
│   │   │   ├── payments/verify/route.ts
│   │   │   ├── payments/webhook/route.ts
│   │   │   ├── payments/manual/route.ts
│   │   │   └── channel-partners/route.ts
│   │   ├── leasing/
│   │   │   ├── tenants/route.ts
│   │   │   ├── tenants/[id]/route.ts
│   │   │   ├── leases/route.ts
│   │   │   ├── leases/[id]/route.ts
│   │   │   ├── leases/[id]/renew/route.ts
│   │   │   ├── leases/[id]/terminate/route.ts
│   │   │   └── invoices/route.ts
│   │   │   └── invoices/generate/route.ts
│   │   ├── finance/
│   │   │   ├── collections/route.ts
│   │   │   ├── vendor-payments/route.ts
│   │   │   ├── budget/route.ts
│   │   │   └── tax/route.ts
│   │   ├── handover/
│   │   │   ├── checklists/route.ts
│   │   │   └── possession/route.ts
│   │   ├── community/
│   │   │   ├── residents/route.ts
│   │   │   ├── residents/[id]/route.ts
│   │   │   ├── visitors/route.ts
│   │   │   ├── visitors/[id]/checkout/route.ts
│   │   │   ├── daily-help/route.ts
│   │   │   ├── daily-help/[id]/attendance/route.ts
│   │   │   ├── notices/route.ts
│   │   │   ├── polls/route.ts
│   │   │   ├── polls/[id]/vote/route.ts
│   │   │   └── events/route.ts
│   │   ├── billing/
│   │   │   ├── maintenance-bills/route.ts
│   │   │   ├── maintenance-bills/generate/route.ts
│   │   │   ├── maintenance-bills/[id]/route.ts
│   │   │   └── payments/route.ts
│   │   ├── facilities/
│   │   │   ├── amenities/route.ts
│   │   │   ├── amenities/[id]/book/route.ts
│   │   │   ├── assets/route.ts
│   │   │   ├── assets/[id]/route.ts
│   │   │   ├── assets/[id]/maintenance/route.ts
│   │   │   ├── helpdesk/route.ts
│   │   │   ├── helpdesk/[id]/route.ts
│   │   │   ├── helpdesk/[id]/assign/route.ts
│   │   │   ├── helpdesk/[id]/resolve/route.ts
│   │   │   └── helpdesk/[id]/comments/route.ts
│   │   ├── guard/
│   │   │   ├── patrol/route.ts
│   │   │   └── patrol/scan/route.ts
│   │   ├── utilities/
│   │   │   ├── meters/route.ts
│   │   │   └── readings/route.ts
│   │   ├── hr/
│   │   │   ├── employees/route.ts
│   │   │   ├── attendance/route.ts
│   │   │   └── payroll/route.ts
│   │   ├── dashboard/
│   │   │   ├── sales/route.ts
│   │   │   ├── leasing/route.ts
│   │   │   ├── construction/route.ts
│   │   │   ├── finance/route.ts
│   │   │   ├── facility/route.ts
│   │   │   ├── community/route.ts
│   │   │   └── executive/route.ts
│   │   └── subscription/
│   │       ├── plans/route.ts
│   │       ├── usage/route.ts
│   │       └── billing/route.ts
│   ├── error.tsx
│   ├── not-found.tsx
│   └── loading.tsx
├── components/
│   ├── layout/
│   │   ├── sidebar.tsx              # Collapsible, project-type-aware
│   │   ├── topbar.tsx               # Project selector, notifications, user
│   │   ├── breadcrumbs.tsx
│   │   └── mobile-nav.tsx           # Bottom tab bar for mobile
│   ├── ui/                          # ALL shadcn/ui components here
│   ├── shared/
│   │   ├── data-table.tsx           # Reusable wrapper around @tanstack/react-table
│   │   ├── data-table-toolbar.tsx   # Search, filters, column visibility
│   │   ├── data-table-pagination.tsx
│   │   ├── empty-state.tsx
│   │   ├── loading-skeleton.tsx
│   │   ├── stat-card.tsx
│   │   ├── status-badge.tsx         # Configurable badge colors per status
│   │   ├── money-display.tsx        # Paise → ₹XX,XX,XXX formatter
│   │   ├── date-display.tsx         # UTC → IST formatter
│   │   ├── phone-input.tsx          # +91 prefix auto-add, 10 digit validation
│   │   ├── file-upload.tsx          # Drag-drop to Supabase Storage
│   │   ├── confirm-dialog.tsx       # "Are you sure?" wrapper
│   │   └── page-header.tsx          # Title + description + action button
│   ├── legal/
│   ├── design/
│   ├── construction/
│   ├── procurement/
│   ├── sales/
│   ├── leasing/
│   ├── finance/
│   ├── community/
│   ├── facilities/
│   ├── guard/
│   ├── dashboard/
│   └── settings/
├── lib/
│   ├── supabase/
│   │   ├── server.ts                # createServerClient for Server Components
│   │   ├── client.ts                # createBrowserClient for Client Components
│   │   └── middleware.ts            # Auth middleware
│   ├── prisma.ts                    # PrismaClient singleton
│   ├── razorpay.ts                  # Razorpay instance
│   ├── auth.ts                      # getCurrentUser(), requireRole()
│   ├── rbac.ts                      # Permission matrix, hasPermission()
│   ├── api-error.ts                 # Standardized error responses
│   └── validators/                  # Zod schemas per module
│       ├── lead.ts
│       ├── booking.ts
│       ├── unit.ts
│       ├── vendor.ts
│       ├── tenant.ts
│       ├── lease.ts
│       ├── resident.ts
│       ├── ticket.ts
│       ├── asset.ts
│       └── ...
├── hooks/
│   ├── use-current-user.ts
│   ├── use-current-project.ts       # Zustand store for selected project
│   ├── use-debounce.ts
│   └── use-media-query.ts
├── stores/
│   ├── project-store.ts             # Selected project + type + features
│   ├── sidebar-store.ts             # Collapsed state
│   └── notification-store.ts
├── types/
│   ├── enums.ts                     # All enums as TypeScript
│   ├── database.ts                  # Prisma-generated types
│   └── api.ts                       # Request/response types
└── utils/
    ├── format-currency.ts           # formatINR(paise): "₹1,31,51,250"
    ├── format-date.ts               # formatIST(date): "25 Mar 2026"
    ├── format-phone.ts              # "+91 98765 43210"
    ├── calculate-gst.ts             # Based on project type + amount
    ├── calculate-tds.ts             # Based on payment type + amount
    ├── generate-number.ts           # BK-2026-0001, HD-2026-0001, PO-2026-0001
    └── sla.ts                       # SLA due calculation by priority
```

---

# SECTION 2: COMPLETE DATABASE SCHEMA (Prisma)

Write EVERY model below in `prisma/schema.prisma`. Use PostgreSQL. Every field specified. Every relation explicit. Every enum defined.

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

// ============================================================
// ENUMS
// ============================================================

enum ProjectType {
  RESIDENTIAL
  COMMERCIAL
}

enum ProjectStatus {
  UPCOMING
  ONGOING
  COMPLETED
  NEW_LAUNCH
}

enum UserRole {
  SUPER_ADMIN
  ORG_ADMIN
  PROJECT_MANAGER
  SALES_HEAD
  SALES_EXEC
  SITE_ENGINEER
  FINANCE_MANAGER
  FINANCE_EXEC
  COMMUNITY_MANAGER
  FACILITY_MANAGER
  STORE_MANAGER
  TECHNICIAN
  SECURITY_GUARD
  RESIDENT_USER
}

enum UnitStatus {
  AVAILABLE
  BLOCKED
  BOOKED
  SOLD
  LEASED
  OCCUPIED
}

enum BHKType {
  ONE_BHK
  TWO_BHK
  THREE_BHK
  FOUR_BHK
  PENTHOUSE
  STUDIO
}

enum CommercialUnitType {
  SHOP
  OFFICE
  SHOWROOM
  WAREHOUSE
  FOOD_COURT
}

enum Facing {
  NORTH
  SOUTH
  EAST
  WEST
  NORTH_EAST
  NORTH_WEST
  SOUTH_EAST
  SOUTH_WEST
}

enum LeadSource {
  WEBSITE
  WALK_IN
  REFERRAL
  BROKER
  NINETY_NINE_ACRES
  MAGICBRICKS
  HOUSING_DOT_COM
  FACEBOOK
  GOOGLE_ADS
  JUST_DIAL
  COLD_CALL
  NEWSPAPER
  SMS_CAMPAIGN
}

enum LeadStatus {
  NEW
  CONTACTED
  SITE_VISIT_SCHEDULED
  SITE_VISIT_DONE
  NEGOTIATION
  BOOKING_INITIATED
  CONVERTED
  LOST
  JUNK
}

enum LostReason {
  BUDGET
  LOCATION
  COMPETITION
  TIMELINE
  LOAN_REJECTED
  NOT_INTERESTED
  NO_RESPONSE
  OTHER
}

enum SiteVisitStatus {
  SCHEDULED
  COMPLETED
  NO_SHOW
  CANCELLED
  RESCHEDULED
}

enum ActivityType {
  CALL
  EMAIL
  SMS
  WHATSAPP
  MEETING
  NOTE
  SITE_VISIT
  DOCUMENT
}

enum BookingStatus {
  INITIATED
  TOKEN_PAID
  AGREEMENT_DRAFT
  AGREEMENT_SIGNED
  LOAN_APPLIED
  LOAN_APPROVED
  LOAN_REJECTED
  REGISTRATION_PENDING
  REGISTERED
  CANCELLED
  REFUND_INITIATED
  REFUND_COMPLETED
}

enum MilestoneStatus {
  UPCOMING
  DUE
  OVERDUE
  PARTIALLY_PAID
  PAID
}

enum PaymentMethod {
  RAZORPAY
  BANK_TRANSFER
  CHEQUE
  DD
  CASH
  UPI
}

enum PaymentStatus {
  PENDING
  SUCCESS
  FAILED
  REFUNDED
}

enum DocumentType {
  PAN_CARD
  AADHAAR
  PHOTO
  ADDRESS_PROOF
  BANK_STATEMENT
  ALLOTMENT_LETTER
  AGREEMENT
  SALE_DEED
  POSSESSION_LETTER
  NOC
  LEGAL_OPINION
  DRAWING
  INVOICE
  RECEIPT
  OTHER
}

enum VendorCategory {
  CIVIL
  ELECTRICAL
  PLUMBING
  PAINTING
  FLOORING
  ELEVATOR
  HVAC
  SECURITY
  LANDSCAPING
  INTERIORS
  WATERPROOFING
  PEST_CONTROL
  STRUCTURAL
  CEMENT_DEALER
  STEEL_SUPPLIER
  SAND_SUPPLIER
  AGGREGATE_SUPPLIER
  READY_MIX
  OTHER
}

enum POStatus {
  DRAFT
  PENDING_APPROVAL
  APPROVED
  PARTIALLY_RECEIVED
  RECEIVED
  CANCELLED
}

enum InvoiceStatus {
  PENDING
  VERIFIED
  APPROVED
  PAID
  PARTIALLY_PAID
  DISPUTED
  CANCELLED
}

enum LeaseStatus {
  DRAFT
  ACTIVE
  EXPIRED
  TERMINATED
  RENEWED
}

enum LeaseInvoiceStatus {
  GENERATED
  SENT
  PAID
  OVERDUE
  PARTIALLY_PAID
  DISPUTED
  WAIVED
}

enum ResidentType {
  OWNER
  TENANT
  FAMILY_MEMBER
}

enum VehicleType {
  TWO_WHEELER
  FOUR_WHEELER
  EV
}

enum VisitorPurpose {
  GUEST
  DELIVERY
  SERVICE
  CAB
  FOOD_DELIVERY
  COURIER
  AGENT
  OTHER
}

enum VisitorStatus {
  EXPECTED
  CHECKED_IN
  CHECKED_OUT
  REJECTED
  EXPIRED
}

enum NoticePriority {
  LOW
  MEDIUM
  HIGH
  URGENT
}

enum NoticeType {
  GENERAL
  MAINTENANCE
  EMERGENCY
  EVENT
  RULE
  AGM
  FINANCIAL
}

enum BillStatus {
  GENERATED
  SENT
  PARTIALLY_PAID
  PAID
  OVERDUE
  WAIVED
}

enum AssetCategory {
  ELEVATOR
  GENERATOR
  PUMP
  STP
  WTP
  TRANSFORMER
  CCTV
  FIRE_SYSTEM
  GYM_EQUIPMENT
  POOL_EQUIPMENT
  SOLAR_PANEL
  INTERCOM
  ACCESS_CONTROL
  BOOM_BARRIER
  WATER_HEATER
  AC_SYSTEM
  LANDSCAPE_EQUIPMENT
}

enum AssetStatus {
  OPERATIONAL
  UNDER_MAINTENANCE
  BREAKDOWN
  DECOMMISSIONED
}

enum MaintenanceType {
  PREVENTIVE
  CORRECTIVE
  BREAKDOWN
  AMC
}

enum TicketCategory {
  PLUMBING
  ELECTRICAL
  CIVIL
  CARPENTRY
  PEST_CONTROL
  ELEVATOR
  SECURITY
  HOUSEKEEPING
  LANDSCAPING
  PAINTING
  WATERPROOFING
  AC_HVAC
  INTERCOM
  PARKING
  OTHER
}

enum TicketPriority {
  URGENT
  HIGH
  MEDIUM
  LOW
}

enum TicketStatus {
  OPEN
  ASSIGNED
  IN_PROGRESS
  ON_HOLD
  RESOLVED
  CLOSED
  REOPENED
}

enum ConstructionStage {
  EXCAVATION
  FOUNDATION
  BASEMENT
  SLAB
  BRICKWORK
  PLASTERING
  ELECTRICAL
  PLUMBING
  INTERIOR_FINISHING
  HANDOVER
}

enum TaskStatus {
  NOT_STARTED
  IN_PROGRESS
  COMPLETED
  DELAYED
  ON_HOLD
}

enum RABillStatus {
  DRAFT
  SUBMITTED
  SITE_APPROVED
  PM_APPROVED
  FINANCE_APPROVED
  PAID
  REJECTED
}

enum IncidentSeverity {
  NEAR_MISS
  MINOR
  MAJOR
  FATAL
}

enum SnagStatus {
  IDENTIFIED
  ASSIGNED
  IN_PROGRESS
  RECTIFIED
  VERIFIED
  CLOSED
}

enum ApprovalStatus {
  PENDING
  SUBMITTED
  IN_REVIEW
  APPROVED
  REJECTED
  EXPIRED
}

enum SubscriptionPlan {
  STARTER
  GROWTH
  PROFESSIONAL
  ENTERPRISE
}

enum BillingCycle {
  MONTHLY
  QUARTERLY
  ANNUAL
}

// ============================================================
// CORE MODELS
// ============================================================

model Organization {
  id            String    @id @default(cuid())
  name          String
  slug          String    @unique
  gstin         String?
  pan           String?
  address       String?
  city          String?
  state         String?
  pincode       String?
  phone         String?
  email         String?
  logo          String?   // Supabase Storage URL
  website       String?
  
  // Subscription
  plan          SubscriptionPlan @default(STARTER)
  billingCycle  BillingCycle     @default(MONTHLY)
  maxUnits      Int              @default(50)
  maxProjects   Int              @default(1)
  maxUsers      Int              @default(5)
  trialEndsAt   DateTime?
  subscriptionEndsAt DateTime?
  
  isActive      Boolean   @default(true)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  projects      Project[]
  users         User[]
  vendors       Vendor[]
  
  @@map("organizations")
}

model User {
  id            String    @id @default(cuid())
  supabaseId    String    @unique  // Links to Supabase Auth user
  email         String    @unique
  phone         String?
  name          String
  role          UserRole  @default(RESIDENT_USER)
  orgId         String
  avatarUrl     String?
  isActive      Boolean   @default(true)
  lastLoginAt   DateTime?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  org           Organization @relation(fields: [orgId], references: [id])
  
  // Relations
  assignedLeads     Lead[]     @relation("AssignedLeads")
  createdLeads      Lead[]     @relation("CreatedLeads")
  conductedVisits   SiteVisit[] @relation("ConductedVisits")
  bookings          Booking[]
  activities        LeadActivity[]
  assignedTickets   HelpdeskTicket[] @relation("AssignedTickets")
  createdTickets    HelpdeskTicket[] @relation("CreatedTickets")
  ticketComments    TicketComment[]
  createdTasks      ConstructionTask[] @relation("CreatedTasks")
  assignedTasks     ConstructionTask[] @relation("AssignedTasks")
  dprEntries        DailyProgressReport[]
  raBillsCreated    RABill[] @relation("RABillCreator")
  raBillsApproved   RABill[] @relation("RABillApprover")
  purchaseOrders    PurchaseOrder[] @relation("POCreator")
  poApprovals       PurchaseOrder[] @relation("POApprover")
  auditLogs         AuditLog[]
  notifications     Notification[]
  
  @@index([orgId])
  @@index([role])
  @@map("users")
}

model Project {
  id            String        @id @default(cuid())
  name          String
  slug          String
  type          ProjectType
  status        ProjectStatus @default(UPCOMING)
  orgId         String
  
  // Location
  address       String?
  city          String        @default("Hyderabad")
  state         String        @default("Telangana")
  pincode       String?
  latitude      Float?
  longitude     Float?
  
  // Regulatory
  reraNumber    String?
  reraValidTill DateTime?
  buildingPermitNumber String?
  
  // Project Details
  totalUnits    Int           @default(0)
  totalArea     Float?        // Total built-up area in sqft
  landArea      Float?        // Land area in sqyds
  possessionDate DateTime?
  projectStartDate DateTime?
  completionDate   DateTime?
  
  // Financial
  estimatedCost   BigInt?     // in paise
  gstRate         Float       @default(5.0)  // 5% residential, 18% commercial
  
  // Branding
  description   String?
  logoUrl       String?
  brochureUrl   String?
  
  isActive      Boolean   @default(true)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  org           Organization @relation(fields: [orgId], references: [id])
  towers        Tower[]
  leads         Lead[]
  bookings      Booking[]
  tenants       Tenant[]
  leases        Lease[]
  residents     Resident[]
  notices       Notice[]
  polls         Poll[]
  events        Event[]
  assets        Asset[]
  tickets       HelpdeskTicket[]
  tasks         ConstructionTask[]
  dprs          DailyProgressReport[]
  landParcels   LandParcel[]
  approvals     ApprovalApplication[]
  documents     DocumentFile[]
  drawings      Drawing[]
  boqItems      BOQItem[]
  budgets       Budget[]
  amenities     Amenity[]
  
  @@unique([orgId, slug])
  @@index([orgId])
  @@index([type])
  @@map("projects")
}

model Tower {
  id            String    @id @default(cuid())
  name          String    // "Tower A", "Tower Celosia"
  projectId     String
  floors        Int       @default(10)
  unitsPerFloor Int       @default(10)
  
  project       Project   @relation(fields: [projectId], references: [id])
  units         Unit[]
  
  @@unique([projectId, name])
  @@map("towers")
}

model Unit {
  id            String      @id @default(cuid())
  unitNumber    String      // "A-504"
  towerId       String
  floor         Int
  
  // Residential
  bhk           BHKType?
  superArea     Float?      // sqft
  carpetArea    Float?      // sqft
  balconyArea   Float?
  facing        Facing?
  
  // Commercial
  unitType      CommercialUnitType?
  
  // Pricing (ALL in paise)
  basePrice     BigInt      @default(0)     // Sale price for residential
  currentPrice  BigInt      @default(0)     // After premiums
  floorPremium  BigInt      @default(0)
  facingPremium BigInt      @default(0)
  cornerPremium BigInt      @default(0)
  leaseRate     BigInt?     // Per sqft per month (commercial)
  camRate       BigInt?     // CAM per sqft per month (commercial)
  
  // Status
  status        UnitStatus  @default(AVAILABLE)
  parkingSlots  Int         @default(1)
  parkingType   String?     // "Covered", "Open", "Stilt"
  
  isActive      Boolean     @default(true)
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
  
  tower         Tower       @relation(fields: [towerId], references: [id])
  bookings      Booking[]
  leases        Lease[]
  residents     Resident[]
  locks         UnitLock[]
  priceRevisions PriceRevision[]
  
  @@unique([towerId, unitNumber])
  @@index([towerId])
  @@index([status])
  @@map("units")
}

model UnitLock {
  id            String    @id @default(cuid())
  unitId        String
  lockedById    String
  expiresAt     DateTime  // 15 minutes from creation
  reason        String?
  createdAt     DateTime  @default(now())
  
  unit          Unit      @relation(fields: [unitId], references: [id])
  
  @@index([unitId])
  @@index([expiresAt])
  @@map("unit_locks")
}

model PriceRevision {
  id            String    @id @default(cuid())
  unitId        String
  oldPrice      BigInt
  newPrice      BigInt
  reason        String
  effectiveFrom DateTime  @default(now())
  revisedById   String
  createdAt     DateTime  @default(now())
  
  unit          Unit      @relation(fields: [unitId], references: [id])
  
  @@map("price_revisions")
}

// ============================================================
// LEGAL & APPROVALS
// ============================================================

model LandParcel {
  id            String    @id @default(cuid())
  projectId     String
  surveyNumber  String
  extent        Float     // acres or sqyds
  extentUnit    String    @default("sqyds") // sqyds, acres, sqm
  zoning        String?   // residential, commercial, mixed
  village       String?
  mandal        String?
  district      String?
  state         String    @default("Telangana")
  gpsLat        Float?
  gpsLng        Float?
  landCost      BigInt?   // paise
  stampDutyPaid BigInt?
  registrationDate DateTime?
  
  project       Project   @relation(fields: [projectId], references: [id])
  owners        LandOwner[]
  
  @@map("land_parcels")
}

model LandOwner {
  id            String    @id @default(cuid())
  landParcelId  String
  name          String
  ownershipPercent Float  @default(100)
  phone         String?
  aadhaar       String?
  pan           String?
  
  landParcel    LandParcel @relation(fields: [landParcelId], references: [id])
  
  @@map("land_owners")
}

model ApprovalApplication {
  id            String          @id @default(cuid())
  projectId     String
  authority     String          // HMDA, GHMC, Fire, PCB, AAI
  applicationType String        // Building Permit, Fire NOC, Environment NOC
  applicationNumber String?
  status        ApprovalStatus  @default(PENDING)
  submittedDate DateTime?
  approvedDate  DateTime?
  expiryDate    DateTime?
  remarks       String?
  documentUrl   String?
  
  project       Project         @relation(fields: [projectId], references: [id])
  
  @@map("approval_applications")
}

model DocumentFile {
  id            String        @id @default(cuid())
  projectId     String?
  entityType    String?       // "booking", "vendor", "lead", "land_parcel"
  entityId      String?
  type          DocumentType
  name          String
  fileUrl       String        // Supabase Storage URL
  fileSize      Int?
  mimeType      String?
  uploadedById  String
  version       Int           @default(1)
  
  createdAt     DateTime      @default(now())
  
  project       Project?      @relation(fields: [projectId], references: [id])
  
  @@index([entityType, entityId])
  @@map("document_files")
}

// ============================================================
// DESIGN & PLANNING
// ============================================================

model Drawing {
  id            String    @id @default(cuid())
  projectId     String
  title         String
  category      String    // Architectural, Structural, MEP, Landscape, Interior
  version       Int       @default(1)
  fileUrl       String
  description   String?
  uploadedById  String
  approvedById  String?
  approvedAt    DateTime?
  status        ApprovalStatus @default(PENDING)
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  project       Project   @relation(fields: [projectId], references: [id])
  
  @@map("drawings")
}

model BOQItem {
  id            String    @id @default(cuid())
  projectId     String
  activity      String    // "Excavation", "RCC Slab", "Brickwork"
  description   String?
  unit          String    // "sqft", "cum", "rmt", "nos", "kg"
  quantity      Float
  materialRate  BigInt    @default(0) // paise per unit
  labourRate    BigInt    @default(0)
  overheadRate  BigInt    @default(0)
  totalRate     BigInt    @default(0)
  totalAmount   BigInt    @default(0)
  version       Int       @default(1)
  
  project       Project   @relation(fields: [projectId], references: [id])
  
  @@map("boq_items")
}

// ============================================================
// CONSTRUCTION MANAGEMENT
// ============================================================

model ConstructionTask {
  id            String      @id @default(cuid())
  projectId     String
  parentTaskId  String?     // For sub-tasks
  title         String      // "4th Floor Slab"
  description   String?
  stage         ConstructionStage?
  status        TaskStatus  @default(NOT_STARTED)
  
  assignedToId  String?
  createdById   String
  
  plannedStart  DateTime?
  plannedEnd    DateTime?
  actualStart   DateTime?
  actualEnd     DateTime?
  estimatedDays Int?
  
  percentComplete Float     @default(0)
  dependsOnId   String?     // Task dependency
  towerName     String?     // Which tower
  floorNumber   Int?        // Which floor
  
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
  
  project       Project     @relation(fields: [projectId], references: [id])
  parentTask    ConstructionTask? @relation("SubTasks", fields: [parentTaskId], references: [id])
  subTasks      ConstructionTask[] @relation("SubTasks")
  assignedTo    User?       @relation("AssignedTasks", fields: [assignedToId], references: [id])
  createdBy     User        @relation("CreatedTasks", fields: [createdById], references: [id])
  dependsOn     ConstructionTask? @relation("TaskDeps", fields: [dependsOnId], references: [id])
  dependents    ConstructionTask[] @relation("TaskDeps")
  
  @@index([projectId])
  @@index([status])
  @@map("construction_tasks")
}

model DailyProgressReport {
  id            String    @id @default(cuid())
  projectId     String
  towerName     String?
  reportDate    DateTime  @db.Date
  createdById   String
  
  weatherCondition String? // Clear, Rainy, Hot
  labourSkilled    Int     @default(0)
  labourUnskilled  Int     @default(0)
  remarks       String?
  
  createdAt     DateTime  @default(now())
  
  project       Project   @relation(fields: [projectId], references: [id])
  createdBy     User      @relation(fields: [createdById], references: [id])
  entries       DPREntry[]
  photos        DPRPhoto[]
  
  @@unique([projectId, towerName, reportDate])
  @@map("daily_progress_reports")
}

model DPREntry {
  id            String    @id @default(cuid())
  dprId         String
  activity      String    // "RCC Slab Casting"
  description   String?
  percentComplete Float   @default(0)
  
  dpr           DailyProgressReport @relation(fields: [dprId], references: [id])
  
  @@map("dpr_entries")
}

model DPRPhoto {
  id            String    @id @default(cuid())
  dprId         String
  photoUrl      String
  caption       String?
  
  dpr           DailyProgressReport @relation(fields: [dprId], references: [id])
  
  @@map("dpr_photos")
}

model Contractor {
  id            String    @id @default(cuid())
  name          String
  companyName   String?
  trade         String    // "RCC", "Masonry", "Plumbing"
  gstin         String?
  pan           String?
  phone         String
  email         String?
  address       String?
  bankName      String?
  bankAccount   String?
  bankIfsc      String?
  licenseNumber String?
  rating        Float?    @default(0)
  isActive      Boolean   @default(true)
  orgId         String
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  workOrders    WorkOrder[]
  raBills       RABill[]
  
  @@map("contractors")
}

model WorkOrder {
  id            String    @id @default(cuid())
  workOrderNumber String  @unique
  contractorId  String
  projectId     String
  scope         String
  startDate     DateTime?
  endDate       DateTime?
  totalAmount   BigInt    @default(0)
  retentionPercent Float  @default(5)
  status        String    @default("ACTIVE") // ACTIVE, COMPLETED, TERMINATED
  
  createdAt     DateTime  @default(now())
  
  contractor    Contractor @relation(fields: [contractorId], references: [id])
  raBills       RABill[]
  
  @@map("work_orders")
}

model RABill {
  id            String      @id @default(cuid())
  raBillNumber  String      @unique
  workOrderId   String
  contractorId  String
  billPeriodStart DateTime
  billPeriodEnd   DateTime
  grossAmount   BigInt      @default(0)
  retentionAmount BigInt    @default(0)
  tdsAmount     BigInt      @default(0)
  netPayable    BigInt      @default(0)
  status        RABillStatus @default(DRAFT)
  
  createdById   String
  approvedById  String?
  approvedAt    DateTime?
  paidAt        DateTime?
  remarks       String?
  
  createdAt     DateTime    @default(now())
  
  workOrder     WorkOrder   @relation(fields: [workOrderId], references: [id])
  contractor    Contractor  @relation(fields: [contractorId], references: [id])
  createdBy     User        @relation("RABillCreator", fields: [createdById], references: [id])
  approvedBy    User?       @relation("RABillApprover", fields: [approvedById], references: [id])
  items         RABillItem[]
  
  @@map("ra_bills")
}

model RABillItem {
  id            String    @id @default(cuid())
  raBillId      String
  description   String
  unit          String
  quantity      Float
  rate          BigInt    @default(0)
  amount        BigInt    @default(0)
  
  raBill        RABill    @relation(fields: [raBillId], references: [id])
  
  @@map("ra_bill_items")
}

model QualityInspection {
  id            String    @id @default(cuid())
  projectId     String
  inspectionType String   // "Cube Test", "Steel Test", "Waterproofing"
  towerName     String?
  floor         Int?
  inspectionDate DateTime
  result        String    // "Pass", "Fail", "Conditional"
  remarks       String?
  certificateUrl String?
  inspectedById String
  
  createdAt     DateTime  @default(now())
  
  @@map("quality_inspections")
}

model SafetyIncident {
  id            String          @id @default(cuid())
  projectId     String
  incidentDate  DateTime
  severity      IncidentSeverity
  description   String
  location      String?
  injuredPerson String?
  rootCause     String?
  correctiveAction String?
  photoUrl      String?
  reportedById  String
  
  createdAt     DateTime        @default(now())
  
  @@map("safety_incidents")
}

model Snag {
  id            String      @id @default(cuid())
  projectId     String
  unitId        String?
  towerName     String?
  floor         Int?
  location      String      // "Master bedroom", "Kitchen", "Balcony"
  category      String      // "Plumbing", "Tiles", "Paint", "Doors"
  description   String
  status        SnagStatus  @default(IDENTIFIED)
  assignedTo    String?     // Contractor name
  photoUrl      String?
  rectifiedPhotoUrl String?
  identifiedDate DateTime   @default(now())
  rectifiedDate  DateTime?
  verifiedDate   DateTime?
  
  @@map("snags")
}

// ============================================================
// PROCUREMENT & STORE
// ============================================================

model Material {
  id            String    @id @default(cuid())
  name          String    // "Cement", "Steel TMT Fe500D"
  category      String    // "Cement", "Steel", "Sand", "Aggregate"
  unit          String    // "bags", "tons", "m³", "sqft", "nos"
  hsnCode       String?
  reorderLevel  Float?
  minOrderQty   Float?
  orgId         String
  isActive      Boolean   @default(true)
  
  @@unique([orgId, name])
  @@map("materials")
}

model PurchaseRequisition {
  id            String    @id @default(cuid())
  prNumber      String    @unique
  projectId     String
  requestedById String
  status        ApprovalStatus @default(PENDING)
  remarks       String?
  
  createdAt     DateTime  @default(now())
  
  items         PRItem[]
  
  @@map("purchase_requisitions")
}

model PRItem {
  id            String    @id @default(cuid())
  prId          String
  materialName  String
  quantity      Float
  unit          String
  requiredBy    DateTime?
  remarks       String?
  
  pr            PurchaseRequisition @relation(fields: [prId], references: [id])
  
  @@map("pr_items")
}

model Vendor {
  id            String        @id @default(cuid())
  name          String
  companyName   String?
  category      VendorCategory
  gstin         String?
  pan           String?
  phone         String
  email         String?
  address       String?
  city          String?
  state         String?
  bankName      String?
  bankAccount   String?
  bankIfsc      String?
  isApproved    Boolean       @default(false)
  isBlacklisted Boolean       @default(false)
  blacklistReason String?
  rating        Float?        @default(0) // 1-5
  orgId         String
  isActive      Boolean       @default(true)
  
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt
  
  org           Organization  @relation(fields: [orgId], references: [id])
  purchaseOrders PurchaseOrder[]
  invoices      VendorInvoice[]
  
  @@index([orgId])
  @@index([category])
  @@map("vendors")
}

model PurchaseOrder {
  id            String      @id @default(cuid())
  poNumber      String      @unique
  vendorId      String
  projectId     String
  status        POStatus    @default(DRAFT)
  
  totalAmount   BigInt      @default(0)  // paise
  gstAmount     BigInt      @default(0)
  grandTotal    BigInt      @default(0)
  
  deliveryDate  DateTime?
  paymentTerms  String?     // "30 days", "Advance", "On delivery"
  remarks       String?
  
  createdById   String
  approvedById  String?
  approvedAt    DateTime?
  
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
  
  vendor        Vendor      @relation(fields: [vendorId], references: [id])
  createdBy     User        @relation("POCreator", fields: [createdById], references: [id])
  approvedBy    User?       @relation("POApprover", fields: [approvedById], references: [id])
  items         POItem[]
  grns          GoodsReceivedNote[]
  invoices      VendorInvoice[]
  
  @@index([vendorId])
  @@index([status])
  @@map("purchase_orders")
}

model POItem {
  id            String    @id @default(cuid())
  poId          String
  description   String
  materialName  String?
  quantity      Float
  unit          String
  unitPrice     BigInt    @default(0) // paise
  totalPrice    BigInt    @default(0) // paise
  receivedQty   Float     @default(0)
  
  po            PurchaseOrder @relation(fields: [poId], references: [id])
  
  @@map("po_items")
}

model GoodsReceivedNote {
  id            String    @id @default(cuid())
  grnNumber     String    @unique
  poId          String
  receivedDate  DateTime  @default(now())
  receivedById  String
  remarks       String?
  
  po            PurchaseOrder @relation(fields: [poId], references: [id])
  items         GRNItem[]
  
  @@map("goods_received_notes")
}

model GRNItem {
  id            String    @id @default(cuid())
  grnId         String
  description   String
  orderedQty    Float
  receivedQty   Float
  acceptedQty   Float
  rejectedQty   Float     @default(0)
  rejectionReason String?
  
  grn           GoodsReceivedNote @relation(fields: [grnId], references: [id])
  
  @@map("grn_items")
}

model InventoryStock {
  id            String    @id @default(cuid())
  materialName  String
  projectId     String
  towerName     String?
  storeLocation String    @default("Main Store")
  openingStock  Float     @default(0)
  received      Float     @default(0)
  issued        Float     @default(0)
  returned      Float     @default(0)
  closingStock  Float     @default(0)
  unit          String
  lastUpdated   DateTime  @default(now())
  
  @@unique([materialName, projectId, towerName, storeLocation])
  @@map("inventory_stocks")
}

model MaterialIssue {
  id            String    @id @default(cuid())
  issueNumber   String    @unique
  projectId     String
  materialName  String
  quantity      Float
  unit          String
  issuedTo      String    // Contractor name
  issuedById    String
  workOrderId   String?
  issueDate     DateTime  @default(now())
  remarks       String?
  
  @@map("material_issues")
}

model VendorInvoice {
  id            String        @id @default(cuid())
  invoiceNumber String        @unique
  vendorId      String
  poId          String?
  projectId     String
  
  invoiceDate   DateTime
  dueDate       DateTime
  
  amount        BigInt        @default(0)  // Before tax
  gstAmount     BigInt        @default(0)
  tdsAmount     BigInt        @default(0)  // 2% on contractors
  netPayable    BigInt        @default(0)
  
  status        InvoiceStatus @default(PENDING)
  paidAt        DateTime?
  paymentRef    String?
  remarks       String?
  documentUrl   String?
  
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt
  
  vendor        Vendor        @relation(fields: [vendorId], references: [id])
  po            PurchaseOrder? @relation(fields: [poId], references: [id])
  
  @@index([vendorId])
  @@index([status])
  @@map("vendor_invoices")
}

// ============================================================
// SALES CRM
// ============================================================

model ChannelPartner {
  id            String    @id @default(cuid())
  name          String
  companyName   String?
  reraNumber    String?
  phone         String
  email         String?
  commissionPercent Float @default(2)
  isActive      Boolean   @default(true)
  orgId         String
  
  leads         Lead[]
  
  @@map("channel_partners")
}

model Lead {
  id            String      @id @default(cuid())
  name          String
  email         String?
  phone         String      // +91XXXXXXXXXX
  source        LeadSource
  status        LeadStatus  @default(NEW)
  
  projectId     String
  assignedToId  String?
  createdById   String
  channelPartnerId String?
  
  interestedBHK BHKType?
  interestedFloor String?   // "High floor", "Low floor"
  budget        BigInt?     // paise
  score         Int         @default(0) // 0-100
  
  nextFollowUp  DateTime?
  lostReason    LostReason?
  lostRemarks   String?
  
  remarks       String?
  
  isActive      Boolean     @default(true)
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
  
  project       Project     @relation(fields: [projectId], references: [id])
  assignedTo    User?       @relation("AssignedLeads", fields: [assignedToId], references: [id])
  createdBy     User        @relation("CreatedLeads", fields: [createdById], references: [id])
  channelPartner ChannelPartner? @relation(fields: [channelPartnerId], references: [id])
  activities    LeadActivity[]
  siteVisits    SiteVisit[]
  bookings      Booking[]
  
  @@index([projectId])
  @@index([status])
  @@index([assignedToId])
  @@index([phone])
  @@map("leads")
}

model LeadActivity {
  id            String      @id @default(cuid())
  leadId        String
  type          ActivityType
  title         String
  body          String?
  createdById   String
  createdAt     DateTime    @default(now())
  
  lead          Lead        @relation(fields: [leadId], references: [id])
  createdBy     User        @relation(fields: [createdById], references: [id])
  
  @@index([leadId])
  @@map("lead_activities")
}

model SiteVisit {
  id            String          @id @default(cuid())
  leadId        String
  scheduledAt   DateTime
  status        SiteVisitStatus @default(SCHEDULED)
  conductedById String?
  
  // Post-visit feedback
  interestLevel Int?            // 1-5
  preferredUnits String?        // "A-504, A-506"
  objections    String?
  feedback      String?
  rating        Int?            // 1-5
  
  createdAt     DateTime        @default(now())
  updatedAt     DateTime        @updatedAt
  
  lead          Lead            @relation(fields: [leadId], references: [id])
  conductedBy   User?           @relation("ConductedVisits", fields: [conductedById], references: [id])
  
  @@index([leadId])
  @@map("site_visits")
}

model Booking {
  id                String        @id @default(cuid())
  bookingNumber     String        @unique // BK-2026-0001
  leadId            String
  unitId            String
  projectId         String
  createdById       String
  status            BookingStatus @default(INITIATED)
  
  // Customer KYC
  customerName      String
  customerPhone     String
  customerEmail     String?
  customerPan       String?
  customerAadhaar   String?
  customerAddress   String?
  
  // Financials (ALL in paise)
  agreementValue    BigInt        @default(0) // Base price + premiums
  parkingCharge     BigInt        @default(0)
  clubhouseCharge   BigInt        @default(0)
  maintenanceDeposit BigInt       @default(0)
  legalCharge       BigInt        @default(0)
  stampDuty         BigInt        @default(0)
  registrationFee   BigInt        @default(0)
  gstAmount         BigInt        @default(0)
  totalValue        BigInt        @default(0) // Sum of everything
  
  paymentPlanId     String?
  
  // Bank loan
  loanRequired      Boolean       @default(false)
  loanBank          String?
  loanAmount        BigInt?
  loanStatus        String?       // "Applied", "Sanctioned", "Disbursed", "Rejected"
  
  // Cancellation
  cancelReason      String?
  cancelledAt       DateTime?
  refundAmount      BigInt?
  refundStatus      String?
  
  createdAt         DateTime      @default(now())
  updatedAt         DateTime      @updatedAt
  
  lead              Lead          @relation(fields: [leadId], references: [id])
  unit              Unit          @relation(fields: [unitId], references: [id])
  project           Project       @relation(fields: [projectId], references: [id])
  createdBy         User          @relation(fields: [createdById], references: [id])
  paymentPlan       PaymentPlan?  @relation(fields: [paymentPlanId], references: [id])
  milestones        PaymentMilestone[]
  payments          Payment[]
  documents         BookingDocument[]
  costSheet         CostSheet?
  
  @@index([projectId])
  @@index([status])
  @@map("bookings")
}

model CostSheet {
  id            String    @id @default(cuid())
  bookingId     String    @unique
  
  // Breakdown (ALL paise)
  basePricePerSqft BigInt @default(0) // e.g., 650000 = ₹6500/sqft
  superArea     Float                  // sqft
  baseAmount    BigInt    @default(0)
  floorPremium  BigInt    @default(0)
  facingPremium BigInt    @default(0)
  cornerPremium BigInt    @default(0)
  parkingCharge BigInt    @default(0)
  clubhouseCharge BigInt  @default(0)
  maintenanceDeposit BigInt @default(0)
  legalCharge   BigInt    @default(0)
  subtotal      BigInt    @default(0)
  gstPercent    Float     @default(5)
  gstAmount     BigInt    @default(0)
  stampDutyPercent Float  @default(4)
  stampDutyAmount BigInt  @default(0)
  registrationFee BigInt  @default(0)
  grandTotal    BigInt    @default(0)
  
  booking       Booking   @relation(fields: [bookingId], references: [id])
  
  @@map("cost_sheets")
}

model PaymentPlan {
  id            String    @id @default(cuid())
  name          String    // "Construction Linked Plan", "50:50 Plan"
  description   String?
  orgId         String
  isActive      Boolean   @default(true)
  
  templates     PaymentPlanTemplate[]
  bookings      Booking[]
  
  @@map("payment_plans")
}

model PaymentPlanTemplate {
  id            String    @id @default(cuid())
  paymentPlanId String
  name          String    // "Booking Amount", "Agreement Signing", "Foundation"
  percentage    Float     // 10, 20, etc.
  dueAfterDays  Int?
  constructionStage ConstructionStage?
  sortOrder     Int       @default(0)
  
  paymentPlan   PaymentPlan @relation(fields: [paymentPlanId], references: [id])
  
  @@map("payment_plan_templates")
}

model PaymentMilestone {
  id            String          @id @default(cuid())
  bookingId     String
  name          String          // "Booking Amount"
  amount        BigInt          @default(0) // paise
  dueDate       DateTime?
  status        MilestoneStatus @default(UPCOMING)
  paidAmount    BigInt          @default(0) // paise
  sortOrder     Int             @default(0)
  
  booking       Booking         @relation(fields: [bookingId], references: [id])
  payments      Payment[]
  
  @@index([bookingId])
  @@map("payment_milestones")
}

model Payment {
  id                String        @id @default(cuid())
  bookingId         String
  milestoneId       String?
  amount            BigInt        @default(0) // paise
  method            PaymentMethod
  status            PaymentStatus @default(PENDING)
  
  // Razorpay
  razorpayOrderId   String?
  razorpayPaymentId String?       @unique
  razorpaySignature String?
  
  // Manual
  reference         String?       // Cheque no, UTR, transaction ID
  bankName          String?
  paymentDate       DateTime?
  
  receiptNumber     String?       @unique
  receiptUrl        String?       // PDF URL
  
  remarks           String?
  createdAt         DateTime      @default(now())
  
  booking           Booking       @relation(fields: [bookingId], references: [id])
  milestone         PaymentMilestone? @relation(fields: [milestoneId], references: [id])
  
  @@index([bookingId])
  @@map("payments")
}

model BookingDocument {
  id            String        @id @default(cuid())
  bookingId     String
  type          DocumentType
  name          String
  fileUrl       String
  uploadedAt    DateTime      @default(now())
  
  booking       Booking       @relation(fields: [bookingId], references: [id])
  
  @@map("booking_documents")
}

// ============================================================
// COMMERCIAL LEASING
// ============================================================

model Tenant {
  id            String    @id @default(cuid())
  companyName   String
  gstin         String?
  pan           String?
  contactPerson String
  phone         String
  email         String?
  address       String?
  projectId     String
  isActive      Boolean   @default(true)
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  project       Project   @relation(fields: [projectId], references: [id])
  leases        Lease[]
  invoices      LeaseInvoice[]
  activities    TenantActivity[]
  
  @@index([projectId])
  @@map("tenants")
}

model TenantActivity {
  id            String    @id @default(cuid())
  tenantId      String
  type          ActivityType
  title         String
  body          String?
  createdById   String
  createdAt     DateTime  @default(now())
  
  tenant        Tenant    @relation(fields: [tenantId], references: [id])
  
  @@map("tenant_activities")
}

model Lease {
  id                String      @id @default(cuid())
  leaseNumber       String      @unique // LS-2026-0001
  tenantId          String
  unitId            String
  projectId         String
  status            LeaseStatus @default(DRAFT)
  
  startDate         DateTime
  endDate           DateTime
  lockInMonths      Int         @default(12)
  
  monthlyRent       BigInt      @default(0) // paise
  camCharge         BigInt      @default(0) // paise
  securityDeposit   BigInt      @default(0) // paise
  
  escalationPercent Float       @default(5) // Annual % increase
  escalationFreqMonths Int      @default(12)
  lastEscalationDate DateTime?
  
  renewalDate       DateTime?
  terminationDate   DateTime?
  terminationReason String?
  noticePeriosDays  Int         @default(90)
  
  agreementUrl      String?
  
  createdAt         DateTime    @default(now())
  updatedAt         DateTime    @updatedAt
  
  tenant            Tenant      @relation(fields: [tenantId], references: [id])
  unit              Unit        @relation(fields: [unitId], references: [id])
  project           Project     @relation(fields: [projectId], references: [id])
  invoices          LeaseInvoice[]
  
  @@index([tenantId])
  @@index([status])
  @@map("leases")
}

model LeaseInvoice {
  id            String            @id @default(cuid())
  invoiceNumber String            @unique // LI-2026-03-001
  leaseId       String
  tenantId      String
  
  month         Int               // 1-12
  year          Int
  
  rentAmount    BigInt            @default(0) // paise
  camAmount     BigInt            @default(0)
  powerCharge   BigInt            @default(0)
  waterCharge   BigInt            @default(0)
  otherCharges  BigInt            @default(0)
  subtotal      BigInt            @default(0)
  gstOnRent     BigInt            @default(0) // 18%
  gstOnCam      BigInt            @default(0) // 18%
  totalGst      BigInt            @default(0)
  tdsDeducted   BigInt            @default(0) // 10% on rent
  netPayable    BigInt            @default(0) // subtotal + GST - TDS
  
  dueDate       DateTime
  status        LeaseInvoiceStatus @default(GENERATED)
  paidAt        DateTime?
  paidAmount    BigInt            @default(0)
  paymentRef    String?
  lateInterest  BigInt            @default(0)
  
  createdAt     DateTime          @default(now())
  updatedAt     DateTime          @updatedAt
  
  lease         Lease             @relation(fields: [leaseId], references: [id])
  tenant        Tenant            @relation(fields: [tenantId], references: [id])
  
  @@unique([leaseId, month, year])
  @@index([tenantId])
  @@index([status])
  @@map("lease_invoices")
}

// ============================================================
// FINANCE
// ============================================================

model Budget {
  id            String    @id @default(cuid())
  projectId     String
  category      String    // "Civil", "Electrical", "Plumbing"
  financialYear String    // "2025-26"
  allocatedAmount BigInt  @default(0) // paise
  spentAmount   BigInt    @default(0) // paise
  
  project       Project   @relation(fields: [projectId], references: [id])
  
  @@unique([projectId, category, financialYear])
  @@map("budgets")
}

model EscrowTransaction {
  id            String    @id @default(cuid())
  projectId     String
  transactionDate DateTime
  type          String    // "DEPOSIT", "WITHDRAWAL"
  amount        BigInt    @default(0) // paise
  reference     String?
  balance       BigInt    @default(0)
  percentCompletion Float? // Required for withdrawal
  remarks       String?
  
  createdAt     DateTime  @default(now())
  
  @@map("escrow_transactions")
}

// ============================================================
// HANDOVER & POSSESSION
// ============================================================

model HandoverChecklist {
  id            String    @id @default(cuid())
  unitId        String
  projectId     String
  inspectionDate DateTime?
  inspectedById String?
  overallStatus String    @default("PENDING") // PENDING, IN_PROGRESS, COMPLETED
  
  items         HandoverChecklistItem[]
  
  @@map("handover_checklists")
}

model HandoverChecklistItem {
  id            String    @id @default(cuid())
  checklistId   String
  category      String    // "Doors", "Windows", "Tiles", "Paint", "Plumbing"
  item          String    // "Main door alignment"
  status        String    @default("NOT_CHECKED") // NOT_CHECKED, OK, SNAG
  remarks       String?
  photoUrl      String?
  
  checklist     HandoverChecklist @relation(fields: [checklistId], references: [id])
  
  @@map("handover_checklist_items")
}

model PossessionLetter {
  id            String    @id @default(cuid())
  bookingId     String
  unitId        String
  letterDate    DateTime
  letterUrl     String?   // PDF
  possessionDate DateTime
  isHandedOver  Boolean   @default(false)
  handoverDate  DateTime?
  
  createdAt     DateTime  @default(now())
  
  @@map("possession_letters")
}

model UtilityConnection {
  id            String    @id @default(cuid())
  unitId        String
  utilityType   String    // "Electricity", "Water", "Gas", "Internet"
  meterNumber   String?
  connectionId  String?
  provider      String?
  activatedDate DateTime?
  status        String    @default("PENDING") // PENDING, ACTIVE, DISCONNECTED
  
  @@map("utility_connections")
}

// ============================================================
// COMMUNITY MANAGEMENT
// ============================================================

model Resident {
  id            String        @id @default(cuid())
  name          String
  email         String?
  phone         String
  unitId        String
  projectId     String
  type          ResidentType  @default(OWNER)
  
  moveInDate    DateTime?
  moveOutDate   DateTime?
  isActive      Boolean       @default(true)
  
  emergencyName  String?
  emergencyPhone String?
  
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt
  
  unit          Unit          @relation(fields: [unitId], references: [id])
  project       Project       @relation(fields: [projectId], references: [id])
  vehicles      Vehicle[]
  visitorEntries VisitorEntry[]
  bills         MaintenanceBill[]
  tickets       HelpdeskTicket[]
  pollVotes     PollVote[]
  
  @@index([projectId])
  @@index([unitId])
  @@map("residents")
}

model Vehicle {
  id            String      @id @default(cuid())
  residentId    String
  type          VehicleType
  number        String      // "TS 09 AB 1234"
  make          String?     // "Hyundai Creta"
  parkingSlot   String?
  rfidTag       String?
  
  resident      Resident    @relation(fields: [residentId], references: [id])
  
  @@map("vehicles")
}

model ParkingSlot {
  id            String    @id @default(cuid())
  projectId     String
  slotNumber    String
  type          String    // "Covered", "Open", "Stilt", "EV"
  isAllocated   Boolean   @default(false)
  allocatedTo   String?   // Unit number
  
  @@unique([projectId, slotNumber])
  @@map("parking_slots")
}

model VisitorEntry {
  id            String        @id @default(cuid())
  residentId    String?
  projectId     String
  visitorName   String
  visitorPhone  String?
  visitorCompany String?
  purpose       VisitorPurpose
  vehicleNumber String?
  photoUrl      String?
  
  status        VisitorStatus @default(EXPECTED)
  preApproved   Boolean       @default(false)
  approvedById  String?
  
  expectedAt    DateTime?
  checkIn       DateTime?
  checkOut      DateTime?
  
  guardId       String?       // Security guard who processed
  gateNumber    String?
  remarks       String?
  
  createdAt     DateTime      @default(now())
  
  resident      Resident?     @relation(fields: [residentId], references: [id])
  
  @@index([projectId])
  @@index([status])
  @@index([checkIn])
  @@map("visitor_entries")
}

model DailyHelp {
  id            String    @id @default(cuid())
  name          String
  phone         String
  type          String    // "Maid", "Cook", "Driver", "Nanny", "Gardener"
  photoUrl      String?
  aadhaarNumber String?
  isVerified    Boolean   @default(false)
  isActive      Boolean   @default(true)
  projectId     String
  
  // Shared across flats
  assignedUnits String[]  // ["A-504", "A-505"]
  rating        Float?
  
  attendance    DailyHelpAttendance[]
  
  @@map("daily_help")
}

model DailyHelpAttendance {
  id            String    @id @default(cuid())
  dailyHelpId   String
  date          DateTime  @db.Date
  checkIn       DateTime?
  checkOut      DateTime?
  isOnLeave     Boolean   @default(false)
  markedById    String?
  
  dailyHelp     DailyHelp @relation(fields: [dailyHelpId], references: [id])
  
  @@unique([dailyHelpId, date])
  @@map("daily_help_attendance")
}

model Notice {
  id            String        @id @default(cuid())
  projectId     String
  title         String
  body          String
  type          NoticeType    @default(GENERAL)
  priority      NoticePriority @default(MEDIUM)
  createdById   String
  
  publishAt     DateTime      @default(now())
  expiresAt     DateTime?
  isPinned      Boolean       @default(false)
  
  attachmentUrl String?
  
  createdAt     DateTime      @default(now())
  
  project       Project       @relation(fields: [projectId], references: [id])
  
  @@index([projectId])
  @@map("notices")
}

model Poll {
  id            String    @id @default(cuid())
  projectId     String
  question      String
  description   String?
  isSecret      Boolean   @default(false)
  isActive      Boolean   @default(true)
  endsAt        DateTime?
  createdById   String
  
  createdAt     DateTime  @default(now())
  
  project       Project   @relation(fields: [projectId], references: [id])
  options       PollOption[]
  votes         PollVote[]
  
  @@map("polls")
}

model PollOption {
  id            String    @id @default(cuid())
  pollId        String
  text          String
  voteCount     Int       @default(0)
  
  poll          Poll      @relation(fields: [pollId], references: [id])
  votes         PollVote[]
  
  @@map("poll_options")
}

model PollVote {
  id            String    @id @default(cuid())
  pollId        String
  optionId      String
  residentId    String
  unitId        String    // One vote per unit
  
  createdAt     DateTime  @default(now())
  
  poll          Poll       @relation(fields: [pollId], references: [id])
  option        PollOption @relation(fields: [optionId], references: [id])
  resident      Resident   @relation(fields: [residentId], references: [id])
  
  @@unique([pollId, unitId]) // One vote per unit per poll
  @@map("poll_votes")
}

model Event {
  id            String    @id @default(cuid())
  projectId     String
  title         String
  description   String?
  location      String?
  startDate     DateTime
  endDate       DateTime?
  isAllDay      Boolean   @default(false)
  createdById   String
  
  project       Project   @relation(fields: [projectId], references: [id])
  
  @@map("events")
}

// ============================================================
// MAINTENANCE BILLING
// ============================================================

model MaintenanceBill {
  id              String      @id @default(cuid())
  billNumber      String      @unique // MB-2026-03-001
  residentId      String
  projectId       String
  
  month           Int         // 1-12
  year            Int
  
  // Charge heads (ALL paise)
  camCharge       BigInt      @default(0)
  corpusFund      BigInt      @default(0)
  sinkingFund     BigInt      @default(0)
  waterCharge     BigInt      @default(0)
  powerCharge     BigInt      @default(0) // Common area electricity
  parkingCharge   BigInt      @default(0)
  clubCharge      BigInt      @default(0)
  nonOccupancyCharge BigInt   @default(0)
  otherCharges    BigInt      @default(0)
  
  subtotal        BigInt      @default(0)
  penaltyAmount   BigInt      @default(0)
  interestAmount  BigInt      @default(0)
  totalAmount     BigInt      @default(0)
  
  dueDate         DateTime
  status          BillStatus  @default(GENERATED)
  paidAmount      BigInt      @default(0)
  paidAt          DateTime?
  paymentRef      String?
  
  waivedAmount    BigInt      @default(0)
  waivedById      String?
  waiverReason    String?
  
  createdAt       DateTime    @default(now())
  updatedAt       DateTime    @updatedAt
  
  resident        Resident    @relation(fields: [residentId], references: [id])
  
  @@unique([residentId, month, year])
  @@index([projectId])
  @@index([status])
  @@map("maintenance_bills")
}

// ============================================================
// FACILITY MANAGEMENT
// ============================================================

model Amenity {
  id            String    @id @default(cuid())
  projectId     String
  name          String    // "Clubhouse", "Swimming Pool", "Tennis Court"
  description   String?
  maxCapacity   Int?
  bookingCharge BigInt    @default(0) // paise per slot
  isBookable    Boolean   @default(true)
  isActive      Boolean   @default(true)
  
  // Operating hours
  opensAt       String?   // "06:00"
  closesAt      String?   // "22:00"
  slotDurationMinutes Int @default(60)
  advanceBookingDays  Int @default(7)
  
  project       Project   @relation(fields: [projectId], references: [id])
  bookings      FacilityBooking[]
  
  @@map("amenities")
}

model FacilityBooking {
  id            String    @id @default(cuid())
  amenityId     String
  residentId    String
  bookingDate   DateTime  @db.Date
  startTime     String    // "09:00"
  endTime       String    // "10:00"
  
  status        String    @default("CONFIRMED") // CONFIRMED, CANCELLED, COMPLETED, NO_SHOW
  amount        BigInt    @default(0)
  isPaid        Boolean   @default(false)
  
  remarks       String?
  createdAt     DateTime  @default(now())
  
  amenity       Amenity   @relation(fields: [amenityId], references: [id])
  
  @@unique([amenityId, bookingDate, startTime])
  @@map("facility_bookings")
}

model Asset {
  id            String      @id @default(cuid())
  name          String      // "Elevator 1 - Tower A"
  assetCode     String?     @unique // AST-001
  projectId     String
  category      AssetCategory
  location      String?     // "Tower A - Lobby"
  make          String?     // "Otis"
  model         String?
  serialNumber  String?
  
  status        AssetStatus @default(OPERATIONAL)
  
  purchaseDate  DateTime?
  purchaseCost  BigInt?     // paise
  warrantyExpiry DateTime?
  
  lastServiceDate DateTime?
  nextServiceDate DateTime?
  
  amcVendor     String?
  amcStartDate  DateTime?
  amcEndDate    DateTime?
  amcCost       BigInt?     // paise per year
  
  qrCode        String?     // QR code URL for quick scan
  photoUrl      String?
  
  isActive      Boolean     @default(true)
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
  
  project       Project     @relation(fields: [projectId], references: [id])
  maintenanceLogs AssetMaintenanceLog[]
  tickets       HelpdeskTicket[]
  
  @@index([projectId])
  @@index([category])
  @@map("assets")
}

model AssetMaintenanceLog {
  id            String          @id @default(cuid())
  assetId       String
  type          MaintenanceType
  description   String
  cost          BigInt          @default(0) // paise
  performedBy   String          // Vendor/technician name
  performedDate DateTime        @default(now())
  nextDueDate   DateTime?
  remarks       String?
  documentUrl   String?
  
  asset         Asset           @relation(fields: [assetId], references: [id])
  
  @@map("asset_maintenance_logs")
}

model HelpdeskTicket {
  id            String          @id @default(cuid())
  ticketNumber  String          @unique // HD-2026-0001
  projectId     String
  
  // Raised by
  residentId    String?
  tenantId      String?
  createdById   String
  
  // Details
  category      TicketCategory
  priority      TicketPriority  @default(MEDIUM)
  subject       String
  description   String
  photoUrl      String?
  location      String?         // "A-504 Kitchen" or "Lobby Floor 3"
  
  // Assignment
  assignedToId  String?
  assetId       String?
  
  // Status
  status        TicketStatus    @default(OPEN)
  
  // SLA
  slaDueAt      DateTime?
  slaBreached   Boolean         @default(false)
  
  // Resolution
  resolvedAt    DateTime?
  closedAt      DateTime?
  resolvedById  String?
  resolutionNotes String?
  resolvedPhotoUrl String?
  
  // Cost
  materialCost  BigInt          @default(0)
  labourCost    BigInt          @default(0)
  totalCost     BigInt          @default(0)
  
  // Feedback
  rating        Int?            // 1-5
  feedback      String?
  
  // Reopened
  reopenedAt    DateTime?
  reopenCount   Int             @default(0)
  
  createdAt     DateTime        @default(now())
  updatedAt     DateTime        @updatedAt
  
  project       Project         @relation(fields: [projectId], references: [id])
  resident      Resident?       @relation(fields: [residentId], references: [id])
  assignedTo    User?           @relation("AssignedTickets", fields: [assignedToId], references: [id])
  createdBy     User            @relation("CreatedTickets", fields: [createdById], references: [id])
  asset         Asset?          @relation(fields: [assetId], references: [id])
  comments      TicketComment[]
  
  @@index([projectId])
  @@index([status])
  @@index([priority])
  @@index([assignedToId])
  @@map("helpdesk_tickets")
}

model TicketComment {
  id            String    @id @default(cuid())
  ticketId      String
  body          String
  authorId      String
  isInternal    Boolean   @default(false) // Hidden from resident/tenant
  photoUrl      String?
  
  createdAt     DateTime  @default(now())
  
  ticket        HelpdeskTicket @relation(fields: [ticketId], references: [id])
  author        User      @relation(fields: [authorId], references: [id])
  
  @@index([ticketId])
  @@map("ticket_comments")
}

// ============================================================
// GUARD & PATROL
// ============================================================

model PatrolCheckpoint {
  id            String    @id @default(cuid())
  projectId     String
  name          String    // "Gate 1", "Tower A Lobby", "Parking B2"
  qrCode        String    @unique // QR code value
  location      String?
  sortOrder     Int       @default(0)
  
  @@map("patrol_checkpoints")
}

model PatrolLog {
  id            String    @id @default(cuid())
  projectId     String
  guardId       String
  checkpointId  String
  scannedAt     DateTime  @default(now())
  latitude      Float?
  longitude     Float?
  remarks       String?
  photoUrl      String?
  
  @@index([projectId])
  @@index([guardId])
  @@map("patrol_logs")
}

model GuardIncident {
  id            String    @id @default(cuid())
  projectId     String
  guardId       String
  incidentDate  DateTime  @default(now())
  type          String    // "Unauthorized Entry", "Theft", "Fire", "Medical", "Vandalism"
  description   String
  location      String?
  photoUrl      String?
  actionTaken   String?
  
  @@map("guard_incidents")
}

// ============================================================
// UTILITIES & ENERGY
// ============================================================

model UtilityMeter {
  id            String    @id @default(cuid())
  projectId     String
  unitId        String?
  meterNumber   String
  meterType     String    // "Electricity", "Water", "Gas"
  location      String?   // "Common Area Block A", "Unit A-504"
  
  @@unique([projectId, meterNumber])
  @@map("utility_meters")
}

model MeterReading {
  id            String    @id @default(cuid())
  meterId       String
  readingDate   DateTime  @db.Date
  previousReading Float
  currentReading  Float
  consumption   Float
  unit          String    // "kWh", "kL"
  
  @@unique([meterId, readingDate])
  @@map("meter_readings")
}

model DGFuelLog {
  id            String    @id @default(cuid())
  projectId     String
  fillDate      DateTime
  litres        Float
  costPerLitre  BigInt    @default(0) // paise
  totalCost     BigInt    @default(0)
  runningHours  Float?
  vendor        String?
  remarks       String?
  
  @@map("dg_fuel_logs")
}

// ============================================================
// HR & STAFF
// ============================================================

model Employee {
  id            String    @id @default(cuid())
  name          String
  phone         String
  email         String?
  designation   String    // "Security Guard", "Housekeeping", "Gardener", "Technician"
  department    String?
  projectId     String
  employeeType  String    @default("CONTRACT") // CONTRACT, PERMANENT
  
  joiningDate   DateTime?
  salary        BigInt    @default(0) // paise per month
  bankAccount   String?
  bankIfsc      String?
  aadhaar       String?
  pan           String?
  
  shiftId       String?
  isActive      Boolean   @default(true)
  
  createdAt     DateTime  @default(now())
  
  attendances   EmployeeAttendance[]
  
  @@map("employees")
}

model Shift {
  id            String    @id @default(cuid())
  name          String    // "Morning", "Evening", "Night"
  startTime     String    // "06:00"
  endTime       String    // "14:00"
  projectId     String
  
  @@map("shifts")
}

model EmployeeAttendance {
  id            String    @id @default(cuid())
  employeeId    String
  date          DateTime  @db.Date
  checkIn       DateTime?
  checkOut      DateTime?
  status        String    @default("PRESENT") // PRESENT, ABSENT, HALF_DAY, LEAVE
  overtimeHours Float     @default(0)
  
  employee      Employee  @relation(fields: [employeeId], references: [id])
  
  @@unique([employeeId, date])
  @@map("employee_attendance")
}

model LeaveRequest {
  id            String    @id @default(cuid())
  employeeId    String
  leaveType     String    // "Casual", "Sick", "Earned"
  startDate     DateTime  @db.Date
  endDate       DateTime  @db.Date
  days          Float
  reason        String?
  status        ApprovalStatus @default(PENDING)
  approvedById  String?
  
  createdAt     DateTime  @default(now())
  
  @@map("leave_requests")
}

// ============================================================
// SYSTEM
// ============================================================

model AuditLog {
  id            String    @id @default(cuid())
  userId        String
  action        String    // "CREATE", "UPDATE", "DELETE"
  entity        String    // "booking", "lead", "payment"
  entityId      String
  oldValue      Json?
  newValue      Json?
  ipAddress     String?
  
  createdAt     DateTime  @default(now())
  
  user          User      @relation(fields: [userId], references: [id])
  
  @@index([entity, entityId])
  @@index([userId])
  @@map("audit_logs")
}

model Notification {
  id            String    @id @default(cuid())
  userId        String
  type          String    // "VISITOR", "PAYMENT", "TICKET", "NOTICE", "APPROVAL"
  title         String
  body          String?
  link          String?   // In-app navigation link
  isRead        Boolean   @default(false)
  
  createdAt     DateTime  @default(now())
  
  user          User      @relation(fields: [userId], references: [id])
  
  @@index([userId, isRead])
  @@map("notifications")
}
```

---

# SECTION 3: UTILITY FUNCTIONS (implement exactly these)

### `src/utils/format-currency.ts`
```typescript
// Convert paise to Indian formatted rupees
// formatINR(13151250000) → "₹1,31,51,250"
// formatINR(500000) → "₹5,000"
export function formatINR(paise: number | bigint): string {
  const rupees = Number(paise) / 100;
  return '₹' + rupees.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

// Format with decimals for per-sqft rates
// formatINRDecimal(650000) → "₹6,500.00"
export function formatINRDecimal(paise: number | bigint): string {
  const rupees = Number(paise) / 100;
  return '₹' + rupees.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// Parse rupees to paise: "1,31,51,250" → 13151250000
export function toPaise(rupees: number): bigint {
  return BigInt(Math.round(rupees * 100));
}
```

### `src/utils/format-date.ts`
```typescript
import { format, parseISO } from 'date-fns';

// UTC → IST display: "25 Mar 2026"
export function formatIST(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'dd MMM yyyy');
}

// With time: "25 Mar 2026, 2:30 PM"
export function formatISTWithTime(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'dd MMM yyyy, h:mm a');
}

// Relative: "2 hours ago", "3 days ago"
export function timeAgo(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const seconds = Math.floor((Date.now() - d.getTime()) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}
```

### `src/utils/generate-number.ts`
```typescript
// Generate sequential numbers: BK-2026-0001, HD-2026-0042
export async function generateNumber(
  prisma: any,
  prefix: string,
  model: string,
  field: string
): Promise<string> {
  const year = new Date().getFullYear();
  const pattern = `${prefix}-${year}-`;
  
  const latest = await prisma[model].findFirst({
    where: { [field]: { startsWith: pattern } },
    orderBy: { [field]: 'desc' },
  });
  
  let seq = 1;
  if (latest) {
    const parts = latest[field].split('-');
    seq = parseInt(parts[parts.length - 1]) + 1;
  }
  
  return `${pattern}${String(seq).padStart(4, '0')}`;
}
```

### `src/utils/sla.ts`
```typescript
import { addHours } from 'date-fns';

const SLA_HOURS = {
  URGENT: 2,
  HIGH: 4,
  MEDIUM: 24,
  LOW: 48,
} as const;

export function calculateSlaDue(priority: keyof typeof SLA_HOURS): Date {
  return addHours(new Date(), SLA_HOURS[priority]);
}

export function isSlaBreached(slaDueAt: Date): boolean {
  return new Date() > slaDueAt;
}
```

### `src/utils/calculate-gst.ts`
```typescript
export function calculateGST(amount: bigint, projectType: 'RESIDENTIAL' | 'COMMERCIAL'): bigint {
  // Residential under construction: 5% (without ITC)
  // Commercial: 18%
  const rate = projectType === 'COMMERCIAL' ? 18 : 5;
  return BigInt(Math.round(Number(amount) * rate / 100));
}

export function calculateTDS(amount: bigint, type: 'RENT' | 'CONTRACTOR' | 'PROPERTY'): bigint {
  // Rent: 10%, Contractor: 2%, Property purchase: 1%
  const rates = { RENT: 10, CONTRACTOR: 2, PROPERTY: 1 };
  return BigInt(Math.round(Number(amount) * rates[type] / 100));
}
```

### `src/lib/rbac.ts`
```typescript
type Permission = 'read' | 'write' | 'delete' | 'approve';
type Module = 'legal' | 'design' | 'construction' | 'procurement' | 'store' |
  'sales' | 'leasing' | 'finance' | 'handover' | 'community' | 'billing' |
  'facilities' | 'guard' | 'utilities' | 'hr' | 'settings';

const ROLE_PERMISSIONS: Record<string, Record<Module, Permission[]>> = {
  SUPER_ADMIN: Object.fromEntries(
    ['legal','design','construction','procurement','store','sales','leasing',
     'finance','handover','community','billing','facilities','guard',
     'utilities','hr','settings'].map(m => [m, ['read','write','delete','approve']])
  ) as any,
  
  PROJECT_MANAGER: {
    legal: ['read','write'], design: ['read','write','approve'],
    construction: ['read','write','approve'], procurement: ['read','write','approve'],
    store: ['read','write'], sales: ['read','write'], leasing: ['read','write'],
    finance: ['read'], handover: ['read','write'], community: ['read'],
    billing: ['read'], facilities: ['read','write'], guard: ['read'],
    utilities: ['read'], hr: ['read','write'], settings: ['read'],
  },
  
  SALES_EXEC: {
    sales: ['read','write'], // But filtered to own leads only in API
    legal: [], design: [], construction: [], procurement: [], store: [],
    leasing: [], finance: [], handover: [], community: [], billing: [],
    facilities: [], guard: [], utilities: [], hr: [], settings: ['read'],
  },
  
  SITE_ENGINEER: {
    construction: ['read','write'], procurement: ['read','write'],
    store: ['read','write'], // Can raise PRs and record GRNs
    legal: [], design: ['read'], sales: [], leasing: [], finance: [],
    handover: ['read','write'], community: [], billing: [], facilities: ['read'],
    guard: [], utilities: ['read'], hr: [], settings: ['read'],
  },
  
  // ... define for all 14 roles
};

export function hasPermission(
  role: string,
  module: Module,
  permission: Permission
): boolean {
  const rolePerms = ROLE_PERMISSIONS[role];
  if (!rolePerms) return false;
  return rolePerms[module]?.includes(permission) ?? false;
}
```

### `src/lib/auth.ts`
```typescript
import { createServerClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function getCurrentUser() {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  
  return prisma.user.findUnique({
    where: { supabaseId: user.id },
    include: { org: true },
  });
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  return user;
}

export async function requireRole(allowedRoles: string[]) {
  const user = await requireAuth();
  if (!allowedRoles.includes(user.role)) {
    throw new Response(JSON.stringify({ error: 'Forbidden' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  return user;
}
```

### `src/lib/api-error.ts`
```typescript
import { NextResponse } from 'next/server';

export function apiSuccess(data: any, status = 200) {
  return NextResponse.json(data, { status });
}

export function apiError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function apiNotFound(entity = 'Resource') {
  return NextResponse.json({ error: `${entity} not found` }, { status: 404 });
}

export function apiUnauthorized() {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}

export function apiForbidden() {
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
}

export function apiServerError(error: unknown) {
  console.error(error);
  return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
}
```

---

# SECTION 4: API ROUTE PATTERNS

EVERY API route MUST follow this exact pattern:

```typescript
// src/app/api/[module]/route.ts
import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireRole } from '@/lib/auth';
import { apiSuccess, apiError, apiServerError, apiNotFound } from '@/lib/api-error';
import { z } from 'zod';

// Zod schema for validation
const createSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  phone: z.string().regex(/^\+91\d{10}$/, 'Invalid phone number'),
  // ... all fields with validation
});

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || undefined;
    
    const where: any = {
      // Always filter by user's org
      // Apply search, status filters
    };
    
    const [data, total] = await prisma.$transaction([
      prisma.model.findMany({
        where,
        include: { /* relations */ },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.model.count({ where }),
    ]);
    
    return apiSuccess({
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireRole(['SUPER_ADMIN', 'ORG_ADMIN', '...']);
    const body = await request.json();
    
    // Validate
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.errors[0].message);
    }
    
    // Create with audit log
    const result = await prisma.$transaction(async (tx) => {
      const record = await tx.model.create({ data: parsed.data });
      await tx.auditLog.create({
        data: {
          userId: user.id,
          action: 'CREATE',
          entity: 'model_name',
          entityId: record.id,
          newValue: parsed.data,
        },
      });
      return record;
    });
    
    return apiSuccess(result, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
```

---

# SECTION 5: PAGE COMPONENT PATTERN

EVERY page MUST follow this pattern:

```typescript
// src/app/(dashboard)/[module]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useCurrentProject } from '@/hooks/use-current-project';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable } from '@/components/shared/data-table';
import { EmptyState } from '@/components/shared/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { columns } from '@/components/[module]/columns'; // Column definitions
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import Link from 'next/link';

export default function ModulePage() {
  const { currentProject } = useCurrentProject();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 0 });
  
  useEffect(() => {
    if (!currentProject) return;
    fetchData();
  }, [currentProject, pagination.page]);
  
  async function fetchData() {
    setLoading(true);
    try {
      const res = await fetch(`/api/[module]?projectId=${currentProject.id}&page=${pagination.page}`);
      const json = await res.json();
      setData(json.data);
      setPagination(json.pagination);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }
  
  if (loading) {
    return (
      <div className="space-y-4 p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }
  
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Module Name"
        description="Module description"
        action={
          <Button asChild>
            <Link href="/module/new"><Plus className="h-4 w-4 mr-2" /> Add New</Link>
          </Button>
        }
      />
      
      {data.length === 0 ? (
        <EmptyState message="No records found" />
      ) : (
        <DataTable columns={columns} data={data} pagination={pagination} />
      )}
    </div>
  );
}
```

---

# SECTION 6: SHARED COMPONENTS (implement ALL)

### `src/components/shared/data-table.tsx`
Full @tanstack/react-table wrapper with: column sorting, column visibility toggle, global search, pagination (20/page), row selection, loading skeleton state. On mobile (< 768px), render as card list instead of table.

### `src/components/shared/stat-card.tsx`
Metric card: muted 13px label, 24px bold value, optional trend indicator (+12% green, -5% red), optional description.

### `src/components/shared/status-badge.tsx`
```typescript
const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  AVAILABLE: { bg: 'bg-green-100', text: 'text-green-800' },
  BOOKED: { bg: 'bg-blue-100', text: 'text-blue-800' },
  SOLD: { bg: 'bg-purple-100', text: 'text-purple-800' },
  BLOCKED: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
  CANCELLED: { bg: 'bg-red-100', text: 'text-red-800' },
  // ... all statuses
};
```

### `src/components/shared/money-display.tsx`
Renders paise as formatted INR. Props: `amount: bigint | number, size?: 'sm' | 'md' | 'lg'`

### `src/components/shared/phone-input.tsx`
Auto-prepends +91, validates 10 digits, formats display as "+91 98765 43210"

### `src/components/shared/file-upload.tsx`
Drag-drop zone, uploads to Supabase Storage bucket, returns URL. Props: `bucket: string, onUpload: (url: string) => void, accept?: string`

### `src/components/shared/page-header.tsx`
Title (h1), description (p muted), action slot (button). Breadcrumb auto-generated from path.

### `src/components/shared/confirm-dialog.tsx`
shadcn AlertDialog wrapper. Props: `title, description, onConfirm, destructive?: boolean`

---

# SECTION 7: SIDEBAR (critical — project-type-aware)

### `src/components/layout/sidebar.tsx`

The sidebar MUST dynamically show/hide sections based on `currentProject.type` AND `currentProject.status`:

```typescript
const SIDEBAR_CONFIG = {
  RESIDENTIAL: {
    ONGOING: ['dashboard', 'legal', 'design', 'construction', 'procurement', 'store', 'sales', 'finance', 'hr', 'settings'],
    COMPLETED: ['dashboard', 'community', 'billing', 'facilities', 'guard', 'utilities', 'hr', 'settings'],
    // Under construction but some units occupied
    MIXED: ['dashboard', 'construction', 'sales', 'community', 'billing', 'facilities', 'guard', 'procurement', 'finance', 'hr', 'settings'],
  },
  COMMERCIAL: {
    ONGOING: ['dashboard', 'legal', 'design', 'construction', 'procurement', 'store', 'leasing', 'finance', 'hr', 'settings'],
    COMPLETED: ['dashboard', 'leasing', 'facilities', 'guard', 'utilities', 'hr', 'settings'],
  },
};
```

Each section has sub-items with icons from lucide-react. Sidebar is collapsible (icon-only mode). On mobile, becomes a bottom tab bar with 5 tabs.

### `src/components/layout/topbar.tsx`

- Left: PropFlo logo (or org logo if white-labeled)
- Center: Project selector dropdown (shadcn Select with project name + type badge)
- Right: Search (Command+K), Notification bell with unread count badge, User avatar with dropdown (profile, settings, logout)

---

# SECTION 8: SEED DATA (prisma/seed.ts)

Create ALL of this data in the seed script:

**Organization:** Sita Shelters Pvt. Ltd., GSTIN: 36AABCS1234A1Z5, PAN: AABCS1234A

**6 Projects** with all real data from Section 1 of this document.

**Users (25):**
```
Super Admin: Rajesh Sharma (rajesh@sitashelters.com, SUPER_ADMIN)
Org Admin: Priya Reddy (priya@sitashelters.com, ORG_ADMIN)
PM Exotica: Venkat Rao (venkat@sitashelters.com, PROJECT_MANAGER)
PM City One: Anand Kumar (anand@sitashelters.com, PROJECT_MANAGER)
Sales Head: Srinivas Rao (srinivas@sitashelters.com, SALES_HEAD)
Sales Exec 1: Ravi Teja (ravi@sitashelters.com, SALES_EXEC)
Sales Exec 2: Mounika Devi (mounika@sitashelters.com, SALES_EXEC)
Sales Exec 3: Kiran Kumar (kiran@sitashelters.com, SALES_EXEC)
Site Engineer 1: Naresh Reddy (naresh@sitashelters.com, SITE_ENGINEER)
Site Engineer 2: Suresh Babu (suresh@sitashelters.com, SITE_ENGINEER)
Finance Manager: Lakshmi Prasad (lakshmi@sitashelters.com, FINANCE_MANAGER)
Finance Exec: Deepika Rani (deepika@sitashelters.com, FINANCE_EXEC)
Community Mgr: Padma Rao (padma@sitashelters.com, COMMUNITY_MANAGER)
Facility Mgr: Ramesh Goud (rameshg@sitashelters.com, FACILITY_MANAGER)
Store Manager: Mahesh Kumar (mahesh@sitashelters.com, STORE_MANAGER)
Technician 1: Ganesh (ganesh@sitashelters.com, TECHNICIAN)
Technician 2: Sunil (sunil@sitashelters.com, TECHNICIAN)
Guard 1: Raju (raju@sitashelters.com, SECURITY_GUARD)
Guard 2: Yellaiah (yellaiah@sitashelters.com, SECURITY_GUARD)
Guard 3: Mallesh (mallesh@sitashelters.com, SECURITY_GUARD)
+ 5 Resident users for Sita Sarovar
```

**Sita Exotica Units (330):**
- Tower Celosia: 110 units (2BHK 1290sqft + 3BHK 1880sqft)
- Tower Astrantia: 110 units (3BHK 2095sqft)
- Tower Dahlia: 110 units (3BHK 2020sqft)
- Floor premium: ₹50/sqft/floor = 5000 paise/sqft
- East/West premium: ₹100/sqft = 10000 paise/sqft

**Demo Booking (from document):**
Mr. Ramesh Kumar, A-504, 3BHK, 1850sqft, ₹6500/sqft
Cost sheet: Base ₹1,20,25,000 + Parking ₹3,00,000 + Club ₹1,50,000 + Maint Dep ₹75,000 + GST 5% = ₹1,31,51,250
Payment Plan: CLP (Booking 10%, Agreement 10%, Foundation 10%, Slab 20%, Brickwork 15%, Plastering 15%, Possession 20%)

**Construction Tasks (from document):**
- Task: "4th Floor Slab", Site Engineer 1, 10 days
  - Sub: "Shuttering", Contractor, 2 days
  - Sub: "Centering", Contractor, 5 days
  - Sub: "RMC Casting & Curing", Contractor, 3 days
- Task: "5th Floor Slab", Site Engineer 1, starts after 4th

**Inventory (from document):**
Cement 150 bags, Steel 1 ton, Sand 8m³, Aggregate 10m³

**Vendors (from document):**
UltraTech Dealer, Ramco Dealer (cement), JSW, Sarwotham, Kalinga (steel), 2 sand suppliers, 2 quarry suppliers

**Payment Plans:**
1. Construction Linked: Booking 10%, Agreement 10%, Foundation 10%, Slab 20%, Brickwork 15%, Plastering 15%, Possession 20%
2. 50:50 Plan: Booking 10%, Agreement 20%, Slab 20%, Possession 50%

**Plus:** 50 leads, 30 site visits, 20 bookings, 10 tenants, 8 leases, 120 residents, 200 visitor entries, 20 daily help, 15 amenities, 45 assets, 60 helpdesk tickets, 10 notices, 3 polls, 5 events, 6 months maintenance bills, 10 POs, 20 vendor invoices, 30 DPR entries, 10 patrol checkpoints, 50 patrol logs

---

# SECTION 9: CRITICAL RULES (non-negotiable)

1. **ALL money in paise** — BigInt in Prisma, never Float. ₹1,31,51,250 = 13151250000n
2. **ALL dates UTC in DB**, displayed in IST using date-fns
3. **ALL phones +91XXXXXXXXXX** — validate 10 digits after +91
4. **ALL API routes**: try/catch, auth check, role check, zod validation, audit log on mutations
5. **ALL pages**: loading skeleton, error boundary, empty state
6. **ALL tables**: @tanstack/react-table with sort, filter, paginate (20/page), column visibility
7. **ALL forms**: react-hook-form + zod, inline errors, required indicators
8. **Sidebar adapts** to project type + status (Section 7)
9. **Mobile responsive** — tables → cards below 768px
10. **TypeScript strict** — no `any`, no `as`, no @ts-ignore
11. **shadcn/ui only** — no Material UI, no Ant Design, no Chakra
12. **Indian formatting**: ₹XX,XX,XXX, dd MMM yyyy, +91
13. **Soft delete** — isActive flag, never DELETE from DB
14. **Audit trail** — every CREATE, UPDATE, DELETE logged with userId, old/new values
15. **Sequential numbers** — BK-2026-0001, HD-2026-0001, PO-2026-0001 (auto-generated)
16. **GST**: 5% residential, 18% commercial, on every invoice
17. **TDS**: 10% rent, 2% contractor, track deducted amounts
18. **RERA escrow**: 70% of residential collections
19. **Financial year**: April–March
20. **SLA**: URGENT=2hr, HIGH=4hr, MEDIUM=24hr, LOW=48hr — auto-calculate slaDueAt

---

# SECTION 10: UI/UX DESIGN — MAKE IT FASCINATING

The UI must feel like a premium enterprise product — think **Linear meets Stripe Dashboard meets Notion**. Clean, fast, beautiful. NOT generic Bootstrap. NOT boring admin template. This is software that real estate MDs and sales heads will use daily — it must feel as premium as the properties they sell.

### Design Philosophy
- **Clean & minimal** — generous whitespace, no visual clutter, no unnecessary borders
- **Information-dense but readable** — show lots of data without overwhelming
- **Micro-interactions** — hover effects, smooth transitions, subtle animations that make it feel alive
- **Dark mode** — full dark mode support using Tailwind's `dark:` classes and shadcn theme
- **Consistent** — every page follows the same visual rhythm and spacing

### Color System (Tailwind + shadcn)

**Brand Colors:**
```css
--brand-primary: #1e40af;     /* Deep blue — headers, primary buttons, active nav */
--brand-primary-light: #3b82f6; /* Lighter blue — links, hover states */
--brand-accent: #f59e0b;      /* Amber gold — highlights, badges, premium feel */
```

**Semantic Colors for Status:**
```
Available:    bg-emerald-50 text-emerald-700 border-emerald-200
Booked:       bg-blue-50 text-blue-700 border-blue-200
Sold:         bg-purple-50 text-purple-700 border-purple-200
Blocked:      bg-amber-50 text-amber-700 border-amber-200
Leased:       bg-cyan-50 text-cyan-700 border-cyan-200
Occupied:     bg-indigo-50 text-indigo-700 border-indigo-200
Cancelled:    bg-red-50 text-red-700 border-red-200
Overdue:      bg-red-50 text-red-700 border-red-200
Paid:         bg-emerald-50 text-emerald-700 border-emerald-200
Pending:      bg-yellow-50 text-yellow-700 border-yellow-200
Draft:        bg-gray-50 text-gray-600 border-gray-200
Active:       bg-green-50 text-green-700 border-green-200
Expired:      bg-orange-50 text-orange-700 border-orange-200
Urgent:       bg-red-100 text-red-800 border-red-300
High:         bg-orange-50 text-orange-700 border-orange-200
Medium:       bg-blue-50 text-blue-700 border-blue-200
Low:          bg-gray-50 text-gray-600 border-gray-200
```

### Sidebar Design
- Width: 260px expanded, 64px collapsed (icon-only)
- Background: white (light mode), zinc-900 (dark mode)
- Active item: blue-50 background with blue-600 left border accent (3px)
- Hover: gray-50 background
- Section headers: uppercase, 11px, text-gray-400, letter-spacing 0.5px
- Icons: 20px lucide icons, text-gray-500, active = text-blue-600
- Collapse toggle: bottom of sidebar, animated chevron
- Project badge in sidebar header: shows project name + type pill (RESIDENTIAL blue, COMMERCIAL purple)
- Smooth transition: width animates over 200ms ease-in-out

### Topbar Design
- Height: 56px, sticky
- Background: white with subtle bottom border (gray-200)
- Project selector: shadcn Select with project name + colored dot (green=active, gray=upcoming)
- Search: Command+K shortcut, opens shadcn Command palette (search across leads, units, tickets, residents)
- Notifications: bell icon with red dot for unread count, dropdown shows latest 5, "View all" link
- User avatar: 32px circle with initials, dropdown with role badge, profile link, dark mode toggle, logout
- Breadcrumbs: auto-generated from route, subtle gray text with "/" separators

### Dashboard Design (THE FIRST THING USERS SEE — must be impressive)

**Layout:** 
```
Row 1: 4 stat cards (animated count-up numbers on load)
Row 2: 2 charts side by side (left = bar chart 60% width, right = donut 40% width)
Row 3: 2 panels (left = recent activity feed, right = upcoming tasks/alerts)
```

**Stat Cards:**
- Subtle gradient on left border (blue → purple for sales, green for finance, amber for construction)
- Large number with animated count-up (0 → 1,247 over 800ms)
- Trend indicator: green up-arrow +12% or red down-arrow -5% vs last month
- Sparkline mini-chart in bottom-right corner (7-day trend, 40px height, no labels)
- Hover: slight scale(1.02) transform

**Charts (Recharts):**
- Rounded bar corners (radius: [4, 4, 0, 0])
- Custom tooltip with white card, shadow, formatted values
- Animated on mount (animationDuration={800})
- Responsive container
- Color palette: #3b82f6 (blue), #8b5cf6 (purple), #10b981 (emerald), #f59e0b (amber), #ef4444 (red)
- Grid lines: very subtle gray-100 dashed

**Activity Feed:**
- Timeline with connected dots on left edge
- Each entry: avatar circle + action text + relative time ("2h ago")
- Color-coded by type: blue dot = sale, green = payment, orange = ticket, purple = booking
- Hover: background slides to gray-50

### Unit Inventory Grid (THE STAR FEATURE — most visually impressive page)

**Interactive floor-plan view:**
```
Tower selector tabs at top: [Tower A] [Tower B] [Tower C]

Floor labels on left:
  10F  [501] [502] [503] [504] [505] [506] [507] [508] [509] [510]
   9F  [501] [502] [503] [504] [505] [506] [507] [508] [509] [510]
   8F  ... 
   ...
   GF  [001] [002] [003] [004] [005] [006] [007] [008] [009] [010]
```

Each unit is a **colored cell** (40x40px minimum):
- Emerald: Available (clickable → opens unit detail sheet)
- Blue: Booked
- Purple: Sold
- Amber: Blocked (with lock icon)
- Gray: Not for sale
- Hover: darker shade + tooltip showing "A-504 | 3BHK | 1850sqft | ₹1.31 Cr"
- Click: opens side sheet with full unit details, price breakdown, booking button

**Legend bar** below the grid with colored dots + labels + counts: "Available (245) | Booked (35) | Sold (42) | Blocked (8)"

**Filters bar** above grid: BHK dropdown, Facing dropdown, Price range slider, Status toggle

### Data Tables (every list page)

- Clean header row: gray-50 background, 13px uppercase text, sticky on scroll
- Row hover: gray-50 background transition
- Alternating row colors: OFF (clean white rows, no zebra striping — it looks dated)
- Cell padding: 12px vertical, 16px horizontal
- Status columns use StatusBadge component (colored pill: bg-blue-50 text-blue-700 rounded-full px-2.5 py-0.5 text-xs font-medium)
- Money columns right-aligned, formatted as ₹XX,XX,XXX
- Date columns: "25 Mar 2026" format
- Phone columns: "+91 98765 43210" with click-to-call on mobile
- Action column: three-dot menu (shadcn DropdownMenu) with View, Edit, Delete options
- Pagination: "Showing 1-20 of 247" with page buttons
- Search: debounced 300ms, searches across name/phone/email
- Column visibility: gear icon opens popover with checkbox per column
- Sort indicators: chevron up/down on sortable column headers
- Empty state: centered illustration + "No leads found" + "Create your first lead" button
- Loading: 5 skeleton rows with pulse animation

### Form Design

- Full-width on mobile, max-width 640px on desktop (centered)
- Label above input (never floating labels — they're inaccessible)
- Required indicator: red asterisk after label
- Input height: 40px
- Error state: red border + red error text below input (from zod validation)
- Success toast on submit (shadcn Sonner: green checkmark + "Lead created successfully")
- Button: full width on mobile, right-aligned on desktop
- Primary button: bg-blue-600 text-white hover:bg-blue-700 h-10 px-6 rounded-lg
- Secondary button: border border-gray-300 text-gray-700 hover:bg-gray-50
- Destructive button: bg-red-600 text-white (for delete/cancel actions)
- Form sections separated by thin gray border + section heading
- Multi-step forms (booking wizard): step indicator bar at top with numbered circles connected by line

### Booking Wizard (multi-step — must feel premium)

```
Step indicator:  (1)-----(2)-----(3)-----(4)-----(5)
                Select  Customer  Cost    Payment  Confirm
                Unit    KYC      Sheet   Plan     & Pay
```

- Active step: blue filled circle with white number
- Completed step: green filled circle with white checkmark
- Upcoming step: gray outlined circle with gray number
- Connecting line: blue for completed, gray for upcoming
- Each step slides in from right with 300ms transition
- Back button on left, Next/Submit on right
- Step 1: Unit grid selector (click to select, selected = blue ring)
- Step 2: Customer form with PAN/Aadhaar validation inline
- Step 3: Auto-generated cost sheet in a card (like an invoice preview)
- Step 4: Payment plan selector (radio cards with milestone preview)
- Step 5: Summary card + Razorpay button (branded, full width)

### Helpdesk Ticket Detail (must feel like Zendesk)

```
Left panel (65%):              Right panel (35%):
┌─────────────────────┐        ┌──────────────────┐
│ Subject              │        │ Status: [Open ▾]  │
│ Category badge       │        │ Priority: [High ▾]│
│ Description          │        │ Assigned: [Select]│
│                      │        │ SLA Due: 2h 15m   │
│ ─── Comments ───     │        │ Category: Plumbing│
│ [Avatar] Name  2h ago│        │ Unit: A-504       │
│ Comment text...      │        │ Resident: Ramesh  │
│                      │        │ Cost: ₹1,250      │
│ [Avatar] Name  1h ago│        │ Rating: ★★★★☆     │
│ Internal note (gray) │        │                   │
│                      │        │ ─── Timeline ──── │
│ ┌──────────────────┐ │        │ Created  10:30 AM │
│ │ Add comment...   │ │        │ Assigned 10:45 AM │
│ │         [Send]   │ │        │ Started  11:00 AM │
│ └──────────────────┘ │        │                   │
└─────────────────────┘        └──────────────────┘
```

- Internal comments: gray-50 background with "Internal" badge
- SLA countdown: green if within time, amber if <25% left, red if breached with pulse animation
- Photo attachments: grid of thumbnails, click to expand
- Status changes: inline in comment thread ("Status changed to In Progress by Ganesh")

### Animations & Micro-interactions

Use Tailwind transitions + CSS animations ONLY (no Framer Motion to keep bundle small):

```css
/* Page transition */
.page-enter { animation: fadeSlideIn 300ms ease-out; }
@keyframes fadeSlideIn { from { opacity: 0; transform: translateY(8px); } }

/* Stat card count-up */ 
Use a simple JS counter: increment from 0 to target over 800ms using requestAnimationFrame

/* Sidebar collapse */
transition: width 200ms ease-in-out;

/* Card hover */
transition: transform 150ms ease, box-shadow 150ms ease;
&:hover { transform: translateY(-1px); box-shadow: 0 2px 8px rgba(0,0,0,0.04); }

/* Button press */
&:active { transform: scale(0.98); }

/* Skeleton loading pulse */
Use shadcn Skeleton component (built-in pulse animation)

/* Toast notification */
Use shadcn Sonner — slides in from top-right with 300ms animation

/* Status badge */
For URGENT: add subtle pulse animation ring (like Tailwind's animate-ping but slower)
```

### Empty States (make them friendly, not boring)

Each module has a unique empty state:
- **No leads:** Illustration of a person with a telescope + "No leads yet" + "Start by adding your first lead" + blue "Add Lead" button
- **No bookings:** Illustration of a handshake + "No bookings yet" + "Create a booking when a lead is ready"
- **No tickets:** Illustration of a toolbox + "All clear!" + "No open tickets" (positive message when empty is good)
- **No visitors:** Illustration of a gate + "No visitors today" + "Pre-approve a visitor"

Use simple SVG illustrations (4-5 shapes max, 2 colors, 120x120px). Or use lucide icons at 48px in a colored circle as a simpler alternative.

### Loading States

- **Page load:** Full-page skeleton matching the page layout (header skeleton + card skeletons + table row skeletons)
- **Button loading:** Spinner icon replaces button text, button disabled
- **Table refresh:** Subtle opacity reduction (opacity-50) + spinner overlay
- **Infinite scroll:** 3 skeleton cards at bottom while loading more
- **Never show blank white page** — always show skeleton immediately

### Dark Mode

- Toggle in user dropdown menu (Sun/Moon icon)
- Store preference in localStorage
- Use Tailwind `dark:` prefix throughout
- Dark backgrounds: zinc-900 (main), zinc-800 (cards), zinc-950 (sidebar)
- Dark text: zinc-100 (primary), zinc-400 (secondary)
- Dark borders: zinc-700
- Charts: adjust colors for dark backgrounds (lighter shades)
- Status badges: darker backgrounds with lighter text in dark mode

### Typography Scale

```
Page title:       text-2xl font-semibold tracking-tight (24px)
Section heading:  text-lg font-medium (18px)
Card title:       text-base font-medium (16px)
Body text:        text-sm text-gray-600 (14px)
Small/muted:      text-xs text-gray-400 (12px)
Stat number:      text-3xl font-bold tabular-nums (30px)
Badge text:       text-xs font-medium (12px)
Table header:     text-xs font-medium uppercase tracking-wider text-gray-500 (12px)
Table cell:       text-sm (14px)
Button:           text-sm font-medium (14px)
```

### Responsive Breakpoints

```
Mobile:   < 768px  — single column, bottom tab nav, card lists, full-screen sheets
Tablet:   768-1024px — collapsible sidebar, 2-column grids, smaller charts
Desktop:  1024-1440px — full sidebar, 3-4 column grids, side panels
Wide:     > 1440px — max-width 1440px container, centered, generous padding
```

### Reference Apps (study these for design inspiration):
- **Linear** (linear.app) — sidebar, keyboard shortcuts, clean lists
- **Stripe Dashboard** — stat cards, charts, data tables
- **Notion** — clean typography, command palette, smooth transitions
- **Vercel Dashboard** — activity feed, deployment status, minimal design
- **Figma** — context menus, tooltip system, selection states

---

# SECTION 11: PWA MOBILE APP (installable on Android/iOS)

### PWA Configuration

**`next.config.ts`** — Add next-pwa:
```typescript
import withPWA from 'next-pwa';

const config = withPWA({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development',
})({
  // ... rest of next config
});
export default config;
```

**`public/manifest.json`:**
```json
{
  "name": "PropFlo - Real Estate Operations",
  "short_name": "PropFlo",
  "description": "Enterprise real estate management by Sita Shelters",
  "start_url": "/dashboard",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#1e40af",
  "orientation": "portrait-primary",
  "icons": [
    { "src": "/icons/icon-72.png", "sizes": "72x72", "type": "image/png" },
    { "src": "/icons/icon-96.png", "sizes": "96x96", "type": "image/png" },
    { "src": "/icons/icon-128.png", "sizes": "128x128", "type": "image/png" },
    { "src": "/icons/icon-144.png", "sizes": "144x144", "type": "image/png" },
    { "src": "/icons/icon-152.png", "sizes": "152x152", "type": "image/png" },
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-384.png", "sizes": "384x384", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable" }
  ],
  "categories": ["business", "productivity"],
  "screenshots": [],
  "shortcuts": [
    { "name": "Dashboard", "url": "/dashboard", "icons": [{ "src": "/icons/icon-96.png", "sizes": "96x96" }] },
    { "name": "Visitors", "url": "/community/visitors", "icons": [{ "src": "/icons/icon-96.png", "sizes": "96x96" }] },
    { "name": "Helpdesk", "url": "/facilities/helpdesk", "icons": [{ "src": "/icons/icon-96.png", "sizes": "96x96" }] }
  ]
}
```

**Add to `src/app/layout.tsx` `<head>`:**
```html
<link rel="manifest" href="/manifest.json" />
<meta name="theme-color" content="#1e40af" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="default" />
<meta name="apple-mobile-web-app-title" content="PropFlo" />
<link rel="apple-touch-icon" href="/icons/icon-192.png" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
```

### Mobile-Specific UI Rules

**Bottom Navigation Bar** (`src/components/layout/mobile-nav.tsx`):
On screens < 768px, hide the sidebar completely and show a fixed bottom tab bar with 5 tabs. The tabs change based on user role:

```
Admin/Manager roles:
  🏠 Home | 📊 Sales/Leasing | 👥 Community | 🔧 Helpdesk | ☰ More

Security Guard role:
  🚪 Gate | 🔄 Patrol | 🚨 Incidents | 📋 Staff | ☰ More

Technician role:
  📋 My Tickets | ✅ Resolved | 📸 Update | 👤 Profile | ☰ More

Resident/Tenant role:
  🏠 Home | 🚪 Visitors | 🔔 Notices | 🎫 Helpdesk | ☰ More
```

**"More" tab** opens a full-screen menu with all remaining navigation items.

**Mobile Layout Rules:**
1. Tables → card lists below 768px (each row becomes a stacked card)
2. Forms → single column, full width inputs
3. Dialogs → full screen sheets (slide up from bottom) instead of centered modals
4. Charts → single column, horizontally scrollable if needed
5. Stat cards → 2-column grid on mobile, 4-column on desktop
6. Sidebar → completely hidden on mobile, replaced by bottom tab bar
7. Topbar → simplified: logo + notification bell + hamburger menu (no project selector text, just icon)
8. Project selector → accessible from hamburger menu on mobile
9. Touch targets → minimum 44x44px for all tappable elements
10. Pull-to-refresh on list pages
11. Swipe actions on cards (swipe left to delete/archive, right to approve)

**Mobile-Optimized Pages (role-specific views):**

**Security Guard Mobile View** (`/guard/patrol`):
- Large "Scan Checkpoint" button (uses camera for QR)
- Current patrol route with checkpoints as a checklist
- Big "SOS" emergency button (red, always visible)
- Visitor approval queue (approve/reject with one tap)
- Incident report form with camera access

**Technician Mobile View** (`/facilities/helpdesk`):
- Assigned tickets only, sorted by SLA urgency
- Each ticket card shows: ticket#, location, priority badge, SLA countdown timer
- "Start Work" / "Complete" buttons directly on card
- Camera button to add before/after photos
- Add comment with voice-to-text (browser speech API)

**Resident Mobile View** (`/community/visitors`):
- Pre-approve visitor form (name, phone, purpose, expected time)
- Incoming visitor notification with approve/reject
- Quick actions: "Expecting Delivery", "Expecting Guest", "Expecting Cab"
- View active visitors at my flat
- Recent visitor history

**Offline Capability:**
- Service worker caches: dashboard page, navigation, user profile
- Offline indicator banner: "You're offline. Changes will sync when connected."
- Visitor approval queue works offline — syncs when back online
- Guard patrol scans queue offline — syncs when back online

### Install Prompt

Show a custom "Add to Home Screen" banner on first 3 visits for mobile users who haven't installed:
```
📱 Install PropFlo for faster access
[Install] [Not now]
```

Use the `beforeinstallprompt` event to trigger native install dialog.

---

# SECTION 12: FUTURE-READY (Capacitor for Play Store — do NOT build now, just prepare)

Structure the codebase so that adding Capacitor later requires ZERO rewrites:

1. All camera usage through a `useCamera()` hook that uses browser API now but can swap to Capacitor Camera plugin later
2. All GPS through a `useLocation()` hook — browser geolocation API now, Capacitor Geolocation later
3. All push notifications through a `useNotifications()` hook — browser Notification API now, Capacitor Push later
4. All file uploads through `useFileUpload()` hook — browser File API now, Capacitor Filesystem later
5. Keep all business logic in `/lib` and `/utils` — not in components. Components only handle UI.

This means when we add Capacitor in Phase 2, we swap 4 hook implementations and run `npx cap add android && npx cap add ios`. The rest of the app works as-is.

---

Build the COMPLETE application. Every model, every API route, every page, every component, every utility function, every seed record. This is production code for Sita Shelters Pvt. Ltd. — a real company managing ₹500+ crore in real estate assets.

The app must work beautifully on:
- Desktop (1920x1080) — full sidebar, data tables, charts
- Tablet (768x1024) — collapsible sidebar, responsive grids
- Mobile (375x812) — bottom tab bar, card lists, full-screen forms

Ship-ready in 2-3 cycles. Production-grade. Enterprise-quality.
