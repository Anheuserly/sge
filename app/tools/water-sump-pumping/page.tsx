import type { Metadata } from "next";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import WaterSumpPumpingCalculator from "@/components/tools/WaterSumpPumpingCalculator";
import { ArrowLeft, Droplets } from "lucide-react";

export const metadata: Metadata = {
  alternates: { canonical: "/tools/water-sump-pumping" },
  title: "Water Sump, Domestic Demand & Booster Pump Sizing Calculator (NBC 2016 Part 9)",
  description:
    "Size domestic and flushing water sumps, overhead tanks, and hydro-pneumatic booster pumping flow (LPM) and head (TDH) as per National Building Code (NBC 2016) plumbing guidelines.",
  keywords: [
    "Water sump sizing calculator",
    "Hydro pneumatic booster pump sizing",
    "NBC 2016 water demand LPCD",
    "Overhead tank size calculation",
    "Underground water reservoir sizing",
    "Plumbing PHE engineering calculator",
  ],
};

export default function WaterSumpPumpingPage() {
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
            <Droplets size={12} /> NBC 2016 Vol. 2 Part 9 • CPWD Manual
          </span>
          <h1
            style={{
              fontSize: "clamp(1.8rem, 3.2vw, 2.6rem)",
              fontWeight: 800,
              margin: "0 0 0.75rem",
              fontFamily: "var(--font-heading)",
            }}
          >
            Water Sump, Domestic Demand &amp; Booster Pump Sizing Engine
          </h1>
          <p style={{ margin: 0, fontSize: "1rem", color: "#cbd5e1", maxWidth: "700px", lineHeight: 1.6 }}>
            Accurately size raw water underground sumps, treated flushing tanks, dedicated fire reservoirs, and VFD-driven hydro-pneumatic booster pumping sets for multi-storey buildings.
          </p>
        </div>
      </section>

      {/* Main Tool */}
      <section className="section">
        <div className="container">
          <WaterSumpPumpingCalculator />
        </div>
      </section>

      {/* Guidelines */}
      <section className="section alt" style={{ borderTop: "1px solid var(--line)" }}>
        <div className="container">
          <SectionHeading
            eyebrow="Plumbing Standards"
            title="Public Health Engineering (PHE) Design Principles"
            subtitle="Statutory water conservation and dual-piping requirements under NBC 2016 Part 9."
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.25rem", marginTop: "1.5rem" }}>
            <div style={{ backgroundColor: "#ffffff", padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)", display: "block", marginBottom: "0.4rem" }}>
                Dual-Piping Flushing Mandate
              </strong>
              <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                All commercial and large residential townships in Delhi NCR must incorporate dual-piping to utilize 100% recycled STP treated water for toilet flushing and cooling tower make-up.
              </p>
            </div>

            <div style={{ backgroundColor: "#ffffff", padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)", display: "block", marginBottom: "0.4rem" }}>
                Independent Fire Water Sump
              </strong>
              <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                Fire water static reserves (100–250 KL) must be physically partitioned from domestic water or connected with high-level overflows so domestic pumps cannot deplete fire suction reserves.
              </p>
            </div>

            <div style={{ backgroundColor: "#ffffff", padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)", display: "block", marginBottom: "0.4rem" }}>
                Terminal Pressure at Taps
              </strong>
              <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                To avoid user dissatisfaction and ensure automatic sensor flush valves operate smoothly, booster systems must maintain a minimum terminal residual pressure of <strong>1.5 kg/cm² (15m head)</strong> at the topmost floor.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
