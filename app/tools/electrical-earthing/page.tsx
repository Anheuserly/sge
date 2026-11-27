import type { Metadata } from "next";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import ElectricalEarthingCalculator from "@/components/tools/ElectricalEarthingCalculator";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  alternates: { canonical: "/tools/electrical-earthing" },
  title: "Electrical Earthing Pit & Strip Sizing Calculator (IS:3043 / IEEE 80)",
  description:
    "Calculate earthing electrode resistance, number of chemical maintenance-free earth pits, fault current dissipation, and GI/Copper earthing strip sizing as per IS:3043.",
  keywords: [
    "Earthing pit calculator IS 3043",
    "Chemical earthing pit calculation",
    "Substation grounding design",
    "Data center clean earth resistance",
    "Earthing strip size calculation",
    "Soil resistivity earthing formula",
  ],
};

export default function ElectricalEarthingPage() {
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
            <ShieldCheck size={12} /> IS:3043 • IEEE 80 • CEA Regulations
          </span>
          <h1
            style={{
              fontSize: "clamp(1.8rem, 3.2vw, 2.6rem)",
              fontWeight: 800,
              margin: "0 0 0.75rem",
              fontFamily: "var(--font-heading)",
            }}
          >
            Substation &amp; Building Electrical Earthing Sizing Engine
          </h1>
          <p style={{ margin: 0, fontSize: "1rem", color: "#cbd5e1", maxWidth: "700px", lineHeight: 1.6 }}>
            Accurately size maintenance-free chemical earth pits, electrode resistance from soil resistivity, and GI/Copper earthing strips to safely dissipate high short-circuit fault currents.
          </p>
        </div>
      </section>

      {/* Main Tool */}
      <section className="section">
        <div className="container">
          <ElectricalEarthingCalculator />
        </div>
      </section>

      {/* Guidelines */}
      <section className="section alt" style={{ borderTop: "1px solid var(--line)" }}>
        <div className="container">
          <SectionHeading
            eyebrow="Indian Standards Specification"
            title="Earthing System Design Thresholds"
            subtitle="Mandatory ground resistance limits under IS:3043 and Central Electricity Authority regulations."
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.25rem", marginTop: "1.5rem" }}>
            <div style={{ backgroundColor: "#ffffff", padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)", display: "block", marginBottom: "0.4rem" }}>
                Substation Neutral &amp; Body (≤ 1.0 Ω)
              </strong>
              <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                CEA guidelines require substation neutral and body earthing to maintain combined resistance strictly under <strong>1.0 Ohm</strong> to guarantee instantaneous tripping of protective earth-fault relays.
              </p>
            </div>

            <div style={{ backgroundColor: "#ffffff", padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)", display: "block", marginBottom: "0.4rem" }}>
                Clean Technical Earth (≤ 0.5 Ω)
              </strong>
              <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                Data centers, server rooms, and medical imaging devices require a dedicated <strong>Clean Earth bus</strong> isolated from building body earth with resistance under 0.5 Ohm to eliminate ground loop voltage noise.
              </p>
            </div>

            <div style={{ backgroundColor: "#ffffff", padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)", display: "block", marginBottom: "0.4rem" }}>
                Electrode Separation Rule
              </strong>
              <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                To avoid overlapping resistance shells, parallel earth pits must be placed at a distance of <strong>at least twice the electrode length (minimum 6.0 meters apart)</strong> for maximum dissipation efficiency.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
