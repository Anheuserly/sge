import type { Metadata } from "next";
import Link from "next/link";
import PipeSchedulesMatrix from "@/components/tools/PipeSchedulesMatrix";
import { ArrowLeft, Ruler, Scale, Layers, Box, FileText } from "lucide-react";

export const metadata: Metadata = {
  alternates: { canonical: "/tools/pipe-schedules" },
  title: "Universal Metal Weight & Structural Steel Calculator (Pipes, Angles, I-Beams, Z-Purlins, Sheets & Channels)",
  description:
    "Comprehensive metal and structural steel weight calculator covering circular pipes, MS angles (IS:808), I-sections (ISMB), Z-purlins, sheets/plates, checkered plates, and channels with real-time 3D CAD parametric visualization.",
  keywords: [
    "MS Angle weight calculator",
    "Pipe weight calculator",
    "I Section weight calculator ISMB",
    "Z Section purlin weight calculator",
    "Steel sheet plate weight calculator",
    "Checkered plate weight calculation",
    "ISMC channel weight per meter",
    "Structural steel metal weight calculator",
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
              <Ruler size={12} /> Pipe &amp; Tube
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
              <Scale size={12} /> MS Angle (L-Profile)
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
              <Box size={12} /> I-Beam &amp; Z-Purlin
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
              <FileText size={12} /> Sheet &amp; Checkered Plate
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
                color: "#e2e8f0",
                backgroundColor: "rgba(255,255,255,0.12)",
                padding: "0.22rem 0.6rem",
                borderRadius: "4px",
              }}
            >
              <Layers size={12} /> 3D CAD Parametric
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
            Universal Metal Weight &amp; Structural Steel Engineering Suite
          </h1>
          <p style={{ margin: 0, fontSize: "1rem", color: "#cbd5e1", maxWidth: "820px", lineHeight: 1.6 }}>
            Accurate calculations for MS Angles, I-Beams, Z-Purlins, Circular Pipes, Rectangular Tubes, Sheets, Checkered Plates, and Channels with interactive 3D cross-sections and multi-metal density presets.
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
