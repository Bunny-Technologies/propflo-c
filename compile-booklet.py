#!/usr/bin/env python3
"""
Neev — Compile screenshots into a professional PDF booklet
Run after: npx playwright test tests/booklet-screenshots.spec.ts
Usage: python compile-booklet.py
"""

import os
import glob
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.units import inch, mm
from reportlab.lib.colors import HexColor, white, black
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Image, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.pdfgen import canvas

PAGE_W, PAGE_H = landscape(A4)

# Colors
NAVY = HexColor('#0F172A')
INDIGO = HexColor('#4F46E5')
CRM_BLUE = HexColor('#2563EB')
ERP_AMBER = HexColor('#D97706')
FMS_GREEN = HexColor('#059669')
LIGHT_BG = HexColor('#F8FAFC')
TEXT_DARK = HexColor('#1E293B')
TEXT_MUTED = HexColor('#64748B')
ACCENT = HexColor('#ED8936')

# Page descriptions for each screenshot
PAGE_INFO = {
    '00-login': {
        'title': 'Login Page',
        'category': 'Platform',
        'color': NAVY,
        'desc': 'Split-screen premium login with floating glass stat cards showing live platform metrics. Supports email/password authentication with role-based redirection.'
    },
    '01-dashboard': {
        'title': 'Action Dashboard',
        'category': 'Platform',
        'color': NAVY,
        'desc': 'Real-time KPI dashboard with urgency alerts, action cards, sales funnel visualization, financial snapshot, and activity feed. Role-aware — shows different metrics for MD, sales agents, facility managers, and security guards.'
    },
    '02-crm-units': {
        'title': 'Unit Inventory',
        'category': 'CRM',
        'color': CRM_BLUE,
        'desc': 'Visual inventory grid showing all commercial units with color-coded status (Available, Booked, Leased, Blocked). Supports tower/floor/unit hierarchy with price per sqft, premiums, and bulk price revision.'
    },
    '03-crm-leads': {
        'title': 'Lead Management',
        'category': 'CRM',
        'color': CRM_BLUE,
        'desc': 'Full-funnel lead tracking from 13 sources (Walk-in, 99acres, MagicBricks, Google Ads, Referral, etc). Pipeline stages from New → Contacted → Site Visit → Negotiation → Converted. Lead scoring and activity timeline.'
    },
    '04-crm-site-visits': {
        'title': 'Site Visits',
        'category': 'CRM',
        'color': CRM_BLUE,
        'desc': 'Schedule and track prospect site visits with assigned sales executive, feedback, rating, and units shown. Status tracking: Scheduled → Completed / No-Show / Rescheduled.'
    },
    '05-crm-bookings': {
        'title': 'Bookings',
        'category': 'CRM',
        'color': CRM_BLUE,
        'desc': 'End-to-end booking lifecycle — from token payment through agreement, loan processing, registration, and possession. Auto-generated cost sheets with stamp duty, GST, legal charges. 12-stage workflow.'
    },
    '06-crm-channel-partners': {
        'title': 'Channel Partners',
        'category': 'CRM',
        'color': CRM_BLUE,
        'desc': 'Broker and referral partner management with RERA number tracking, commission percentage, referred leads, and conversion tracking. Partners: CBRE, JLL, Cushman & Wakefield, Knight Frank.'
    },
    '07-crm-tenants': {
        'title': 'Tenant Management',
        'category': 'CRM',
        'color': CRM_BLUE,
        'desc': 'Commercial tenant directory with company details, GSTIN, PAN, contact person, trade name, and security deposit tracking. Tenants include: Gucci, Louis Vuitton, Zara, Starbucks, PVR INOX, and 20+ brands.'
    },
    '08-crm-leases': {
        'title': 'Lease Management',
        'category': 'CRM',
        'color': CRM_BLUE,
        'desc': 'Full lease lifecycle — create, renew, terminate, escalate. Tracks monthly rent, CAM charges, escalation %, lock-in period, notice period, fit-out days. Auto-escalation engine for annual rent increases.'
    },
    '09-crm-invoices': {
        'title': 'Lease Invoices',
        'category': 'CRM',
        'color': CRM_BLUE,
        'desc': 'Itemized commercial lease invoices with 10+ line items: rent, CAM (security, housekeeping, elevator, insurance, property tax), power, water, parking. GST (18%) and TDS (10%) auto-calculated. Yardi-level billing.'
    },
    '10-crm-occupancy': {
        'title': 'Occupancy Analytics',
        'category': 'CRM',
        'color': CRM_BLUE,
        'desc': 'Real-time occupancy dashboard showing occupancy rate, floor-wise breakdown, unit-type analysis, vacancy trend, and revenue per sqft. Phoenix Palladium: 92% occupancy, ₹185/sqft/month average.'
    },
    '11-crm-residents': { 'title': 'Residents', 'category': 'CRM', 'color': CRM_BLUE, 'desc': 'Resident directory with unit mapping, contact details, move-in/out dates, emergency contacts, Aadhaar/PAN, and family member linking.' },
    '12-crm-visitors': { 'title': 'Visitor Management', 'category': 'CRM', 'color': CRM_BLUE, 'desc': 'Gate-level visitor tracking — Guest, Delivery, Service, Cab, Food Delivery, Courier, Agent. Check-in/out timestamps, ID verification, vehicle number, photo capture. Pre-approval workflow.' },
    '13-crm-notices': { 'title': 'Notices & Announcements', 'category': 'CRM', 'color': CRM_BLUE, 'desc': 'Community notice board — General, Maintenance, Emergency, Event, AGM, Financial. Priority levels with auto-expiry. Push notification to residents.' },
    '14-crm-polls': { 'title': 'Polls & Voting', 'category': 'CRM', 'color': CRM_BLUE, 'desc': 'Democratic decision-making — AGM resolutions, amenity preferences, timing votes. One vote per resident with results aggregation.' },
    '15-crm-events': { 'title': 'Events', 'category': 'CRM', 'color': CRM_BLUE, 'desc': 'Community event management — create events with capacity limits, registration deadlines, and participation fees. Online payment via Razorpay.' },
    '16-crm-discussions': { 'title': 'Discussion Forum', 'category': 'CRM', 'color': CRM_BLUE, 'desc': 'Threaded discussion forum for tenant/resident community — topic creation, replies, and moderation.' },
    '17-crm-marketplace': { 'title': 'Marketplace', 'category': 'CRM', 'color': CRM_BLUE, 'desc': 'Peer-to-peer classified listings — furniture, equipment, services within the community.' },
    '18-crm-intercom': { 'title': 'Broadcast & Chat', 'category': 'CRM', 'color': CRM_BLUE, 'desc': 'WhatsApp-style broadcast messaging with read receipts. Management-to-tenant announcements and reply threads.' },
    '19-crm-parking': { 'title': 'Parking Management', 'category': 'CRM', 'color': CRM_BLUE, 'desc': 'Parking slot allocation, vehicle registry, and real-time occupancy. Supports two-wheeler, four-wheeler, and EV charging slots.' },
    '20-crm-daily-help': { 'title': 'Daily Help Staff', 'category': 'CRM', 'color': CRM_BLUE, 'desc': 'Track regular domestic/maintenance staff with photo ID, daily attendance check-in/out, and access control.' },
    '21-erp-land-parcels': { 'title': 'Land Parcels', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Land acquisition registry — survey numbers, extent, zoning, GPS coordinates, acquisition cost, stamp duty, registration details, and ownership mapping.' },
    '22-erp-approvals': { 'title': 'Regulatory Approvals', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Track all regulatory approvals — BBMP, BWSSB, BESCOM, Environmental Clearance, Fire NOC, RERA, Airport Authority, Traffic Assessment. Status tracking from submission to approval.' },
    '23-erp-documents': { 'title': 'Document Repository', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Centralized document management with versioning — sale deeds, agreements, NOCs, drawings, invoices, certificates. Entity-linked (project/booking/vendor).' },
    '24-erp-compliance': { 'title': 'Compliance Tracker', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Monitor compliance deadlines — RERA renewal, fire NOC, lift inspection, pollution consent, labour license, building insurance. Auto-alerts before expiry.' },
    '25-erp-hierarchy': { 'title': 'Project Hierarchy', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Visual project structure: Organization → Project → Zones/Towers → Floors → Units. Bird\'s-eye view of physical layout.' },
    '26-erp-drawings': { 'title': 'Drawing Register', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Drawing management — architectural, structural, MEP, fire, parking layouts. Version control with approval workflow.' },
    '27-erp-boq': { 'title': 'Bill of Quantities', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Detailed BOQ with material rates, labour rates, overhead, and total amounts. 20 line items covering foundation to finishing for Phoenix Mall of Asia.' },
    '28-erp-areas': { 'title': 'Area Statements', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'RERA-compliant area calculations — super built-up, carpet, common area, balcony breakdowns per unit.' },
    '29-erp-tasks': { 'title': 'Construction Tasks', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Hierarchical task management — Foundation → Basement → Superstructure → MEP → Facade → Interior. Planned vs actual dates, % complete, dependencies.' },
    '30-erp-gantt': { 'title': 'Gantt Chart', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Visual Gantt chart showing planned vs actual construction timelines, critical path, task dependencies, and milestone tracking. Day/Week/Month zoom controls.' },
    '31-erp-dpr': { 'title': 'Daily Progress Report', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Site-level daily reporting — weather, skilled/unskilled labour count, activities, progress %, photos, and remarks. 15 days of real DPR data.' },
    '32-erp-photo-timeline': { 'title': 'Construction Photos', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Chronological photo documentation — geo-tagged, timestamped site photos organized by tower and date. Before/after comparison mode.' },
    '33-erp-contractors': { 'title': 'Contractors', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Contractor management — L&T, Shapoorji Pallonji, Otis, Voltas. GSTIN, PAN, bank details, work orders, performance ratings.' },
    '34-erp-ra-bills': { 'title': 'Running Account Bills', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Progressive contractor billing with multi-level approval (Site → PM → Finance). Line items with quantities, rates, retention. 12 RA bills across 4 contractors.' },
    '35-erp-quality': { 'title': 'Quality Inspections', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Quality check records — concrete cube tests, rebar inspection, waterproofing, soil compaction. Pass/fail with corrective actions.' },
    '36-erp-safety': { 'title': 'Safety Management', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Safety incident tracking — near-misses, minor/major incidents. Root cause analysis, corrective action, and safety compliance score.' },
    '37-erp-materials': { 'title': 'Materials Master', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Centralized material catalogue with HSN codes — cement, TMT bar, sand, concrete, glass, tiles, pipes, cables. 20 items with specifications.' },
    '38-erp-requisitions': { 'title': 'Purchase Requisitions', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Internal material request workflow — quantity, required-by date, justification, approval flow. Converts to purchase order on approval.' },
    '39-erp-purchase-orders': { 'title': 'Purchase Orders', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'PO management — Draft → Pending Approval → Approved → Partially Received → Received. Line items with GST, discount, terms & conditions.' },
    '40-erp-vendors': { 'title': 'Vendor Directory', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Supplier management — UltraTech, JSW Steel, Asian Paints, Schneider Electric. 18 categories, GSTIN, PAN, bank details, payment terms, ratings.' },
    '41-erp-rfq': { 'title': 'Request for Quotation', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Multi-vendor RFQ comparison — send to vendors, compare responses side-by-side, select winner, convert to PO. Active RFQs for glass, elevators, HVAC.' },
    '42-erp-rate-contracts': { 'title': 'Rate Contracts', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Pre-negotiated pricing agreements — cement ₹380/bag, TMT ₹62,000/MT, sand ₹2,200/cu.m. Validity tracking.' },
    '43-erp-dc-notes': { 'title': 'Debit/Credit Notes', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Vendor account adjustments — quality rejections, short deliveries, pricing corrections.' },
    '44-erp-grn': { 'title': 'Goods Received Notes', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Material arrival recording against POs — quantity verification, quality check, storage location. 15 GRNs over last month.' },
    '45-erp-inventory': { 'title': 'Stock Register', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Real-time inventory — current stock, reorder points, consumption rate, smart forecasting. 20 materials with stock levels.' },
    '46-erp-issues': { 'title': 'Material Issues', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Materials issued from store to site — issuer, receiver, quantity, purpose, date.' },
    '47-erp-collections': { 'title': 'Collections', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'All incoming payments — lease rent, security deposits, booking advances. Filters by date, method, status. 50 payments over 3 months.' },
    '48-erp-project-pnl': { 'title': 'Project P&L', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Project-level profit & loss — revenue (bookings, leases) vs costs (construction, procurement, overheads). Phoenix Palladium: ₹180 Cr revenue, ₹52 Cr operating cost.' },
    '49-erp-cost-tracking': { 'title': 'Cost Tracking', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Budget vs actual variance analysis with auto-alerts when spending exceeds thresholds. Category-wise breakdown.' },
    '50-erp-vendor-payments': { 'title': 'Vendor Payments', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Accounts payable — pending vendor invoices, payment scheduling, payment advice PDF generation. 50 records.' },
    '51-erp-budget': { 'title': 'Budget Management', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Annual budget with 12-month breakdown — Land ₹275 Cr, Construction ₹120 Cr, MEP ₹30 Cr. Monthly actual vs budgeted tracking.' },
    '52-erp-cashflow': { 'title': 'Cash Flow Forecast', 'category': 'ERP', 'color': ERP_AMBER, 'desc': '6-month cash flow projection — expected inflows (tenant advances, lease renewals) vs outflows (vendor payments, statutory dues).' },
    '53-erp-aging': { 'title': 'Receivables Aging', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Outstanding receivables bucketed by age — Current, 30, 60, 90, 120+ days. Total outstanding: ₹3.7 Cr.' },
    '54-erp-gst': { 'title': 'GST Returns', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'GSTR-1 (outward supplies) and GSTR-3B (summary) data with invoice-level detail. 75 outward supply invoices. TDS tracking tab.' },
    '55-erp-tax': { 'title': 'Tax & TDS', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'TDS deducted on vendor payments (2% Section 194C) and rent received (10% Section 194I). Compliance monitoring.' },
    '56-erp-escrow': { 'title': 'RERA Escrow', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'RERA-mandated escrow tracking — 70% of buyer payments in project-specific account. Balance: ₹8 Cr, Compliance: 71%.' },
    '57-erp-cam-budget': { 'title': 'CAM Budget', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Annual CAM budget tracker — 11 components (Security ₹28L/mo, Housekeeping ₹18L/mo, DG ₹12L/mo...). Monthly budgeted vs actual.' },
    '58-erp-cam-reconciliation': { 'title': 'CAM Reconciliation', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Year-end CAM true-up — estimated collected ₹14.2 Cr vs actual spent ₹13.8 Cr. Per-tenant adjustment statements.' },
    '59-erp-collection-efficiency': { 'title': 'Collection Efficiency', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Payment collection performance — overall 94%, best: Gucci (100%), worst: Miniso (72%). Monthly trend chart.' },
    '60-erp-employees': { 'title': 'Employee Directory', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Employee master — 15 employees across facility management, security, housekeeping, maintenance, admin. Full salary structure.' },
    '61-erp-attendance': { 'title': 'Attendance Tracker', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Daily attendance with shift management — present, absent, half-day, weekly off. 30 days history for all staff.' },
    '62-erp-payroll': { 'title': 'Payroll Processing', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Monthly payroll — Basic + HRA + DA + allowances - PF - ESI - PT - TDS = Net pay. Pay slip PDF generation. 45 records (3 months × 15 employees).' },
    '63-erp-leaves': { 'title': 'Leave Management', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Leave request and approval — casual, sick, earned, compensatory off. Balance tracking and holiday calendar.' },
    '64-erp-checklists': { 'title': 'Handover Checklists', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Pre-possession inspection checklists — 20+ items covering flooring, electrical, plumbing, HVAC, fire, ceiling, painting, door hardware.' },
    '65-erp-snags': { 'title': 'Snag Register', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Post-inspection defect tracking — tile chipping, paint touch-up, door alignment, AC issues. 12 snags across 6 status stages.' },
    '66-erp-possession': { 'title': 'Possession Letters', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Formal possession letter generation — unit details, payment clearance, key handover date, utility meter readings. PDF download.' },
    '67-erp-utility-handover': { 'title': 'Utility Handover', 'category': 'ERP', 'color': ERP_AMBER, 'desc': 'Record utility connections — electricity, water, gas, internet meter numbers and initial readings at handover.' },
    '68-fms-maintenance-bills': { 'title': 'Maintenance Bills', 'category': 'FMS', 'color': FMS_GREEN, 'desc': 'Monthly maintenance billing — 75 bills (25 tenants × 3 months) with itemized line items. Status: 55 Paid, 10 Partial, 7 Overdue, 3 Generated.' },
    '69-fms-payments': { 'title': 'Bill Payments', 'category': 'FMS', 'color': FMS_GREEN, 'desc': 'Payment tracking — Razorpay (UPI), bank transfer (NEFT/RTGS), cheque. 60 payment records with reference numbers.' },
    '70-fms-defaulters': { 'title': 'Defaulter Management', 'category': 'FMS', 'color': FMS_GREEN, 'desc': 'Identify overdue tenants — Miniso (₹4.2L, 45 days), Hamleys (₹3.8L, 32 days). Auto-reminder triggers for SMS/WhatsApp.' },
    '71-fms-helpdesk': { 'title': 'Helpdesk Tickets', 'category': 'FMS', 'color': FMS_GREEN, 'desc': '30 maintenance tickets — AC, plumbing, escalator, parking, electrical, pest control. SLA tracking (4/8/24/48 hr). 5 SLA-breached.' },
    '72-fms-kanban': { 'title': 'Kanban Board', 'category': 'FMS', 'color': FMS_GREEN, 'desc': 'Visual drag-and-drop ticket board — columns for Open, Assigned, In Progress, On Hold, Resolved, Closed. Color-coded by priority.' },
    '73-fms-my-tickets': { 'title': 'My Tickets', 'category': 'FMS', 'color': FMS_GREEN, 'desc': 'Technician view — only assigned tickets with Start Work / Complete actions. Mobile-optimized for field staff.' },
    '74-fms-amenity-booking': { 'title': 'Amenity Booking', 'category': 'FMS', 'color': FMS_GREEN, 'desc': 'Book amenities — clubhouse, banquet hall, conference room. Hourly/daily rates, capacity limits, advance payment via Razorpay.' },
    '75-fms-assets': { 'title': 'Asset Register', 'category': 'FMS', 'color': FMS_GREEN, 'desc': '25 assets — 12 Otis elevators, 24 escalators, 4 Cummins DG sets, 50 CCTV cameras, STP, transformers, chiller plants. AMC tracking with expiry alerts.' },
    '76-fms-maintenance-schedule': { 'title': 'Maintenance Calendar', 'category': 'FMS', 'color': FMS_GREEN, 'desc': 'Calendar view of upcoming preventive maintenance — elevator servicing, DG maintenance, fire drill, STP treatment, chiller service.' },
    '77-fms-housekeeping': { 'title': 'Housekeeping', 'category': 'FMS', 'color': FMS_GREEN, 'desc': 'Daily housekeeping checklists — 30 tasks across lobby, washrooms, food court, parking. Completion photos, compliance scoring (target 95%+).' },
    '78-fms-gardening': { 'title': 'Gardening', 'category': 'FMS', 'color': FMS_GREEN, 'desc': 'Zone-based gardening tasks — lobby plants, outdoor landscaping, fountain area, terrace garden. Seasonal scheduling.' },
    '79-fms-waste': { 'title': 'Waste Management', 'category': 'FMS', 'color': FMS_GREEN, 'desc': 'Daily waste log — dry (800-1200 kg), wet (400-600 kg), e-waste (50 kg/month). Segregation tracking and vendor disposal costs.' },
    '80-fms-patrol': { 'title': 'Guard Patrol', 'category': 'FMS', 'color': FMS_GREEN, 'desc': '15 QR-based patrol checkpoints — Main Gate through Server Room. 315 scan logs over 7 days. Missed checkpoint tracking.' },
    '81-fms-guard-staff': { 'title': 'Guard Staff', 'category': 'FMS', 'color': FMS_GREEN, 'desc': '12 security guards across 3 shifts. Shift assignments, duty roster, and contact information.' },
    '82-fms-sos': { 'title': 'SOS Emergency', 'category': 'FMS', 'color': FMS_GREEN, 'desc': 'Emergency alert system — panic button, medical emergencies, fire alerts. Response time tracking.' },
    '83-fms-meters': { 'title': 'Utility Meters', 'category': 'FMS', 'color': FMS_GREEN, 'desc': 'Common area meters — electricity (4 zones), DG (4), water (4). Monthly readings with consumption trends.' },
    '84-fms-tenant-meters': { 'title': 'Tenant Sub-Meters', 'category': 'FMS', 'color': FMS_GREEN, 'desc': '25 tenant-specific electricity meters. 3 months of readings for accurate consumption billing. Bulk reading entry supported.' },
    '85-fms-dg': { 'title': 'DG Fuel Tracking', 'category': 'FMS', 'color': FMS_GREEN, 'desc': 'Diesel generator management — fuel purchases (5000-8000L), runtime hours (40-80 hrs/month), cost per kWh, vendor tracking.' },
    '86-fms-water': { 'title': 'Water Management', 'category': 'FMS', 'color': FMS_GREEN, 'desc': 'Water supply tracking — tanker deliveries, borewell output, municipal supply, STP recycled water. 30 days of consumption data.' },
    '87-fms-energy': { 'title': 'Energy Dashboard', 'category': 'FMS', 'color': FMS_GREEN, 'desc': 'Consolidated energy analytics — BESCOM grid 85%, DG 12%, Solar 3%. Peak demand: 2.8 MW. Cost per kWh trends.' },
    '88-analytics-compare': { 'title': 'Comparative Analytics', 'category': 'Analytics', 'color': NAVY, 'desc': 'Cross-project comparison — sales velocity, occupancy rates, collection efficiency, cost metrics. Phoenix Palladium vs MarketCity vs Mall of Asia.' },
    '89-reports-builder': { 'title': 'Report Builder', 'category': 'Reports', 'color': NAVY, 'desc': 'Ad-hoc report creation — select data source, columns, filters, groupings, aggregations. Chart visualization and export to Excel/PDF.' },
    '90-reports-saved': { 'title': 'Saved Reports', 'category': 'Reports', 'color': NAVY, 'desc': '5 saved report configurations — Monthly Lease Collection, Tenant Occupancy Trend, SLA Compliance, Construction Progress, Vendor Payment Aging.' },
    '91-settings-profile': { 'title': 'User Profile', 'category': 'Settings', 'color': NAVY, 'desc': 'Personal settings — name, phone, avatar, password change.' },
    '92-settings-organization': { 'title': 'Organization Settings', 'category': 'Settings', 'color': NAVY, 'desc': 'Company details — The Phoenix Mills Limited, GSTIN, PAN, registered address, logo.' },
    '93-settings-users': { 'title': 'Users & Roles', 'category': 'Settings', 'color': NAVY, 'desc': '14 user roles — from SUPER_ADMIN to SECURITY_GUARD. Invite, assign roles, activate/deactivate. Cash access grant with PIN.' },
    '94-settings-billing': { 'title': 'Subscription & Billing', 'category': 'Settings', 'color': NAVY, 'desc': '4 SaaS tiers — Starter (Free), Growth (₹15/unit), Professional (₹35/unit), Enterprise (Custom). Plan comparison, upgrade wizard, invoice history.' },
    '95-settings-cam': { 'title': 'CAM Components', 'category': 'Settings', 'color': NAVY, 'desc': '11 CAM expense components — Security ₹28L, Housekeeping ₹18L, DG ₹12L, Insurance ₹6L, Property Tax ₹15L. Allocation methods: BY_SQFT, BY_UNIT, FIXED.' },
    '96-settings-audit': { 'title': 'Audit Trail', 'category': 'Settings', 'color': NAVY, 'desc': 'Complete audit log — who did what, when, from which IP. 50 recent entries covering logins, data changes, approvals.' },
    '97-settings-doc-expiry': { 'title': 'Document Expiry', 'category': 'Settings', 'color': NAVY, 'desc': 'Critical document expiry monitoring — Fire NOC (Aug 2026), Lift License (May 2026), RERA (Jun 2026). Advance alerts.' },
    '98-admin-dashboard': { 'title': 'Platform Admin', 'category': 'Admin', 'color': NAVY, 'desc': 'Platform-wide metrics — total organizations, users, projects, revenue, system health. SUPER_ADMIN access only.' },
    '99-admin-organizations': { 'title': 'Organization Management', 'category': 'Admin', 'color': NAVY, 'desc': 'Manage all organizations on the platform — create, edit, activate/deactivate, adjust plan limits.' },
    '100-admin-licenses': { 'title': 'License Management', 'category': 'Admin', 'color': NAVY, 'desc': 'Issue and manage license keys — activation codes, expiry management, feature toggles per organization.' },
}


def build_booklet():
    screenshots_dir = 'test-results/booklet'
    output_path = '/mnt/user-data/outputs/Neev-Product-Booklet.pdf'
    
    # Find all screenshots
    files = sorted(glob.glob(os.path.join(screenshots_dir, '*.png')))
    if not files:
        print(f"No screenshots found in {screenshots_dir}/")
        print("Run: npx playwright test tests/booklet-screenshots.spec.ts --project='Desktop Chrome'")
        return
    
    print(f"Found {len(files)} screenshots")
    
    # Build PDF
    doc = SimpleDocTemplate(
        output_path,
        pagesize=landscape(A4),
        leftMargin=0.6*inch,
        rightMargin=0.6*inch,
        topMargin=0.5*inch,
        bottomMargin=0.5*inch,
    )
    
    styles = getSampleStyleSheet()
    
    # Custom styles
    styles.add(ParagraphStyle(
        'BookTitle', parent=styles['Title'],
        fontSize=42, leading=50, textColor=white, fontName='Helvetica-Bold',
        alignment=TA_CENTER, spaceAfter=12
    ))
    styles.add(ParagraphStyle(
        'BookSubtitle', parent=styles['Normal'],
        fontSize=18, leading=24, textColor=HexColor('#94A3B8'),
        alignment=TA_CENTER, spaceAfter=6
    ))
    styles.add(ParagraphStyle(
        'SectionTitle', parent=styles['Heading1'],
        fontSize=28, leading=34, textColor=NAVY, fontName='Helvetica-Bold',
        spaceAfter=12, spaceBefore=6
    ))
    styles.add(ParagraphStyle(
        'PageTitle', parent=styles['Heading2'],
        fontSize=20, leading=26, textColor=TEXT_DARK, fontName='Helvetica-Bold',
        spaceAfter=4
    ))
    styles.add(ParagraphStyle(
        'PageDesc', parent=styles['Normal'],
        fontSize=11, leading=16, textColor=TEXT_MUTED,
        spaceAfter=8
    ))
    styles.add(ParagraphStyle(
        'CategoryBadge', parent=styles['Normal'],
        fontSize=10, leading=14, textColor=white, fontName='Helvetica-Bold',
        alignment=TA_LEFT
    ))
    styles.add(ParagraphStyle(
        'Footer', parent=styles['Normal'],
        fontSize=9, textColor=TEXT_MUTED, alignment=TA_CENTER
    ))
    
    story = []
    
    # ─── COVER PAGE ───
    story.append(Spacer(1, 1.5*inch))
    story.append(Paragraph('neev', ParagraphStyle(
        'CoverName', parent=styles['BookTitle'],
        fontSize=64, textColor=INDIGO, fontName='Helvetica-Bold'
    )))
    story.append(Spacer(1, 0.2*inch))
    story.append(Paragraph('Enterprise Real Estate Operating System', ParagraphStyle(
        'CoverSub', parent=styles['BookSubtitle'],
        textColor=TEXT_DARK, fontSize=22
    )))
    story.append(Spacer(1, 0.15*inch))
    story.append(Paragraph('Product Guide & Feature Documentation', ParagraphStyle(
        'CoverSub2', parent=styles['BookSubtitle'],
        textColor=TEXT_MUTED, fontSize=16
    )))
    story.append(Spacer(1, 1*inch))
    
    stats_data = [
        ['85 Modules', '197 API Endpoints', '90+ Data Models', '14 User Roles'],
        ['CRM + ERP + FMS', 'Indian GST & TDS', 'Razorpay Payments', 'RERA Compliant'],
    ]
    stats_table = Table(stats_data, colWidths=[2.5*inch]*4)
    stats_table.setStyle(TableStyle([
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('FONTSIZE', (0,0), (-1,0), 14),
        ('FONTSIZE', (0,1), (-1,1), 11),
        ('TEXTCOLOR', (0,0), (-1,0), INDIGO),
        ('TEXTCOLOR', (0,1), (-1,1), TEXT_MUTED),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(stats_table)
    
    story.append(Spacer(1, 1.5*inch))
    story.append(Paragraph('Sita Shelters Pvt. Ltd. — Demo Environment', styles['Footer']))
    story.append(Paragraph('app.neev.city | Bunny Innovations | April 2026', styles['Footer']))
    story.append(PageBreak())
    
    # ─── TABLE OF CONTENTS ───
    story.append(Paragraph('Table of contents', styles['SectionTitle']))
    story.append(Spacer(1, 0.3*inch))
    
    current_category = None
    toc_items = []
    page_num = 3  # Cover + TOC = 2 pages
    
    for f in files:
        basename = os.path.splitext(os.path.basename(f))[0]
        info = PAGE_INFO.get(basename, {})
        cat = info.get('category', 'Other')
        title = info.get('title', basename)
        
        if cat != current_category:
            current_category = cat
            color = info.get('color', NAVY)
            toc_items.append([
                Paragraph(f'<b>{cat.upper()}</b>', ParagraphStyle('toc_cat', parent=styles['Normal'], textColor=color, fontSize=12, fontName='Helvetica-Bold')),
                ''
            ])
        
        toc_items.append([
            Paragraph(f'&nbsp;&nbsp;&nbsp;&nbsp;{title}', ParagraphStyle('toc_item', parent=styles['Normal'], fontSize=10, textColor=TEXT_DARK)),
            Paragraph(str(page_num), ParagraphStyle('toc_pg', parent=styles['Normal'], fontSize=10, textColor=TEXT_MUTED, alignment=TA_RIGHT))
        ])
        page_num += 1
    
    toc_table = Table(toc_items, colWidths=[8*inch, 1.5*inch])
    toc_table.setStyle(TableStyle([
        ('TOPPADDING', (0,0), (-1,-1), 3),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3),
        ('LINEBELOW', (0,0), (-1,-1), 0.5, HexColor('#E2E8F0')),
    ]))
    story.append(toc_table)
    story.append(PageBreak())
    
    # ─── SCREENSHOT PAGES ───
    current_category = None
    
    for f in files:
        basename = os.path.splitext(os.path.basename(f))[0]
        info = PAGE_INFO.get(basename, {
            'title': basename.replace('-', ' ').title(),
            'category': 'Other',
            'color': NAVY,
            'desc': ''
        })
        
        cat = info['category']
        color = info['color']
        title = info['title']
        desc = info['desc']
        
        # Category section header
        if cat != current_category:
            current_category = cat
            cat_label = {
                'CRM': 'CRM — Customer & Leasing (24 modules)',
                'ERP': 'ERP — Operations & Finance (35 modules)',
                'FMS': 'FMS — Building Operations (26 modules)',
            }.get(cat, cat)
            
            story.append(Paragraph(cat_label, ParagraphStyle(
                f'Cat_{cat}', parent=styles['SectionTitle'], textColor=color
            )))
            story.append(Spacer(1, 0.1*inch))
        
        # Page title + category badge
        story.append(Paragraph(title, styles['PageTitle']))
        
        # Description
        if desc:
            story.append(Paragraph(desc, styles['PageDesc']))
        
        # Screenshot image
        try:
            img = Image(f)
            # Scale to fit page width (10 inches available in landscape A4)
            img_w = 10 * inch
            img_h = img_w * (img.imageHeight / img.imageWidth)
            
            # Cap height to leave room for title + description
            max_h = 4.2 * inch
            if img_h > max_h:
                img_h = max_h
                img_w = img_h * (img.imageWidth / img.imageHeight)
            
            img.drawWidth = img_w
            img.drawHeight = img_h
            story.append(img)
        except Exception as e:
            story.append(Paragraph(f'[Screenshot: {basename}]', styles['Normal']))
        
        story.append(PageBreak())
    
    # ─── BACK COVER ───
    story.append(Spacer(1, 2*inch))
    story.append(Paragraph('neev', ParagraphStyle(
        'BackName', parent=styles['BookTitle'],
        fontSize=48, textColor=INDIGO
    )))
    story.append(Paragraph('The foundation of your real estate business', ParagraphStyle(
        'BackTag', parent=styles['BookSubtitle'],
        textColor=ACCENT, fontSize=18
    )))
    story.append(Spacer(1, 1*inch))
    story.append(Paragraph('Live Demo: app.neev.city', ParagraphStyle(
        'BackDemo', parent=styles['Normal'],
        fontSize=16, textColor=TEXT_DARK, alignment=TA_CENTER, fontName='Helvetica-Bold'
    )))
    story.append(Spacer(1, 0.5*inch))
    story.append(Paragraph('Bunny Innovations', ParagraphStyle(
        'BackCompany', parent=styles['Normal'],
        fontSize=14, textColor=TEXT_DARK, alignment=TA_CENTER, fontName='Helvetica-Bold'
    )))
    story.append(Paragraph('Hyderabad, India | bunnyinnovations.com', styles['Footer']))
    
    # Build
    doc.build(story)
    print(f"\n✅ Booklet saved to: {output_path}")
    print(f"   Pages: ~{len(files) + 3}")


if __name__ == '__main__':
    build_booklet()
