"use client";

import { useState } from "react";
import { Zap, FileText, Send, Cable } from "lucide-react";
import { company } from "@/lib/content";
import { STANDARD_TRANSFORMERS, solveLtCableSizing } from "@/lib/electrical-sizing";

export default function TransformerSizingCalculator() {
  const [inputMode, setInputMode] = useState<"loads" | "kva">("kva");
  const [directKva, setDirectKva] = useState<number>(750);
  const [htVoltageKv, setHtVoltageKv] = useState<33 | 11>(33);
  const [ltVoltageV, setLtVoltageV] = useState<415 | 433>(415);
  const [cableConductor, setCableConductor] = useState<"Al" | "Cu">("Al");
  const [cableConfig, setCableConfig] = useState<"1C" | "3.5C">("1C");
  const [ltRunLengthM, setLtRunLengthM] = useState<number>(25);

  const [hvacKw, setHvacKw] = useState<number>(180);
  const [lightingKw, setLightingKw] = useState<number>(45);
  const [rawPowerKw, setRawPowerKw] = useState<number>(60);
  const [pumpsKw, setPumpsKw] = useState<number>(75);
  const [liftsKw, setLiftsKw] = useState<number>(40);
  const [upsKw, setUpsKw] = useState<number>(50);

  const [diversityFactor, setDiversityFactor] = useState<number>(0.75);
  const [powerFactor, setPowerFactor] = useState<number>(0.95);
  const [futureMarginPercent, setFutureMarginPercent] = useState<number>(20);

  // Load math
  const totalConnectedKw = hvacKw + lightingKw + rawPowerKw + pumpsKw + liftsKw + upsKw;
  const maxDemandKw = totalConnectedKw * diversityFactor;
  const apparentDemandKva = maxDemandKw / powerFactor;
  const designKva = apparentDemandKva * (1 + futureMarginPercent / 100);

  // Standard rating selection
  const selectedTx =
    inputMode === "kva"
      ? STANDARD_TRANSFORMERS.find((tx) => tx.kva >= directKva) || {
          kva: directKva,
          zPercent: directKva <= 500 ? 4.75 : directKva <= 1250 ? 5.0 : 6.25,
          acbAmps: Math.ceil((directKva * 1000) / (Math.sqrt(3) * ltVoltageV) / 200) * 200,
        }
      : STANDARD_TRANSFORMERS.find((tx) => tx.kva >= designKva) ||
        STANDARD_TRANSFORMERS[STANDARD_TRANSFORMERS.length - 1];

  const activeKva = inputMode === "kva" ? directKva : selectedTx.kva;
  const htFullLoadAmps = activeKva / (Math.sqrt(3) * htVoltageKv);
  const fullLoadAmps = (activeKva * 1000) / (Math.sqrt(3) * ltVoltageV);
  const faultCurrentKa = fullLoadAmps / (selectedTx.zPercent / 100) / 1000;

  // HT Cable selection (33 kV / 11 kV 3C XLPE Al typical minimum mechanical & fault grade)
  const htCableSqMm =
    htVoltageKv === 33
      ? htFullLoadAmps <= 80
        ? 95
        : htFullLoadAmps <= 140
        ? 150
        : 240
      : htFullLoadAmps <= 90
      ? 50
      : htFullLoadAmps <= 150
      ? 95
      : 185;

  // LT Side R, Y, B, N Cable Sizing
  const ltCable = solveLtCableSizing({
    fullLoadAmps,
    voltageV: ltVoltageV,
    lengthM: ltRunLengthM,
    conductor: cableConductor,
    layingMethod: "air",
    ambientTempC: 45,
    powerFactor: 0.9,
    maxAllowedVdPercent: 3.0,
    config: cableConfig,
  });

  // DG Sizing: Essential loads
  const essentialDemandKw =
    inputMode === "kva"
      ? activeKva * 0.65 * 0.8
      : (hvacKw * 0.5 + pumpsKw + lightingKw + upsKw) * diversityFactor;
  const dgDesignKva = Math.ceil((essentialDemandKw / powerFactor) * 1.25);
  const recommendedDgKva =
    dgDesignKva <= 250 ? 250 : dgDesignKva <= 500 ? 500 : dgDesignKva <= 750 ? 750 : 1000;

  const phaseCableText =
    cableConfig === "1C"
      ? `R: ${ltCable.runsPerPhase}R × 1C × ${ltCable.cable.sizeSqMm}mm² | Y: ${ltCable.runsPerPhase}R × 1C × ${ltCable.cable.sizeSqMm}mm² | B: ${ltCable.runsPerPhase}R × 1C × ${ltCable.cable.sizeSqMm}mm² | N: ${ltCable.neutralRuns}R × 1C × ${ltCable.cable.sizeSqMm}mm² (${ltCable.totalCableCount} Cables Total)`
      : `${ltCable.runsPerPhase} Run(s) × 3.5C × ${ltCable.cable.sizeSqMm} mm² XLPE ${cableConductor}`;

  const primaryPhone = company.phones[0] || "9871936847";
  const shareText = `*Substation & LT R/Y/B Cable Sizing (IS:2026 / IS:7098) Summary*
• *Transformer:* ${activeKva} kVA (${htVoltageKv} kV / ${ltVoltageV} V, %Z = ${selectedTx.zPercent}%)
• *HT Primary Current:* ${htFullLoadAmps.toFixed(1)} A @ ${htVoltageKv} kV (Recommended: 1R × 3C × ${htCableSqMm} mm² ${htVoltageKv}kV XLPE Al)
• *LT Secondary Full Load Current:* ${fullLoadAmps.toFixed(0)} A @ ${ltVoltageV} V
• *LT Main Incomer ACB:* ${selectedTx.acbAmps} A 4-Pole (${faultCurrentKa.toFixed(1)} kA fault level)
• *LT Side Outgoing Cable (${cableConductor}, ${ltRunLengthM}m):* ${phaseCableText}
• *LT Voltage Drop:* ${ltCable.vdPercent.toFixed(2)}% | *Short-Circuit Withstand (1s):* ${ltCable.shortCircuitKa1s.toFixed(1)} kA${
    ltCable.busductRecommended ? `\n• *Busduct Option:* ${ltCable.busductAmps} A Sandwich Busduct recommended` : ""
  }

Please provide quotation for ${activeKva} kVA ${htVoltageKv}kV/LT substation, panel, and cabling execution.`;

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
      {/* Top Banner */}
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
              color: "#fca5a5",
              backgroundColor: "rgba(200,24,29,0.22)",
              padding: "0.25rem 0.65rem",
              borderRadius: "4px",
              marginBottom: "0.4rem",
            }}
          >
            <Zap size={13} /> IS:2026 • IS:1180 • IS:7098 Part 1 • CEA
          </span>
          <h2
            style={{
              fontSize: "clamp(1.25rem, 2.2vw, 1.65rem)",
              fontWeight: 800,
              margin: 0,
              color: "#ffffff",
              fontFamily: "var(--font-heading)",
            }}
          >
            {htVoltageKv} kV / LT Transformer &amp; R-Y-B Cable Sizing Engine
          </h2>
          <p style={{ margin: "0.35rem 0 0", fontSize: "0.86rem", color: "#cbd5e1" }}>
            Size transformers by kVA or connected kW loads, and calculate exact HT &amp; LT R/Y/B/N phase cable runs in sq. mm.
          </p>
        </div>

        <div
          style={{
            backgroundColor: "rgba(255,255,255,0.08)",
            padding: "0.55rem 0.95rem",
            borderRadius: "8px",
            border: "1px solid rgba(255,255,255,0.15)",
            fontSize: "0.82rem",
            fontWeight: 700,
            color: "#67e8f9",
          }}
        >
          {activeKva} kVA ({htVoltageKv} kV / {ltVoltageV} V) &rarr; {fullLoadAmps.toFixed(0)} A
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
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          {/* Input Mode Switch */}
          <div>
            <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", textTransform: "uppercase", marginBottom: "0.4rem" }}>
              1. Calculation Mode
            </label>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                type="button"
                onClick={() => setInputMode("kva")}
                style={{
                  flex: 1,
                  padding: "0.58rem 0.75rem",
                  borderRadius: "8px",
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  border: inputMode === "kva" ? "2px solid var(--brand)" : "1px solid var(--line)",
                  backgroundColor: inputMode === "kva" ? "#fef2f2" : "#ffffff",
                  color: inputMode === "kva" ? "var(--brand)" : "var(--muted)",
                }}
              >
                Direct Transformer kVA (e.g. 750 kVA)
              </button>
              <button
                type="button"
                onClick={() => setInputMode("loads")}
                style={{
                  flex: 1,
                  padding: "0.58rem 0.75rem",
                  borderRadius: "8px",
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  border: inputMode === "loads" ? "2px solid var(--navy)" : "1px solid var(--line)",
                  backgroundColor: inputMode === "loads" ? "var(--surface-alt)" : "#ffffff",
                  color: inputMode === "loads" ? "var(--navy)" : "var(--muted)",
                }}
              >
                By Connected Load (kW)
              </button>
            </div>
          </div>

          {inputMode === "kva" ? (
            <div style={{ backgroundColor: "var(--surface-alt)", padding: "1rem", borderRadius: "10px", border: "1px solid var(--line)", display: "grid", gap: "0.85rem" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.35rem" }}>
                  <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)" }}>
                    Transformer Rating (kVA)
                  </label>
                  <strong style={{ fontSize: "0.9rem", color: "var(--brand)" }}>{directKva} kVA</strong>
                </div>
                <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap", marginBottom: "0.55rem" }}>
                  {[250, 500, 750, 1000, 1250, 1500, 2000].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setDirectKva(v)}
                      style={{
                        padding: "0.32rem 0.6rem",
                        borderRadius: "6px",
                        fontSize: "0.76rem",
                        fontWeight: 700,
                        cursor: "pointer",
                        border: directKva === v ? "2px solid var(--navy)" : "1px solid var(--line)",
                        backgroundColor: directKva === v ? "var(--navy)" : "#ffffff",
                        color: directKva === v ? "#ffffff" : "var(--navy)",
                      }}
                    >
                      {v} kVA
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min={50}
                  max={5000}
                  step={25}
                  value={directKva}
                  onChange={(e) => setDirectKva(Math.max(25, Number(e.target.value) || 0))}
                  style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.88rem" }}
                />
              </div>
            </div>
          ) : (
            <>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>HVAC &amp; Chillers (kW)</span>
                  <input type="number" min={0} max={2000} value={hvacKw} onChange={(e) => setHvacKw(Number(e.target.value))} style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.88rem" }} />
                </div>
                <div>
                  <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Lighting (kW)</span>
                  <input type="number" min={0} max={500} value={lightingKw} onChange={(e) => setLightingKw(Number(e.target.value))} style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.88rem" }} />
                </div>
                <div>
                  <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Raw Power (kW)</span>
                  <input type="number" min={0} max={1000} value={rawPowerKw} onChange={(e) => setRawPowerKw(Number(e.target.value))} style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.88rem" }} />
                </div>
                <div>
                  <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Fire &amp; Plumbing Pumps</span>
                  <input type="number" min={0} max={1000} value={pumpsKw} onChange={(e) => setPumpsKw(Number(e.target.value))} style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.88rem" }} />
                </div>
                <div>
                  <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Lifts &amp; Elevators</span>
                  <input type="number" min={0} max={500} value={liftsKw} onChange={(e) => setLiftsKw(Number(e.target.value))} style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.88rem" }} />
                </div>
                <div>
                  <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>IT / Server / UPS</span>
                  <input type="number" min={0} max={1000} value={upsKw} onChange={(e) => setUpsKw(Number(e.target.value))} style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.88rem" }} />
                </div>
              </div>

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.2rem" }}>
                  <label style={{ fontSize: "0.76rem", fontWeight: 700, color: "var(--navy)" }}>Diversity Factor</label>
                  <strong style={{ fontSize: "0.82rem", color: "var(--brand)" }}>{diversityFactor}</strong>
                </div>
                <input type="range" min={0.6} max={0.95} step={0.05} value={diversityFactor} onChange={(e) => setDiversityFactor(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--brand)", marginBottom: "0.65rem" }} />

                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.2rem" }}>
                  <label style={{ fontSize: "0.76rem", fontWeight: 700, color: "var(--navy)" }}>Power Factor (cos φ) &amp; Margin</label>
                  <strong style={{ fontSize: "0.82rem", color: "var(--navy)" }}>{powerFactor} / +{futureMarginPercent}%</strong>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                  <input type="range" min={0.8} max={0.99} step={0.01} value={powerFactor} onChange={(e) => setPowerFactor(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--navy)" }} />
                  <input type="range" min={10} max={35} step={5} value={futureMarginPercent} onChange={(e) => setFutureMarginPercent(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--navy)" }} />
                </div>
              </div>
            </>
          )}

          {/* Voltage Ratio & LT Cable Config */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                HT Supply Voltage
              </label>
              <div style={{ display: "flex", gap: "0.35rem" }}>
                {([33, 11] as const).map((kv) => (
                  <button
                    key={kv}
                    type="button"
                    onClick={() => setHtVoltageKv(kv)}
                    style={{
                      flex: 1,
                      padding: "0.45rem",
                      borderRadius: "6px",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      border: htVoltageKv === kv ? "2px solid var(--navy)" : "1px solid var(--line)",
                      backgroundColor: htVoltageKv === kv ? "var(--navy)" : "#ffffff",
                      color: htVoltageKv === kv ? "#ffffff" : "var(--muted)",
                    }}
                  >
                    {kv} kV
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                LT Output Voltage
              </label>
              <div style={{ display: "flex", gap: "0.35rem" }}>
                {([415, 433] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setLtVoltageV(v)}
                    style={{
                      flex: 1,
                      padding: "0.45rem",
                      borderRadius: "6px",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      border: ltVoltageV === v ? "2px solid var(--navy)" : "1px solid var(--line)",
                      backgroundColor: ltVoltageV === v ? "var(--navy)" : "#ffffff",
                      color: ltVoltageV === v ? "#ffffff" : "var(--muted)",
                    }}
                  >
                    {v} V
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                LT Cable Conductor
              </label>
              <div style={{ display: "flex", gap: "0.35rem" }}>
                {(["Al", "Cu"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setCableConductor(m)}
                    style={{
                      flex: 1,
                      padding: "0.45rem",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      border: cableConductor === m ? "2px solid var(--navy)" : "1px solid var(--line)",
                      backgroundColor: cableConductor === m ? "var(--surface-alt)" : "#ffffff",
                      color: cableConductor === m ? "var(--navy)" : "var(--muted)",
                    }}
                  >
                    {m === "Al" ? "Aluminium" : "Copper"}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                LT Cable Core Style
              </label>
              <div style={{ display: "flex", gap: "0.35rem" }}>
                <button
                  type="button"
                  onClick={() => setCableConfig("1C")}
                  style={{
                    flex: 1,
                    padding: "0.45rem",
                    borderRadius: "6px",
                    fontSize: "0.76rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    border: cableConfig === "1C" ? "2px solid var(--brand)" : "1px solid var(--line)",
                    backgroundColor: cableConfig === "1C" ? "#fef2f2" : "#ffffff",
                    color: cableConfig === "1C" ? "var(--brand)" : "var(--muted)",
                  }}
                >
                  1C R/Y/B
                </button>
                <button
                  type="button"
                  onClick={() => setCableConfig("3.5C")}
                  style={{
                    flex: 1,
                    padding: "0.45rem",
                    borderRadius: "6px",
                    fontSize: "0.76rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    border: cableConfig === "3.5C" ? "2px solid var(--navy)" : "1px solid var(--line)",
                    backgroundColor: cableConfig === "3.5C" ? "var(--surface-alt)" : "#ffffff",
                    color: cableConfig === "3.5C" ? "var(--navy)" : "var(--muted)",
                  }}
                >
                  3.5C Runs
                </button>
              </div>
            </div>
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.2rem" }}>
              <label style={{ fontSize: "0.76rem", fontWeight: 700, color: "var(--navy)" }}>
                Transformer to LT Panel Route Length
              </label>
              <strong style={{ fontSize: "0.84rem", color: "var(--navy)" }}>{ltRunLengthM} m</strong>
            </div>
            <input type="range" min={5} max={150} step={5} value={ltRunLengthM} onChange={(e) => setLtRunLengthM(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--navy)" }} />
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
            padding: "1.6rem",
          }}
        >
          <div>
            <span style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--muted)" }}>
              Substation &amp; LT Outgoing Cable Sizing
            </span>

            {/* Transformer Big Display */}
            <div
              style={{
                backgroundColor: "#ffffff",
                padding: "1.1rem 1.25rem",
                borderRadius: "12px",
                border: "1px solid var(--line)",
                margin: "0.55rem 0 1rem",
              }}
            >
              <span style={{ fontSize: "0.72rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                Transformer Rating ({htVoltageKv} kV / {ltVoltageV} V Step-Down)
              </span>
              <div style={{ display: "flex", alignItems: "baseline", gap: "0.6rem", margin: "0.15rem 0" }}>
                <strong style={{ fontSize: "2rem", fontWeight: 800, color: "var(--brand)", fontFamily: "var(--font-heading)" }}>
                  {activeKva} kVA
                </strong>
                <span style={{ fontSize: "0.9rem", color: "var(--navy)", fontWeight: 700 }}>
                  &rarr; {fullLoadAmps.toFixed(0)} A LT Full Load
                </span>
              </div>
              <span style={{ fontSize: "0.74rem", color: "#15803d", fontWeight: 600 }}>
                HT Primary: {htFullLoadAmps.toFixed(1)} A @ {htVoltageKv} kV &nbsp;|&nbsp; Fault: {faultCurrentKa.toFixed(1)} kA (%Z = {selectedTx.zPercent}%)
              </span>
            </div>

            {/* R, Y, B, N Phase Cable Breakdown */}
            <div
              style={{
                backgroundColor: "#ffffff",
                padding: "1rem 1.15rem",
                borderRadius: "12px",
                border: "1px solid #cbd5e1",
                borderLeft: "4px solid var(--navy)",
                marginBottom: "1rem",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: "0.6rem", flexWrap: "wrap" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.76rem", fontWeight: 800, color: "var(--navy)", textTransform: "uppercase" }}>
                  <Cable size={14} color="var(--brand)" /> LT Side Outgoing Cable (R, Y, B &amp; N)
                </span>
                <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--muted)" }}>
                  1.1 kV XLPE {cableConductor} (IS:7098)
                </span>
              </div>

              {cableConfig === "1C" ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.5rem" }}>
                  {[
                    { label: "R Phase", color: "#dc2626", runs: ltCable.runsPerPhase },
                    { label: "Y Phase", color: "#d97706", runs: ltCable.runsPerPhase },
                    { label: "B Phase", color: "#2563eb", runs: ltCable.runsPerPhase },
                    { label: "Neutral (N)", color: "#334155", runs: ltCable.neutralRuns },
                  ].map((ph) => (
                    <div
                      key={ph.label}
                      style={{
                        border: "1px solid var(--line)",
                        borderTop: `3px solid ${ph.color}`,
                        borderRadius: "8px",
                        padding: "0.55rem 0.6rem",
                        backgroundColor: "#f8fafc",
                      }}
                    >
                      <span style={{ display: "block", fontSize: "0.68rem", fontWeight: 700, color: ph.color }}>
                        {ph.label}
                      </span>
                      <strong style={{ display: "block", fontSize: "0.86rem", color: "var(--navy)", marginTop: "0.15rem" }}>
                        {ph.runs}R &times; 1C &times; {ltCable.cable.sizeSqMm}mm&sup2;
                      </strong>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: "0.55rem 0.75rem", backgroundColor: "#f8fafc", borderRadius: "8px", border: "1px solid var(--line)" }}>
                  <strong style={{ fontSize: "1rem", color: "var(--navy)" }}>
                    {ltCable.runsPerPhase} Run(s) &times; 3.5C &times; {ltCable.cable.sizeSqMm} sq. mm XLPE {cableConductor}
                  </strong>
                  <span style={{ display: "block", fontSize: "0.74rem", color: "var(--muted)", marginTop: "0.15rem" }}>
                    3.5-Core carries R, Y, B phases + half/reduced Neutral together
                  </span>
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem", marginTop: "0.65rem", fontSize: "0.73rem", color: "#334155" }}>
                <span>
                  Derated Capacity: <strong>{ltCable.totalDeratedAmps.toFixed(0)} A</strong> (45&deg;C tray)
                </span>
                <span>
                  Vd ({ltRunLengthM}m): <strong>{ltCable.vdPercent.toFixed(2)}%</strong> ({ltCable.vdVolts.toFixed(1)} V)
                </span>
                <span>
                  1s Short-Circuit: <strong>{ltCable.shortCircuitKa1s.toFixed(1)} kA</strong>
                </span>
              </div>

              {ltCable.busductRecommended && (
                <div style={{ marginTop: "0.55rem", padding: "0.45rem 0.65rem", borderRadius: "6px", backgroundColor: "#eff6ff", border: "1px solid #bfdbfe", fontSize: "0.73rem", color: "#1e40af" }}>
                  <strong>Busduct Alternative:</strong> At {fullLoadAmps.toFixed(0)} A, a <strong>{ltCable.busductAmps} A Sandwich Busduct</strong> is cleaner than {ltCable.totalCableCount} parallel cables.
                </div>
              )}
            </div>

            {/* Matrix */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <div style={{ backgroundColor: "#ffffff", padding: "0.8rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.68rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  LT Main Incomer ACB
                </span>
                <strong style={{ fontSize: "1rem", color: "var(--brand)" }}>{selectedTx.acbAmps} A 4-Pole</strong>
                <span style={{ display: "block", fontSize: "0.68rem", color: "var(--muted)" }}>50 kA / 65 kA Breaking</span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.8rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.68rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  HT Side Cable ({htVoltageKv} kV)
                </span>
                <strong style={{ fontSize: "1rem", color: "var(--navy)" }}>1R &times; 3C &times; {htCableSqMm} mm&sup2;</strong>
                <span style={{ display: "block", fontSize: "0.68rem", color: "var(--muted)" }}>{htVoltageKv} kV XLPE Al Armoured</span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.8rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.68rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Recommended DG Backup
                </span>
                <strong style={{ fontSize: "1rem", color: "var(--navy)" }}>{recommendedDgKva} kVA DG Set</strong>
                <span style={{ display: "block", fontSize: "0.68rem", color: "var(--muted)" }}>Essential + Fire Loads</span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.8rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.68rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Total Cable Count
                </span>
                <strong style={{ fontSize: "1rem", color: "var(--navy)" }}>
                  {ltCable.totalCableCount} {cableConfig === "1C" ? "1C Cables" : "3.5C Runs"}
                </strong>
                <span style={{ display: "block", fontSize: "0.68rem", color: "var(--muted)" }}>
                  {cableConfig === "1C" ? `${ltCable.runsPerPhase}R + ${ltCable.runsPerPhase}Y + ${ltCable.runsPerPhase}B + ${ltCable.neutralRuns}N` : "Parallel Multi-Core"}
                </span>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div style={{ marginTop: "1.25rem", display: "flex", flexDirection: "column", gap: "0.55rem" }}>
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
              }}
            >
              <Send size={15} /> Send {activeKva} kVA &amp; Cable Scope on WhatsApp &rarr;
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
              <FileText size={14} /> Print Substation &amp; R/Y/B Cable Sheet
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
