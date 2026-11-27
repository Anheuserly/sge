import type { Metadata } from "next";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import StandardsCodesDirectory from "@/components/tools/StandardsCodesDirectory";
import { ArrowLeft, BookOpen } from "lucide-react";

export const metadata: Metadata = {
  alternates: { canonical: "/tools/standards-codes" },
  title: "Interactive Indian Standards (IS), NBC 2016 & NFPA Code Matrix",
  description:
    "Comprehensive searchable engineering directory covering BIS Indian Standards, NBC 2016 clauses, CEA regulations, and NFPA codes for Fire Fighting, Substations, Plumbing, and HVAC.",
  keywords: [
    "Indian Standards MEP directory",
    "IS 3844 fire hydrant standard",
    "IS 15105 sprinkler code",
    "IS 3043 earthing standard",
    "IS 2026 transformer standard",
    "NBC 2016 Part 4 fire codes",
  ],
};

export default function StandardsCodesPage() {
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
            <BookOpen size={12} /> BIS • NBC 2016 • CEA • NFPA
          </span>
          <h1
            style={{
              fontSize: "clamp(1.8rem, 3.2vw, 2.6rem)",
              fontWeight: 800,
              margin: "0 0 0.75rem",
              fontFamily: "var(--font-heading)",
            }}
          >
            Interactive Indian Standards (IS), NBC &amp; NFPA Code Matrix
          </h1>
          <p style={{ margin: 0, fontSize: "1rem", color: "#cbd5e1", maxWidth: "700px", lineHeight: 1.6 }}>
            Instant search and technical reference for MEP consultants, contractors, and site engineers covering testing frequencies, mandatory clauses, and statutory thresholds.
          </p>
        </div>
      </section>

      {/* Main Tool */}
      <section className="section">
        <div className="container">
          <StandardsCodesDirectory />
        </div>
      </section>
    </main>
  );
}
