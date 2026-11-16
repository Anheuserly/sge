import type { Metadata } from "next";
import Link from "next/link";
import PipeSchedulesMatrix from "@/components/tools/PipeSchedulesMatrix";
import { ArrowLeft, Ruler, Scale, Layers, Droplets, Zap, Box } from "lucide-react";

export const metadata: Metadata = {
  title: "Piping Schedules, MS Angle Supports, Wrapping & Pump Engineering Suite (IS:1239 / IS:808 / IS:10221)",
  description:
    "Interactive 3D mechanical engineering suite covering MS/GI heavy class pipe dimensions, IS:808 structural MS angle support calculations, underground 4mm tape wrapping & coating, pump velocity sizing, and motor control panels.",
  keywords: [
    "MS Angle weight calculation IS 808",
    "IS 1239 pipe dimensions weight",
    "MS heavy class pipe schedule",
    "Pipe wrapping and coating calculation IS 10221",
    "Fire pump suction delivery pipe sizing velocity",
    "Pump control panel switchgear sizing",
    "Pipe hanger support spacing",
    "Trapeze hanger MS angle kg per meter",
  ],
};

export default function PipeSchedulesPage() {
  return (
    <main style={{ paddingBottom: "5rem" }}>
      {/* Top Bar */}
      <section style={{ backgroundColor: "var(--navy)", color: "#ffffff", padding: "3.25rem 0 2.5rem" }}>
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
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.6rem" }}>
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
              }}
            >
              <Ruler size={12} /> IS:1239 • IS:3589
            </span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                fontSize: "0.72rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#38bdf8",
                backgroundColor: "rgba(56,189,248,0.15)",
                padding: "0.22rem 0.6rem",
                borderRadius: "4px",
              }}
            >
              <Scale size={12} /> IS:808 Structural MS Angle
            </span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                fontSize: "0.72rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#fbbf24",
                backgroundColor: "rgba(251,191,36,0.15)",
                padding: "0.22rem 0.6rem",
                borderRadius: "4px",
              }}
            >
              <Layers size={12} /> IS:10221 Wrapping
            </span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                fontSize: "0.72rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#4ade80",
                backgroundColor: "rgba(74,222,128,0.15)",
                padding: "0.22rem 0.6rem",
                borderRadius: "4px",
              }}
            >
              <Box size={12} /> 3D CAD Parametric Visualizer
            </span>
          </div>

          <h1
            style={{
              fontSize: "clamp(1.8rem, 3.2vw, 2.7rem)",
              fontWeight: 800,
              margin: "0 0 0.75rem",
              fontFamily: "var(--font-heading)",
            }}
          >
            Piping Schedules, MS Angle Supports, Wrapping &amp; Pump Engineering Suite
          </h1>
          <p style={{ margin: 0, fontSize: "1rem", color: "#cbd5e1", maxWidth: "780px", lineHeight: 1.6 }}>
            Unified 3D calculation workstation covering heavy class steel pipe dimensions, IS:808 structural MS angle supports, anti-corrosive coal tar/polymeric tape wrapping, pump station header velocities, and electrical motor starter panels.
          </p>
        </div>
      </section>

      {/* Main Tool */}
      <section className="section" style={{ paddingTop: "2.5rem" }}>
        <div className="container">
          <PipeSchedulesMatrix />
        </div>
      </section>
    </main>
  );
}
