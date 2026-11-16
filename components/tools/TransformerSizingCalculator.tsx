"use client";

import { useState } from "react";
import {
  Zap,
  Activity,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Send,
  Building2,
  BatteryCharging,
} from "lucide-react";
import { company } from "@/lib/content";

const standardTransformers = [
  { kva: 250, zPercent: 4.5, acbAmps: 400 },
  { kva: 500, zPercent: 4.75, acbAmps: 800 },
  { kva: 750, zPercent: 5.0, acbAmps: 1250 },
  { kva: 1000, zPercent: 5.0, acbAmps: 1600 },
  { kva: 1250, zPercent: 5.0, acbAmps: 2000 },
  { kva: 1500, zPercent: 6.25, acbAmps: 2500 },
  { kva: 2000, zPercent: 6.25, acbAmps: 3200 },
  { kva: 2500, zPercent: 6.25, acbAmps: 4000 },
];

export default function TransformerSizingCalculator() {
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
    standardTransformers.find((tx) => tx.kva >= designKva) ||
    standardTransformers[standardTransformers.length - 1];

  const fullLoadAmps = (selectedTx.kva * 1000) / (Math.sqrt(3) * 415);
  const faultCurrentKa = (fullLoadAmps / (selectedTx.zPercent / 100)) / 1000;

  // DG Sizing: Essential loads (HVAC reduced + pumps + lighting + ups)
  const essentialDemandKw = (hvacKw * 0.5 + pumpsKw + lightingKw + upsKw) * diversityFactor;
  const dgDesignKva = Math.ceil((essentialDemandKw / powerFactor) * 1.25);
  const recommendedDgKva =
    dgDesignKva <= 250 ? 250 : dgDesignKva <= 500 ? 500 : dgDesignKva <= 750 ? 750 : 1000;

  const primaryPhone = company.phones[0] || "9871936847";
  const shareText = `*Substation & Transformer Sizing (IS:2026 / CEA) Summary*
• *Total Connected Load:* ${totalConnectedKw} kW (HVAC: ${hvacKw}kW, Lighting: ${lightingKw}kW, Power: ${rawPowerKw}kW, Pumps: ${pumpsKw}kW, Lifts: ${liftsKw}kW, UPS: ${upsKw}kW)
• *Diversity Factor:* ${diversityFactor} | *Operating PF:* ${powerFactor}
• *Maximum Demand:* ${maxDemandKw.toFixed(1)} kW (${apparentDemandKva.toFixed(1)} kVA)
• *Design Sizing (with ${futureMarginPercent}% margin):* ${designKva.toFixed(1)} kVA
• *Recommended Transformer:* ${selectedTx.kva} kVA (11kV / 433V, %Z = ${selectedTx.zPercent}%)
• *Secondary Full Load Current:* ${fullLoadAmps.toFixed(0)} Amps
• *Recommended LT Incomer ACB:* ${selectedTx.acbAmps}A 4-Pole 50kA Air Circuit Breaker
• *Recommended Standby DG Set:* ${recommendedDgKva} kVA

Please provide quotation for turnkey HT substation, transformer, and LT panel execution.`;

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
              color: "var(--brand)",
              backgroundColor: "rgba(200,24,29,0.18)",
              padding: "0.25rem 0.65rem",
              borderRadius: "4px",
              marginBottom: "0.4rem",
            }}
          >
            <Zap size={13} /> IS:2026 • IS:1180 • CEA Regulations
          </span>
          <h2
            style={{
              fontSize: "clamp(1.25rem, 2.2vw, 1.65rem)",
              fontWeight: 800,
              margin: 0,
              fontFamily: "var(--font-heading)",
            }}
          >
            HT/LT Substation Transformer &amp; DG Sizing Engine
          </h2>
          <p style={{ margin: "0.35rem 0 0", fontSize: "0.86rem", color: "#cbd5e1" }}>
            Computes maximum demand with diversity, sizes step-down transformers, full-load amps, fault level, and backup DG capacity.
          </p>
        </div>

        <div
          style={{
            backgroundColor: "rgba(255,255,255,0.08)",
            padding: "0.5rem 0.9rem",
            borderRadius: "8px",
            border: "1px solid rgba(255,255,255,0.15)",
            fontSize: "0.82rem",
            fontWeight: 700,
            color: "#67e8f9",
          }}
        >
          Selected: {selectedTx.kva} kVA Substation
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
          <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", textTransform: "uppercase" }}>
            1. Connected Loads by System (kW)
          </label>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <div>
              <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>HVAC &amp; Chillers</span>
              <input
                type="number"
                min={0}
                max={2000}
                value={hvacKw}
                onChange={(e) => setHvacKw(Number(e.target.value))}
                style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.88rem" }}
              />
            </div>

            <div>
              <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Lighting (Internal &amp; Ext.)</span>
              <input
                type="number"
                min={0}
                max={500}
                value={lightingKw}
                onChange={(e) => setLightingKw(Number(e.target.value))}
                style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.88rem" }}
              />
            </div>

            <div>
              <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Small Power &amp; Raw Power</span>
              <input
                type="number"
                min={0}
                max={1000}
                value={rawPowerKw}
                onChange={(e) => setRawPowerKw(Number(e.target.value))}
                style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.88rem" }}
              />
            </div>

            <div>
              <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Fire &amp; Plumbing Pumps</span>
              <input
                type="number"
                min={0}
                max={1000}
                value={pumpsKw}
                onChange={(e) => setPumpsKw(Number(e.target.value))}
                style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.88rem" }}
              />
            </div>

            <div>
              <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Lifts &amp; Elevators</span>
              <input
                type="number"
                min={0}
                max={500}
                value={liftsKw}
                onChange={(e) => setLiftsKw(Number(e.target.value))}
                style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.88rem" }}
              />
            </div>

            <div>
              <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>IT / Server / UPS</span>
              <input
                type="number"
                min={0}
                max={1000}
                value={upsKw}
                onChange={(e) => setUpsKw(Number(e.target.value))}
                style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.88rem" }}
              />
            </div>
          </div>

          {/* Connected Total Pill */}
          <div style={{ backgroundColor: "var(--surface-alt)", padding: "0.75rem 1rem", borderRadius: "8px", border: "1px solid var(--line)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--muted)" }}>Total Connected Electrical Load:</span>
            <strong style={{ fontSize: "1rem", color: "var(--navy)" }}>{totalConnectedKw} kW</strong>
          </div>

          {/* Diversity & Power Factor Sliders */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.25rem" }}>
              <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)" }}>
                Diversity Factor (IS/CPWD Guideline: 0.70 – 0.85)
              </label>
              <strong style={{ fontSize: "0.85rem", color: "var(--brand)" }}>{diversityFactor}</strong>
            </div>
            <input
              type="range"
              min={0.6}
              max={0.95}
              step={0.05}
              value={diversityFactor}
              onChange={(e) => setDiversityFactor(Number(e.target.value))}
              style={{ width: "100%", accentColor: "var(--brand)", marginBottom: "1rem" }}
            />

            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.25rem" }}>
              <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)" }}>
                Operating Power Factor (cos φ)
              </label>
              <strong style={{ fontSize: "0.85rem", color: "var(--navy)" }}>{powerFactor}</strong>
            </div>
            <input
              type="range"
              min={0.8}
              max={0.99}
              step={0.01}
              value={powerFactor}
              onChange={(e) => setPowerFactor(Number(e.target.value))}
              style={{ width: "100%", accentColor: "var(--navy)", marginBottom: "1rem" }}
            />

            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.25rem" }}>
              <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)" }}>
                Future Expansion Margin (%)
              </label>
              <strong style={{ fontSize: "0.85rem", color: "var(--navy)" }}>{futureMarginPercent}%</strong>
            </div>
            <input
              type="range"
              min={10}
              max={35}
              step={5}
              value={futureMarginPercent}
              onChange={(e) => setFutureMarginPercent(Number(e.target.value))}
              style={{ width: "100%", accentColor: "var(--navy)" }}
            />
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
              Substation Equipment Sizing
            </span>

            {/* Transformer Big Display */}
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
                Recommended Oil-Cooled / Dry-Type Transformer
              </span>
              <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem", margin: "0.2rem 0" }}>
                <strong style={{ fontSize: "2.1rem", fontWeight: 800, color: "var(--brand)", fontFamily: "var(--font-heading)" }}>
                  {selectedTx.kva} kVA
                </strong>
                <span style={{ fontSize: "0.95rem", color: "var(--muted)", fontWeight: 600 }}>
                  (11 kV / 433V Step-Down)
                </span>
              </div>
              <span style={{ fontSize: "0.76rem", color: "#16a34a", fontWeight: 600 }}>
                ✓ Accommodates Max Demand {apparentDemandKva.toFixed(0)} kVA + {futureMarginPercent}% Expansion Margin
              </span>
            </div>

            {/* Matrix */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "1.25rem" }}>
              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Secondary Full Load Amps
                </span>
                <strong style={{ fontSize: "1.05rem", color: "var(--navy)" }}>
                  {fullLoadAmps.toFixed(0)} Amps
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  At 415V 3-Phase 50 Hz
                </span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  LT Main Incomer ACB
                </span>
                <strong style={{ fontSize: "1.05rem", color: "var(--brand)" }}>
                  {selectedTx.acbAmps}A 4-Pole
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  50 kA / 65 kA Breaking Capacity
                </span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Secondary Fault Level (I_sc)
                </span>
                <strong style={{ fontSize: "1.05rem", color: "var(--navy)" }}>
                  {faultCurrentKa.toFixed(1)} kA
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  Based on %Z = {selectedTx.zPercent}%
                </span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Recommended DG Backup
                </span>
                <strong style={{ fontSize: "1.05rem", color: "var(--navy)" }}>
                  {recommendedDgKva} kVA DG Set
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  For Essential + Fire Loads
                </span>
              </div>
            </div>

            <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)", fontSize: "0.74rem", color: "var(--muted)" }}>
              <strong>Sizing Equations:</strong>
              <div style={{ fontFamily: "monospace", color: "var(--navy)", marginTop: "0.2rem" }}>
                Max Demand = {totalConnectedKw} kW × {diversityFactor} = {maxDemandKw.toFixed(1)} kW ({apparentDemandKva.toFixed(1)} kVA)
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
              <Send size={15} /> Send Substation Scope on WhatsApp →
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
              <FileText size={14} /> Print Substation Sizing Sheet
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
