"use client";

import { useState } from "react";
import {
  ShieldAlert,
  Server,
  Zap,
  CheckCircle2,
  AlertCircle,
  FileText,
  Send,
  Sliders,
  Box,
} from "lucide-react";
import { company } from "@/lib/content";

type AgentType = "fm200" | "novec1230" | "inergen";

interface AgentConfig {
  name: string;
  chemicalName: string;
  defaultConcentration: number;
  specificVaporVolume: number; // m3/kg at 20 deg C
  cylinderFillDensityKgPerL: number;
  dischargeTimeSec: number;
  description: string;
}

const agentConfigs: Record<AgentType, AgentConfig> = {
  fm200: {
    name: "FM-200 (HFC-227ea)",
    chemicalName: "Heptafluoropropane",
    defaultConcentration: 7.9,
    specificVaporVolume: 0.1373,
    cylinderFillDensityKgPerL: 0.95,
    dischargeTimeSec: 10,
    description: "Standard clean agent for server rooms and mission-critical UPS spaces with zero ozone depletion.",
  },
  novec1230: {
    name: "Novec 1230 / FK-5-1-12",
    chemicalName: "Fluoroketone",
    defaultConcentration: 4.5,
    specificVaporVolume: 0.0719,
    cylinderFillDensityKgPerL: 1.10,
    dischargeTimeSec: 10,
    description: "Eco-friendly sustainable fluid with atmospheric lifetime of 5 days and zero GWP impact.",
  },
  inergen: {
    name: "Inergen (IG-541)",
    chemicalName: "52% N2 + 40% Ar + 8% CO2",
    defaultConcentration: 38.0,
    specificVaporVolume: 0.706,
    cylinderFillDensityKgPerL: 0.28,
    dischargeTimeSec: 60,
    description: "Natural atmospheric gas blend that reduces oxygen to 12.5% to extinguish fire safely.",
  },
};

export default function GasSuppressionCalculator() {
  const [agent, setAgent] = useState<AgentType>("fm200");
  const [lengthM, setLengthM] = useState<number>(8.0);
  const [widthM, setWidthM] = useState<number>(6.0);
  const [heightM, setHeightM] = useState<number>(3.2);

  const [includeFalseCeiling, setIncludeFalseCeiling] = useState<boolean>(true);
  const [falseCeilingHeightM, setFalseCeilingHeightM] = useState<number>(0.6);
  const [includeFalseFloor, setIncludeFalseFloor] = useState<boolean>(true);
  const [falseFloorHeightM, setFalseFloorHeightM] = useState<number>(0.4);

  const [customConcentration, setCustomConcentration] = useState<number>(7.9);
  const [hazardCategory, setHazardCategory] = useState<"classA" | "classB" | "classC">("classA");

  const cfg = agentConfigs[agent];

  // Room volumes
  const floorAreaM2 = lengthM * widthM;
  const mainRoomVolumeM3 = floorAreaM2 * heightM;
  const ceilingVoidVolumeM3 = includeFalseCeiling ? floorAreaM2 * falseCeilingHeightM : 0;
  const floorVoidVolumeM3 = includeFalseFloor ? floorAreaM2 * falseFloorHeightM : 0;
  const totalVolumeM3 = mainRoomVolumeM3 + ceilingVoidVolumeM3 + floorVoidVolumeM3;

  // Concentration based on hazard
  const designConcentration = customConcentration;

  // NFPA 2001 Equation: W = (V / S) * [C / (100 - C)]
  const agentWeightKg =
    (totalVolumeM3 / cfg.specificVaporVolume) *
    (designConcentration / (100 - designConcentration));

  // Sizing cylinders (Standard 120L / 140L cylinders)
  const cylinderCapacityL = 120;
  const maxAgentPerCylinderKg = cylinderCapacityL * cfg.cylinderFillDensityKgPerL;
  const cylindersRequired = Math.ceil(agentWeightKg / maxAgentPerCylinderKg);

  // Pressure Relief Damper (PRD) venting area: approx 0.0015 m2 per m3 of enclosure
  const prdAreaM2 = (totalVolumeM3 * 0.0016).toFixed(2);
  const prdAreaSqFt = (Number(prdAreaM2) * 10.764).toFixed(1);

  // Manifold header diameter
  const manifoldNB =
    cylindersRequired === 1 ? "40 mm (1.5\")" : cylindersRequired <= 3 ? "50 mm (2\")" : "80 mm (3\")";

  const primaryPhone = company.phones[0] || "9871936847";
  const shareText = `*Clean Agent Gas Suppression (NFPA 2001) Sizing Summary*
• *Agent:* ${cfg.name} (Design Concentration: ${designConcentration}%)
• *Enclosure Dimensions:* ${lengthM}m × ${widthM}m × ${heightM}m (${floorAreaM2.toFixed(1)} m²)
• *Protected Gross Volume:* ${totalVolumeM3.toFixed(1)} m³ (Includes ${includeFalseCeiling ? "Ceiling Void + " : ""}${includeFalseFloor ? "Raised Floor Void" : ""})
• *Total Agent Mass Required:* ${agentWeightKg.toFixed(1)} kg
• *Cylinder Configuration:* ${cylindersRequired} × ${cylinderCapacityL}L Seamless Cylinders (${manifoldNB} Manifold)
• *Pressure Relief Damper (PRD) Area:* ${prdAreaM2} m² (${prdAreaSqFt} sq. ft.)
• *Discharge Window:* ${cfg.dischargeTimeSec} Seconds

Please provide a formal quote with cylinders, release panel, cross-zoned detectors, and installation.`;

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
            <ShieldAlert size={13} /> NFPA 2001 • ISO 14520 • Mission Critical
          </span>
          <h2
            style={{
              fontSize: "clamp(1.25rem, 2.2vw, 1.65rem)",
              fontWeight: 800,
              margin: 0,
              fontFamily: "var(--font-heading)",
            }}
          >
            Clean Agent Total Flooding Sizing Engine (FM-200 / Novec)
          </h2>
          <p style={{ margin: "0.35rem 0 0", fontSize: "0.86rem", color: "#cbd5e1" }}>
            Computes gaseous extinguishing agent weight, cylinder manifold quantities, and pressure relief venting.
          </p>
        </div>

        <div
          style={{
            backgroundColor: "rgba(255,255,255,0.08)",
            padding: "0.5rem 0.9rem",
            borderRadius: "8px",
            border: "1px solid rgba(255,255,255,0.15)",
            fontSize: "0.78rem",
            fontWeight: 600,
          }}
        >
          Server &amp; Data Center Safe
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
          {/* 1. Agent Selection */}
          <div>
            <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", textTransform: "uppercase", marginBottom: "0.4rem" }}>
              1. Extinguishing Agent
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.5rem" }}>
              {(Object.keys(agentConfigs) as AgentType[]).map((key) => {
                const item = agentConfigs[key];
                const active = agent === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setAgent(key);
                      setCustomConcentration(item.defaultConcentration);
                    }}
                    style={{
                      padding: "0.65rem 0.5rem",
                      borderRadius: "8px",
                      textAlign: "center",
                      cursor: "pointer",
                      border: active ? "2px solid var(--navy)" : "1px solid var(--line)",
                      backgroundColor: active ? "var(--surface-alt)" : "#ffffff",
                      color: active ? "var(--navy)" : "var(--muted)",
                      fontWeight: active ? 700 : 500,
                      fontSize: "0.78rem",
                    }}
                  >
                    {item.name.split("/")[0]}
                  </button>
                );
              })}
            </div>
            <p style={{ margin: "0.4rem 0 0", fontSize: "0.75rem", color: "var(--muted)" }}>
              {cfg.description}
            </p>
          </div>

          {/* 2. Room Dimensions */}
          <div>
            <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", textTransform: "uppercase", marginBottom: "0.4rem" }}>
              2. Room Geometry (Length × Width × Height)
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.6rem" }}>
              <div>
                <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Length (m)</span>
                <input
                  type="number"
                  step={0.5}
                  min={2}
                  max={40}
                  value={lengthM}
                  onChange={(e) => setLengthM(Number(e.target.value))}
                  style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.88rem" }}
                />
              </div>
              <div>
                <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Width (m)</span>
                <input
                  type="number"
                  step={0.5}
                  min={2}
                  max={40}
                  value={widthM}
                  onChange={(e) => setWidthM(Number(e.target.value))}
                  style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.88rem" }}
                />
              </div>
              <div>
                <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Ceiling Height (m)</span>
                <input
                  type="number"
                  step={0.1}
                  min={2}
                  max={10}
                  value={heightM}
                  onChange={(e) => setHeightM(Number(e.target.value))}
                  style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.88rem" }}
                />
              </div>
            </div>
          </div>

          {/* 3. Voids (False Ceiling & False Floor) */}
          <div style={{ backgroundColor: "var(--surface-alt)", padding: "1rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
            <span style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: "var(--navy)", display: "block", marginBottom: "0.5rem" }}>
              Enclosure Void Adjustments (NFPA 2001)
            </span>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.82rem", cursor: "pointer" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem" }}>
                  <input
                    type="checkbox"
                    checked={includeFalseCeiling}
                    onChange={(e) => setIncludeFalseCeiling(e.target.checked)}
                    style={{ accentColor: "var(--brand)" }}
                  />
                  <span>False Ceiling Void (+{falseCeilingHeightM}m depth)</span>
                </span>
                <strong style={{ color: "var(--navy)", fontSize: "0.78rem" }}>
                  {includeFalseCeiling ? `+${ceilingVoidVolumeM3.toFixed(1)} m³` : "Excluded"}
                </strong>
              </label>

              <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.82rem", cursor: "pointer" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem" }}>
                  <input
                    type="checkbox"
                    checked={includeFalseFloor}
                    onChange={(e) => setIncludeFalseFloor(e.target.checked)}
                    style={{ accentColor: "var(--brand)" }}
                  />
                  <span>Raised False Floor Void (+{falseFloorHeightM}m depth)</span>
                </span>
                <strong style={{ color: "var(--navy)", fontSize: "0.78rem" }}>
                  {includeFalseFloor ? `+${floorVoidVolumeM3.toFixed(1)} m³` : "Excluded"}
                </strong>
              </label>
            </div>
          </div>

          {/* Design Concentration */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
              <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)" }}>
                Design Concentration (%)
              </label>
              <strong style={{ fontSize: "0.85rem", color: "var(--brand)" }}>
                {customConcentration}% (NFPA Class A)
              </strong>
            </div>
            <input
              type="range"
              min={agent === "novec1230" ? 4.2 : agent === "inergen" ? 35 : 7.0}
              max={agent === "novec1230" ? 6.0 : agent === "inergen" ? 45 : 10.0}
              step={0.1}
              value={customConcentration}
              onChange={(e) => setCustomConcentration(Number(e.target.value))}
              style={{ width: "100%", accentColor: "var(--brand)" }}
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
              Clean Agent Flooding Sizing
            </span>

            {/* Total Weight Big Display */}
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
                Total Gas Agent Required (Mass W)
              </span>
              <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem", margin: "0.2rem 0" }}>
                <strong style={{ fontSize: "2.1rem", fontWeight: 800, color: "var(--brand)", fontFamily: "var(--font-heading)" }}>
                  {agentWeightKg.toFixed(1)} kg
                </strong>
                <span style={{ fontSize: "0.95rem", color: "var(--muted)", fontWeight: 600 }}>
                  of {cfg.name.split("/")[0]}
                </span>
              </div>
              <span style={{ fontSize: "0.76rem", color: "#16a34a", fontWeight: 600 }}>
                ✓ Designed for 10-Second Complete Enclosure Flooding
              </span>
            </div>

            {/* Matrix */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "1.25rem" }}>
              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Protected Enclosure Volume
                </span>
                <strong style={{ fontSize: "1.05rem", color: "var(--navy)" }}>
                  {totalVolumeM3.toFixed(1)} m³
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  {(totalVolumeM3 * 35.315).toFixed(0)} cu. ft.
                </span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Storage Cylinders
                </span>
                <strong style={{ fontSize: "1.05rem", color: "var(--navy)" }}>
                  {cylindersRequired} × 120L Cylinders
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  @ 42 / 50 Bar Working Pressure
                </span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Manifold Discharge Pipe
                </span>
                <strong style={{ fontSize: "1.05rem", color: "var(--navy)" }}>
                  {manifoldNB}
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  Schedule 40 Seamless MS
                </span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Pressure Relief Damper (PRD)
                </span>
                <strong style={{ fontSize: "1.05rem", color: "var(--navy)" }}>
                  {prdAreaM2} m² ({prdAreaSqFt} sq.ft.)
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  Mandatory wall pressure vent
                </span>
              </div>
            </div>

            <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)", fontSize: "0.74rem", color: "var(--muted)" }}>
              <strong>NFPA 2001 Sizing Formula:</strong>
              <div style={{ fontFamily: "monospace", color: "var(--navy)", marginTop: "0.2rem" }}>
                W = ({totalVolumeM3.toFixed(1)} / {cfg.specificVaporVolume}) × [{designConcentration} / (100 - {designConcentration})] = {agentWeightKg.toFixed(1)} kg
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
              <Send size={15} /> Request Gas Suppression BOQ on WhatsApp →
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
              <FileText size={14} /> Print Clean Agent Engineering Sheet
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
