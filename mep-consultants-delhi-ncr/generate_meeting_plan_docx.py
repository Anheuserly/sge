#!/usr/bin/env python3
"""
Generates a 2-Page Practical Business Acquisition & Execution Procedure Playbook (.docx)
with NO tables and NO attached consultant list for SHREE GANESH ENTERPRISES (SGE):
Saturday Strategy Meeting — How to Get Projects & Step-by-Step Procedure to Achieve ₹2.00 Crore by March 2027.
"""

import os
from datetime import datetime
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls
from docx.shared import Inches, Pt, RGBColor

NAVY_RGB = RGBColor(0x0B, 0x13, 0x2B)
CRIMSON_RGB = RGBColor(0xC8, 0x18, 0x1D)
MUTED_RGB = RGBColor(0x47, 0x55, 0x69)


def add_section_heading(doc, title: str):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.keep_with_next = True

    r = p.add_run(title.upper())
    r.font.name = "Arial"
    r.font.size = Pt(11)
    r.font.bold = True
    r.font.color.rgb = CRIMSON_RGB

    pPr = p._p.get_or_add_pPr()
    pBdr = parse_xml(
        f'<w:pBdr {nsdecls("w")}>'
        f'<w:bottom w:val="single" w:sz="8" w:space="2" w:color="CBD5E1"/>'
        f"</w:pBdr>"
    )
    pPr.append(pBdr)
    return p


def add_sub_heading(doc, title: str):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.keep_with_next = True

    r = p.add_run(title)
    r.font.name = "Arial"
    r.font.size = Pt(10)
    r.font.bold = True
    r.font.color.rgb = NAVY_RGB
    return p


def add_point(doc, bold_lead: str, body_text: str):
    p = doc.add_paragraph(style="List Bullet")
    p.paragraph_format.space_before = Pt(1.5)
    p.paragraph_format.space_after = Pt(2.5)
    p.paragraph_format.line_spacing = 1.12

    r1 = p.add_run(bold_lead)
    r1.font.name = "Arial"
    r1.font.size = Pt(9.5)
    r1.font.bold = True
    r1.font.color.rgb = NAVY_RGB

    r2 = p.add_run(body_text)
    r2.font.name = "Arial"
    r2.font.size = Pt(9.5)
    r2.font.color.rgb = NAVY_RGB
    return p


def build_two_page_playbook() -> Document:
    doc = Document()

    for section in doc.sections:
        section.top_margin = Inches(0.5)
        section.bottom_margin = Inches(0.5)
        section.left_margin = Inches(0.6)
        section.right_margin = Inches(0.6)

    normal_style = doc.styles["Normal"]
    normal_style.font.name = "Arial"
    normal_style.font.size = Pt(9.5)
    normal_style.font.color.rgb = NAVY_RGB

    # -----------------------------------------------------------------------
    # DOCUMENT HEADER
    # -----------------------------------------------------------------------
    p_head = doc.add_paragraph()
    p_head.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p_head.paragraph_format.space_before = Pt(0)
    p_head.paragraph_format.space_after = Pt(4)

    r_co = p_head.add_run("SHREE GANESH ENTERPRISES (SGE)\n")
    r_co.font.name = "Arial"
    r_co.font.size = Pt(16)
    r_co.font.bold = True
    r_co.font.color.rgb = NAVY_RGB

    r_title = p_head.add_run(
        "SATURDAY STRATEGY MEETING PLAYBOOK — HOW TO GET PROJECTS & STEP-BY-STEP PROCEDURE TO ACHIEVE ₹2.00 CRORE BY MARCH 2027\n"
    )
    r_title.font.name = "Arial"
    r_title.font.size = Pt(10.5)
    r_title.font.bold = True
    r_title.font.color.rgb = CRIMSON_RGB

    r_meta = p_head.add_run(
        f"Meeting Date: Saturday, {datetime.now().strftime('%d %B %Y')}   |   "
        "Target Window: Nov 2026 – Mar 2027 (5 Months)   |   "
        "Core Scope: Fire Fighting, Electrical, Plumbing (PHE), HVAC & AMC"
    )
    r_meta.font.name = "Arial"
    r_meta.font.size = Pt(8.5)
    r_meta.font.bold = True
    r_meta.font.color.rgb = MUTED_RGB

    # -----------------------------------------------------------------------
    # PART 1: HOW & WHERE WE WILL GET PROJECTS IN DELHI NCR (6 PROVEN CHANNELS)
    # -----------------------------------------------------------------------
    add_section_heading(doc, "Part 1: How We Get Projects — 6 Practical Lead & Tender Channels in Delhi NCR")

    add_sub_heading(doc, "Channel 1: MEP Consultants & PMCs (Where 60% of Commercial & Industrial BOQs Originate)")
    add_point(
        doc,
        "Why This Works: ",
        "Factory owners, builders, hospitals, and corporates in Delhi NCR do not float MEP tenders themselves—their appointed MEP Consultant or Project Management Consultant (PMC like CBRE, JLL, Cushman & Wakefield, Colliers, Edifice) prepares the BOQ and invites 3 to 5 pre-qualified contractors to quote.",
    )
    add_point(
        doc,
        "How We Get the Project: ",
        "Every week (Tuesday to Thursday), visit 5 to 6 MEP Consultant offices across Okhla, Nehru Place, Noida (Sec-6, 62, 63, 67, 142), and Gurugram (Cyber City, Sohna Road, Udyog Vihar). Meet the Head of Tendering/Estimation with our printed Pre-Qualification file and ask specifically to be added to the bidder list for upcoming ₹15 Lacs to ₹1.00 Crore packages.",
    )

    add_sub_heading(doc, "Channel 2: Sub-Contracting from Turnkey Interior Fit-Out & Civil Main Contractors (Fastest Orders)")
    add_point(
        doc,
        "Why This Works: ",
        "Corporate interior turnkey firms (Space Matrix, Zyeta, Flipspaces, Vestian, Cherry Hill, DSP Design) and Civil Main Contractors win new office floors and industrial shells every week in Gurugram and Noida. They do not have in-house MEP execution teams and urgently sub-contract Fire Sprinklers, Electrical Cabling/Panels, PHE Toilet Piping, and HVAC Ducting.",
    )
    add_point(
        doc,
        "How We Get the Project: ",
        "Meet the Procurement / MEP Package Managers of 15 active Interior & Civil Turnkey firms in Noida and Gurugram. Show our Flipkart (F1 Info Solutions) and Sarvada Building Solutions (DLF Gurugram) completion certificates and guarantee them a 48-hour BOQ pricing turnaround and immediate site labor mobilization.",
    )

    add_sub_heading(doc, "Channel 3: Noida & Greater Noida Data Center & Industrial Expansion Packages (Our Strongest Edge)")
    add_point(
        doc,
        "Why This Works: ",
        "Very few contractors in NCR hold real Data Center Completion Certificates—SGE/SSE has completed ₹123.96 Lacs at AdaniConneX Data Center (Noida) and ₹47.00 Lacs at Colt / DC Development Data Center (Sec-62 Noida). Sector-62, Sector-142, and Greater Noida Knowledge Park-V are booming with new Data Centers and electronics plants.",
    )
    add_point(
        doc,
        "How We Get the Project: ",
        "Directly approach Project Heads at under-construction Data Centers and Industrial Plants in Noida, Greater Noida (Ecotech), Faridabad, and Manesar for Balance-of-Plant (BoP) works—such as Fire Hydrant Ring Mains, Pump Rooms, Sump/PHE Piping, Earthing Grids, Cable Trays, and External Electrification—which are awarded quickly on a 3-quote basis.",
    )

    add_sub_heading(doc, "Channel 4: Free Fire & Electrical Safety Audits for Factories, Hospitals & Commercial Towers")
    add_point(
        doc,
        "Why This Works: ",
        "Thousands of existing factories, warehouses, hospitals, schools, and commercial buildings in Okhla, Bawana, Patparganj, Noida Phase-2, Ghaziabad, and Faridabad have defunct fire hydrant systems, dead alarm panels, or overloaded electrical panels and urgently need Fire NOC renewal or insurance compliance.",
    )
    add_point(
        doc,
        "How We Get the Project: ",
        "Offer a 'Free 2-Hour Fire & Electrical Compliance Walkthrough' to Facility Managers and Factory Owners. Submit a 2-page Photographic Defect Report within 24 hours along with a ₹10 Lacs to ₹25 Lacs Rectification & Fire NOC Proposal. Because we diagnose the problem first, we win the work directly without a 10-vendor price war.",
    )

    add_sub_heading(doc, "Channel 5: Year-End Corporate Budget Exhaustion (Nov–March Capex) & Past Client Referrals")
    add_point(
        doc,
        "Why This Works: ",
        "Between November and March, MNCs, automobile plants, and government/PSU bodies must utilize their approved FY 2026–27 Maintenance & Capex budgets before March 31 or lose the budget allocation.",
    )
    add_point(
        doc,
        "How We Get the Project: ",
        "Reconnect this week with every past client (AdaniConneX, Colt, Flipkart, DLF/Sarvada, Maharaja Appliances, Honda Cars India, Rama Krishna Electro) and ask: (1) What pending electrical, fire, or plumbing upgrade is planned before March? and (2) Can you refer us to 2 other Plant/Facility Heads in your network?",
    )

    add_sub_heading(doc, "Channel 6: AMC MEP App Onboarding as an Entry Door to High-Value Retrofit Works")
    add_point(
        doc,
        "Why This Works: ",
        "Once SGE is inside a building as the Annual Maintenance (AMC) partner for Fire, Electrical, Plumbing, or HVAC, every pump overhaul, panel replacement, chiller repair, and new floor modification comes directly to SGE without tender competition.",
    )
    add_point(
        doc,
        "How We Get the Project: ",
        "Pitch our digital AMC MEP App to Commercial Complex Managers, RWAs, Hospitals, and Warehouses at competitive annual rates (₹1.5L to ₹3.0L/year) to lock in 10–12 sites, then upsell high-margin spare parts, retrofits, and system upgrades.",
    )

    # -----------------------------------------------------------------------
    # PART 2: STEP-BY-STEP OPERATING PROCEDURE (FROM ENQUIRY TO BILLING ₹2 CR)
    # -----------------------------------------------------------------------
    add_section_heading(doc, "Part 2: Step-by-Step Procedure — From Receiving Enquiry to Winning & Billing")

    add_point(
        doc,
        "Step 1 — Same-Day Pre-Qualification & Digital Profile Dispatch (Within 2 Hours of Lead): ",
        "Whenever a consultant, PMC, or client shares a requirement, immediately send our Pre-Qualification Pack via Email & WhatsApp (Company Profile PDF + Live Website Links /about#projects & /about#credentials + GST, ISO, MSME, ESI/PF + 4 Top Completion Certificates). For tenders above ₹25 Lacs, hand-deliver a spiral-bound hard copy the next morning.",
    )
    add_point(
        doc,
        "Step 2 — Mandatory Physical Site Survey Before Quoting (Within 48 Hours): ",
        "Never quote a BOQ blindly from the office. An SGE Engineer must visit the project site, inspect shaft/ceiling heights, check material unloading access, and identify 2–3 practical technical gaps in the BOQ. Discussing these site observations with the Consultant/Client proves SGE's technical competence before commercial opening.",
    )
    add_point(
        doc,
        "Step 3 — Back-to-Back OEM Vendor Locking & Value-Engineered BOQ Submission (Day 3 to 5): ",
        "Collect distributor-level project pricing for major materials (Pipes, Pumps, Valves, Sprinklers, Cables, Panels, Switchgear) before submitting the quote. Always submit two options: (A) Strict As-Per-BOQ Quote, and (B) A Value-Engineered Alternate Option offering 8%–12% cost savings to the client using approved equivalent makes.",
    )
    add_point(
        doc,
        "Step 4 — Techno-Commercial Negotiation with Execution Bar-Chart (Day 6 to 10): ",
        "Within 48 hours of submitting a quote, request a face-to-face Techno-Commercial meeting. Carry a 1-page Project Execution Schedule (Bar Chart) showing exact weekly milestones and material delivery dates. Clients readily pay 3%–5% more to a contractor who guarantees timely handover before March.",
    )
    add_point(
        doc,
        "Step 5 — Smart Work-Order Payment Terms (Front-Loading Cash Flow via Material Billing): ",
        "To achieve ₹2.00 Crore in actual billed revenue by March 27, prioritize Supply + Installation (SITC) contracts and lock payment terms as: 10%–15% Mobilization Advance + 60%–65% Pro-Rata on Material Delivery at Site + 15% on Installation + 10% on Testing & Handover. Delivering panels, pumps, cables, and pipes early allows us to bill 70%+ of the contract value within 2–3 weeks of PO!",
    )
    add_point(
        doc,
        "Step 6 — Fortnightly Measurement Sheets & 15-Day Running Account (RA) Billing Procedure: ",
        "Every alternate Thursday, Site Engineers must get physical Joint Measurement Sheets signed by the Client/PMC Engineer for all laid pipes, cables, trays, and equipment. Accounts must raise the GST Running Bill every 15 days without waiting for full project completion.",
    )

    # -----------------------------------------------------------------------
    # PART 3: WEEKLY DISCIPLINE & CONVERSION FORMULA TO GUARANTEE ₹2 CRORE
    # -----------------------------------------------------------------------
    add_section_heading(doc, "Part 3: The Weekly Formula & Team Roles (Starting This Monday)")

    add_point(
        doc,
        "The ₹10 Crore Bid Pipeline Rule: ",
        "In MEP contracting, a strong contractor wins 1 out of every 4 to 5 tenders (20%–25% conversion rate). Therefore, to win ₹2.00 Crore of work orders between November and January, SGE must price and submit ₹2.00 Crore to ₹2.50 Crore of qualified BOQ tenders every single month (3 to 4 tenders per week).",
    )
    add_point(
        doc,
        "Daily & Weekly Targets for Business Development / Tendering: ",
        "Make 10 outreach calls/emails per day to MEP Consultants, Interior Turnkey Contractors, and Industrial Facility Heads; conduct 5 in-person office/site visits per week; and submit 3 to 4 priced BOQs every week.",
    )
    add_point(
        doc,
        "Saturday 4:00 PM Review Ritual (Every Week Until March 27, 2027): ",
        "Hold a fixed 30-minute review every Saturday to audit: (1) How many new BOQs were received this week, (2) Total ₹ value of quotations submitted, (3) Follow-up status on pending negotiations, and (4) Total ₹ value of RA Bills submitted and collected.",
    )

    return doc


def main():
    doc = build_two_page_playbook()
    out_paths = [
        "/Volumes/HP_P500/GitHub/sge/SGE_2_Crore_Target_March_2027_Saturday_Meeting_Plan.docx",
        "/Volumes/HP_P500/GitHub/sge/mep-consultants-delhi-ncr/SGE_2_Crore_Target_March_2027_Saturday_Meeting_Plan.docx",
    ]
    for p in out_paths:
        os.makedirs(os.path.dirname(p), exist_ok=True)
        doc.save(p)
        print(f"Saved 2-page playbook Word document -> {p}")


if __name__ == "__main__":
    main()
