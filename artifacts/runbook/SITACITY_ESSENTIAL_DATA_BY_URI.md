# SitaCity Mall - Essential Data by URI

This checklist defines the minimum essential demo data required for each screen/URI in Neev for the `SitaCity Mall` project.

- Project profile: `COMMERCIAL` mall operations
- Total URIs covered: 63

## Global Data Baseline (must exist before module walkthrough)

- One organization and one active project named `SitaCity Mall`.
- At least 25 units with mixed statuses and category variety.
- Core users created for sales, finance, facility, security, procurement, HR, and admin.
- At least 3 months of historical transactions/events for trend charts.
- All money values stored in paise; timestamps in UTC (rendered IST in UI).

## Platform

### 1. Login
- URI: `/login`
- At least 3 working demo personas: Org Admin, Finance Manager, Facility Manager.
- Known resettable passwords for live demo continuity.
- Role-scoped access verified for each persona.
- Optional: test account with limited permissions for security demo.

### 2. Dashboard
- URI: `/dashboard`
- Urgency cards populated: at least 1 CRITICAL, 1 WARNING, 1 INFO item.
- Action cards populated: follow-ups due, overdue amount, conversion rate, SLA-breached.
- Recent activity feed with 8-10 items across modules.
- Sales + finance aggregates non-zero for current month.

### 3. API Docs
- URI: `/api-docs`
- Users and role assignments aligned to demo personas.
- Audit entries from the past 7 days covering key modules.
- Organization metadata complete (name, tax IDs, contacts).
- Admin/license settings with realistic plan/limit values.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

## CRM - Sales

### 4. Units
- URI: `/sales/units`
- Units inventory with status distribution: AVAILABLE, BOOKED, BLOCKED, LEASED/SOLD.
- Leads with source diversity and lifecycle stages from NEW to CONVERTED.
- At least 3 bookings with milestone/payment linkage.
- Assigned users for leads/bookings to validate role workflows.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 5. Leads
- URI: `/sales/leads`
- Units inventory with status distribution: AVAILABLE, BOOKED, BLOCKED, LEASED/SOLD.
- Leads with source diversity and lifecycle stages from NEW to CONVERTED.
- At least 3 bookings with milestone/payment linkage.
- Assigned users for leads/bookings to validate role workflows.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 6. Bookings
- URI: `/sales/bookings`
- Units inventory with status distribution: AVAILABLE, BOOKED, BLOCKED, LEASED/SOLD.
- Leads with source diversity and lifecycle stages from NEW to CONVERTED.
- At least 3 bookings with milestone/payment linkage.
- Assigned users for leads/bookings to validate role workflows.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 7. Channel Partners
- URI: `/sales/channel-partners`
- Units inventory with status distribution: AVAILABLE, BOOKED, BLOCKED, LEASED/SOLD.
- Leads with source diversity and lifecycle stages from NEW to CONVERTED.
- At least 3 bookings with milestone/payment linkage.
- Assigned users for leads/bookings to validate role workflows.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

## CRM - Leasing

### 8. Tenants
- URI: `/leasing/tenants`
- Tenants with company details (GSTIN/contact/category) and active lease linkage.
- Leases with start/end dates, escalation %, and mixed statuses (ACTIVE/RENEWED/EXPIRED).
- Invoices across at least 3 months with PAID/PARTIAL/OVERDUE distribution.
- Occupancy metrics non-zero (occupied + vacant units).
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 9. Leases
- URI: `/leasing/leases`
- Tenants with company details (GSTIN/contact/category) and active lease linkage.
- Leases with start/end dates, escalation %, and mixed statuses (ACTIVE/RENEWED/EXPIRED).
- Invoices across at least 3 months with PAID/PARTIAL/OVERDUE distribution.
- Occupancy metrics non-zero (occupied + vacant units).
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 10. Invoices
- URI: `/leasing/invoices`
- Tenants with company details (GSTIN/contact/category) and active lease linkage.
- Leases with start/end dates, escalation %, and mixed statuses (ACTIVE/RENEWED/EXPIRED).
- Invoices across at least 3 months with PAID/PARTIAL/OVERDUE distribution.
- Occupancy metrics non-zero (occupied + vacant units).
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 11. Occupancy
- URI: `/leasing/occupancy`
- Tenants with company details (GSTIN/contact/category) and active lease linkage.
- Leases with start/end dates, escalation %, and mixed statuses (ACTIVE/RENEWED/EXPIRED).
- Invoices across at least 3 months with PAID/PARTIAL/OVERDUE distribution.
- Occupancy metrics non-zero (occupied + vacant units).
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

## CRM - Community

### 12. Residents
- URI: `/community/residents`
- Residents/occupants mapped to units with active/inactive records.
- Visitors with check-in/check-out timestamps and type distribution.
- Notices/events with priorities/types and active date windows.
- Discussion/chat/broadcast items with recent timestamps.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 13. Visitors
- URI: `/community/visitors`
- Residents/occupants mapped to units with active/inactive records.
- Visitors with check-in/check-out timestamps and type distribution.
- Notices/events with priorities/types and active date windows.
- Discussion/chat/broadcast items with recent timestamps.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 14. Notices
- URI: `/community/notices`
- Residents/occupants mapped to units with active/inactive records.
- Visitors with check-in/check-out timestamps and type distribution.
- Notices/events with priorities/types and active date windows.
- Discussion/chat/broadcast items with recent timestamps.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 15. Events
- URI: `/community/events`
- Residents/occupants mapped to units with active/inactive records.
- Visitors with check-in/check-out timestamps and type distribution.
- Notices/events with priorities/types and active date windows.
- Discussion/chat/broadcast items with recent timestamps.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

## ERP - Legal

### 16. Land Parcels
- URI: `/legal/land-parcels`
- Land parcels with survey/extent/ownership fields.
- Approvals with authority/status/expiry dates and at least one pending item.
- Documents tagged by entity (project/vendor/booking) with upload timestamps.
- Compliance records with due dates and alertable upcoming expiries.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 17. Approvals
- URI: `/legal/approvals`
- Land parcels with survey/extent/ownership fields.
- Approvals with authority/status/expiry dates and at least one pending item.
- Documents tagged by entity (project/vendor/booking) with upload timestamps.
- Compliance records with due dates and alertable upcoming expiries.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 18. Documents
- URI: `/legal/documents`
- Land parcels with survey/extent/ownership fields.
- Approvals with authority/status/expiry dates and at least one pending item.
- Documents tagged by entity (project/vendor/booking) with upload timestamps.
- Compliance records with due dates and alertable upcoming expiries.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 19. Compliance
- URI: `/legal/compliance`
- Land parcels with survey/extent/ownership fields.
- Approvals with authority/status/expiry dates and at least one pending item.
- Documents tagged by entity (project/vendor/booking) with upload timestamps.
- Compliance records with due dates and alertable upcoming expiries.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

## ERP - Design

### 20. Hierarchy
- URI: `/design/hierarchy`
- Hierarchy nodes for project -> zone/tower -> floor -> unit.
- Drawings with version metadata and approval/status markers.
- BOQ lines with quantity, rate, and totals.
- Area statements with carpet/super built-up breakup where applicable.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 21. Drawings
- URI: `/design/drawings`
- Hierarchy nodes for project -> zone/tower -> floor -> unit.
- Drawings with version metadata and approval/status markers.
- BOQ lines with quantity, rate, and totals.
- Area statements with carpet/super built-up breakup where applicable.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 22. BOQ
- URI: `/design/boq`
- Hierarchy nodes for project -> zone/tower -> floor -> unit.
- Drawings with version metadata and approval/status markers.
- BOQ lines with quantity, rate, and totals.
- Area statements with carpet/super built-up breakup where applicable.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 23. Areas
- URI: `/design/areas`
- Hierarchy nodes for project -> zone/tower -> floor -> unit.
- Drawings with version metadata and approval/status markers.
- BOQ lines with quantity, rate, and totals.
- Area statements with carpet/super built-up breakup where applicable.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

## ERP - Construction

### 24. Tasks
- URI: `/construction/tasks`
- Tasks with planned vs actual dates and % completion.
- DPR entries for last 7-15 days with manpower/progress notes.
- RA bills linked to contractors and approval state.
- Quality/safety records with findings and action status.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 25. DPR
- URI: `/construction/dpr`
- Tasks with planned vs actual dates and % completion.
- DPR entries for last 7-15 days with manpower/progress notes.
- RA bills linked to contractors and approval state.
- Quality/safety records with findings and action status.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 26. RA Bills
- URI: `/construction/ra-bills`
- Tasks with planned vs actual dates and % completion.
- DPR entries for last 7-15 days with manpower/progress notes.
- RA bills linked to contractors and approval state.
- Quality/safety records with findings and action status.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 27. Quality
- URI: `/construction/quality`
- Tasks with planned vs actual dates and % completion.
- DPR entries for last 7-15 days with manpower/progress notes.
- RA bills linked to contractors and approval state.
- Quality/safety records with findings and action status.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 28. Safety
- URI: `/construction/safety`
- Tasks with planned vs actual dates and % completion.
- DPR entries for last 7-15 days with manpower/progress notes.
- RA bills linked to contractors and approval state.
- Quality/safety records with findings and action status.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

## ERP - Procurement

### 29. Vendors
- URI: `/procurement/vendors`
- Vendor master with categories and active contracts.
- PR/RFQ/PO chain for at least 2 materials (request -> quote -> order).
- Rate contracts with validity windows.
- PO status distribution (DRAFT/PENDING_APPROVAL/APPROVED/PART_RECEIVED).
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 30. Purchase Orders
- URI: `/procurement/purchase-orders`
- Vendor master with categories and active contracts.
- PR/RFQ/PO chain for at least 2 materials (request -> quote -> order).
- Rate contracts with validity windows.
- PO status distribution (DRAFT/PENDING_APPROVAL/APPROVED/PART_RECEIVED).
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 31. RFQ
- URI: `/procurement/rfq`
- Vendor master with categories and active contracts.
- PR/RFQ/PO chain for at least 2 materials (request -> quote -> order).
- Rate contracts with validity windows.
- PO status distribution (DRAFT/PENDING_APPROVAL/APPROVED/PART_RECEIVED).
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 32. Rate Contracts
- URI: `/procurement/rate-contracts`
- Vendor master with categories and active contracts.
- PR/RFQ/PO chain for at least 2 materials (request -> quote -> order).
- Rate contracts with validity windows.
- PO status distribution (DRAFT/PENDING_APPROVAL/APPROVED/PART_RECEIVED).
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

## ERP - Store

### 33. Inventory
- URI: `/store/inventory`
- Inventory with opening, received, issued, and closing stock for key materials.
- GRN records tied to PO items.
- Issue records tied to project/work packages.
- At least one low-stock/reorder candidate.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 34. GRN
- URI: `/store/grn`
- Inventory with opening, received, issued, and closing stock for key materials.
- GRN records tied to PO items.
- Issue records tied to project/work packages.
- At least one low-stock/reorder candidate.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 35. Issues
- URI: `/store/issues`
- Inventory with opening, received, issued, and closing stock for key materials.
- GRN records tied to PO items.
- Issue records tied to project/work packages.
- At least one low-stock/reorder candidate.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

## ERP - Finance

### 36. Collections
- URI: `/finance/collections`
- Collections with mixed payment methods and statuses.
- Aging buckets populated (current, 30+, 60+, 90+).
- Cashflow and P&L values for current + prior months.
- Cost/budget variance rows with at least one over-budget category.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 37. Aging
- URI: `/finance/aging`
- Collections with mixed payment methods and statuses.
- Aging buckets populated (current, 30+, 60+, 90+).
- Cashflow and P&L values for current + prior months.
- Cost/budget variance rows with at least one over-budget category.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 38. Cashflow
- URI: `/finance/cashflow`
- Collections with mixed payment methods and statuses.
- Aging buckets populated (current, 30+, 60+, 90+).
- Cashflow and P&L values for current + prior months.
- Cost/budget variance rows with at least one over-budget category.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 39. Project P&L
- URI: `/finance/project-pnl`
- Collections with mixed payment methods and statuses.
- Aging buckets populated (current, 30+, 60+, 90+).
- Cashflow and P&L values for current + prior months.
- Cost/budget variance rows with at least one over-budget category.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

## ERP - HR

### 40. Employees
- URI: `/hr/employees`
- Employee roster with departments/designations and active status.
- Attendance for current month with present/leave/absent distribution.
- Payroll generated for at least one month with deductions and net pay.
- Leave records with approval statuses.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 41. Attendance
- URI: `/hr/attendance`
- Employee roster with departments/designations and active status.
- Attendance for current month with present/leave/absent distribution.
- Payroll generated for at least one month with deductions and net pay.
- Leave records with approval statuses.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 42. Payroll
- URI: `/hr/payroll`
- Employee roster with departments/designations and active status.
- Attendance for current month with present/leave/absent distribution.
- Payroll generated for at least one month with deductions and net pay.
- Leave records with approval statuses.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

## ERP - Handover

### 43. Checklists
- URI: `/handover/checklists`
- Checklist templates and completion statuses.
- Snag items with priority, assignee, and closure state.
- Possession records with dates and customer/unit linkage.
- Utility handover readings captured at possession.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 44. Snags
- URI: `/handover/snags`
- Checklist templates and completion statuses.
- Snag items with priority, assignee, and closure state.
- Possession records with dates and customer/unit linkage.
- Utility handover readings captured at possession.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 45. Possession
- URI: `/handover/possession`
- Checklist templates and completion statuses.
- Snag items with priority, assignee, and closure state.
- Possession records with dates and customer/unit linkage.
- Utility handover readings captured at possession.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

## FMS - Billing

### 46. Maintenance Bills
- URI: `/billing/maintenance-bills`
- Maintenance bills generated for at least 2 cycles.
- Payment mapping to bills with PAID/PARTIAL/OVERDUE statuses.
- Defaulter list with amount and days overdue.
- Penalty/interest fields present for overdue cases.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 47. Payments
- URI: `/billing/payments`
- Maintenance bills generated for at least 2 cycles.
- Payment mapping to bills with PAID/PARTIAL/OVERDUE statuses.
- Defaulter list with amount and days overdue.
- Penalty/interest fields present for overdue cases.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 48. Defaulters
- URI: `/billing/defaulters`
- Maintenance bills generated for at least 2 cycles.
- Payment mapping to bills with PAID/PARTIAL/OVERDUE statuses.
- Defaulter list with amount and days overdue.
- Penalty/interest fields present for overdue cases.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

## FMS - Facilities

### 49. Helpdesk
- URI: `/facilities/helpdesk`
- Helpdesk tickets with SLA due dates and status movement.
- Assets with AMC/warranty dates and maintenance linkage.
- Maintenance schedule calendar populated for next 30 days.
- Amenity/housekeeping/waste modules each with recent records.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 50. Assets
- URI: `/facilities/assets`
- Helpdesk tickets with SLA due dates and status movement.
- Assets with AMC/warranty dates and maintenance linkage.
- Maintenance schedule calendar populated for next 30 days.
- Amenity/housekeeping/waste modules each with recent records.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 51. Maintenance Schedule
- URI: `/facilities/maintenance-schedule`
- Helpdesk tickets with SLA due dates and status movement.
- Assets with AMC/warranty dates and maintenance linkage.
- Maintenance schedule calendar populated for next 30 days.
- Amenity/housekeeping/waste modules each with recent records.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

## FMS - Security

### 52. Patrol
- URI: `/guard/patrol`
- Security staff roster by shift.
- Patrol checkpoints with recent scan logs.
- SOS incidents (at least mock historic entries) with response timestamps.
- Visitor-security linkage visible for audit trail.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 53. Staff
- URI: `/guard/staff`
- Security staff roster by shift.
- Patrol checkpoints with recent scan logs.
- SOS incidents (at least mock historic entries) with response timestamps.
- Visitor-security linkage visible for audit trail.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 54. SOS
- URI: `/guard/sos`
- Security staff roster by shift.
- Patrol checkpoints with recent scan logs.
- SOS incidents (at least mock historic entries) with response timestamps.
- Visitor-security linkage visible for audit trail.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

## FMS - Utilities

### 55. Meters
- URI: `/utilities/meters`
- Main + tenant meters with monthly readings.
- Energy dashboard with source split (grid/DG/solar).
- Solar generation trend (or zero-state with installed capacity metadata).
- Consumption and cost trend over at least 3 periods.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 56. Tenant Meters
- URI: `/utilities/tenant-meters`
- Main + tenant meters with monthly readings.
- Energy dashboard with source split (grid/DG/solar).
- Solar generation trend (or zero-state with installed capacity metadata).
- Consumption and cost trend over at least 3 periods.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 57. Energy
- URI: `/utilities/energy`
- Main + tenant meters with monthly readings.
- Energy dashboard with source split (grid/DG/solar).
- Solar generation trend (or zero-state with installed capacity metadata).
- Consumption and cost trend over at least 3 periods.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 58. Solar
- URI: `/utilities/solar`
- Main + tenant meters with monthly readings.
- Energy dashboard with source split (grid/DG/solar).
- Solar generation trend (or zero-state with installed capacity metadata).
- Consumption and cost trend over at least 3 periods.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

## Analytics & Admin

### 59. Compare Analytics
- URI: `/analytics/compare`
- Cross-module metrics available for at least 2 comparable periods.
- Saved report definitions and one generated output.
- Filters and dimensions with non-empty data.
- Export-ready dataset (CSV/Excel/PDF) for client takeaways.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 60. Report Builder
- URI: `/reports/builder`
- Cross-module metrics available for at least 2 comparable periods.
- Saved report definitions and one generated output.
- Filters and dimensions with non-empty data.
- Export-ready dataset (CSV/Excel/PDF) for client takeaways.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 61. Audit Log
- URI: `/settings/audit-log`
- Users and role assignments aligned to demo personas.
- Audit entries from the past 7 days covering key modules.
- Organization metadata complete (name, tax IDs, contacts).
- Admin/license settings with realistic plan/limit values.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 62. Users & Roles
- URI: `/settings/users`
- Users and role assignments aligned to demo personas.
- Audit entries from the past 7 days covering key modules.
- Organization metadata complete (name, tax IDs, contacts).
- Admin/license settings with realistic plan/limit values.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

### 63. Admin Dashboard
- URI: `/admin/dashboard`
- Users and role assignments aligned to demo personas.
- Audit entries from the past 7 days covering key modules.
- Organization metadata complete (name, tax IDs, contacts).
- Admin/license settings with realistic plan/limit values.
- Project set to `SitaCity Mall` (commercial) with correct org/project mapping.
- At least 1 current-month record and 3 historical records to show trend/change.
- Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).

## Sign-off Checklist

- Each URI has non-empty, role-appropriate data.
- No broken filters, empty charts, or zeroed KPIs in core demo path.
- At least one story per module can be explained using visible data.
- Screenshots/runbook regenerated after final seed refresh.
