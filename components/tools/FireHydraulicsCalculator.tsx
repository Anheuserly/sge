"use client";

import { useState } from "react";
import {
  Flame,
  Droplets,
  Calculator,
  AlertTriangle,
  CheckCircle2,
  Share2,
  FileText,
  Send,
  Zap,
} from "lucide-react";
import { company } from "@/lib/content";

interface PipeSpec {
  nominal: number;
  idMm: number;
  label: string;
}

const pipeSpecs: PipeSpec[] = [
  { nominal: 50, idMm: 53.0, label: "50 mm NB (2\") — MS Heavy Class" },
  { nominal: 65, idMm: 68.9, label: "65 mm NB (2.5\") — Standard Landing Valve Riser" },
  { nominal: 80, idMm: 80.9, label: "80 mm NB (3\") — Hydrant Branch Header" },
  { nominal: 100, idMm: 105.3, label: "100 mm NB (4\") — Standard Wet Riser" },
  { nominal: 150, idMm: 155.4, label: "150 mm NB (6\") — Primary Campus Ring Main" },
  { nominal: 200, idMm: 206.5, label: "200 mm NB (8\") — High-Flow Industrial Main" },
];

export default function FireHydraulicsCalculator() {
  const [flowLpm, setFlowLpm] = useState<number>(2280); // Standard NBC Hydrant Pump
  const [nominalSize, setNominalSize] = useState<number>(100);
  const [pipeLengthM, setPipeLengthM] = useState<number>(120);
  const [cFactor, setCFactor] = useState<number>(120); // 120 for MS Black Steel
  const [pumpPressureBar, setPumpPressureBar] = useState<number>(7.0);

  // Sprinkler specific inputs
  const [hazardClass, setHazardClass] = useState<"light" | "ordinary" | "high">("ordinary");
  const [sprinklerAreaM2, setSprinklerAreaM2] = useState<number>(1500);

  const selectedPipe = pipeSpecs.find((p) => p.nominal === nominalSize) || pipeSpecs[3];
  const dMm = selectedPipe.idMm;

  // Hazen-Williams formula: delta_P (Bar) = (6.05e5 * L * Q^1.852) / (C^1.852 * d^4.87)
  const pressureLossBar =
    (6.05e5 * pipeLengthM * Math.pow(flowLpm, 1.852)) /
    (Math.pow(cFactor, 1.852) * Math.pow(dMm, 4.87));

  const residualPressureBar = Math.max(0, pumpPressureBar - pressureLossBar);
  const residualPressureKg = residualPressureBar * 1.0197;

  // Velocity v = Q (m3/s) / A (m2)
  const areaM2 = (Math.PI * Math.pow(dMm / 1000, 2)) / 4;
  const flowM3s = flowLpm / (60 * 1000);
  const velocityMs = flowM3s / areaM2;

  // NBC 2016 Part 4 requirement: Residual pressure >= 3.5 kg/cm2 at remotest hydrant
  const isHydrantCompliant = residualPressureKg >= 3.5;
  const isVelocitySafe = velocityMs <= 3.0;

  // Sprinkler calculations
  const densityLpmM2 = hazardClass === "light" ? 2.5 : hazardClass === "ordinary" ? 5.0 : 10.0;
  const sprinklerFlowDemand = sprinklerAreaM2 * densityLpmM2;
  const estimatedSprinklerHeads = Math.ceil(sprinklerAreaM2 / 12); // ~12 m2 per head as per IS:15105

  // Pump HP Sizing: P (kW) = (Q * H * 9.81) / (1000 * eta)
  const pumpHeadM = pumpPressureBar * 10.197;
  const pumpKW = (flowLpm * pumpHeadM * 9.81) / (60 * 1000 * 0.72); // 72% pump efficiency
  const pumpHP = pumpKW * 1.341;

  const primaryPhone = company.phones[0] || "9871936847";
  const shareText = `*Fire Hydraulics & Pipe Sizing Calculation Summary*
• *Pipe Specification:* ${selectedPipe.label} (Length: ${pipeLengthM}m, C=${cFactor})
• *Flow Rate:* ${flowLpm.toLocaleString()} LPM @ ${pumpPressureBar} Bar Pump Head
• *Friction Loss:* ${pressureLossBar.toFixed(2)} Bar (${(pressureLossBar * 1.0197).toFixed(2)} kg/cm²)
• *Residual Pressure at Nozzle:* ${residualPressureBar.toFixed(2)} Bar (${residualPressureKg.toFixed(2)} kg/cm²) [${isHydrantCompliant ? "COMPLIANT with NBC 2016 >= 3.5 kg/cm²" : "INADEQUATE - Upsize Pipe"}]
• *Water Velocity:* ${velocityMs.toFixed(2)} m/s [${isVelocitySafe ? "Safe < 3.0 m/s" : "High Velocity Erosion Warning"}]
• *Recommended Fire Pump:* Main Electric ${Math.ceil(pumpKW)} kW (${Math.ceil(pumpHP)} HP) + 100% Diesel Standby

Please advise on turnkey hydrant/sprinkler execution for our site.`;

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
            <Flame size={13} /> IS:3844 • IS:15105 • NBC 2016 Part 4
          </span>
          <h2
            style={{
              fontSize: "clamp(1.25rem, 2.2vw, 1.65rem)",
              fontWeight: 800,
              margin: 0,
              fontFamily: "var(--font-heading)",
            }}
          >
            Fire Hydrant &amp; Sprinkler Hazen-Williams Hydraulic Sizing
          </h2>
          <p style={{ margin: "0.35rem 0 0", fontSize: "0.86rem", color: "#cbd5e1" }}>
            Calculates friction head loss, residual landing valve nozzle pressure, flow velocity, and fire pump kW rating.
          </p>
        </div>

        <div
          style={{
            backgroundColor: isHydrantCompliant ? "rgba(34,197,94,0.15)" : "rgba(200,24,29,0.2)",
            border: isHydrantCompliant ? "1px solid #22c55e" : "1px solid var(--brand)",
            color: isHydrantCompliant ? "#4ade80" : "#fca5a5",
            padding: "0.5rem 0.9rem",
            borderRadius: "8px",
            fontSize: "0.82rem",
            fontWeight: 700,
          }}
        >
          {isHydrantCompliant ? "✓ NBC 3.5 kg/cm² Residual Met" : "⚠ Inadequate Residual Pressure"}
        </div>
      </div>

      {/* 2-Column Body */}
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
          {/* Flow Rate */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
              <label style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", textTransform: "uppercase" }}>
                1. Design Flow Rate (Q)
              </label>
              <strong style={{ fontSize: "0.95rem", color: "var(--brand)" }}>
                {flowLpm.toLocaleString()} LPM
              </strong>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))", gap: "0.4rem" }}>
              {[
                { label: "900 LPM (1 Hose)", val: 900 },
                { label: "1800 LPM (2 Hoses)", val: 1800 },
                { label: "2280 LPM (NBC Std)", val: 2280 },
                { label: "2850 LPM (Industrial)", val: 2850 },
                { label: "4500 LPM (Multi-Hydrant)", val: 4500 },
              ].map((item) => (
                <button
                  key={item.val}
                  type="button"
                  onClick={() => setFlowLpm(item.val)}
                  style={{
                    padding: "0.5rem 0.6rem",
                    borderRadius: "6px",
                    fontSize: "0.76rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    border: flowLpm === item.val ? "2px solid var(--navy)" : "1px solid var(--line)",
                    backgroundColor: flowLpm === item.val ? "var(--surface-alt)" : "#ffffff",
                    color: flowLpm === item.val ? "var(--navy)" : "var(--muted)",
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Pipe Nominal Bore */}
          <div>
            <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", textTransform: "uppercase", marginBottom: "0.4rem" }}>
              2. Pipe Nominal Diameter (IS:1239 / IS:3589 MS)
            </label>
            <select
              value={nominalSize}
              onChange={(e) => setNominalSize(Number(e.target.value))}
              style={{
                width: "100%",
                padding: "0.65rem 0.85rem",
                borderRadius: "8px",
                border: "1px solid var(--line)",
                fontSize: "0.88rem",
                color: "var(--navy)",
                backgroundColor: "#ffffff",
              }}
            >
              {pipeSpecs.map((p) => (
                <option key={p.nominal} value={p.nominal}>
                  {p.label} (Internal ID: {p.idMm} mm)
                </option>
              ))}
            </select>
          </div>

          {/* Run Length & Roughness */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
                <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)" }}>
                  Pipe Run Length (L)
                </label>
                <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--brand)" }}>
                  {pipeLengthM} m
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={500}
                step={10}
                value={pipeLengthM}
                onChange={(e) => setPipeLengthM(Number(e.target.value))}
                style={{ width: "100%", accentColor: "var(--brand)" }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                Pipe Material (C-Factor)
              </label>
              <select
                value={cFactor}
                onChange={(e) => setCFactor(Number(e.target.value))}
                style={{
                  width: "100%",
                  padding: "0.55rem 0.75rem",
                  borderRadius: "8px",
                  border: "1px solid var(--line)",
                  fontSize: "0.82rem",
                  backgroundColor: "#ffffff",
                }}
              >
                <option value={120}>MS Heavy Class / Black Steel (C = 120)</option>
                <option value={100}>Old / Corroded Steel (C = 100)</option>
                <option value={150}>CPVC BlazeMaster (C = 150)</option>
                <option value={140}>Ductile Iron Cement Lined (C = 140)</option>
              </select>
            </div>
          </div>

          {/* Pump Discharge Head */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
              <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)" }}>
                Initial Fire Pump Discharge Pressure (P_pump)
              </label>
              <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--navy)" }}>
                {pumpPressureBar.toFixed(1)} Bar ({(pumpPressureBar * 10.197).toFixed(1)} m head)
              </span>
            </div>
            <input
              type="range"
              min={4.0}
              max={14.0}
              step={0.5}
              value={pumpPressureBar}
              onChange={(e) => setPumpPressureBar(Number(e.target.value))}
              style={{ width: "100%", accentColor: "var(--navy)" }}
            />
          </div>

          {/* Sprinkler Grid Area */}
          <div style={{ backgroundColor: "var(--surface-alt)", padding: "1rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
            <span style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", color: "var(--muted)", display: "block", marginBottom: "0.4rem" }}>
              Automatic Sprinkler Sub-System
            </span>
            <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.6rem" }}>
              {[
                { key: "light", label: "Light Hazard (2.5 L/min/m²)" },
                { key: "ordinary", label: "Ordinary Hazard (5.0 L/min/m²)" },
                { key: "high", label: "High Hazard (10.0 L/min/m²)" },
              ].map((h) => (
                <button
                  key={h.key}
                  type="button"
                  onClick={() => setHazardClass(h.key as any)}
                  style={{
                    flex: 1,
                    padding: "0.4rem 0.5rem",
                    borderRadius: "6px",
                    fontSize: "0.72rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    border: hazardClass === h.key ? "1px solid var(--navy)" : "1px solid var(--line)",
                    backgroundColor: hazardClass === h.key ? "var(--navy)" : "#ffffff",
                    color: hazardClass === h.key ? "#ffffff" : "var(--muted)",
                  }}
                >
                  {h.label.split("(")[0]}
                </button>
              ))}
            </div>
            <span style={{ fontSize: "0.76rem", color: "var(--muted)" }}>
              Est. Sprinkler Demand: <strong>{sprinklerFlowDemand.toLocaleString()} LPM</strong> across {sprinklerAreaM2} m² (~{estimatedSprinklerHeads} standard K=80 heads).
            </span>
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
              Hydraulic Performance Summary
            </span>

            {/* Residual Pressure Big Metric */}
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
                Residual Landing Valve Nozzle Pressure
              </span>
              <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem", margin: "0.2rem 0" }}>
                <strong style={{ fontSize: "2rem", fontWeight: 800, color: isHydrantCompliant ? "var(--navy)" : "var(--brand)", fontFamily: "var(--font-heading)" }}>
                  {residualPressureKg.toFixed(2)} kg/cm²
                </strong>
                <span style={{ fontSize: "1rem", color: "var(--muted)", fontWeight: 600 }}>
                  ({residualPressureBar.toFixed(2)} Bar)
                </span>
              </div>
              <p style={{ margin: 0, fontSize: "0.76rem", color: isHydrantCompliant ? "#16a34a" : "var(--brand)", fontWeight: 600 }}>
                {isHydrantCompliant
                  ? "✓ Satisfies NBC 2016 Part 4 Cl. 5.1 (Min. 3.5 kg/cm² at remotest outlet)"
                  : "⚠ Fails NBC requirement! Upsize pipe diameter or increase pump discharge pressure."}
              </p>
            </div>

            {/* Metrics Matrix */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "1.25rem" }}>
              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Friction Pressure Loss (ΔP)
                </span>
                <strong style={{ fontSize: "1.05rem", color: "var(--brand)" }}>
                  {pressureLossBar.toFixed(2)} Bar
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  {(pressureLossBar * 10.197).toFixed(1)} m friction head
                </span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Water Flow Velocity (v)
                </span>
                <strong style={{ fontSize: "1.05rem", color: isVelocitySafe ? "var(--navy)" : "var(--brand)" }}>
                  {velocityMs.toFixed(2)} m/s
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: isVelocitySafe ? "#16a34a" : "var(--brand)" }}>
                  {isVelocitySafe ? "Safe (< 3.0 m/s)" : "Erosion risk (> 3.0 m/s)"}
                </span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Recommended Main Pump Motor
                </span>
                <strong style={{ fontSize: "1.05rem", color: "var(--navy)" }}>
                  {Math.ceil(pumpKW)} kW ({Math.ceil(pumpHP)} HP)
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  @ 2900 RPM 3-Phase 415V
                </span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Standby Driver Sizing
                </span>
                <strong style={{ fontSize: "1.05rem", color: "var(--navy)" }}>
                  {Math.ceil(pumpHP)} HP Diesel Engine
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  100% Secondary Redundancy
                </span>
              </div>
            </div>

            {/* Formula Annotation */}
            <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)", fontSize: "0.74rem", color: "var(--muted)" }}>
              <strong>Calculated via Hazen-Williams Formulation:</strong>
              <div style={{ fontFamily: "monospace", color: "var(--navy)", marginTop: "0.2rem" }}>
                ΔP = (6.05×10⁵ × {pipeLengthM} × {flowLpm}^1.852) / ({cFactor}^1.852 × {dMm}^4.87) = {pressureLossBar.toFixed(2)} Bar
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
              <Send size={15} /> Send Hydraulic Sizing to WhatsApp →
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
              <FileText size={14} /> Print Hydraulic Engineering Sheet
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
