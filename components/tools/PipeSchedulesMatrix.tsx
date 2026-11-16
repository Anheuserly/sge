"use client";

import { useState } from "react";
import {
  Ruler,
  Layers,
  Search,
  CheckCircle2,
  FileText,
  Send,
  Droplets,
  Scale,
} from "lucide-react";
import { company } from "@/lib/content";

interface PipeDimension {
  nbMm: number;
  nbInches: string;
  odMm: number;
  thicknessMm: number;
  idMm: number;
  emptyKgM: number;
  waterLitresM: number;
  filledKgM: number;
  hangerSpacingM: number;
  testPressureBar: number;
  standardApp: string;
}

const pipeScheduleData: PipeDimension[] = [
  { nbMm: 15, nbInches: "1/2\"", odMm: 21.3, thicknessMm: 3.25, idMm: 14.8, emptyKgM: 1.44, waterLitresM: 0.17, filledKgM: 1.61, hangerSpacingM: 2.0, testPressureBar: 50, standardApp: "Sprinkler Dropper / Pressure Gauge Tap" },
  { nbMm: 20, nbInches: "3/4\"", odMm: 26.9, thicknessMm: 3.25, idMm: 20.4, emptyKgM: 1.87, waterLitresM: 0.33, filledKgM: 2.20, hangerSpacingM: 2.2, testPressureBar: 50, standardApp: "First-Aid Hose Reel Drum Feed" },
  { nbMm: 25, nbInches: "1\"", odMm: 33.7, thicknessMm: 4.05, idMm: 25.6, emptyKgM: 2.93, waterLitresM: 0.51, filledKgM: 3.44, hangerSpacingM: 2.4, testPressureBar: 50, standardApp: "Sprinkler Range Pipe Branch" },
  { nbMm: 32, nbInches: "1-1/4\"", odMm: 42.4, thicknessMm: 4.05, idMm: 34.3, emptyKgM: 3.79, waterLitresM: 0.92, filledKgM: 4.71, hangerSpacingM: 2.7, testPressureBar: 50, standardApp: "Sprinkler Distribution Branch" },
  { nbMm: 40, nbInches: "1-1/2\"", odMm: 48.3, thicknessMm: 4.05, idMm: 40.2, emptyKgM: 4.37, waterLitresM: 1.27, filledKgM: 5.64, hangerSpacingM: 3.0, testPressureBar: 50, standardApp: "Drain Line / Small Flushing Header" },
  { nbMm: 50, nbInches: "2\"", odMm: 60.3, thicknessMm: 4.50, idMm: 51.3, emptyKgM: 6.19, waterLitresM: 2.07, filledKgM: 8.26, hangerSpacingM: 3.5, testPressureBar: 50, standardApp: "Hydrant Bypass / Sub-Distribution" },
  { nbMm: 65, nbInches: "2-1/2\"", odMm: 76.1, thicknessMm: 4.50, idMm: 67.1, emptyKgM: 7.93, waterLitresM: 3.54, filledKgM: 11.47, hangerSpacingM: 3.7, testPressureBar: 50, standardApp: "Standard Single Landing Valve Outlet" },
  { nbMm: 80, nbInches: "3\"", odMm: 88.9, thicknessMm: 4.85, idMm: 79.2, emptyKgM: 10.10, waterLitresM: 4.93, filledKgM: 15.03, hangerSpacingM: 4.0, testPressureBar: 50, standardApp: "Hydrant Branch Riser / Double Outlet" },
  { nbMm: 100, nbInches: "4\"", odMm: 114.3, thicknessMm: 5.40, idMm: 103.5, emptyKgM: 14.50, waterLitresM: 8.41, filledKgM: 22.91, hangerSpacingM: 4.5, testPressureBar: 50, standardApp: "Primary Fire Wet Riser (NBC Mandated)" },
  { nbMm: 150, nbInches: "6\"", odMm: 165.1, thicknessMm: 5.40, idMm: 154.3, emptyKgM: 21.30, waterLitresM: 18.70, filledKgM: 40.00, hangerSpacingM: 5.0, testPressureBar: 50, standardApp: "Campus External Yard Ring Main" },
  { nbMm: 200, nbInches: "8\"", odMm: 219.1, thicknessMm: 6.35, idMm: 206.4, emptyKgM: 33.30, waterLitresM: 33.46, filledKgM: 66.76, hangerSpacingM: 6.0, testPressureBar: 50, standardApp: "Primary Industrial Fire Pump Header" },
  { nbMm: 250, nbInches: "10\"", odMm: 273.0, thicknessMm: 6.35, idMm: 260.3, emptyKgM: 41.80, waterLitresM: 53.22, filledKgM: 95.02, hangerSpacingM: 6.5, testPressureBar: 40, standardApp: "High-Volume Intake Suction Header" },
  { nbMm: 300, nbInches: "12\"", odMm: 323.9, thicknessMm: 7.10, idMm: 309.7, emptyKgM: 55.40, waterLitresM: 75.33, filledKgM: 130.73, hangerSpacingM: 7.0, testPressureBar: 40, standardApp: "Main Static Reservoir Common Header" },
];

export default function PipeSchedulesMatrix() {
  const [selectedPipeNb, setSelectedPipeNb] = useState<number>(100);
  const [runLengthM, setRunLengthM] = useState<number>(150);
  const [searchQuery, setSearchQuery] = useState("");

  const activePipe = pipeScheduleData.find((p) => p.nbMm === selectedPipeNb) || pipeScheduleData[8];

  // Run Calculations
  const totalSteelWeightKg = activePipe.emptyKgM * runLengthM;
  const totalWaterVolumeL = activePipe.waterLitresM * runLengthM;
  const totalOperatingLoadKg = activePipe.filledKgM * runLengthM;
  const recommendedSupports = Math.ceil(runLengthM / activePipe.hangerSpacingM);

  const filteredPipes = pipeScheduleData.filter((p) => {
    const q = searchQuery.toLowerCase().trim();
    return (
      q === "" ||
      p.nbMm.toString().includes(q) ||
      p.nbInches.toLowerCase().includes(q) ||
      p.standardApp.toLowerCase().includes(q)
    );
  });

  const primaryPhone = company.phones[0] || "9871936847";
  const shareText = `*MS Heavy Class Pipe Run Specification (IS:1239 / IS:3589)*
• *Selected Diameter:* ${activePipe.nbMm} mm NB (${activePipe.nbInches}) | OD: ${activePipe.odMm} mm (Wall: ${activePipe.thicknessMm} mm)
• *Total Pipe Run:* ${runLengthM} Meters (${activePipe.standardApp})
• *Total Steel Weight:* ${(totalSteelWeightKg / 1000).toFixed(2)} Metric Tonnes (${totalSteelWeightKg.toLocaleString()} kg)
• *Water Contained:* ${(totalWaterVolumeL / 1000).toFixed(2)} KL (${totalWaterVolumeL.toFixed(0)} Litres)
• *Total Structural Load:* ${(totalOperatingLoadKg / 1000).toFixed(2)} Tonnes (Full of water)
• *Seismic Cleat / Hanger Supports:* ${recommendedSupports} Supports (Every ${activePipe.hangerSpacingM}m)
• *Hydro-Test Pressure:* ${activePipe.testPressureBar} Bar

Please quote for pipe procurement, grooving/welding, painting, and hanging.`;

  const waUrl = `https://wa.me/91${primaryPhone}?text=${encodeURIComponent(shareText)}`;

  return (
    <div
      style={{
        backgroundColor: "#ffffff",
        borderRadius: "20px",
        border: "1px solid var(--line)",
        boxShadow: "0 10px 30px rgba(11,19,43,0.06)",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div
        style={{
          backgroundColor: "var(--navy)",
          color: "#ffffff",
          padding: "1.75rem 2rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.4rem",
              fontSize: "0.74rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "var(--brand)",
              backgroundColor: "rgba(200,24,29,0.18)",
              padding: "0.25rem 0.65rem",
              borderRadius: "4px",
              marginBottom: "0.4rem",
            }}
          >
            <Ruler size={13} /> IS:1239 Part 1 (Heavy Class 'C') • IS:3589
          </span>
          <h2
            style={{
              fontSize: "clamp(1.25rem, 2.2vw, 1.65rem)",
              fontWeight: 800,
              margin: 0,
              fontFamily: "var(--font-heading)",
            }}
          >
            MS Heavy Class Pipe Weight, Dimension &amp; Volume Matrix
          </h2>
          <p style={{ margin: "0.35rem 0 0", fontSize: "0.86rem", color: "#cbd5e1" }}>
            Engineering reference covering outer diameter, wall thickness, empty/filled weights, hanger spans, and hydrostatic test pressures.
          </p>
        </div>

        <div style={{ backgroundColor: "rgba(255,255,255,0.08)", padding: "0.5rem 0.9rem", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.15)", fontSize: "0.82rem", fontWeight: 700, color: "#cbd5e1" }}>
          15 mm to 300 mm NB Standard
        </div>
      </div>

      {/* Interactive Pipe Run Estimator */}
      <div style={{ padding: "1.75rem 2rem", borderBottom: "1px solid var(--line)", backgroundColor: "var(--surface-alt)" }}>
        <span style={{ fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", color: "var(--navy)", display: "block", marginBottom: "0.85rem" }}>
          Interactive Pipe Run Load &amp; Tonnage Calculator
        </span>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1.25rem", alignItems: "center" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
              Select Pipe Nominal Bore (NB)
            </label>
            <select
              value={selectedPipeNb}
              onChange={(e) => setSelectedPipeNb(Number(e.target.value))}
              style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)", fontSize: "0.88rem", backgroundColor: "#ffffff" }}
            >
              {pipeScheduleData.map((p) => (
                <option key={p.nbMm} value={p.nbMm}>
                  {p.nbMm} mm NB ({p.nbInches}) — {p.standardApp.split("/")[0]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
              <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)" }}>
                Pipe Run Length (m)
              </label>
              <strong style={{ fontSize: "0.88rem", color: "var(--brand)" }}>{runLengthM} Meters</strong>
            </div>
            <input
              type="range"
              min={10}
              max={600}
              step={10}
              value={runLengthM}
              onChange={(e) => setRunLengthM(Number(e.target.value))}
              style={{ width: "100%", accentColor: "var(--brand)" }}
            />
          </div>

          {/* Quick Computed Metrics */}
          <div style={{ backgroundColor: "#ffffff", padding: "0.85rem 1.15rem", borderRadius: "10px", border: "1px solid var(--line)", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
            <div>
              <span style={{ fontSize: "0.7rem", color: "var(--muted)", display: "block" }}>Steel Weight</span>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)" }}>
                {(totalSteelWeightKg / 1000).toFixed(2)} Tonnes
              </strong>
            </div>
            <div>
              <span style={{ fontSize: "0.7rem", color: "var(--muted)", display: "block" }}>Water Contained</span>
              <strong style={{ fontSize: "0.95rem", color: "var(--brand)" }}>
                {(totalWaterVolumeL / 1000).toFixed(2)} KL
              </strong>
            </div>
          </div>
        </div>

        <div style={{ marginTop: "1rem", display: "flex", justifyContent: "flex-end" }}>
          <a
            href={waUrl}
            target="_blank"
            rel="noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.45rem",
              backgroundColor: "#25D366",
              color: "#ffffff",
              padding: "0.5rem 1rem",
              borderRadius: "8px",
              fontSize: "0.82rem",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            <Send size={13} /> Share Pipe Tonnage to WhatsApp →
          </a>
        </div>
      </div>

      {/* Search Bar */}
      <div style={{ padding: "1rem 2rem", borderBottom: "1px solid var(--line)" }}>
        <input
          type="text"
          placeholder="Filter dimensions table by nominal mm, inches, or application..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: "100%",
            padding: "0.6rem 0.85rem",
            borderRadius: "8px",
            border: "1px solid var(--line)",
            fontSize: "0.85rem",
          }}
        />
      </div>

      {/* Responsive Table */}
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem", textAlign: "left" }}>
          <thead>
            <tr style={{ backgroundColor: "var(--surface-alt)", borderBottom: "2px solid var(--line)", color: "var(--navy)" }}>
              <th style={{ padding: "0.85rem 1rem", fontWeight: 700 }}>Nominal Size</th>
              <th style={{ padding: "0.85rem 1rem", fontWeight: 700 }}>OD (mm)</th>
              <th style={{ padding: "0.85rem 1rem", fontWeight: 700 }}>Wall (mm)</th>
              <th style={{ padding: "0.85rem 1rem", fontWeight: 700 }}>Empty (kg/m)</th>
              <th style={{ padding: "0.85rem 1rem", fontWeight: 700 }}>Water (L/m)</th>
              <th style={{ padding: "0.85rem 1rem", fontWeight: 700 }}>Filled (kg/m)</th>
              <th style={{ padding: "0.85rem 1rem", fontWeight: 700 }}>Hanger Span</th>
              <th style={{ padding: "0.85rem 1rem", fontWeight: 700 }}>Common Application</th>
            </tr>
          </thead>
          <tbody>
            {filteredPipes.map((p) => {
              const isSelected = p.nbMm === selectedPipeNb;
              return (
                <tr
                  key={p.nbMm}
                  onClick={() => setSelectedPipeNb(p.nbMm)}
                  style={{
                    borderBottom: "1px solid var(--line)",
                    backgroundColor: isSelected ? "rgba(200,24,29,0.06)" : "#ffffff",
                    cursor: "pointer",
                    transition: "background-color 0.1s ease",
                  }}
                >
                  <td style={{ padding: "0.75rem 1rem", fontWeight: 700, color: "var(--navy)" }}>
                    {p.nbMm} mm ({p.nbInches})
                  </td>
                  <td style={{ padding: "0.75rem 1rem" }}>{p.odMm} mm</td>
                  <td style={{ padding: "0.75rem 1rem" }}>{p.thicknessMm} mm</td>
                  <td style={{ padding: "0.75rem 1rem", fontWeight: 600 }}>{p.emptyKgM.toFixed(2)}</td>
                  <td style={{ padding: "0.75rem 1rem", color: "var(--brand)" }}>{p.waterLitresM.toFixed(2)}</td>
                  <td style={{ padding: "0.75rem 1rem", fontWeight: 700, color: "var(--navy)" }}>{p.filledKgM.toFixed(2)}</td>
                  <td style={{ padding: "0.75rem 1rem" }}>Every {p.hangerSpacingM} m</td>
                  <td style={{ padding: "0.75rem 1rem", color: "var(--muted)", fontSize: "0.78rem" }}>{p.standardApp}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
