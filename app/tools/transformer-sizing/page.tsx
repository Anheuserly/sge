import type { Metadata } from "next";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import TransformerSizingCalculator from "@/components/tools/TransformerSizingCalculator";
import { ArrowLeft, Zap, Building2 } from "lucide-react";

export const metadata: Metadata = {
  alternates: { canonical: "/tools/transformer-sizing" },
  title: "HT/LT Transformer Sizing & Substation Connected Load Calculator (IS:2026 / CEA)",
  description:
    "Calculate diversity-adjusted maximum demand, step-down transformer kVA ratings, secondary full-load amps, and standby DG set capacity for commercial and industrial facilities.",
  keywords: [
    "Transformer sizing calculator",
    "Connected load diversity factor",
    "Substation design IS 2026",
    "DG set sizing calculation",
    "Air circuit breaker ACB sizing",
    "Fault level calculation transformer",
  ],
};

export default function TransformerSizingPage() {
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
            <Zap size={12} /> IS:2026 • IS:1180 • CEA Regulations
          </span>
          <h1
            style={{
              fontSize: "clamp(1.8rem, 3.2vw, 2.6rem)",
              fontWeight: 800,
              margin: "0 0 0.75rem",
              fontFamily: "var(--font-heading)",
            }}
          >
            HT/LT Substation Transformer, Diversity &amp; DG Sizing Engine
          </h1>
          <p style={{ margin: 0, fontSize: "1rem", color: "#cbd5e1", maxWidth: "700px", lineHeight: 1.6 }}>
            Accurately size 11kV/433V step-down transformers, full-load amps, fault level capacity, and secondary Air Circuit Breakers (ACB) based on empirical diversity factors.
          </p>
        </div>
      </section>

      {/* Main Tool */}
      <section className="section">
        <div className="container">
          <TransformerSizingCalculator />
        </div>
      </section>

      {/* Guidelines */}
      <section className="section alt" style={{ borderTop: "1px solid var(--line)" }}>
        <div className="container">
          <SectionHeading
            eyebrow="Electrical Authority Guidelines"
            title="Substation Engineering Standards"
            subtitle="Central Electricity Authority (CEA) norms and Indian Standard specifications."
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.25rem", marginTop: "1.5rem" }}>
            <div style={{ backgroundColor: "#ffffff", padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)", display: "block", marginBottom: "0.4rem" }}>
                Empirical Diversity Factors
              </strong>
              <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                Not all connected loads operate simultaneously. CPWD guidelines mandate diversity factors between <strong>0.70 and 0.80</strong> for commercial IT buildings to avoid expensive over-sizing of transformers.
              </p>
            </div>

            <div style={{ backgroundColor: "#ffffff", padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)", display: "block", marginBottom: "0.4rem" }}>
                Percentage Impedance (%Z)
              </strong>
              <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                IS:2026 specifies %Z typically at <strong>4.75% to 5.0%</strong> for transformers up to 1000 kVA, and <strong>6.25%</strong> for 1250 kVA and above, determining the symmetrical short-circuit current that switchgear must withstand.
              </p>
            </div>

            <div style={{ backgroundColor: "#ffffff", padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)", display: "block", marginBottom: "0.4rem" }}>
                DG Set Step-Load Acceptance
              </strong>
              <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                When sizing diesel generators, ensure the engine can take a minimum <strong>60% block step load</strong> when large chiller motors or fire pumps start up without suffering voltage dip beyond 15%.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
