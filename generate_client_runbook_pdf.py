#!/usr/bin/env python3
"""
Generate a comprehensive client-facing PDF runbook from:
- artifacts/runbook/CLIENT_RUNBOOK.md
- artifacts/runbook/screenshots/*.png

Output:
- artifacts/runbook/Neev-Client-Runbook.pdf
"""

from __future__ import annotations

import importlib.util
import os
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Dict, List

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    Image,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


ROOT = Path(__file__).resolve().parent
RUNBOOK_MD = ROOT / "artifacts" / "runbook" / "CLIENT_RUNBOOK.md"
SCREENSHOTS_DIR = ROOT / "artifacts" / "runbook" / "screenshots"
OUTPUT_PDF = ROOT / "artifacts" / "runbook" / "Neev-Client-Runbook.pdf"
COMPILE_BOOKLET = ROOT / "compile-booklet.py"


@dataclass
class ModuleEntry:
    section: str
    title: str
    route: str
    image_rel: str

    @property
    def image_path(self) -> Path:
        return (RUNBOOK_MD.parent / self.image_rel).resolve()

    @property
    def basename(self) -> str:
        return Path(self.image_rel).stem


def load_page_info() -> Dict[str, Dict[str, str]]:
    if not COMPILE_BOOKLET.exists():
        return {}

    spec = importlib.util.spec_from_file_location("compile_booklet", COMPILE_BOOKLET)
    if spec is None or spec.loader is None:
        return {}

    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return getattr(module, "PAGE_INFO", {})


def parse_runbook(md_text: str) -> List[ModuleEntry]:
    entries: List[ModuleEntry] = []
    current_section = ""
    current_title = ""
    current_route = ""

    lines = md_text.splitlines()
    for idx, line in enumerate(lines):
        if line.startswith("## "):
            current_section = line[3:].strip()
            continue

        if line.startswith("### "):
            current_title = line[4:].strip()
            current_route = ""
            continue

        route_match = re.match(r"- Route: `(.+)`", line.strip())
        if route_match:
            current_route = route_match.group(1)
            continue

        img_match = re.match(r"!\[[^\]]*\]\((.+)\)", line.strip())
        if img_match and current_section and current_title:
            image_rel = img_match.group(1)
            entries.append(
                ModuleEntry(
                    section=current_section,
                    title=current_title,
                    route=current_route,
                    image_rel=image_rel,
                )
            )

    return entries


def build_pdf(entries: List[ModuleEntry], page_info: Dict[str, Dict[str, str]]) -> None:
    OUTPUT_PDF.parent.mkdir(parents=True, exist_ok=True)

    doc = SimpleDocTemplate(
        str(OUTPUT_PDF),
        pagesize=landscape(A4),
        leftMargin=0.55 * inch,
        rightMargin=0.55 * inch,
        topMargin=0.45 * inch,
        bottomMargin=0.45 * inch,
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "Title",
        parent=styles["Title"],
        fontSize=36,
        leading=42,
        textColor=colors.HexColor("#1E3A8A"),
        spaceAfter=8,
        alignment=1,
    )
    subtitle_style = ParagraphStyle(
        "Subtitle",
        parent=styles["Normal"],
        fontSize=14,
        leading=20,
        textColor=colors.HexColor("#334155"),
        alignment=1,
    )
    section_style = ParagraphStyle(
        "Section",
        parent=styles["Heading1"],
        fontSize=24,
        leading=30,
        textColor=colors.HexColor("#0F172A"),
        spaceAfter=10,
    )
    module_title_style = ParagraphStyle(
        "ModuleTitle",
        parent=styles["Heading2"],
        fontSize=20,
        leading=24,
        textColor=colors.HexColor("#111827"),
        spaceAfter=4,
    )
    route_style = ParagraphStyle(
        "Route",
        parent=styles["Normal"],
        fontSize=10,
        leading=14,
        textColor=colors.HexColor("#475569"),
        spaceAfter=6,
    )
    desc_style = ParagraphStyle(
        "Desc",
        parent=styles["Normal"],
        fontSize=11,
        leading=16,
        textColor=colors.HexColor("#334155"),
        spaceAfter=10,
    )
    toc_header_style = ParagraphStyle(
        "TocHeader",
        parent=styles["Heading2"],
        fontSize=26,
        leading=32,
        textColor=colors.HexColor("#0F172A"),
        spaceAfter=16,
    )

    story = []

    # Cover
    story.append(Spacer(1, 1.4 * inch))
    story.append(Paragraph("Neev", title_style))
    story.append(Paragraph("Client Runbook - Comprehensive Module Guide", subtitle_style))
    story.append(Spacer(1, 0.3 * inch))
    story.append(
        Paragraph(
            "Includes platform, CRM, ERP, FMS, analytics and admin modules captured from production.",
            subtitle_style,
        )
    )
    story.append(Spacer(1, 0.6 * inch))
    story.append(
        Paragraph(
            f"Generated from: {RUNBOOK_MD.as_posix()}<br/>Total modules/screens: {len(entries)}",
            subtitle_style,
        )
    )
    story.append(PageBreak())

    # TOC
    story.append(Paragraph("Table of Contents", toc_header_style))
    toc_rows = []
    cur = None
    page_num = 3  # cover + toc
    for e in entries:
        if e.section != cur:
            cur = e.section
            toc_rows.append(
                [
                    Paragraph(
                        f"<b>{cur}</b>",
                        ParagraphStyle(
                            "secRow",
                            parent=styles["Normal"],
                            fontSize=11,
                            textColor=colors.HexColor("#1E3A8A"),
                        ),
                    ),
                    "",
                ]
            )
        toc_rows.append(
            [
                Paragraph(
                    f"&nbsp;&nbsp;&nbsp;{e.title}",
                    ParagraphStyle(
                        "itemRow",
                        parent=styles["Normal"],
                        fontSize=9.5,
                        textColor=colors.HexColor("#0F172A"),
                    ),
                ),
                Paragraph(
                    str(page_num),
                    ParagraphStyle(
                        "numRow",
                        parent=styles["Normal"],
                        fontSize=9.5,
                        textColor=colors.HexColor("#64748B"),
                        alignment=2,
                    ),
                ),
            ]
        )
        page_num += 1

    toc_table = Table(toc_rows, colWidths=[8.7 * inch, 1.0 * inch])
    toc_table.setStyle(
        TableStyle(
            [
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("TOPPADDING", (0, 0), (-1, -1), 2),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
                ("LINEBELOW", (0, 0), (-1, -1), 0.2, colors.HexColor("#E2E8F0")),
            ]
        )
    )
    story.append(toc_table)
    story.append(PageBreak())

    # Module pages
    current_section = ""
    for e in entries:
        if e.section != current_section:
            current_section = e.section
            story.append(Paragraph(current_section, section_style))
            story.append(Spacer(1, 0.08 * inch))

        story.append(Paragraph(e.title, module_title_style))
        route_text = e.route if e.route else "-"
        story.append(Paragraph(f"Route: <b>{route_text}</b>", route_style))

        info = page_info.get(e.basename, {})
        desc = info.get(
            "desc",
            "Module screen captured for client demo flow. This page is part of the integrated Neev operating system.",
        )
        story.append(Paragraph(desc, desc_style))

        if e.image_path.exists():
            img = Image(str(e.image_path))
            max_w = 10.0 * inch
            max_h = 4.5 * inch
            ratio = min(max_w / img.imageWidth, max_h / img.imageHeight)
            img.drawWidth = img.imageWidth * ratio
            img.drawHeight = img.imageHeight * ratio
            story.append(img)
        else:
            story.append(
                Paragraph(
                    f"[Missing screenshot: {e.image_rel}]",
                    ParagraphStyle(
                        "missing",
                        parent=styles["Normal"],
                        fontSize=10,
                        textColor=colors.red,
                    ),
                )
            )

        story.append(PageBreak())

    doc.build(story)


def main() -> None:
    if not RUNBOOK_MD.exists():
        raise FileNotFoundError(f"Runbook markdown not found: {RUNBOOK_MD}")
    if not SCREENSHOTS_DIR.exists():
        raise FileNotFoundError(f"Screenshots directory not found: {SCREENSHOTS_DIR}")

    md_text = RUNBOOK_MD.read_text(encoding="utf-8")
    entries = parse_runbook(md_text)
    if not entries:
        raise RuntimeError("No module entries parsed from CLIENT_RUNBOOK.md")

    page_info = load_page_info()
    build_pdf(entries, page_info)
    print(f"Generated PDF: {OUTPUT_PDF}")
    print(f"Entries: {len(entries)}")


if __name__ == "__main__":
    main()

