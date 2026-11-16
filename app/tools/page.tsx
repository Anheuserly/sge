import type { Metadata } from "next";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import SmartProjectEstimator from "@/components/SmartProjectEstimator";
import FireNocComplianceChecker from "@/components/FireNocComplianceChecker";
import TenderPrequalificationVault from "@/components/TenderPrequalificationVault";
import {
  Calculator,
  ShieldCheck,
  FileText,
  CheckCircle2,
  PhoneCall,
  Flame,
  Zap,
  Cable,
  Droplets,
  Wind,
  ShieldAlert,
  BookOpen,
  Ruler,
  ArrowRight,
} from "lucide-react";
import { company } from "@/lib/content";

export const metadata: Metadata = {
  title: "Engineering Calculators, Sizing Engines & Fire NOC Diagnostics Suite",
  description:
    "Master engineering tools suite covering Hazen-Williams fire hydraulics, clean agent gas suppression, transformer sizing, LT cable voltage drop, earthing pit resistance, plumbing booster pumps, and basement smoke exhaust.",
  keywords: [
    "MEP Engineering Calculators",
    "Fire hydrant hydraulic sizing",
    "Transformer connected load calculator",
    "Cable voltage drop calculation IS 7098",
    "Clean agent FM 200 calculator",
    "Fire NOC NBC 2016 checker",
    "Basement smoke exhaust CFM",
    "Plumbing booster pump sizing",
  ],
};

const calculationEngines = [
  {
    title: "Fire Hydrant & Sprinkler Hydraulics",
    code: "IS:3844 • IS:15105 • NBC Part 4",
    desc: "Calculate Hazen-Williams pipe friction head loss, residual landing valve nozzle pressure (≥ 3.5 kg/cm²), and fire pump kW rating.",
    href: "/tools/fire-hydraulics",
    icon: Flame,
    badge: "Life Safety",
    color: "#c8181d",
  },
  {
    title: "Clean Agent Gas Flooding (FM-200 / Novec)",
    code: "NFPA 2001 • ISO 14520",
    desc: "Size extinguishing agent mass, cylinder quantities, and structural Pressure Relief Damper (PRD) venting for server rooms and data centers.",
    href: "/tools/gas-suppression",
    icon: ShieldAlert,
    badge: "Mission Critical",
    color: "#0b132b",
  },
  {
    title: "HT/LT Transformer & DG Sizing",
    code: "IS:2026 • IS:1180 • CEA Regulations",
    desc: "Compute diversity-adjusted maximum demand, 11kV/433V step-down transformer kVA, secondary full-load amps, and standby DG capacity.",
    href: "/tools/transformer-sizing",
    icon: Zap,
    badge: "Substations",
    color: "#0b132b",
  },
  {
    title: "LT Cable Sizing & Voltage Drop",
    code: "IS:7098 Part 1 • IS:1554 • BS:7671",
    desc: "Calculate cable ampacity derating (ambient temp + grouping), route voltage drop percentage, and cross-section requirements for XLPE armoured cables.",
    href: "/tools/cable-voltage-drop",
    icon: Cable,
    badge: "Electrical",
    color: "#0b132b",
  },
  {
    title: "Substation & Clean Earth Pit Sizing",
    code: "IS:3043 • IEEE 80 • CEA Regulations",
    desc: "Determine electrode ground resistance from soil resistivity (ρ), number of parallel chemical earth pits, and GI/Copper strip sizing.",
    href: "/tools/electrical-earthing",
    icon: ShieldCheck,
    badge: "Earthing Grid",
    color: "#0b132b",
  },
  {
    title: "Water Sump & Booster Pump Sizing",
    code: "NBC 2016 Part 9 • CPWD Manual",
    desc: "Calculate per capita LPCD water demand, underground/overhead tank storage split, and VFD hydro-pneumatic booster pump flow and head.",
    href: "/tools/water-sump-pumping",
    icon: Droplets,
    badge: "Plumbing / PHE",
    color: "#0b132b",
  },
  {
    title: "Basement Ventilation & Smoke Exhaust",
    code: "NBC Part 4 Cl. 3.4.6 • ASHRAE 62.1",
    desc: "Size 6 ACH normal carbon monoxide ventilation, 12 ACH emergency fire smoke exhaust CFM, and impulse induction jet fans.",
    href: "/tools/basement-ventilation",
    icon: Wind,
    badge: "HVAC / Smoke",
    color: "#0b132b",
  },
  {
    title: "Interactive BIS Standards & NBC Matrix",
    code: "BIS • NBC 2016 • CEA • NFPA",
    desc: "Searchable reference library of 40+ statutory Indian Standards covering testing frequencies, mandatory clauses, and equipment specifications.",
    href: "/tools/standards-codes",
    icon: BookOpen,
    badge: "Standards Library",
    color: "#c8181d",
  },
  {
    title: "MS & GI Heavy Class Pipe Schedules",
    code: "IS:1239 Part 1 & 2 • IS:3589",
    desc: "Interactive matrix of outer diameters, wall thicknesses, empty/water-filled weights, and hanger spans from 15mm to 300mm NB.",
    href: "/tools/pipe-schedules",
    icon: Ruler,
    badge: "Dimensions Matrix",
    color: "#0b132b",
  },
];

export default function SmartToolsPage() {
  const primaryPhone = company.phones[0] || "9871936847";

  return (
    <main style={{ paddingBottom: "5rem" }}>
      {/* Hero Banner */}
      <section
        style={{
          backgroundColor: "var(--navy)",
          color: "#ffffff",
          padding: "3.5rem 0 3rem",
          borderBottom: "1px solid var(--line)",
        }}
      >
        <div className="container">
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.45rem",
              fontSize: "0.76rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "var(--brand)",
              backgroundColor: "rgba(200,24,29,0.15)",
              padding: "0.3rem 0.75rem",
              borderRadius: "4px",
              marginBottom: "0.85rem",
            }}
          >
            <Calculator size={14} /> Master Engineering Intelligence &amp; Calculation Suite
          </span>
          <h1
            style={{
              fontSize: "clamp(2rem, 3.5vw, 3rem)",
              fontWeight: 800,
              margin: "0 0 1rem",
              fontFamily: "var(--font-heading)",
              lineHeight: 1.15,
            }}
          >
            MEP Engineering Calculators &amp; Statutory Diagnostics
          </h1>
          <p
            style={{
              fontSize: "clamp(1rem, 1.3vw, 1.15rem)",
              color: "#cbd5e1",
              maxWidth: "780px",
              margin: 0,
              lineHeight: 1.6,
            }}
          >
            An authoritative computational suite for architects, MEP consultants, facility directors, and contractors. Perform rigorous hydraulic checks, substation sizing, cable voltage drops, clean agent flooding, and statutory NBC 2016 compliance verification in real-time.
          </p>
        </div>
      </section>

      {/* SPECIALIZED CALCULATION ENGINES DIRECTORY (NEW) */}
      <section className="section" style={{ padding: "3rem 0", backgroundColor: "var(--surface-alt)", borderBottom: "1px solid var(--line)" }}>
        <div className="container">
          <SectionHeading
            eyebrow="Specialized Calculation Modules"
            title="Dedicated Engineering Sizing Engines"
            subtitle="Select a discipline below to launch dedicated formulas, interactive sliders, Indian Standards citations, and 1-click WhatsApp BOQ exports."
          />

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
              gap: "1.25rem",
              marginTop: "2rem",
            }}
          >
            {calculationEngines.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{
                    backgroundColor: "#ffffff",
                    borderRadius: "14px",
                    border: "1px solid var(--line)",
                    padding: "1.5rem",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    textDecoration: "none",
                    boxShadow: "0 2px 8px rgba(11,19,43,0.03)",
                    transition: "transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease",
                  }}
                >
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem" }}>
                      <div
                        style={{
                          width: "38px",
                          height: "38px",
                          borderRadius: "8px",
                          backgroundColor: "var(--surface-alt)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: item.color,
                        }}
                      >
                        <Icon size={20} />
                      </div>

                      <span
                        style={{
                          fontSize: "0.7rem",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          padding: "0.2rem 0.55rem",
                          borderRadius: "4px",
                          backgroundColor: "var(--surface-alt)",
                          color: "var(--navy)",
                          border: "1px solid var(--line)",
                        }}
                      >
                        {item.badge}
                      </span>
                    </div>

                    <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "var(--navy)", margin: "0 0 0.35rem" }}>
                      {item.title}
                    </h3>

                    <span style={{ fontSize: "0.74rem", fontWeight: 600, color: "var(--brand)", display: "block", marginBottom: "0.6rem" }}>
                      {item.code}
                    </span>

                    <p style={{ fontSize: "0.82rem", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                      {item.desc}
                    </p>
                  </div>

                  <div style={{ borderTop: "1px solid var(--line)", marginTop: "1.25rem", paddingTop: "0.85rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--navy)" }}>
                      Launch Engine
                    </span>
                    <ArrowRight size={14} style={{ color: "var(--brand)" }} />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quick Jump Bar for Core Embedded Tools */}
      <section
        style={{
          backgroundColor: "#ffffff",
          borderBottom: "1px solid var(--line)",
          padding: "0.85rem 0",
          position: "sticky",
          top: "70px",
          zIndex: 20,
        }}
      >
        <div className="container" style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Embedded Tools:
          </span>
          <a
            href="#project-estimator"
            style={{
              fontSize: "0.82rem",
              fontWeight: 600,
              color: "var(--navy)",
              backgroundColor: "var(--surface-alt)",
              padding: "0.35rem 0.8rem",
              borderRadius: "6px",
              border: "1px solid var(--line)",
              textDecoration: "none",
            }}
          >
            1. MEP &amp; Fire Estimator
          </a>
          <a
            href="#fire-noc-checker"
            style={{
              fontSize: "0.82rem",
              fontWeight: 600,
              color: "var(--navy)",
              backgroundColor: "var(--surface-alt)",
              padding: "0.35rem 0.8rem",
              borderRadius: "6px",
              border: "1px solid var(--line)",
              textDecoration: "none",
            }}
          >
            2. NBC 2016 Fire NOC Checker
          </a>
          <a
            href="#tender-dossier"
            style={{
              fontSize: "0.82rem",
              fontWeight: 600,
              color: "var(--navy)",
              backgroundColor: "var(--surface-alt)",
              padding: "0.35rem 0.8rem",
              borderRadius: "6px",
              border: "1px solid var(--line)",
              textDecoration: "none",
            }}
          >
            3. Tender Prequalification Pack
          </a>
        </div>
      </section>

      {/* Tool 1: Project Estimator */}
      <section id="project-estimator" className="section">
        <div className="container">
          <SectionHeading
            eyebrow="Core Tool 01 • Sizing & Budgeting"
            title="Interactive MEP & Fire Protection Project Estimator"
            subtitle="Configure facility parameters to generate instant pumping capacities, electrical substation load estimations, and empirical turnkey budget windows."
          />
          <SmartProjectEstimator />
        </div>
      </section>

      {/* Tool 2: Fire NOC Checker */}
      <section id="fire-noc-checker" className="section alt">
        <div className="container">
          <SectionHeading
            eyebrow="Core Tool 02 • Life-Safety Regulatory Audit"
            title="NBC 2016 & Delhi Fire Service (DFS) Compliance Diagnostic"
            subtitle="Evaluate building height, occupancy class, and basement footprints against statutory Indian Fire Safety norms to identify mandatory equipment."
          />
          <FireNocComplianceChecker />
        </div>
      </section>

      {/* Tool 3: Tender Vault */}
      <section id="tender-dossier" className="section">
        <div className="container">
          <SectionHeading
            eyebrow="Core Tool 03 • Consultant Verification"
            title="Institutional Contractor Prequalification Vault"
            subtitle="Inspect certified statutory registrations, audited financials, and past performance certificates for procurement evaluation."
          />
          <TenderPrequalificationVault />
        </div>
      </section>

      {/* Assistance CTA Strip */}
      <section className="section alt" style={{ borderTop: "1px solid var(--line)" }}>
        <div className="container">
          <div
            style={{
              backgroundColor: "var(--navy)",
              color: "#ffffff",
              padding: "2.5rem",
              borderRadius: "16px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "1.5rem",
            }}
          >
            <div>
              <h3 style={{ fontSize: "1.45rem", fontWeight: 800, margin: "0 0 0.5rem" }}>
                Need a Custom Engineering BOQ or Authority Representation?
              </h3>
              <p style={{ margin: 0, fontSize: "0.92rem", color: "#cbd5e1", maxWidth: "600px" }}>
                Our senior engineering heads and chief estimators provide tailored hydraulic calculations, electrical SLDs, and statutory fire authority representations.
              </p>
            </div>

            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              <a
                href={`tel:+91${primaryPhone}`}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.45rem",
                  padding: "0.85rem 1.4rem",
                  borderRadius: "8px",
                  backgroundColor: "var(--brand)",
                  color: "#ffffff",
                  fontWeight: 700,
                  fontSize: "0.9rem",
                  textDecoration: "none",
                }}
              >
                <PhoneCall size={15} /> Call Chief Estimator
              </a>
              <a
                href="/contact"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.45rem",
                  padding: "0.85rem 1.4rem",
                  borderRadius: "8px",
                  backgroundColor: "#ffffff",
                  color: "var(--navy)",
                  fontWeight: 700,
                  fontSize: "0.9rem",
                  textDecoration: "none",
                }}
              >
                Book Detailed Site Survey →
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
