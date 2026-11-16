"use client";

import { useState } from "react";
import {
  Cable,
  Zap,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Send,
  Layers,
  ArrowRight,
} from "lucide-react";
import { company } from "@/lib/content";

interface CableSpec {
  sizeSqMm: number;
  rAlOhmKm: number;
  rCuOhmKm: number;
  xOhmKm: number;
  ampAlAir: number;
  ampCuAir: number;
  ampAlGround: number;
  ampCuGround: number;
}

// Data from IS:7098 Part 1 (XLPE Armoured 1.1kV)
const cableSpecs: CableSpec[] = [
  { sizeSqMm: 16, rAlOhmKm: 2.45, rCuOhmKm: 1.47, xOhmKm: 0.086, ampAlAir: 59, ampCuAir: 76, ampAlGround: 71, ampCuGround: 87 },
  { sizeSqMm: 25, rAlOhmKm: 1.54, rCuOhmKm: 0.927, xOhmKm: 0.083, ampAlAir: 76, ampCuAir: 99, ampAlGround: 89, ampCuGround: 110 },
  { sizeSqMm: 35, rAlOhmKm: 1.11, rCuOhmKm: 0.669, xOhmKm: 0.081, ampAlAir: 94, ampCuAir: 121, ampAlGround: 107, ampCuGround: 132 },
  { sizeSqMm: 50, rAlOhmKm: 0.822, rCuOhmKm: 0.494, xOhmKm: 0.079, ampAlAir: 117, ampCuAir: 153, ampAlGround: 129, ampCuGround: 160 },
  { sizeSqMm: 70, rAlOhmKm: 0.568, rCuOhmKm: 0.342, xOhmKm: 0.077, ampAlAir: 152, ampCuAir: 198, ampAlGround: 160, ampCuGround: 197 },
  { sizeSqMm: 95, rAlOhmKm: 0.411, rCuOhmKm: 0.247, xOhmKm: 0.076, ampAlAir: 191, ampCuAir: 247, ampAlGround: 195, ampCuGround: 239 },
  { sizeSqMm: 120, rAlOhmKm: 0.325, rCuOhmKm: 0.196, xOhmKm: 0.075, ampAlAir: 224, ampCuAir: 290, ampAlGround: 222, ampCuGround: 272 },
  { sizeSqMm: 150, rAlOhmKm: 0.265, rCuOhmKm: 0.159, xOhmKm: 0.075, ampAlAir: 258, ampCuAir: 334, ampAlGround: 249, ampCuGround: 304 },
  { sizeSqMm: 185, rAlOhmKm: 0.211, rCuOhmKm: 0.128, xOhmKm: 0.074, ampAlAir: 299, ampCuAir: 388, ampAlGround: 281, ampCuGround: 343 },
  { sizeSqMm: 240, rAlOhmKm: 0.162, rCuOhmKm: 0.098, xOhmKm: 0.073, ampAlAir: 357, ampCuAir: 462, ampAlGround: 326, ampCuGround: 397 },
  { sizeSqMm: 300, rAlOhmKm: 0.130, rCuOhmKm: 0.079, xOhmKm: 0.073, ampAlAir: 409, ampCuAir: 529, ampAlGround: 365, ampCuGround: 442 },
  { sizeSqMm: 400, rAlOhmKm: 0.102, rCuOhmKm: 0.063, xOhmKm: 0.072, ampAlAir: 468, ampCuAir: 605, ampAlGround: 405, ampCuGround: 489 },
];

export default function CableVoltageDropCalculator() {
  const [loadKw, setLoadKw] = useState<number>(150);
  const [voltage, setVoltage] = useState<number>(415); // 415V 3-phase
  const [lengthM, setLengthM] = useState<number>(110);
  const [conductor, setConductor] = useState<"Al" | "Cu">("Al");
  const [layingMethod, setLayingMethod] = useState<"air" | "ground">("air");
  const [parallelRuns, setParallelRuns] = useState<number>(1);
  const [ambientTempC, setAmbientTempC] = useState<number>(45); // Delhi NCR standard
  const [feederType, setFeederType] = useState<"power" | "lighting">("power");

  const powerFactor = 0.85;

  // Full load current: I = (P * 1000) / (sqrt(3) * V * cosPhi)
  const fullLoadAmps = (loadKw * 1000) / (Math.sqrt(3) * voltage * powerFactor);

  // Derating factor based on 45 deg C ambient (standard IS rating is at 40 deg C in air)
  const tempDerating = ambientTempC === 40 ? 1.0 : ambientTempC === 45 ? 0.90 : 0.82;
  const groupingDerating = parallelRuns > 1 ? 0.85 : 0.95;
  const totalDerating = tempDerating * groupingDerating;

  const currentPerRun = fullLoadAmps / parallelRuns;

  // Find candidate cable that meets both ampacity and voltage drop
  const maxAllowedVdPercent = feederType === "lighting" ? 3.0 : 5.0;

  let chosenCable: CableSpec = cableSpecs[cableSpecs.length - 1];
  let calculatedVdPercent = 0;
  let calculatedVdVolts = 0;
  let isCompliant = false;

  for (const c of cableSpecs) {
    const rawAmp =
      layingMethod === "air"
        ? conductor === "Al" ? c.ampAlAir : c.ampCuAir
        : conductor === "Al" ? c.ampAlGround : c.ampCuGround;

    const deratedAmp = rawAmp * totalDerating;

    if (deratedAmp >= currentPerRun) {
      const r = conductor === "Al" ? c.rAlOhmKm : c.rCuOhmKm;
      const x = c.xOhmKm;
      const sinPhi = Math.sqrt(1 - powerFactor * powerFactor);

      // Voltage drop: delta_V = sqrt(3) * (I_total / runs) * L * (R*cosPhi + X*sinPhi) / 1000
      const deltaV =
        (Math.sqrt(3) * currentPerRun * lengthM * (r * powerFactor + x * sinPhi)) / 1000;
      const vdPercent = (deltaV / voltage) * 100;

      if (vdPercent <= maxAllowedVdPercent) {
        chosenCable = c;
        calculatedVdPercent = vdPercent;
        calculatedVdVolts = deltaV;
        isCompliant = true;
        break;
      }
    }
  }

  // Fallback if none satisfied with 1 run
  if (!isCompliant) {
    chosenCable = cableSpecs[cableSpecs.length - 1];
    const r = conductor === "Al" ? chosenCable.rAlOhmKm : chosenCable.rCuOhmKm;
    const x = chosenCable.xOhmKm;
    const sinPhi = Math.sqrt(1 - powerFactor * powerFactor);
    calculatedVdVolts =
      (Math.sqrt(3) * currentPerRun * lengthM * (r * powerFactor + x * sinPhi)) / 1000;
    calculatedVdPercent = (calculatedVdVolts / voltage) * 100;
  }

  const primaryPhone = company.phones[0] || "9871936847";
  const shareText = `*LT Power Cable Sizing & Voltage Drop (IS:7098) Summary*
• *Load:* ${loadKw} kW @ ${voltage}V (${fullLoadAmps.toFixed(1)} Full Load Amps)
• *Cable Route Length:* ${lengthM} m (Laying: ${layingMethod === "air" ? "Perforated Tray in Air" : "Buried in Ground"})
• *Conductor:* ${conductor === "Al" ? "Aluminium (Al)" : "Copper (Cu)"} XLPE Armoured 1.1kV
• *Derating Applied:* ${totalDerating.toFixed(2)} (${ambientTempC}°C Ambient + Grouping)
• *Recommended Sizing:* ${parallelRuns} Run(s) of 3.5C × ${chosenCable.sizeSqMm} sq.mm XLPE ${conductor}
• *Voltage Drop:* ${calculatedVdPercent.toFixed(2)}% (${calculatedVdVolts.toFixed(1)} Volts) [Limit: ${maxAllowedVdPercent}%]
• *Compliance Status:* ${isCompliant ? "COMPLIANT with IS / CEA Norms" : "REQUIRES INCREASING RUNS / CONDUCTOR SIZE"}

Please quote for cable supply, laying on perforated tray, testing and termination.`;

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
            <Cable size={13} /> IS:7098 Part 1 • IS:1554 • BS:7671
          </span>
          <h2
            style={{
              fontSize: "clamp(1.25rem, 2.2vw, 1.65rem)",
              fontWeight: 800,
              margin: 0,
              fontFamily: "var(--font-heading)",
            }}
          >
            LT Power Cable Sizing &amp; Voltage Drop Sizing Engine
          </h2>
          <p style={{ margin: "0.35rem 0 0", fontSize: "0.86rem", color: "#cbd5e1" }}>
            Computes cable ampacity derating, route voltage drop percentage, and cross-section requirements conforming to Indian Electricity Rules.
          </p>
        </div>

        <div
          style={{
            backgroundColor: isCompliant ? "rgba(34,197,94,0.15)" : "rgba(200,24,29,0.2)",
            border: isCompliant ? "1px solid #22c55e" : "1px solid var(--brand)",
            color: isCompliant ? "#4ade80" : "#fca5a5",
            padding: "0.5rem 0.9rem",
            borderRadius: "8px",
            fontSize: "0.82rem",
            fontWeight: 700,
          }}
        >
          {isCompliant ? `✓ Vd ${calculatedVdPercent.toFixed(2)}% ≤ ${maxAllowedVdPercent}% Limit` : "⚠ Exceeds Voltage Drop Limit"}
        </div>
      </div>

      {/* Inputs & Outputs */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(330px, 1fr))",
          gap: "2rem",
          padding: "2rem",
        }}
      >
        {/* Left Inputs */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.35rem" }}>
          {/* Load & Voltage */}
          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "1rem" }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
                <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)" }}>
                  Connected Load (kW)
                </label>
                <strong style={{ fontSize: "0.88rem", color: "var(--brand)" }}>{loadKw} kW</strong>
              </div>
              <input
                type="number"
                min={5}
                max={1500}
                value={loadKw}
                onChange={(e) => setLoadKw(Number(e.target.value))}
                style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.88rem" }}
              />
              <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block", marginTop: "0.2rem" }}>
                Full Load: <strong>{fullLoadAmps.toFixed(1)} Amps</strong>
              </span>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                Feeder Service
              </label>
              <select
                value={feederType}
                onChange={(e) => setFeederType(e.target.value as any)}
                style={{ width: "100%", padding: "0.55rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.82rem" }}
              >
                <option value="power">Power Feeder (Max 5% Vd)</option>
                <option value="lighting">Lighting Feeder (Max 3% Vd)</option>
              </select>
            </div>
          </div>

          {/* Route Length */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
              <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)" }}>
                Route Length (L in meters)
              </label>
              <strong style={{ fontSize: "0.88rem", color: "var(--navy)" }}>{lengthM} m</strong>
            </div>
            <input
              type="range"
              min={10}
              max={400}
              step={10}
              value={lengthM}
              onChange={(e) => setLengthM(Number(e.target.value))}
              style={{ width: "100%", accentColor: "var(--navy)" }}
            />
          </div>

          {/* Conductor & Laying Method */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                Conductor Material
              </label>
              <div style={{ display: "flex", gap: "0.4rem" }}>
                <button
                  type="button"
                  onClick={() => setConductor("Al")}
                  style={{
                    flex: 1,
                    padding: "0.5rem",
                    borderRadius: "6px",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    border: conductor === "Al" ? "2px solid var(--navy)" : "1px solid var(--line)",
                    backgroundColor: conductor === "Al" ? "var(--surface-alt)" : "#ffffff",
                    color: conductor === "Al" ? "var(--navy)" : "var(--muted)",
                  }}
                >
                  Aluminium (Al)
                </button>
                <button
                  type="button"
                  onClick={() => setConductor("Cu")}
                  style={{
                    flex: 1,
                    padding: "0.5rem",
                    borderRadius: "6px",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    border: conductor === "Cu" ? "2px solid var(--navy)" : "1px solid var(--line)",
                    backgroundColor: conductor === "Cu" ? "var(--surface-alt)" : "#ffffff",
                    color: conductor === "Cu" ? "var(--navy)" : "var(--muted)",
                  }}
                >
                  Copper (Cu)
                </button>
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                Laying Condition
              </label>
              <div style={{ display: "flex", gap: "0.4rem" }}>
                <button
                  type="button"
                  onClick={() => setLayingMethod("air")}
                  style={{
                    flex: 1,
                    padding: "0.5rem",
                    borderRadius: "6px",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    border: layingMethod === "air" ? "2px solid var(--navy)" : "1px solid var(--line)",
                    backgroundColor: layingMethod === "air" ? "var(--surface-alt)" : "#ffffff",
                    color: layingMethod === "air" ? "var(--navy)" : "var(--muted)",
                  }}
                >
                  In Air / Tray
                </button>
                <button
                  type="button"
                  onClick={() => setLayingMethod("ground")}
                  style={{
                    flex: 1,
                    padding: "0.5rem",
                    borderRadius: "6px",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    border: layingMethod === "ground" ? "2px solid var(--navy)" : "1px solid var(--line)",
                    backgroundColor: layingMethod === "ground" ? "var(--surface-alt)" : "#ffffff",
                    color: layingMethod === "ground" ? "var(--navy)" : "var(--muted)",
                  }}
                >
                  In Ground
                </button>
              </div>
            </div>
          </div>

          {/* Parallel Runs & Ambient Temp */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                Parallel Cable Runs
              </label>
              <select
                value={parallelRuns}
                onChange={(e) => setParallelRuns(Number(e.target.value))}
                style={{ width: "100%", padding: "0.55rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.82rem" }}
              >
                <option value={1}>1 Run (Single Cable)</option>
                <option value={2}>2 Runs in Parallel</option>
                <option value={3}>3 Runs in Parallel</option>
                <option value={4}>4 Runs in Parallel</option>
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                Design Ambient Temp (°C)
              </label>
              <select
                value={ambientTempC}
                onChange={(e) => setAmbientTempC(Number(e.target.value))}
                style={{ width: "100%", padding: "0.55rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.82rem" }}
              >
                <option value={40}>40°C (Standard)</option>
                <option value={45}>45°C (Delhi NCR Summer)</option>
                <option value={50}>50°C (Hot Plant Floor)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Right Output Dashboard */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "var(--surface-alt)",
            borderRadius: "16px",
            border: "1px solid var(--line)",
            padding: "1.75rem",
          }}
        >
          <div>
            <span style={{ fontSize: "0.74rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--muted)" }}>
              Recommended Cable Specification
            </span>

            {/* Cable Spec Big Display */}
            <div
              style={{
                backgroundColor: "#ffffff",
                padding: "1.25rem",
                borderRadius: "12px",
                border: "1px solid var(--line)",
                margin: "0.6rem 0 1.25rem",
              }}
            >
              <span style={{ fontSize: "0.74rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                Optimum Cross-Sectional Size
              </span>
              <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem", margin: "0.2rem 0" }}>
                <strong style={{ fontSize: "1.85rem", fontWeight: 800, color: "var(--brand)", fontFamily: "var(--font-heading)" }}>
                  {parallelRuns > 1 ? `${parallelRuns} Runs of ` : ""}3.5C × {chosenCable.sizeSqMm} mm²
                </strong>
              </div>
              <span style={{ fontSize: "0.82rem", color: "var(--navy)", fontWeight: 600 }}>
                1.1 kV XLPE Insulated, Galvanized Steel Armoured ({conductor === "Al" ? "Aluminium" : "Copper"})
              </span>
            </div>

            {/* Matrix */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "1.25rem" }}>
              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Voltage Drop Percentage
                </span>
                <strong style={{ fontSize: "1.1rem", color: isCompliant ? "var(--navy)" : "var(--brand)" }}>
                  {calculatedVdPercent.toFixed(2)}%
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: isCompliant ? "#16a34a" : "var(--brand)" }}>
                  {isCompliant ? `Passes (≤ ${maxAllowedVdPercent}%)` : "Exceeds permissible limit"}
                </span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Absolute Voltage Loss
                </span>
                <strong style={{ fontSize: "1.1rem", color: "var(--navy)" }}>
                  {calculatedVdVolts.toFixed(1)} Volts
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  Terminal: {(voltage - calculatedVdVolts).toFixed(1)} V
                </span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Total Derating Multiplier
                </span>
                <strong style={{ fontSize: "1.1rem", color: "var(--navy)" }}>
                  {totalDerating.toFixed(2)}
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  At {ambientTempC}°C + grouping
                </span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Per-Run Current Demand
                </span>
                <strong style={{ fontSize: "1.1rem", color: "var(--navy)" }}>
                  {currentPerRun.toFixed(0)} Amps
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  Of {fullLoadAmps.toFixed(0)} A total
                </span>
              </div>
            </div>

            <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)", fontSize: "0.74rem", color: "var(--muted)" }}>
              <strong>Calculation Method (IS:7098):</strong>
              <div style={{ fontFamily: "monospace", color: "var(--navy)", marginTop: "0.2rem" }}>
                ΔV = √3 × {currentPerRun.toFixed(1)}A × {lengthM}m × ({conductor === "Al" ? chosenCable.rAlOhmKm : chosenCable.rCuOhmKm}×0.85 + {chosenCable.xOhmKm}×0.53)/1000 = {calculatedVdVolts.toFixed(1)} V
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div style={{ marginTop: "1.5rem", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
                padding: "0.85rem 1.25rem",
                borderRadius: "10px",
                backgroundColor: "#25D366",
                color: "#ffffff",
                fontWeight: 700,
                fontSize: "0.9rem",
                textDecoration: "none",
                boxShadow: "0 4px 12px rgba(37,211,102,0.3)",
              }}
            >
              <Send size={15} /> Send Cable Sizing to WhatsApp →
            </a>

            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined") window.print();
              }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.45rem",
                padding: "0.7rem 1rem",
                borderRadius: "8px",
                backgroundColor: "#ffffff",
                color: "var(--navy)",
                border: "1px solid var(--line)",
                fontWeight: 600,
                fontSize: "0.84rem",
                cursor: "pointer",
              }}
            >
              <FileText size={14} /> Print Cable Sizing Calculation Sheet
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
