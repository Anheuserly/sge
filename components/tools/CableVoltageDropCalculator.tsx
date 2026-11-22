"use client";

import { useState } from "react";
import { Cable, FileText, Send, Layers } from "lucide-react";
import { company } from "@/lib/content";
import { solveLtCableSizing } from "@/lib/electrical-sizing";

export default function CableVoltageDropCalculator() {
  const [inputMode, setInputMode] = useState<"kva" | "kw" | "amps">("kva");
  const [kva, setKva] = useState<number>(750);
  const [loadKw, setLoadKw] = useState<number>(150);
  const [directAmps, setDirectAmps] = useState<number>(1043);
  const [voltage, setVoltage] = useState<415 | 433>(415);
  const [lengthM, setLengthM] = useState<number>(30);
  const [conductor, setConductor] = useState<"Al" | "Cu">("Al");
  const [layingMethod, setLayingMethod] = useState<"air" | "ground">("air");
  const [cableConfig, setCableConfig] = useState<"1C" | "3.5C">("1C");
  const [parallelRuns, setParallelRuns] = useState<number>(0); // 0 = Auto optimal runs
  const [ambientTempC, setAmbientTempC] = useState<number>(45);
  const [feederType, setFeederType] = useState<"power" | "lighting">("power");

  const powerFactor = inputMode === "kva" ? 0.9 : 0.85;
  const fullLoadAmps =
    inputMode === "kva"
      ? (kva * 1000) / (Math.sqrt(3) * voltage)
      : inputMode === "kw"
      ? (loadKw * 1000) / (Math.sqrt(3) * voltage * powerFactor)
      : directAmps;

  const maxAllowedVdPercent = feederType === "lighting" ? 3.0 : 5.0;

  const result = solveLtCableSizing({
    fullLoadAmps,
    voltageV: voltage,
    lengthM,
    conductor,
    layingMethod,
    ambientTempC,
    powerFactor,
    maxAllowedVdPercent,
    config: cableConfig,
    runsOverride: parallelRuns > 0 ? parallelRuns : undefined,
  });

  const primaryPhone = company.phones[0] || "9871936847";
  const sourceLabel =
    inputMode === "kva"
      ? `${kva} kVA Transformer @ ${voltage}V`
      : inputMode === "kw"
      ? `${loadKw} kW @ ${voltage}V`
      : `${directAmps} A Direct Load @ ${voltage}V`;

  const sizingLabel =
    cableConfig === "1C"
      ? `R: ${result.runsPerPhase}R×1C×${result.cable.sizeSqMm}mm² | Y: ${result.runsPerPhase}R×1C×${result.cable.sizeSqMm}mm² | B: ${result.runsPerPhase}R×1C×${result.cable.sizeSqMm}mm² | N: ${result.neutralRuns}R×1C×${result.cable.sizeSqMm}mm² (${result.totalCableCount} Cables)`
      : `${result.runsPerPhase} Run(s) × 3.5C × ${result.cable.sizeSqMm} sq. mm XLPE ${conductor}`;

  const shareText = `*LT Cable Sizing & Voltage Drop (IS:7098 Part 1) Summary*
• *Source / Load:* ${sourceLabel} (${fullLoadAmps.toFixed(1)} Full Load Amps)
• *Route Length:* ${lengthM} m (${layingMethod === "air" ? "Perforated Tray in Air" : "Buried in Ground"}, ${ambientTempC}°C)
• *Conductor:* ${conductor === "Al" ? "Aluminium (Al)" : "Copper (Cu)"} 1.1 kV XLPE
• *Recommended Sizing:* ${sizingLabel}
• *Voltage Drop:* ${result.vdPercent.toFixed(2)}% (${result.vdVolts.toFixed(1)} V) [Limit: ${maxAllowedVdPercent}%]
• *Short-Circuit (1s):* ${result.shortCircuitKa1s.toFixed(1)} kA | *Status:* ${result.isCompliant ? "COMPLIANT" : "INCREASE RUNS"}

Please quote for cable supply, laying, glanding, termination, and megger testing.`;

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
              color: "#fca5a5",
              backgroundColor: "rgba(200,24,29,0.22)",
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
              color: "#ffffff",
              fontFamily: "var(--font-heading)",
            }}
          >
            LT Power Cable Sizing (R-Y-B 1C &amp; 3.5C) &amp; Voltage Drop Engine
          </h2>
          <p style={{ margin: "0.35rem 0 0", fontSize: "0.86rem", color: "#cbd5e1" }}>
            Calculate R, Y, B &amp; Neutral cable sizes in sq. mm from Transformer kVA, kW load, or Amps with derating and short-circuit verification.
          </p>
        </div>

        <div
          style={{
            backgroundColor: result.isCompliant ? "rgba(34,197,94,0.15)" : "rgba(200,24,29,0.2)",
            border: result.isCompliant ? "1px solid #22c55e" : "1px solid var(--brand)",
            color: result.isCompliant ? "#4ade80" : "#fca5a5",
            padding: "0.5rem 0.9rem",
            borderRadius: "8px",
            fontSize: "0.82rem",
            fontWeight: 700,
          }}
        >
          {result.isCompliant ? `✓ Vd ${result.vdPercent.toFixed(2)}% ≤ ${maxAllowedVdPercent}%` : "⚠ Increase Parallel Runs"}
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
        <div style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}>
          {/* Input Mode */}
          <div>
            <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
              Input Basis
            </label>
            <div style={{ display: "flex", gap: "0.4rem" }}>
              {[
                { id: "kva", label: "Transformer kVA" },
                { id: "kw", label: "Load (kW)" },
                { id: "amps", label: "Direct Amps" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setInputMode(m.id as "kva" | "kw" | "amps")}
                  style={{
                    flex: 1,
                    padding: "0.5rem",
                    borderRadius: "7px",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    border: inputMode === m.id ? "2px solid var(--brand)" : "1px solid var(--line)",
                    backgroundColor: inputMode === m.id ? "#fef2f2" : "#ffffff",
                    color: inputMode === m.id ? "var(--brand)" : "var(--muted)",
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Load Value + Voltage */}
          <div style={{ display: "grid", gridTemplateColumns: "1.25fr 1fr", gap: "1rem" }}>
            <div>
              {inputMode === "kva" ? (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
                    <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)" }}>Transformer kVA</label>
                    <strong style={{ fontSize: "0.86rem", color: "var(--brand)" }}>{kva} kVA</strong>
                  </div>
                  <div style={{ display: "flex", gap: "0.3rem", flexWrap: "wrap", marginBottom: "0.45rem" }}>
                    {[250, 500, 750, 1000, 1250].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setKva(v)}
                        style={{
                          padding: "0.24rem 0.48rem",
                          borderRadius: "5px",
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          cursor: "pointer",
                          border: kva === v ? "1.5px solid var(--navy)" : "1px solid var(--line)",
                          backgroundColor: kva === v ? "var(--navy)" : "#fff",
                          color: kva === v ? "#fff" : "var(--navy)",
                        }}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                  <input type="number" min={25} max={5000} value={kva} onChange={(e) => setKva(Math.max(10, Number(e.target.value) || 0))} style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.88rem" }} />
                </>
              ) : inputMode === "kw" ? (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
                    <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)" }}>Connected Load (kW)</label>
                    <strong style={{ fontSize: "0.86rem", color: "var(--brand)" }}>{loadKw} kW</strong>
                  </div>
                  <input type="number" min={5} max={2500} value={loadKw} onChange={(e) => setLoadKw(Math.max(1, Number(e.target.value) || 0))} style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.88rem" }} />
                </>
              ) : (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
                    <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)" }}>Current (Amps)</label>
                    <strong style={{ fontSize: "0.86rem", color: "var(--brand)" }}>{directAmps} A</strong>
                  </div>
                  <input type="number" min={10} max={5000} value={directAmps} onChange={(e) => setDirectAmps(Math.max(1, Number(e.target.value) || 0))} style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.88rem" }} />
                </>
              )}
              <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block", marginTop: "0.2rem" }}>
                Full Load Current: <strong>{fullLoadAmps.toFixed(1)} A</strong>
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.25rem" }}>
                  LT Line Voltage
                </label>
                <select value={voltage} onChange={(e) => setVoltage(Number(e.target.value) as 415 | 433)} style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.82rem" }}>
                  <option value={415}>415 V (Rated Load)</option>
                  <option value={433}>433 V (No-Load Tx)</option>
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.25rem" }}>
                  Feeder Service
                </label>
                <select value={feederType} onChange={(e) => setFeederType(e.target.value as "power" | "lighting")} style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.82rem" }}>
                  <option value="power">Power Feeder (Max 5% Vd)</option>
                  <option value="lighting">Lighting Feeder (Max 3% Vd)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Route Length */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
              <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)" }}>Route Length (L in meters)</label>
              <strong style={{ fontSize: "0.88rem", color: "var(--navy)" }}>{lengthM} m</strong>
            </div>
            <input type="range" min={5} max={400} step={5} value={lengthM} onChange={(e) => setLengthM(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--navy)" }} />
          </div>

          {/* Conductor & Core Style */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                Conductor Material
              </label>
              <div style={{ display: "flex", gap: "0.4rem" }}>
                {(["Al", "Cu"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setConductor(m)}
                    style={{
                      flex: 1,
                      padding: "0.5rem",
                      borderRadius: "6px",
                      fontSize: "0.78rem",
                      fontWeight: 600,
                      cursor: "pointer",
                      border: conductor === m ? "2px solid var(--navy)" : "1px solid var(--line)",
                      backgroundColor: conductor === m ? "var(--surface-alt)" : "#ffffff",
                      color: conductor === m ? "var(--navy)" : "var(--muted)",
                    }}
                  >
                    {m === "Al" ? "Aluminium" : "Copper"}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                Core Configuration
              </label>
              <div style={{ display: "flex", gap: "0.4rem" }}>
                <button
                  type="button"
                  onClick={() => setCableConfig("1C")}
                  style={{
                    flex: 1,
                    padding: "0.5rem",
                    borderRadius: "6px",
                    fontSize: "0.76rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    border: cableConfig === "1C" ? "2px solid var(--brand)" : "1px solid var(--line)",
                    backgroundColor: cableConfig === "1C" ? "#fef2f2" : "#ffffff",
                    color: cableConfig === "1C" ? "var(--brand)" : "var(--muted)",
                  }}
                >
                  1C Per Phase (R/Y/B)
                </button>
                <button
                  type="button"
                  onClick={() => setCableConfig("3.5C")}
                  style={{
                    flex: 1,
                    padding: "0.5rem",
                    borderRadius: "6px",
                    fontSize: "0.76rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    border: cableConfig === "3.5C" ? "2px solid var(--navy)" : "1px solid var(--line)",
                    backgroundColor: cableConfig === "3.5C" ? "var(--surface-alt)" : "#ffffff",
                    color: cableConfig === "3.5C" ? "var(--navy)" : "var(--muted)",
                  }}
                >
                  3.5C Multi-Core
                </button>
              </div>
            </div>
          </div>

          {/* Laying, Runs, Ambient Temp */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.74rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.25rem" }}>Laying Method</label>
              <select value={layingMethod} onChange={(e) => setLayingMethod(e.target.value as "air" | "ground")} style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.78rem" }}>
                <option value="air">In Air / Tray</option>
                <option value="ground">In Ground</option>
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.74rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.25rem" }}>Parallel Runs</label>
              <select value={parallelRuns} onChange={(e) => setParallelRuns(Number(e.target.value))} style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.78rem" }}>
                <option value={0}>Auto (Optimal)</option>
                <option value={1}>1 Run</option>
                <option value={2}>2 Runs</option>
                <option value={3}>3 Runs</option>
                <option value={4}>4 Runs</option>
                <option value={5}>5 Runs</option>
                <option value={6}>6 Runs</option>
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.74rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.25rem" }}>Ambient Temp</label>
              <select value={ambientTempC} onChange={(e) => setAmbientTempC(Number(e.target.value))} style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.78rem" }}>
                <option value={40}>40&deg;C</option>
                <option value={45}>45&deg;C (NCR)</option>
                <option value={50}>50&deg;C (Plant)</option>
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
            padding: "1.65rem",
          }}
        >
          <div>
            <span style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--muted)" }}>
              Recommended Cable Specification
            </span>

            {/* Big Display */}
            <div style={{ backgroundColor: "#ffffff", padding: "1.15rem", borderRadius: "12px", border: "1px solid var(--line)", margin: "0.55rem 0 1rem" }}>
              <span style={{ fontSize: "0.72rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                {cableConfig === "1C" ? "Single-Core Per Phase (R, Y, B + N)" : "Multi-Core Parallel Runs"}
              </span>
              <strong style={{ display: "block", fontSize: "1.7rem", fontWeight: 800, color: "var(--brand)", fontFamily: "var(--font-heading)", margin: "0.15rem 0" }}>
                {result.runsPerPhase} Run{result.runsPerPhase > 1 ? "s" : ""} &times; {cableConfig} &times; {result.cable.sizeSqMm} mm&sup2;
              </strong>
              <span style={{ fontSize: "0.8rem", color: "var(--navy)", fontWeight: 600 }}>
                1.1 kV XLPE {conductor === "Al" ? "Aluminium" : "Copper"} ({result.totalCableCount} total cable{result.totalCableCount > 1 ? "s" : ""})
              </span>
            </div>

            {/* R, Y, B, N Phase Breakdown */}
            {cableConfig === "1C" && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.5rem", marginBottom: "1rem" }}>
                {[
                  { label: "R Phase", color: "#dc2626", runs: result.runsPerPhase },
                  { label: "Y Phase", color: "#d97706", runs: result.runsPerPhase },
                  { label: "B Phase", color: "#2563eb", runs: result.runsPerPhase },
                  { label: "Neutral (N)", color: "#334155", runs: result.neutralRuns },
                ].map((ph) => (
                  <div key={ph.label} style={{ backgroundColor: "#ffffff", border: "1px solid var(--line)", borderTop: `3px solid ${ph.color}`, borderRadius: "8px", padding: "0.55rem" }}>
                    <span style={{ fontSize: "0.68rem", fontWeight: 700, color: ph.color, display: "block" }}>{ph.label}</span>
                    <strong style={{ fontSize: "0.84rem", color: "var(--navy)" }}>{ph.runs}R &times; {result.cable.sizeSqMm}mm&sup2;</strong>
                  </div>
                ))}
              </div>
            )}

            {/* Metrics Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "1rem" }}>
              <div style={{ backgroundColor: "#ffffff", padding: "0.8rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.68rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>Voltage Drop</span>
                <strong style={{ fontSize: "1.05rem", color: result.isCompliant ? "var(--navy)" : "var(--brand)" }}>
                  {result.vdPercent.toFixed(2)}% ({result.vdVolts.toFixed(1)} V)
                </strong>
                <span style={{ display: "block", fontSize: "0.68rem", color: result.isCompliant ? "#16a34a" : "var(--brand)" }}>
                  {result.isCompliant ? `Compliant (≤ ${maxAllowedVdPercent}%)` : "Exceeds limit"}
                </span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.8rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.68rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>Total Derated Capacity</span>
                <strong style={{ fontSize: "1.05rem", color: "var(--navy)" }}>{result.totalDeratedAmps.toFixed(0)} Amps</strong>
                <span style={{ display: "block", fontSize: "0.68rem", color: "var(--muted)" }}>
                  Load: {fullLoadAmps.toFixed(0)} A (Factor: {result.deratingFactor.toFixed(2)})
                </span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.8rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.68rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>Short-Circuit Rating (1s)</span>
                <strong style={{ fontSize: "1.05rem", color: "var(--navy)" }}>{result.shortCircuitKa1s.toFixed(1)} kA</strong>
                <span style={{ display: "block", fontSize: "0.68rem", color: "var(--muted)" }}>Adiabatic XLPE check</span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.8rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.68rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>Per-Run Current</span>
                <strong style={{ fontSize: "1.05rem", color: "var(--navy)" }}>{result.currentPerRun.toFixed(0)} Amps</strong>
                <span style={{ display: "block", fontSize: "0.68rem", color: "var(--muted)" }}>Max per run: {result.deratedAmpPerRun.toFixed(0)} A</span>
              </div>
            </div>

            {result.busductRecommended && (
              <div style={{ padding: "0.55rem 0.75rem", borderRadius: "8px", backgroundColor: "#eff6ff", border: "1px solid #bfdbfe", fontSize: "0.74rem", color: "#1e40af", display: "flex", alignItems: "center", gap: 6 }}>
                <Layers size={14} style={{ flexShrink: 0 }} />
                <span>
                  <strong>Pro Tip:</strong> Above 800 A, consider a <strong>{result.busductAmps} A Sandwich Busduct</strong> between transformer &amp; main LT panel.
                </span>
              </div>
            )}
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
              <Send size={15} /> Send Cable Schedule on WhatsApp &rarr;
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
              <FileText size={14} /> Print Cable Sizing Sheet
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
