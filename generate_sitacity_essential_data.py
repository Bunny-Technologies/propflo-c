#!/usr/bin/env python3
"""
Generate essential demo data checklist for SitaCity Mall by URI/screen.

Input:
- artifacts/runbook/CLIENT_RUNBOOK.md

Output:
- artifacts/runbook/SITACITY_ESSENTIAL_DATA_BY_URI.md
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from pathlib import Path
from typing import List

ROOT = Path(__file__).resolve().parent
RUNBOOK_MD = ROOT / "artifacts" / "runbook" / "CLIENT_RUNBOOK.md"
OUT_MD = ROOT / "artifacts" / "runbook" / "SITACITY_ESSENTIAL_DATA_BY_URI.md"


@dataclass
class Entry:
    section: str
    title: str
    route: str


def parse_entries(md_text: str) -> List[Entry]:
    entries: List[Entry] = []
    section = ""
    title = ""
    route = ""

    for line in md_text.splitlines():
        if line.startswith("## "):
            section = line[3:].strip()
            continue
        if line.startswith("### "):
            title = line[4:].strip()
            route = ""
            continue
        m = re.match(r"- Route: `(.+)`", line.strip())
        if m and section and title:
            route = m.group(1)
            entries.append(Entry(section=section, title=title, route=route))
    return entries


def essentials_for(entry: Entry) -> List[str]:
    route = entry.route
    title = entry.title.lower()
    section = entry.section.lower()

    base = [
        "Project set to `SitaCity Mall` (commercial) with correct org/project mapping.",
        "At least 1 current-month record and 3 historical records to show trend/change.",
        "Status mix present (e.g., OPEN/CLOSED, PAID/OVERDUE, ACTIVE/INACTIVE).",
    ]

    if route == "/dashboard":
        return [
            "Urgency cards populated: at least 1 CRITICAL, 1 WARNING, 1 INFO item.",
            "Action cards populated: follow-ups due, overdue amount, conversion rate, SLA-breached.",
            "Recent activity feed with 8-10 items across modules.",
            "Sales + finance aggregates non-zero for current month.",
        ]

    if "sales" in route:
        return [
            "Units inventory with status distribution: AVAILABLE, BOOKED, BLOCKED, LEASED/SOLD.",
            "Leads with source diversity and lifecycle stages from NEW to CONVERTED.",
            "At least 3 bookings with milestone/payment linkage.",
            "Assigned users for leads/bookings to validate role workflows.",
        ] + base

    if "leasing" in route:
        return [
            "Tenants with company details (GSTIN/contact/category) and active lease linkage.",
            "Leases with start/end dates, escalation %, and mixed statuses (ACTIVE/RENEWED/EXPIRED).",
            "Invoices across at least 3 months with PAID/PARTIAL/OVERDUE distribution.",
            "Occupancy metrics non-zero (occupied + vacant units).",
        ] + base

    if "community" in route:
        return [
            "Residents/occupants mapped to units with active/inactive records.",
            "Visitors with check-in/check-out timestamps and type distribution.",
            "Notices/events with priorities/types and active date windows.",
            "Discussion/chat/broadcast items with recent timestamps.",
        ] + base

    if route.startswith("/legal"):
        return [
            "Land parcels with survey/extent/ownership fields.",
            "Approvals with authority/status/expiry dates and at least one pending item.",
            "Documents tagged by entity (project/vendor/booking) with upload timestamps.",
            "Compliance records with due dates and alertable upcoming expiries.",
        ] + base

    if route.startswith("/design"):
        return [
            "Hierarchy nodes for project -> zone/tower -> floor -> unit.",
            "Drawings with version metadata and approval/status markers.",
            "BOQ lines with quantity, rate, and totals.",
            "Area statements with carpet/super built-up breakup where applicable.",
        ] + base

    if route.startswith("/construction"):
        return [
            "Tasks with planned vs actual dates and % completion.",
            "DPR entries for last 7-15 days with manpower/progress notes.",
            "RA bills linked to contractors and approval state.",
            "Quality/safety records with findings and action status.",
        ] + base

    if route.startswith("/procurement"):
        return [
            "Vendor master with categories and active contracts.",
            "PR/RFQ/PO chain for at least 2 materials (request -> quote -> order).",
            "Rate contracts with validity windows.",
            "PO status distribution (DRAFT/PENDING_APPROVAL/APPROVED/PART_RECEIVED).",
        ] + base

    if route.startswith("/store"):
        return [
            "Inventory with opening, received, issued, and closing stock for key materials.",
            "GRN records tied to PO items.",
            "Issue records tied to project/work packages.",
            "At least one low-stock/reorder candidate.",
        ] + base

    if route.startswith("/finance"):
        return [
            "Collections with mixed payment methods and statuses.",
            "Aging buckets populated (current, 30+, 60+, 90+).",
            "Cashflow and P&L values for current + prior months.",
            "Cost/budget variance rows with at least one over-budget category.",
        ] + base

    if route.startswith("/hr"):
        return [
            "Employee roster with departments/designations and active status.",
            "Attendance for current month with present/leave/absent distribution.",
            "Payroll generated for at least one month with deductions and net pay.",
            "Leave records with approval statuses.",
        ] + base

    if route.startswith("/handover"):
        return [
            "Checklist templates and completion statuses.",
            "Snag items with priority, assignee, and closure state.",
            "Possession records with dates and customer/unit linkage.",
            "Utility handover readings captured at possession.",
        ] + base

    if route.startswith("/billing"):
        return [
            "Maintenance bills generated for at least 2 cycles.",
            "Payment mapping to bills with PAID/PARTIAL/OVERDUE statuses.",
            "Defaulter list with amount and days overdue.",
            "Penalty/interest fields present for overdue cases.",
        ] + base

    if route.startswith("/facilities"):
        return [
            "Helpdesk tickets with SLA due dates and status movement.",
            "Assets with AMC/warranty dates and maintenance linkage.",
            "Maintenance schedule calendar populated for next 30 days.",
            "Amenity/housekeeping/waste modules each with recent records.",
        ] + base

    if route.startswith("/guard"):
        return [
            "Security staff roster by shift.",
            "Patrol checkpoints with recent scan logs.",
            "SOS incidents (at least mock historic entries) with response timestamps.",
            "Visitor-security linkage visible for audit trail.",
        ] + base

    if route.startswith("/utilities"):
        return [
            "Main + tenant meters with monthly readings.",
            "Energy dashboard with source split (grid/DG/solar).",
            "Solar generation trend (or zero-state with installed capacity metadata).",
            "Consumption and cost trend over at least 3 periods.",
        ] + base

    if route.startswith("/analytics") or route.startswith("/reports"):
        return [
            "Cross-module metrics available for at least 2 comparable periods.",
            "Saved report definitions and one generated output.",
            "Filters and dimensions with non-empty data.",
            "Export-ready dataset (CSV/Excel/PDF) for client takeaways.",
        ] + base

    if route.startswith("/settings") or route.startswith("/admin") or route == "/api-docs":
        return [
            "Users and role assignments aligned to demo personas.",
            "Audit entries from the past 7 days covering key modules.",
            "Organization metadata complete (name, tax IDs, contacts).",
            "Admin/license settings with realistic plan/limit values.",
        ] + base

    if route == "/login":
        return [
            "At least 3 working demo personas: Org Admin, Finance Manager, Facility Manager.",
            "Known resettable passwords for live demo continuity.",
            "Role-scoped access verified for each persona.",
            "Optional: test account with limited permissions for security demo.",
        ]

    return base


def build_markdown(entries: List[Entry]) -> str:
    lines: List[str] = []
    lines.append("# SitaCity Mall - Essential Data by URI")
    lines.append("")
    lines.append("This checklist defines the minimum essential demo data required for each screen/URI in Neev for the `SitaCity Mall` project.")
    lines.append("")
    lines.append("- Project profile: `COMMERCIAL` mall operations")
    lines.append(f"- Total URIs covered: {len(entries)}")
    lines.append("")
    lines.append("## Global Data Baseline (must exist before module walkthrough)")
    lines.append("")
    lines.append("- One organization and one active project named `SitaCity Mall`.")
    lines.append("- At least 25 units with mixed statuses and category variety.")
    lines.append("- Core users created for sales, finance, facility, security, procurement, HR, and admin.")
    lines.append("- At least 3 months of historical transactions/events for trend charts.")
    lines.append("- All money values stored in paise; timestamps in UTC (rendered IST in UI).")
    lines.append("")

    current_section = ""
    for i, e in enumerate(entries, start=1):
        if e.section != current_section:
            current_section = e.section
            lines.append(f"## {current_section}")
            lines.append("")
        lines.append(f"### {i}. {e.title}")
        lines.append(f"- URI: `{e.route}`")
        for item in essentials_for(e):
            lines.append(f"- {item}")
        lines.append("")

    lines.append("## Sign-off Checklist")
    lines.append("")
    lines.append("- Each URI has non-empty, role-appropriate data.")
    lines.append("- No broken filters, empty charts, or zeroed KPIs in core demo path.")
    lines.append("- At least one story per module can be explained using visible data.")
    lines.append("- Screenshots/runbook regenerated after final seed refresh.")
    lines.append("")
    return "\n".join(lines)


def main() -> None:
    if not RUNBOOK_MD.exists():
        raise FileNotFoundError(f"Missing input: {RUNBOOK_MD}")
    text = RUNBOOK_MD.read_text(encoding="utf-8")
    entries = parse_entries(text)
    if not entries:
        raise RuntimeError("No entries parsed from CLIENT_RUNBOOK.md")
    out = build_markdown(entries)
    OUT_MD.parent.mkdir(parents=True, exist_ok=True)
    OUT_MD.write_text(out, encoding="utf-8")
    print(f"Generated: {OUT_MD}")
    print(f"URIs covered: {len(entries)}")


if __name__ == "__main__":
    main()

