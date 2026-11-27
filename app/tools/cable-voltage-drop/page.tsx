import type { Metadata } from "next";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import CableVoltageDropCalculator from "@/components/tools/CableVoltageDropCalculator";
import { ArrowLeft, Cable } from "lucide-react";

export const metadata: Metadata = {
  alternates: { canonical: "/tools/cable-voltage-drop" },
  title: "LT Power Cable Sizing, Derating & Voltage Drop Calculator (IS:7098 / BS:7671)",
  description:
    "Calculate cable ampacity derating, route voltage drop percentages, and cross-section requirements for 1.1kV XLPE/PVC Aluminium and Copper armoured cables.",
  keywords: [
    "Cable sizing calculator India",
    "Voltage drop calculation IS 7098",
    "Aluminium armoured cable ampacity",
    "XLPE derating factors",
    "LT power feeder cable size",
    "Electrical cable voltage loss",
  ],
};

export default function CableVoltageDropPage() {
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
            <Cable size={12} /> IS:7098 Part 1 • IS:1554 • BS:7671
          </span>
          <h1
            style={{
              fontSize: "clamp(1.8rem, 3.2vw, 2.6rem)",
              fontWeight: 800,
              margin: "0 0 0.75rem",
              fontFamily: "var(--font-heading)",
            }}
          >
            LT Power Cable Sizing, Derating &amp; Voltage Drop Sizing Engine
          </h1>
          <p style={{ margin: 0, fontSize: "1rem", color: "#cbd5e1", maxWidth: "700px", lineHeight: 1.6 }}>
            Accurately calculate derated current capacity, percentage voltage loss across long runs, and optimum cross-sectional conductors for power and lighting sub-feeders.
          </p>
        </div>
      </section>

      {/* Main Tool */}
      <section className="section">
        <div className="container">
          <CableVoltageDropCalculator />
        </div>
      </section>

      {/* Guidelines */}
      <section className="section alt" style={{ borderTop: "1px solid var(--line)" }}>
        <div className="container">
          <SectionHeading
            eyebrow="Indian Standards Specification"
            title="Cable Sizing & Permissible Voltage Drops"
            subtitle="Statutory compliance thresholds mandated by the Central Electricity Authority (CEA) and BS:7671."
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.25rem", marginTop: "1.5rem" }}>
            <div style={{ backgroundColor: "#ffffff", padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)", display: "block", marginBottom: "0.4rem" }}>
                3.0% Limit for Lighting Feeders
              </strong>
              <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                Excessive voltage drop in lighting circuits leads to luminaire flickering, LED driver overheating, and premature lamp failure. Maximum permissible drop is strictly <strong>3.0%</strong>.
              </p>
            </div>

            <div style={{ backgroundColor: "#ffffff", padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)", display: "block", marginBottom: "0.4rem" }}>
                5.0% Limit for Power &amp; Motor Feeders
              </strong>
              <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                For motor circuits and general power distribution, total steady-state drop from transformer terminal to equipment load terminal shall not exceed <strong>5.0%</strong> to ensure rated motor torque.
              </p>
            </div>

            <div style={{ backgroundColor: "#ffffff", padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)", display: "block", marginBottom: "0.4rem" }}>
                Thermal Derating in Delhi NCR Summers
              </strong>
              <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                IS:7098 tables assume 40°C in air. In Delhi NCR, summer temperatures frequently reach 45°C–48°C. A thermal derating multiplier of <strong>0.88 to 0.90</strong> must always be factored in.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
