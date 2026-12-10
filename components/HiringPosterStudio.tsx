"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  Building2,
  CalendarClock,
  Check,
  Copy,
  Download,
  FileText,
  Globe,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { company } from "@/lib/content";

type TemplateId = "mep-tender" | "accountant" | "site-engineer" | "autocad-3dsmax" | "all-four";
type ThemeId = "navy-crimson" | "executive-gold" | "clean-light";

interface PosterData {
  templateId: TemplateId;
  badgeText: string;
  roleTitle: string;
  department: string;
  experience: string;
  maxAge: string;
  qualification: string;
  salary: string;
  location: string;
  highlights: string[];
  phones: string;
  email: string;
  website: string;
  address: string;
}

const POSTER_PRESETS: Record<TemplateId, PosterData> = {
  "mep-tender": {
    templateId: "mep-tender",
    badgeText: "WE ARE HIRING • URGENT REQUIREMENT",
    roleTitle: "MEP Engineer & Tender Specialist",
    department: "MEP Engineering, Estimation & Tendering",
    experience: "5 Years Experience",
    maxAge: "Max Age: 30 Years",
    qualification: "B.Tech / Diploma (Mechanical / Electrical)",
    salary: "Competitive + Performance Incentives",
    location: "New Delhi HQ (Chattarpur Pahadi) / NCR Sites",
    highlights: [
      "5 Years hands-on MEP Estimation, BOQ Costing & Rate Analysis",
      "GeM, PSU & Private Sector Technical & Commercial Bid Preparation",
      "Fire Fighting, Plumbing, Electrical & HVAC System Design Review",
      "Proficiency in AutoCAD, MS Excel & NBC 2016 / IS Codes",
      "Site Coordination, Vendor Negotiations & Pre-Bid Queries",
    ],
    phones: `${company.phones[0]} / ${company.phones[1]}`,
    email: company.email,
    website: "www.sge.org.in",
    address: company.address,
  },
  accountant: {
    templateId: "accountant",
    badgeText: "WE ARE HIRING • IMMEDIATE JOINING",
    roleTitle: "Accountant",
    department: "Finance, Accounts & Statutory Compliance",
    experience: "2–5 Years Experience",
    maxAge: "Full-Time On-Site",
    qualification: "B.Com / M.Com (Tally Prime & GST Expert)",
    salary: "Best in Industry (Commensurate with Experience)",
    location: "New Delhi HQ (Chattarpur Pahadi)",
    highlights: [
      "Day-to-Day Bookkeeping, Ledger Scrutiny & Bank Reconciliation in Tally Prime",
      "Timely GST (GSTR-1, 2B, 3B), TDS, PF & ESI Return Filing & Compliance",
      "MEP Project RA Billing, Purchase Order & Sub-Contractor Bill Verification",
      "Client Invoicing, Payment Follow-ups & Monthly MIS Reporting",
      "Strong Command over MS Excel, E-Way Bill & E-Invoicing Portals",
    ],
    phones: `${company.phones[0]} / ${company.phones[1]}`,
    email: company.email,
    website: "www.sge.org.in",
    address: company.address,
  },
  "site-engineer": {
    templateId: "site-engineer",
    badgeText: "WE ARE HIRING • SITE OPERATIONS",
    roleTitle: "Site Engineer (MEP & Fire Fighting)",
    department: "Project Execution & Field Commissioning",
    experience: "2–5 Years Experience",
    maxAge: "Immediate Joining",
    qualification: "B.Tech / Diploma (Mechanical / Electrical)",
    salary: "Competitive + Site Conveyance",
    location: "Delhi NCR / Project Sites",
    highlights: [
      "Supervise Fire Hydrant, Sprinkler, Pump Room, Plumbing & Electrical Works",
      "Execute Layout Marking, Pipe Routing & Equipment Installation per Drawings",
      "Conduct Hydro-Testing, Flushing, Pressure Checks & Commissioning",
      "Coordinate Site Labour, Sub-Contractors & Daily Progress Reports (DPR)",
      "Ensure NBC 2016 Part-IV, IS Codes & Site Safety Compliance",
    ],
    phones: `${company.phones[0]} / ${company.phones[1]}`,
    email: company.email,
    website: "www.sge.org.in",
    address: company.address,
  },
  "autocad-3dsmax": {
    templateId: "autocad-3dsmax",
    badgeText: "WE ARE HIRING • DESIGN & 3D STUDIO",
    roleTitle: "AutoCAD Draftsman & 3D Designer",
    department: "CAD Drafting & 3ds Max Visualization",
    experience: "2–5 Years Experience",
    maxAge: "AutoCAD + 3ds Max",
    qualification: "Diploma / Certification in CAD & 3D Visualization",
    salary: "Best in Industry (Skill-Based)",
    location: "New Delhi HQ (Chattarpur Pahadi)",
    highlights: [
      "Prepare 2D MEP Shop Drawings, Sections & As-Built Layouts in AutoCAD",
      "Build Detailed 3D Architectural & MEP Models in AutoCAD & 3ds Max",
      "Create Photorealistic Renders, Lighting & Materials (V-Ray / Corona)",
      "Coordinate Fire Fighting, Plumbing, HVAC & Electrical Service Drawings",
      "Deliver Clean Print-Ready Submission & Tender Drawing Packages",
    ],
    phones: `${company.phones[0]} / ${company.phones[1]}`,
    email: company.email,
    website: "www.sge.org.in",
    address: company.address,
  },
  "all-four": {
    templateId: "all-four",
    badgeText: "MEGA RECRUITMENT DRIVE • 4 OPENINGS",
    roleTitle: "4 Open Positions at SGE",
    department: "Engineering, Design, Execution & Finance",
    experience: "2–5 Years Experience",
    maxAge: "Full-Time • New Delhi / NCR",
    qualification: "B.Tech / Diploma / B.Com / CAD & 3ds Max",
    salary: "Attractive Package + Growth",
    location: "Chattarpur Pahadi, New Delhi & NCR Sites",
    highlights: [
      "1. Accountant — Tally Prime, GST/TDS/PF/ESI, MEP RA Billing & Ledgers",
      "2. MEP Engineer & Tender Specialist — 5 Yrs Exp, Max Age 30, GeM/BOQ",
      "3. Site Engineer (MEP & Fire) — Hydrant, Sprinkler, Pump Room Execution",
      "4. AutoCAD Draftsman & 3D Designer — 2D CAD + 3ds Max 3D Renders",
    ],
    phones: `${company.phones[0]} / ${company.phones[1]}`,
    email: company.email,
    website: "www.sge.org.in",
    address: company.address,
  },
};

const THEMES: Record<
  ThemeId,
  {
    label: string;
    bg: string;
    cardBg: string;
    accent: string;
    accentSoft: string;
    text: string;
    muted: string;
    border: string;
    footerBg: string;
  }
> = {
  "navy-crimson": {
    label: "SGE Navy & Crimson",
    bg: "linear-gradient(155deg, #0b1324 0%, #172554 55%, #0f172a 100%)",
    cardBg: "rgba(255, 255, 255, 0.06)",
    accent: "#ef4444",
    accentSoft: "rgba(239, 68, 68, 0.16)",
    text: "#f8fafc",
    muted: "#cbd5e1",
    border: "rgba(148, 163, 184, 0.24)",
    footerBg: "rgba(2, 6, 23, 0.72)",
  },
  "executive-gold": {
    label: "Executive Gold",
    bg: "linear-gradient(155deg, #111827 0%, #1f2937 55%, #090d16 100%)",
    cardBg: "rgba(245, 158, 11, 0.07)",
    accent: "#f59e0b",
    accentSoft: "rgba(245, 158, 11, 0.18)",
    text: "#f9fafb",
    muted: "#d1d5db",
    border: "rgba(245, 158, 11, 0.3)",
    footerBg: "rgba(0, 0, 0, 0.68)",
  },
  "clean-light": {
    label: "Clean Corporate",
    bg: "linear-gradient(160deg, #ffffff 0%, #f1f5f9 100%)",
    cardBg: "#ffffff",
    accent: "#c8181d",
    accentSoft: "rgba(200, 24, 29, 0.1)",
    text: "#0f172a",
    muted: "#475569",
    border: "#cbd5e1",
    footerBg: "#0f172a",
  },
};

export default function HiringPosterStudio() {
  const [poster, setPoster] = useState<PosterData>(POSTER_PRESETS["mep-tender"]);
  const [themeId, setThemeId] = useState<ThemeId>("navy-crimson");
  const [exporting, setExporting] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const posterRef = useRef<HTMLDivElement | null>(null);

  const theme = THEMES[themeId];

  const switchTemplate = (id: TemplateId) => {
    setPoster(POSTER_PRESETS[id]);
  };

  const handleDownloadPng = async () => {
    if (!posterRef.current) return;
    setExporting("png");
    try {
      const canvas = await html2canvas(posterRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: null,
      });
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `SGE-Hiring-${poster.templateId}.png`;
      a.click();
    } finally {
      setExporting(null);
    }
  };

  const handleDownloadPdf = async () => {
    if (!posterRef.current) return;
    setExporting("pdf");
    try {
      const canvas = await html2canvas(posterRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: null,
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pdfW = pdf.internal.pageSize.getWidth();
      const pdfH = (canvas.height * pdfW) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfW, Math.min(pdfH, 297));
      pdf.save(`SGE-Hiring-${poster.templateId}.pdf`);
    } finally {
      setExporting(null);
    }
  };

  const handleCopyPostText = async () => {
    const text = [
      `🔥 ${poster.badgeText}`,
      `${company.name} (Est. ${company.founded} | ${company.iso})`,
      ``,
      `📌 Position: ${poster.roleTitle}`,
      `⏳ Experience: ${poster.experience}`,
      `👤 Eligibility: ${poster.maxAge}`,
      `🎓 Qualification: ${poster.qualification}`,
      `📍 Location: ${poster.location}`,
      ``,
      `Key Responsibilities:`,
      ...poster.highlights.map((h) => `✅ ${h}`),
      ``,
      `📩 Send your CV to: ${poster.email}`,
      `📞 Call / WhatsApp: ${poster.phones}`,
      `🌐 Website: https://${poster.website}`,
      `🏢 Office: ${poster.address}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard errors in restricted contexts
    }
  };

  return (
    <div style={{ maxWidth: 1240, margin: "0 auto", padding: "32px 20px 64px" }}>
      {/* Top Bar */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          marginBottom: 28,
        }}
      >
        <div>
          <Link
            href="/careers"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              color: "#64748b",
              fontSize: "0.88rem",
              fontWeight: 600,
              textDecoration: "none",
              marginBottom: 8,
            }}
          >
            <ArrowLeft size={15} /> Back to Careers
          </Link>
          <h1
            style={{
              margin: 0,
              fontSize: "clamp(1.6rem, 3vw, 2.25rem)",
              fontWeight: 800,
              color: "#0f172a",
            }}
          >
            SGE Hiring Poster Studio
          </h1>
          <p style={{ margin: "6px 0 0", color: "#64748b", fontSize: "0.95rem" }}>
            Ready-to-share recruitment posters with Shree Ganesh Enterprises branding, contact info &amp; instant PNG/PDF export.
          </p>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <button
            type="button"
            onClick={handleCopyPostText}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "10px 16px",
              borderRadius: 10,
              border: "1px solid #cbd5e1",
              backgroundColor: "#ffffff",
              color: "#0f172a",
              fontWeight: 700,
              fontSize: "0.86rem",
              cursor: "pointer",
            }}
          >
            {copied ? <Check size={16} color="#16a34a" /> : <Copy size={16} />}
            {copied ? "Copied Job Text!" : "Copy WhatsApp / LinkedIn Text"}
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={exporting !== null}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "10px 18px",
              borderRadius: 10,
              border: "none",
              backgroundColor: "#0f172a",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "0.86rem",
              cursor: "pointer",
            }}
          >
            <Download size={16} />
            {exporting === "png" ? "Exporting PNG..." : "Download PNG"}
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={exporting !== null}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "10px 18px",
              borderRadius: 10,
              border: "none",
              backgroundColor: "#c8181d",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "0.86rem",
              cursor: "pointer",
            }}
          >
            <FileText size={16} />
            {exporting === "pdf" ? "Exporting PDF..." : "Download A4 PDF"}
          </button>
        </div>
      </div>

      {/* Main 2-Column Studio Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
          gap: 28,
          alignItems: "start",
        }}
      >
        {/* Left: Controls & Live Editor */}
        <div
          style={{
            backgroundColor: "#f8fafc",
            border: "1px solid #e2e8f0",
            borderRadius: 16,
            padding: 22,
            display: "grid",
            gap: 18,
          }}
        >
          {/* Template Switcher */}
          <div>
            <div style={{ fontSize: "0.76rem", fontWeight: 800, color: "#475569", textTransform: "uppercase", marginBottom: 8 }}>
              1. Select Recruitment Poster Template
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {(
                [
                  { id: "mep-tender", title: "MEP & Tender Engineer", sub: "Max Age 30 • 5 Yrs Exp" },
                  { id: "accountant", title: "Accountant", sub: "Tally • GST • Billing" },
                  { id: "site-engineer", title: "Site Engineer", sub: "MEP & Fire Execution" },
                  { id: "autocad-3dsmax", title: "AutoCAD + 3ds Max", sub: "2D CAD & 3D Renders" },
                ] as const
              ).map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => switchTemplate(tpl.id)}
                  style={{
                    padding: "11px 13px",
                    borderRadius: 10,
                    border: poster.templateId === tpl.id ? "2px solid #c8181d" : "1px solid #cbd5e1",
                    backgroundColor: poster.templateId === tpl.id ? "rgba(200, 24, 29, 0.08)" : "#ffffff",
                    color: "#0f172a",
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: "0.86rem" }}>{tpl.title}</div>
                  <div style={{ fontSize: "0.73rem", color: "#64748b", marginTop: 2 }}>{tpl.sub}</div>
                </button>
              ))}
              <button
                type="button"
                onClick={() => switchTemplate("all-four")}
                style={{
                  gridColumn: "1 / -1",
                  padding: "11px 14px",
                  borderRadius: 10,
                  border: poster.templateId === "all-four" ? "2px solid #c8181d" : "1px solid #cbd5e1",
                  backgroundColor: poster.templateId === "all-four" ? "rgba(200, 24, 29, 0.08)" : "#ffffff",
                  color: "#0f172a",
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <div style={{ fontWeight: 800, fontSize: "0.86rem" }}>All 4 Vacancies (Combined Hiring Flyer)</div>
                <div style={{ fontSize: "0.73rem", color: "#64748b", marginTop: 2 }}>
                  Accountant + MEP Tender + Site Engineer + AutoCAD &amp; 3ds Max
                </div>
              </button>
            </div>
          </div>

          {/* Theme Switcher */}
          <div>
            <div style={{ fontSize: "0.76rem", fontWeight: 800, color: "#475569", textTransform: "uppercase", marginBottom: 8 }}>
              2. Poster Visual Theme
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {(Object.keys(THEMES) as ThemeId[]).map((tid) => (
                <button
                  key={tid}
                  type="button"
                  onClick={() => setThemeId(tid)}
                  style={{
                    padding: "8px 12px",
                    borderRadius: 8,
                    border: themeId === tid ? "2px solid #0f172a" : "1px solid #cbd5e1",
                    backgroundColor: themeId === tid ? "#0f172a" : "#ffffff",
                    color: themeId === tid ? "#ffffff" : "#334155",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {THEMES[tid].label}
                </button>
              ))}
            </div>
          </div>

          {/* Editable Fields */}
          <div style={{ display: "grid", gap: 12 }}>
            <div style={{ fontSize: "0.76rem", fontWeight: 800, color: "#475569", textTransform: "uppercase" }}>
              3. Customize Details (Live Preview)
            </div>

            <label style={{ display: "grid", gap: 4, fontSize: "0.78rem", fontWeight: 700, color: "#334155" }}>
              Job Title
              <input
                type="text"
                value={poster.roleTitle}
                onChange={(e) => setPoster((p) => ({ ...p, roleTitle: e.target.value }))}
                style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: "0.85rem" }}
              />
            </label>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <label style={{ display: "grid", gap: 4, fontSize: "0.78rem", fontWeight: 700, color: "#334155" }}>
                Experience
                <input
                  type="text"
                  value={poster.experience}
                  onChange={(e) => setPoster((p) => ({ ...p, experience: e.target.value }))}
                  style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: "0.85rem" }}
                />
              </label>
              <label style={{ display: "grid", gap: 4, fontSize: "0.78rem", fontWeight: 700, color: "#334155" }}>
                Age / Mode Badge
                <input
                  type="text"
                  value={poster.maxAge}
                  onChange={(e) => setPoster((p) => ({ ...p, maxAge: e.target.value }))}
                  style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: "0.85rem" }}
                />
              </label>
            </div>

            <label style={{ display: "grid", gap: 4, fontSize: "0.78rem", fontWeight: 700, color: "#334155" }}>
              Qualification
              <input
                type="text"
                value={poster.qualification}
                onChange={(e) => setPoster((p) => ({ ...p, qualification: e.target.value }))}
                style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: "0.85rem" }}
              />
            </label>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <label style={{ display: "grid", gap: 4, fontSize: "0.78rem", fontWeight: 700, color: "#334155" }}>
                Contact Phone(s)
                <input
                  type="text"
                  value={poster.phones}
                  onChange={(e) => setPoster((p) => ({ ...p, phones: e.target.value }))}
                  style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: "0.85rem" }}
                />
              </label>
              <label style={{ display: "grid", gap: 4, fontSize: "0.78rem", fontWeight: 700, color: "#334155" }}>
                Email
                <input
                  type="text"
                  value={poster.email}
                  onChange={(e) => setPoster((p) => ({ ...p, email: e.target.value }))}
                  style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: "0.85rem" }}
                />
              </label>
            </div>

            <label style={{ display: "grid", gap: 4, fontSize: "0.78rem", fontWeight: 700, color: "#334155" }}>
              Key Responsibilities (1 per line)
              <textarea
                rows={5}
                value={poster.highlights.join("\n")}
                onChange={(e) =>
                  setPoster((p) => ({
                    ...p,
                    highlights: e.target.value.split("\n").filter((l) => l.trim().length > 0),
                  }))
                }
                style={{
                  padding: "8px 10px",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  fontSize: "0.82rem",
                  lineHeight: 1.45,
                  resize: "vertical",
                }}
              />
            </label>
          </div>
        </div>

        {/* Right: Live Exportable Poster Canvas */}
        <div style={{ display: "flex", justifyContent: "center" }}>
          <div
            ref={posterRef}
            aria-label={`Hiring poster preview for ${poster.roleTitle}`}
            style={{
              width: "100%",
              maxWidth: 540,
              minHeight: 720,
              background: theme.bg,
              color: theme.text,
              borderRadius: 18,
              overflow: "hidden",
              boxShadow: "0 24px 60px rgba(15, 23, 42, 0.28)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              border: `1px solid ${theme.border}`,
              position: "relative",
            }}
          >
            {/* Top Accent Bar */}
            <div style={{ height: 7, background: `linear-gradient(90deg, ${theme.accent}, #f59e0b)` }} />

            {/* Header: Logo + Company Identity */}
            <div style={{ padding: "22px 26px 14px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <img
                    src="/shreeganeshlogo.jpeg"
                    alt="Shree Ganesh Enterprises Logo"
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 10,
                      objectFit: "cover",
                      border: `2px solid ${theme.accent}`,
                      backgroundColor: "#fff",
                    }}
                  />
                  <div>
                    <div style={{ fontSize: "1.05rem", fontWeight: 800, letterSpacing: "0.01em" }}>
                      {company.name}
                    </div>
                    <div style={{ fontSize: "0.72rem", color: theme.muted, marginTop: 2 }}>
                      Est. {company.founded} &bull; {company.iso}
                    </div>
                  </div>
                </div>
                <span
                  style={{
                    padding: "5px 10px",
                    borderRadius: 999,
                    backgroundColor: theme.accentSoft,
                    border: `1px solid ${theme.accent}`,
                    color: themeId === "clean-light" ? theme.accent : "#fff",
                    fontSize: "0.66rem",
                    fontWeight: 800,
                    letterSpacing: "0.05em",
                    whiteSpace: "nowrap",
                  }}
                >
                  NEW DELHI HQ
                </span>
              </div>

              {/* Hiring Banner */}
              <div style={{ marginTop: 20 }}>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "5px 12px",
                    borderRadius: 6,
                    backgroundColor: theme.accent,
                    color: "#ffffff",
                    fontSize: "0.72rem",
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                  }}
                >
                  <Sparkles size={13} /> {poster.badgeText}
                </div>
                <h2
                  style={{
                    margin: "12px 0 4px",
                    fontSize: "1.85rem",
                    fontWeight: 900,
                    lineHeight: 1.15,
                    letterSpacing: "-0.02em",
                    color: theme.text,
                  }}
                >
                  {poster.roleTitle}
                </h2>
                <div style={{ fontSize: "0.86rem", color: theme.muted, fontWeight: 600 }}>
                  {poster.department}
                </div>
              </div>

              {/* Eligibility Pills */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 10,
                  marginTop: 18,
                }}
              >
                <div
                  style={{
                    padding: "10px 12px",
                    borderRadius: 10,
                    backgroundColor: theme.cardBg,
                    border: `1px solid ${theme.border}`,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <CalendarClock size={18} color={theme.accent} />
                  <div>
                    <div style={{ fontSize: "0.65rem", color: theme.muted, textTransform: "uppercase", fontWeight: 700 }}>
                      Experience
                    </div>
                    <div style={{ fontSize: "0.86rem", fontWeight: 800 }}>{poster.experience}</div>
                  </div>
                </div>

                <div
                  style={{
                    padding: "10px 12px",
                    borderRadius: 10,
                    backgroundColor: theme.cardBg,
                    border: `1px solid ${theme.border}`,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <UserCheck size={18} color={theme.accent} />
                  <div>
                    <div style={{ fontSize: "0.65rem", color: theme.muted, textTransform: "uppercase", fontWeight: 700 }}>
                      Eligibility
                    </div>
                    <div style={{ fontSize: "0.86rem", fontWeight: 800 }}>{poster.maxAge}</div>
                  </div>
                </div>
              </div>

              {/* Qualification & Location */}
              <div
                style={{
                  marginTop: 10,
                  padding: "10px 12px",
                  borderRadius: 10,
                  backgroundColor: theme.cardBg,
                  border: `1px solid ${theme.border}`,
                  display: "grid",
                  gap: 6,
                  fontSize: "0.79rem",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Briefcase size={15} color={theme.accent} />
                  <span>
                    <strong>Qualification:</strong> {poster.qualification}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <MapPin size={15} color={theme.accent} />
                  <span>
                    <strong>Location:</strong> {poster.location}
                  </span>
                </div>
              </div>

              {/* Key Responsibilities */}
              <div style={{ marginTop: 18 }}>
                <div
                  style={{
                    fontSize: "0.72rem",
                    fontWeight: 800,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    color: theme.accent,
                    marginBottom: 8,
                  }}
                >
                  Role &amp; Responsibilities
                </div>
                <div style={{ display: "grid", gap: 7 }}>
                  {poster.highlights.map((item, idx) => (
                    <div key={idx} style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: "0.8rem", lineHeight: 1.4 }}>
                      <BadgeCheck size={16} color={theme.accent} style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer: Contact & Apply CTA */}
            <div
              style={{
                backgroundColor: theme.footerBg,
                color: "#f8fafc",
                padding: "16px 26px 18px",
                borderTop: `1px solid ${theme.border}`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  marginBottom: 10,
                }}
              >
                <div style={{ fontSize: "0.78rem", fontWeight: 800, color: "#f59e0b", letterSpacing: "0.04em" }}>
                  APPLY NOW — SEND YOUR RESUME
                </div>
                <div style={{ fontSize: "0.74rem", fontWeight: 700, color: "#cbd5e1" }}>
                  {poster.salary}
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 8,
                  fontSize: "0.76rem",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <Phone size={14} color="#38bdf8" />
                  <span style={{ fontWeight: 700 }}>{poster.phones}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <Mail size={14} color="#38bdf8" />
                  <span style={{ fontWeight: 700 }}>{poster.email}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <Globe size={14} color="#38bdf8" />
                  <span>{poster.website}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <Building2 size={14} color="#38bdf8" />
                  <span>Fire • Plumbing • Electrical • AMC</span>
                </div>
              </div>

              <div style={{ marginTop: 8, fontSize: "0.68rem", color: "#94a3b8", lineHeight: 1.35 }}>
                {poster.address}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
