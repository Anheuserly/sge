import type { Metadata } from "next";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import GasSuppressionCalculator from "@/components/tools/GasSuppressionCalculator";
import { ArrowLeft, ShieldAlert, Server } from "lucide-react";

export const metadata: Metadata = {
  alternates: { canonical: "/tools/gas-suppression" },
  title: "Clean Agent Gas Flooding Sizing Calculator (FM-200 / Novec 1230 - NFPA 2001)",
  description:
    "Size clean agent gas suppression extinguishing mass, cylinders, and pressure relief dampers (PRD) for server rooms, data centers, and electrical substations as per NFPA 2001.",
  keywords: [
    "FM 200 gas calculator",
    "Novec 1230 calculation NFPA 2001",
    "Server room gas suppression sizing",
    "Data center fire protection",
    "Clean agent cylinder calculation",
    "Pressure relief damper PRD sizing",
  ],
};

export default function GasSuppressionPage() {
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
            <ShieldAlert size={12} /> NFPA 2001 • ISO 14520 • Data Centers
          </span>
          <h1
            style={{
              fontSize: "clamp(1.8rem, 3.2vw, 2.6rem)",
              fontWeight: 800,
              margin: "0 0 0.75rem",
              fontFamily: "var(--font-heading)",
            }}
          >
            Clean Agent Gas Suppression Sizing Engine (FM-200 / Novec 1230)
          </h1>
          <p style={{ margin: 0, fontSize: "1rem", color: "#cbd5e1", maxWidth: "700px", lineHeight: 1.6 }}>
            Accurately size extinguishing agent mass, seamless cylinder quantities, manifold pipe headers, and structural pressure relief damper (PRD) venting for mission-critical IT facilities.
          </p>
        </div>
      </section>

      {/* Main Tool */}
      <section className="section">
        <div className="container">
          <GasSuppressionCalculator />
        </div>
      </section>

      {/* Engineering Guidelines */}
      <section className="section alt" style={{ borderTop: "1px solid var(--line)" }}>
        <div className="container">
          <SectionHeading
            eyebrow="Mission-Critical Standards"
            title="Clean Agent Installation Guidelines"
            subtitle="Essential room sealing, abort switch, and discharge protocols under NFPA 2001."
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.25rem", marginTop: "1.5rem" }}>
            <div style={{ backgroundColor: "#ffffff", padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)", display: "block", marginBottom: "0.4rem" }}>
                10-Second Discharge Window
              </strong>
              <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                NFPA 2001 mandates that 95% of the design concentration must be achieved within <strong>10 seconds</strong> of release to rapidly extinguish energized electrical fires before thermal runaway occurs.
              </p>
            </div>

            <div style={{ backgroundColor: "#ffffff", padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)", display: "block", marginBottom: "0.4rem" }}>
                Pressure Relief Venting (PRD)
              </strong>
              <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                During rapid gas flooding, positive pressure builds up instantly. <strong>Gravity or motorized PRD dampers</strong> are mandatory on external walls to prevent gypsum partition blow-outs and structural damage.
              </p>
            </div>

            <div style={{ backgroundColor: "#ffffff", padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)", display: "block", marginBottom: "0.4rem" }}>
                Room Sealing &amp; Door Fan Testing
              </strong>
              <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                The enclosure must hold the extinguishing gas concentration for a minimum <strong>10-minute hold time</strong>. All cable penetrations and pipe sleeves must be fire-stopped with certified sealant.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
