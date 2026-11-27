import type { Metadata } from "next";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import BasementVentilationCalculator from "@/components/tools/BasementVentilationCalculator";
import { ArrowLeft, Wind } from "lucide-react";

export const metadata: Metadata = {
  alternates: { canonical: "/tools/basement-ventilation" },
  title: "Basement Ventilation & Smoke Exhaust CFM Calculator (NBC 2016 Part 4)",
  description:
    "Calculate 6 ACH normal carbon monoxide ventilation, 12 ACH emergency fire smoke clearance CFM, and induction jet fan quantities for basement parking lots as per NBC 2016 and ASHRAE.",
  keywords: [
    "Basement ventilation calculator",
    "Smoke exhaust CFM calculation NBC",
    "12 ACH smoke clearance",
    "Car park jet fan sizing",
    "Basement exhaust fan CFM",
    "CO dilution ventilation Delhi Fire Service",
  ],
};

export default function BasementVentilationPage() {
  return (
    <main style={{ paddingBottom: "5rem" }}>
      {/* Top Bar */}
      <section style={{ backgroundColor: "var(--navy)", color: "#ffffff", padding: "3rem 0 2.5rem" }}>
        <div className="container">
          <Link
            href="/tools"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.4rem",
              color: "#cbd5e1",
              fontSize: "0.82rem",
              textDecoration: "none",
              marginBottom: "1rem",
              fontWeight: 600,
            }}
          >
            <ArrowLeft size={14} /> Back to Master Engineering Tools Suite
          </Link>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.4rem",
              fontSize: "0.72rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "var(--brand)",
              backgroundColor: "rgba(200,24,29,0.18)",
              padding: "0.22rem 0.6rem",
              borderRadius: "4px",
              marginBottom: "0.5rem",
            }}
          >
            <Wind size={12} /> NBC 2016 Part 4 Cl. 3.4.6 • ASHRAE 62.1
          </span>
          <h1
            style={{
              fontSize: "clamp(1.8rem, 3.2vw, 2.6rem)",
              fontWeight: 800,
              margin: "0 0 0.75rem",
              fontFamily: "var(--font-heading)",
            }}
          >
            Basement Car Park Ventilation &amp; Smoke Clearance Sizing Engine
          </h1>
          <p style={{ margin: 0, fontSize: "1rem", color: "#cbd5e1", maxWidth: "700px", lineHeight: 1.6 }}>
            Accurately size 6 ACH normal Carbon Monoxide ventilation, statutory 12 ACH emergency fire smoke exhaust, and impulse jet fan counts to guarantee fire officer clearance.
          </p>
        </div>
      </section>

      {/* Main Tool */}
      <section className="section">
        <div className="container">
          <BasementVentilationCalculator />
        </div>
      </section>

      {/* Guidelines */}
      <section className="section alt" style={{ borderTop: "1px solid var(--line)" }}>
        <div className="container">
          <SectionHeading
            eyebrow="Life Safety &amp; Fire Authority Standards"
            title="Basement Mechanical Ventilation Norms"
            subtitle="Statutory provisions under NBC 2016 Part 4 and Delhi Fire Service Rule 33."
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.25rem", marginTop: "1.5rem" }}>
            <div style={{ backgroundColor: "#ffffff", padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)", display: "block", marginBottom: "0.4rem" }}>
                Mandatory 12 ACH Emergency Extraction
              </strong>
              <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                In the event of a basement vehicle fire, dense toxic smoke quickly traps occupants. NBC Part 4 mandates minimum <strong>12 Air Changes per Hour</strong> to preserve visibility at floor level for firefighter access.
              </p>
            </div>

            <div style={{ backgroundColor: "#ffffff", padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)", display: "block", marginBottom: "0.4rem" }}>
                Class H High-Temperature Motors
              </strong>
              <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                All basement smoke exhaust fans must be powered by certified Class H insulated motors rated to operate continuously at <strong>250°C for at least 2 hours</strong> under full thermal loading.
              </p>
            </div>

            <div style={{ backgroundColor: "#ffffff", padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)", display: "block", marginBottom: "0.4rem" }}>
                Ductless Impulse Jet Fan Architecture
              </strong>
              <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                Modern commercial basements utilize high-velocity 50N/100N thrust jet fans to push air toward the exhaust shafts, eliminating expensive overhead sheet metal ducting and freeing up parking headroom.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
