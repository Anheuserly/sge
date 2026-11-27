import type { Metadata } from "next";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import FireHydraulicsCalculator from "@/components/tools/FireHydraulicsCalculator";
import { ArrowLeft, Flame, ShieldCheck, Download } from "lucide-react";

export const metadata: Metadata = {
  alternates: { canonical: "/tools/fire-hydraulics" },
  title: "Fire Hydrant Pipe Friction Loss & Sprinkler Sizing Calculator (NBC 2016)",
  description:
    "Hazen-Williams pressure loss calculator for fire hydrant networks, automatic sprinkler water demand, and fire pump kW ratings conforming to NBC 2016 Part 4 and IS:3844.",
  keywords: [
    "Hazen Williams fire calculator",
    "Fire hydrant pressure loss calculator",
    "Sprinkler flow demand IS 15105",
    "Fire pump motor kW calculation",
    "NBC 2016 fire pipe sizing",
    "Residual pressure landing valve",
  ],
};

export default function FireHydraulicsPage() {
  return (
    <main style={{ paddingBottom: "5rem" }}>
      {/* Breadcrumb / Top Bar */}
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
            <Flame size={12} /> NBC 2016 Part 4 • IS:3844 • IS:15105
          </span>
          <h1
            style={{
              fontSize: "clamp(1.8rem, 3.2vw, 2.6rem)",
              fontWeight: 800,
              margin: "0 0 0.75rem",
              fontFamily: "var(--font-heading)",
            }}
          >
            Fire Hydrant &amp; Sprinkler Hazen-Williams Hydraulic Sizing Engine
          </h1>
          <p style={{ margin: 0, fontSize: "1rem", color: "#cbd5e1", maxWidth: "700px", lineHeight: 1.6 }}>
            Accurately evaluate friction pressure losses, verify minimum statutory residual pressure at remotest landing valves (≥ 3.5 kg/cm²), and size primary fire pump motor kW.
          </p>
        </div>
      </section>

      {/* Main Tool Container */}
      <section className="section">
        <div className="container">
          <FireHydraulicsCalculator />
        </div>
      </section>

      {/* Engineering References Strip */}
      <section className="section alt" style={{ borderTop: "1px solid var(--line)" }}>
        <div className="container">
          <SectionHeading
            eyebrow="Indian Standards Specification"
            title="Design Standards & Compliance Guidelines"
            subtitle="Key statutory thresholds mandated by the National Building Code of India and Delhi Fire Service."
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.25rem", marginTop: "1.5rem" }}>
            <div style={{ backgroundColor: "#ffffff", padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)", display: "block", marginBottom: "0.4rem" }}>
                Residual Landing Valve Pressure
              </strong>
              <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                Clause 5.1 of NBC 2016 mandates that the running pressure at the remotest outlet shall not be less than <strong>3.5 kg/cm² (3.5 Bar)</strong> and shall not exceed 7.0 kg/cm² to prevent hose kickback.
              </p>
            </div>

            <div style={{ backgroundColor: "#ffffff", padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)", display: "block", marginBottom: "0.4rem" }}>
                Maximum Velocity Limitation
              </strong>
              <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                Water velocity in fire main risers should not exceed <strong>2.5 to 3.0 m/s</strong> during continuous design discharge to prevent internal pipe wall erosion and water hammer damage.
              </p>
            </div>

            <div style={{ backgroundColor: "#ffffff", padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)", display: "block", marginBottom: "0.4rem" }}>
                Automatic Sprinkler Spacing
              </strong>
              <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                As per IS:15105, standard pendant and upright sprinklers cover a maximum area of <strong>12 m² per head</strong> for Ordinary Hazard, with a maximum distance of 4.0m between heads.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
