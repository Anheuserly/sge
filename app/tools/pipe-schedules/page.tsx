import type { Metadata } from "next";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import PipeSchedulesMatrix from "@/components/tools/PipeSchedulesMatrix";
import { ArrowLeft, Ruler } from "lucide-react";

export const metadata: Metadata = {
  title: "MS & GI Heavy Class Pipe Weights, Dimensions & Volume Matrix (IS:1239 / IS:3589)",
  description:
    "Comprehensive engineering matrix covering nominal bore 15mm to 300mm, outer diameter, wall thickness, empty kg/m, water volume, and hanger spans as per IS:1239 Heavy Class.",
  keywords: [
    "IS 1239 pipe dimensions weight",
    "MS heavy class pipe schedule",
    "Fire fighting pipe weight per meter",
    "Water volume in pipe calculation",
    "Pipe hanger spacing IS 1239",
    "Steel tube dimensions IS 3589",
  ],
};

export default function PipeSchedulesPage() {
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
            <Ruler size={12} /> IS:1239 Part 1 &amp; 2 • IS:3589 • Mild Steel
          </span>
          <h1
            style={{
              fontSize: "clamp(1.8rem, 3.2vw, 2.6rem)",
              fontWeight: 800,
              margin: "0 0 0.75rem",
              fontFamily: "var(--font-heading)",
            }}
          >
            MS &amp; GI Heavy Class Pipe Weights, Dimensions &amp; Volume Matrix
          </h1>
          <p style={{ margin: 0, fontSize: "1rem", color: "#cbd5e1", maxWidth: "700px", lineHeight: 1.6 }}>
            Accurate engineering properties covering outside diameters, wall thicknesses, empty and water-filled weights, support hanger spacing, and hydrostatic factory test pressures.
          </p>
        </div>
      </section>

      {/* Main Tool */}
      <section className="section">
        <div className="container">
          <PipeSchedulesMatrix />
        </div>
      </section>
    </main>
  );
}
