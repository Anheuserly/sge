"use client";

import { useState } from "react";
import {
  ShieldCheck,
  Zap,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Send,
  Sliders,
} from "lucide-react";
import { company } from "@/lib/content";

type EarthApplication = "substation" | "datacenter" | "lightning" | "commercial";

interface AppConfig {
  label: string;
  targetMaxOhm: number;
  description: string;
}

const appConfigs: Record<EarthApplication, AppConfig> = {
  substation: {
    label: "HT/LT Substation Body & Neutral",
    targetMaxOhm: 1.0,
    description: "Transformer neutral, body earthing, and HT switchgear frames as per CEA norms.",
  },
  datacenter: {
    label: "Data Center / Clean Technical Earth",
    targetMaxOhm: 0.5,
    description: "Server racks, telecom frames, and precision UPS neutral requiring ultra-low ground noise.",
  },
  lightning: {
    label: "Lightning Protection Arrester",
    targetMaxOhm: 5.0,
    description: "External building down-conductors and ESE lightning terminal discharge.",
  },
  commercial: {
    label: "General Commercial Building",
    targetMaxOhm: 2.0,
    description: "Distribution boards, HVAC chillers, and building structural earth network.",
  },
};

const soilTypes = [
  { label: "Clay / Loam Soil (Delhi NCR)", rho: 40 },
  { label: "Sandy Loam / Alluvial Soil", rho: 80 },
  { label: "Dry Sand / Gravel", rho: 250 },
  { label: "Rocky / Stony Ground", rho: 600 },
];

export default function ElectricalEarthingCalculator() {
  const [app, setApp] = useState<EarthApplication>("substation");
  const [soilResistivity, setSoilResistivity] = useState<number>(40);
  const [electrodeType, setElectrodeType] = useState<"chemical" | "gi_pipe" | "cu_plate">("chemical");
  const [faultCurrentKa, setFaultCurrentKa] = useState<number>(25); // 25 kA standard
  const [conductorMaterial, setConductorMaterial] = useState<"GI" | "Cu">("GI");

  const cfg = appConfigs[app];

  // Single electrode resistance: R = (rho / (2 * pi * L)) * (ln(4L / d) - 1)
  // L = 3m, d = 0.05m (50mm pipe)
  const L = 3.0;
  const d = 0.05;
  const rawResistance = (soilResistivity / (2 * Math.PI * L)) * (Math.log((4 * L) / d) - 1);

  // Chemical compound reduces resistance by ~45%
  const singlePitResistance =
    electrodeType === "chemical"
      ? rawResistance * 0.55
      : electrodeType === "cu_plate"
      ? rawResistance * 0.8
      : rawResistance;

  // Number of parallel pits needed to reach targetMaxOhm
  const parallelEfficiency = 0.85;
  const pitsRequired = Math.max(
    1,
    Math.ceil(singlePitResistance / (cfg.targetMaxOhm * parallelEfficiency))
  );

  const combinedResistance = (singlePitResistance / pitsRequired) * (1 / parallelEfficiency);

  // Earthing Strip Sizing: A = (I_sc * sqrt(t)) / K
  // t = 1.0 sec, K = 80 for GI, K = 159 for Copper
  const K = conductorMaterial === "GI" ? 80 : 159;
  const stripAreaMm2 = (faultCurrentKa * 1000 * 1.0) / K;

  const recommendedStrip =
    conductorMaterial === "GI"
      ? stripAreaMm2 <= 200
        ? "40 × 5 mm GI Strip (200 mm²)"
        : stripAreaMm2 <= 300
        ? "50 × 6 mm GI Strip (300 mm²)"
        : "75 × 8 mm GI Strip (600 mm²)"
      : stripAreaMm2 <= 150
      ? "25 × 5 mm Copper Strip (125 mm²)"
      : stripAreaMm2 <= 200
      ? "40 × 5 mm Copper Strip (200 mm²)"
      : "50 × 6 mm Copper Strip (300 mm²)";

  const primaryPhone = company.phones[0] || "9871936847";
  const shareText = `*Electrical Earthing & Grounding Sizing (IS:3043) Summary*
• *Application:* ${cfg.label} (Target Max: ≤ ${cfg.targetMaxOhm} Ω)
• *Soil Resistivity (ρ):* ${soilResistivity} Ω·m
• *Electrode Type:* ${electrodeType === "chemical" ? "Maintenance-Free Chemical Compound Pit" : electrodeType === "gi_pipe" ? "Traditional 50mm GI Pipe Pit" : "600x600 Copper Plate Pit"}
• *Single Pit Resistance:* ${singlePitResistance.toFixed(2)} Ω
• *Pits Required in Parallel:* ${pitsRequired} Dedicated Earth Pits
• *Expected System Resistance:* ${combinedResistance.toFixed(2)} Ω (Satisfies IS:3043 ≤ ${cfg.targetMaxOhm} Ω)
• *Fault Level (I_sc):* ${faultCurrentKa} kA for 1.0s
• *Main Earthing Grid Conductor:* ${recommendedStrip}

Please provide quotation for earth pit excavation, chemical compound, chambers and strip laying.`;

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
            <ShieldCheck size={13} /> IS:3043 • IEEE 80 • CEA Regulations
          </span>
          <h2
            style={{
              fontSize: "clamp(1.25rem, 2.2vw, 1.65rem)",
              fontWeight: 800,
              margin: 0,
              fontFamily: "var(--font-heading)",
            }}
          >
            Substation &amp; Building Electrical Earthing Sizing Engine
          </h2>
          <p style={{ margin: "0.35rem 0 0", fontSize: "0.86rem", color: "#cbd5e1" }}>
            Sizes chemical maintenance-free earth pits, fault current dissipation, and GI/Copper ground grid strips.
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
            color: "#4ade80",
          }}
        >
          Target: ≤ {cfg.targetMaxOhm} Ω Ground Resistance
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
          {/* Application */}
          <div>
            <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", textTransform: "uppercase", marginBottom: "0.4rem" }}>
              1. Grounding Application (Target Resistance)
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
              {(Object.keys(appConfigs) as EarthApplication[]).map((key) => {
                const item = appConfigs[key];
                const active = app === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setApp(key)}
                    style={{
                      padding: "0.65rem 0.75rem",
                      borderRadius: "8px",
                      textAlign: "left",
                      cursor: "pointer",
                      border: active ? "2px solid var(--navy)" : "1px solid var(--line)",
                      backgroundColor: active ? "var(--surface-alt)" : "#ffffff",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <strong style={{ display: "block", fontSize: "0.8rem", color: "var(--navy)" }}>
                      {item.label.split("/")[0]}
                    </strong>
                    <span style={{ fontSize: "0.72rem", color: "var(--brand)", fontWeight: 700 }}>
                      Target: ≤ {item.targetMaxOhm} Ω
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Soil Type */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
              <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)" }}>
                2. Soil Resistivity (ρ in Ω·m)
              </label>
              <strong style={{ fontSize: "0.85rem", color: "var(--brand)" }}>{soilResistivity} Ω·m</strong>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.4rem", marginBottom: "0.6rem" }}>
              {soilTypes.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setSoilResistivity(s.rho)}
                  style={{
                    padding: "0.45rem 0.6rem",
                    borderRadius: "6px",
                    fontSize: "0.74rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    border: soilResistivity === s.rho ? "1px solid var(--navy)" : "1px solid var(--line)",
                    backgroundColor: soilResistivity === s.rho ? "var(--navy)" : "#ffffff",
                    color: soilResistivity === s.rho ? "#ffffff" : "var(--muted)",
                  }}
                >
                  {s.label.split("(")[0]}
                </button>
              ))}
            </div>
            <input
              type="range"
              min={20}
              max={500}
              step={10}
              value={soilResistivity}
              onChange={(e) => setSoilResistivity(Number(e.target.value))}
              style={{ width: "100%", accentColor: "var(--navy)" }}
            />
          </div>

          {/* Electrode Technology */}
          <div>
            <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.4rem" }}>
              3. Earthing Electrode Technology
            </label>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              {[
                { key: "chemical", label: "Chemical Compound Pit (3m)" },
                { key: "gi_pipe", label: "50mm GI Pipe Pit" },
                { key: "cu_plate", label: "600x600 Copper Plate" },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setElectrodeType(item.key as any)}
                  style={{
                    flex: 1,
                    padding: "0.55rem 0.5rem",
                    borderRadius: "6px",
                    fontSize: "0.74rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    border: electrodeType === item.key ? "2px solid var(--navy)" : "1px solid var(--line)",
                    backgroundColor: electrodeType === item.key ? "var(--surface-alt)" : "#ffffff",
                    color: electrodeType === item.key ? "var(--navy)" : "var(--muted)",
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Fault Current & Conductor */}
          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "1rem" }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
                <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)" }}>
                  Short-Circuit Fault (kA)
                </label>
                <strong style={{ fontSize: "0.85rem", color: "var(--brand)" }}>{faultCurrentKa} kA (1s)</strong>
              </div>
              <input
                type="range"
                min={10}
                max={50}
                step={5}
                value={faultCurrentKa}
                onChange={(e) => setFaultCurrentKa(Number(e.target.value))}
                style={{ width: "100%", accentColor: "var(--brand)" }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                Strip Conductor
              </label>
              <div style={{ display: "flex", gap: "0.4rem" }}>
                <button
                  type="button"
                  onClick={() => setConductorMaterial("GI")}
                  style={{
                    flex: 1,
                    padding: "0.45rem",
                    borderRadius: "6px",
                    fontSize: "0.76rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    border: conductorMaterial === "GI" ? "2px solid var(--navy)" : "1px solid var(--line)",
                    backgroundColor: conductorMaterial === "GI" ? "var(--surface-alt)" : "#ffffff",
                    color: conductorMaterial === "GI" ? "var(--navy)" : "var(--muted)",
                  }}
                >
                  GI Strip
                </button>
                <button
                  type="button"
                  onClick={() => setConductorMaterial("Cu")}
                  style={{
                    flex: 1,
                    padding: "0.45rem",
                    borderRadius: "6px",
                    fontSize: "0.76rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    border: conductorMaterial === "Cu" ? "2px solid var(--navy)" : "1px solid var(--line)",
                    backgroundColor: conductorMaterial === "Cu" ? "var(--surface-alt)" : "#ffffff",
                    color: conductorMaterial === "Cu" ? "var(--navy)" : "var(--muted)",
                  }}
                >
                  Copper
                </button>
              </div>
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
              Earthing System Specification
            </span>

            {/* Earth Pits Big Display */}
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
                Total Parallel Earth Pits Required
              </span>
              <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem", margin: "0.2rem 0" }}>
                <strong style={{ fontSize: "2.1rem", fontWeight: 800, color: "var(--brand)", fontFamily: "var(--font-heading)" }}>
                  {pitsRequired} Earth Pits
                </strong>
                <span style={{ fontSize: "0.95rem", color: "var(--muted)", fontWeight: 600 }}>
                  in Parallel Grid Network
                </span>
              </div>
              <span style={{ fontSize: "0.78rem", color: "#16a34a", fontWeight: 600 }}>
                ✓ Resulting Ground Resistance: {combinedResistance.toFixed(2)} Ω (Passes ≤ {cfg.targetMaxOhm} Ω Limit)
              </span>
            </div>

            {/* Matrix */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "1.25rem" }}>
              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Single Pit Resistance
                </span>
                <strong style={{ fontSize: "1.05rem", color: "var(--navy)" }}>
                  {singlePitResistance.toFixed(2)} Ω
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  Before parallel interconnection
                </span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Minimum Earth Conductor Strip
                </span>
                <strong style={{ fontSize: "0.95rem", color: "var(--brand)" }}>
                  {recommendedStrip}
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  To withstand {faultCurrentKa}kA fault for 1s
                </span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Electrode Spacing
                </span>
                <strong style={{ fontSize: "1.05rem", color: "var(--navy)" }}>
                  ≥ 6.0 Meters Apart
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  Min 2× electrode length rule
                </span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Chamber &amp; Disconnecting Link
                </span>
                <strong style={{ fontSize: "1.05rem", color: "var(--navy)" }}>
                  Pre-cast Concrete CI Cover
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  With tinned brass test point
                </span>
              </div>
            </div>

            <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)", fontSize: "0.74rem", color: "var(--muted)" }}>
              <strong>Formula from IS:3043:</strong>
              <div style={{ fontFamily: "monospace", color: "var(--navy)", marginTop: "0.2rem" }}>
                R = ({soilResistivity} / 2π×3.0) × [ln(12.0/0.05) - 1] = {singlePitResistance.toFixed(2)} Ω per electrode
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
              <Send size={15} /> Request Earthing BOQ on WhatsApp →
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
              <FileText size={14} /> Print Earthing Engineering Calculation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
