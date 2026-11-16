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
  Zap,
  Activity,
  ShieldAlert,
  Sliders,
  ChevronRight,
  Maximize2,
  Box,
} from "lucide-react";
import { company } from "@/lib/content";
import Pipe3DVisualizer, { ViewMode } from "./Pipe3DVisualizer";

// --- IS:1239 & IS:3589 PIPE SCHEDULE DATA ---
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
  { nbMm: 15, nbInches: "1/2\"", odMm: 21.3, thicknessMm: 3.25, idMm: 14.8, emptyKgM: 1.44, waterLitresM: 0.17, filledKgM: 1.61, hangerSpacingM: 2.0, testPressureBar: 50, standardApp: "Sprinkler Dropper / Gauge Tap" },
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

// --- IS:808 STRUCTURAL MS ANGLES & CHANNELS ---
interface StructuralSteelSpec {
  code: string;
  label: string;
  type: "angle" | "channel" | "rod";
  kgPerMeter: number;
  suitableSpans: string;
}

const structuralSteelOptions: StructuralSteelSpec[] = [
  { code: "ISA_25x25x3", label: "ISA 25x25x3 mm (Equal Angle)", type: "angle", kgPerMeter: 1.12, suitableSpans: "Light 15-25mm Dropper Trapeze" },
  { code: "ISA_35x35x5", label: "ISA 35x35x5 mm (Equal Angle)", type: "angle", kgPerMeter: 2.58, suitableSpans: "Hose Reel & 32-50mm Branches" },
  { code: "ISA_40x40x5", label: "ISA 40x40x5 mm (Equal Angle)", type: "angle", kgPerMeter: 2.97, suitableSpans: "Standard 65-80mm Sprinkler Hangers" },
  { code: "ISA_40x40x6", label: "ISA 40x40x6 mm (Equal Angle)", type: "angle", kgPerMeter: 3.52, suitableSpans: "Heavy 80mm Piping & Cable Trays" },
  { code: "ISA_50x50x5", label: "ISA 50x50x5 mm (Equal Angle)", type: "angle", kgPerMeter: 3.77, suitableSpans: "100mm Riser Trapeze Supports" },
  { code: "ISA_50x50x6", label: "ISA 50x50x6 mm (Equal Angle)", type: "angle", kgPerMeter: 4.47, suitableSpans: "100-150mm Wet Riser & Yard Main" },
  { code: "ISA_65x65x6", label: "ISA 65x65x6 mm (Equal Angle)", type: "angle", kgPerMeter: 5.84, suitableSpans: "150-200mm Heavy Headers / Multi-tier" },
  { code: "ISA_75x75x6", label: "ISA 75x75x6 mm (Equal Angle)", type: "angle", kgPerMeter: 6.85, suitableSpans: "Pump Room Heavy Headers & Seismic Bracing" },
  { code: "ISA_100x100x8", label: "ISA 100x100x8 mm (Equal Angle)", type: "angle", kgPerMeter: 12.10, suitableSpans: "Main 250-300mm Suction/Delivery Header" },
  { code: "ISMC_75", label: "ISMC 75 (75x40 mm Channel)", type: "channel", kgPerMeter: 7.14, suitableSpans: "Equipment Base Frame & Multi-pipe Grid" },
  { code: "ISMC_100", label: "ISMC 100 (100x50 mm Channel)", type: "channel", kgPerMeter: 9.56, suitableSpans: "Pump Base Frame Perimeter & Heavy Risers" },
  { code: "ISMC_150", label: "ISMC 150 (150x75 mm Channel)", type: "channel", kgPerMeter: 16.80, suitableSpans: "Fire Engine & High-Capacity Pump Bases" },
  { code: "ROD_M10", label: "M10 Threaded Hanger Rod", type: "rod", kgPerMeter: 0.62, suitableSpans: "Hanger Drops up to 80mm pipes" },
  { code: "ROD_M12", label: "M12 Threaded Hanger Rod", type: "rod", kgPerMeter: 0.89, suitableSpans: "Hanger Drops 100-150mm pipes" },
  { code: "ROD_M16", label: "M16 Threaded Hanger Rod", type: "rod", kgPerMeter: 1.58, suitableSpans: "Heavy 200-300mm pipes & Pump headers" },
];

export default function PipeSchedulesMatrix() {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<
    "pipes" | "angles" | "wrapping" | "pumps" | "panels"
  >("pipes");

  // 1. Pipe Sizing States
  const [selectedPipeNb, setSelectedPipeNb] = useState<number>(100);
  const [runLengthM, setRunLengthM] = useState<number>(150);
  const [pipeSearchQuery, setPipeSearchQuery] = useState("");

  // 2. Structural MS Angle States
  const [selectedSteelCode, setSelectedSteelCode] = useState<string>("ISA_50x50x6");
  const [supportSpanMm, setSupportSpanMm] = useState<number>(500);
  const [supportDropMm, setSupportDropMm] = useState<number>(600);
  const [supportCount, setSupportCount] = useState<number>(35);
  const [dropRodCode, setDropRodCode] = useState<string>("ROD_M12");
  const [wastagePct, setWastagePct] = useState<number>(5);

  // 3. Wrapping & Coating States
  const [coatingSystem, setCoatingSystem] = useState<"underground" | "aboveground">("aboveground");
  const [wrappingOverlapPct, setWrappingOverlapPct] = useState<number>(15);
  const [paintCoats, setPaintCoats] = useState<number>(2);

  // 4. Pump Sizing States
  const [pumpFlowLpm, setPumpFlowLpm] = useState<number>(2280); // 2280 LPM (600 GPM) standard fire pump
  const [pumpHeadM, setPumpHeadM] = useState<number>(88); // 88m (~8.8 bar)
  const [pumpEfficiencyPct, setPumpEfficiencyPct] = useState<number>(72);
  const [suctionPipeNb, setSuctionPipeNb] = useState<number>(150);
  const [deliveryPipeNb, setDeliveryPipeNb] = useState<number>(100);

  // 5. Motor Control Panel States
  const [panelMotorKw, setPanelMotorKw] = useState<number>(55); // 75 HP / 55 kW
  const [starterType, setStarterType] = useState<"DOL" | "Star-Delta" | "Soft-Starter">("Star-Delta");
  const [busbarMaterial, setBusbarMaterial] = useState<"Aluminium" | "Copper">("Aluminium");

  // Active Pipe Details
  const activePipe = pipeScheduleData.find((p) => p.nbMm === selectedPipeNb) || pipeScheduleData[8];

  // Pipe Run Calculations
  const totalSteelWeightKg = activePipe.emptyKgM * runLengthM;
  const totalWaterVolumeL = activePipe.waterLitresM * runLengthM;
  const totalOperatingLoadKg = activePipe.filledKgM * runLengthM;
  const recommendedSupports = Math.ceil(runLengthM / activePipe.hangerSpacingM);

  // Structural MS Angle Calculations
  const activeAngle = structuralSteelOptions.find((s) => s.code === selectedSteelCode) || structuralSteelOptions[5];
  const activeRod = structuralSteelOptions.find((s) => s.code === dropRodCode) || structuralSteelOptions[13];

  const angleLengthPerSupportM = supportSpanMm / 1000;
  const rodLengthPerSupportM = (supportDropMm * 2) / 1000; // Dual drop rods for trapeze
  const totalAngleWeightRawKg = angleLengthPerSupportM * activeAngle.kgPerMeter * supportCount;
  const totalAngleWeightWithWastageKg = totalAngleWeightRawKg * (1 + wastagePct / 100);
  const totalRodWeightKg = rodLengthPerSupportM * activeRod.kgPerMeter * supportCount;
  const totalSupportSteelTonnage = (totalAngleWeightWithWastageKg + totalRodWeightKg) / 1000;
  const anchorBoltsCount = supportCount * 2;

  // Wrapping & Coating Calculations (External Surface Area = π * OD * L)
  const pipeSurfaceAreaSqM = (Math.PI * activePipe.odMm * runLengthM) / 1000;
  const primerLitresRequired = pipeSurfaceAreaSqM * 0.2; // ~0.2 L/m²
  const wrappingTapeAreaSqM = pipeSurfaceAreaSqM * (1 + wrappingOverlapPct / 100);
  const wrappingRollsRequired = Math.ceil(wrappingTapeAreaSqM / 10); // Standard 10m² roll
  const enamelPaintLitres = (pipeSurfaceAreaSqM * paintCoats) / 9.5; // ~9.5 m²/L per coat

  // Pump Hydraulic & Velocity Check
  // Flow in m³/s = (Q_LPM / 60) / 1000
  const flowM3s = pumpFlowLpm / 60000;
  const suctionPipe = pipeScheduleData.find((p) => p.nbMm === suctionPipeNb) || pipeScheduleData[9];
  const deliveryPipe = pipeScheduleData.find((p) => p.nbMm === deliveryPipeNb) || pipeScheduleData[8];

  const suctionIdM = suctionPipe.idMm / 1000;
  const deliveryIdM = deliveryPipe.idMm / 1000;

  const suctionVelocityMs = flowM3s / ((Math.PI * Math.pow(suctionIdM, 2)) / 4);
  const deliveryVelocityMs = flowM3s / ((Math.PI * Math.pow(deliveryIdM, 2)) / 4);

  // Hydraulic Power (kW) = (Q_m3s * rho * g * H) / (eta * 1000)
  const calculatedPumpKw = (flowM3s * 1000 * 9.81 * pumpHeadM) / ((pumpEfficiencyPct / 100) * 1000);
  const recommendedMotorKw = Math.ceil(calculatedPumpKw * 1.15); // 15% safety margin

  // Inertia Base Concrete Mass = 1.5x to 2x (Pump + Motor mass ~ 650kg for 55kW)
  const estimatedEquipmentMassKg = recommendedMotorKw * 12 + 250;
  const concreteInertiaMassKg = estimatedEquipmentMassKg * 1.75;
  const springIsolatorLoadPerPointKg = (estimatedEquipmentMassKg + concreteInertiaMassKg) / 4;

  // Control Panel Sizing & Electrical Specs
  // FLA at 415V 3-Phase: P(W) / (sqrt(3) * 415 * 0.85 * 0.9) ≈ 1.8A per kW
  const motorFlaAmps = panelMotorKw * 1.82;
  const startingInrushAmps =
    starterType === "DOL"
      ? motorFlaAmps * 6
      : starterType === "Star-Delta"
      ? motorFlaAmps * 2.6
      : motorFlaAmps * 1.8;

  const recommendedMccbAmps =
    starterType === "DOL" ? Math.ceil(motorFlaAmps * 2.5 / 10) * 10 : Math.ceil(motorFlaAmps * 1.5 / 10) * 10;
  const busbarCurrentDensity = busbarMaterial === "Aluminium" ? 0.8 : 1.2; // A/mm²
  const minBusbarAreaMm2 = Math.ceil(motorFlaAmps * 1.25 / busbarCurrentDensity);

  // Filter pipes table
  const filteredPipes = pipeScheduleData.filter((p) => {
    const q = pipeSearchQuery.toLowerCase().trim();
    return (
      q === "" ||
      p.nbMm.toString().includes(q) ||
      p.nbInches.toLowerCase().includes(q) ||
      p.standardApp.toLowerCase().includes(q)
    );
  });

  const primaryPhone = company.phones[0] || "9871936847";
  const shareText = `*SGE Integrated Piping, Structural Angle & Pump Infrastructure Quote*
• *Pipe Run:* ${runLengthM}m of ${activePipe.nbMm}mm NB (${activePipe.nbInches}) Heavy Class IS:1239
• *Pipe Steel Weight:* ${(totalSteelWeightKg / 1000).toFixed(2)} Tonnes | Water Vol: ${(totalWaterVolumeL / 1000).toFixed(2)} KL
• *MS Structural Angle Support:* ${supportCount} Nos Trapeze Hangers (${activeAngle.label}) -> ${totalSupportSteelTonnage.toFixed(2)} Tonnes Steel
• *Surface Treatment:* ${coatingSystem === "underground" ? `Underground 4mm Polymeric Wrapping (${wrappingRollsRequired} Rolls)` : `Above-Ground Red Oxide + PU Enamel (${enamelPaintLitres.toFixed(1)} L)`}
• *Pump Station:* ${pumpFlowLpm} LPM @ ${pumpHeadM}m Head -> ${recommendedMotorKw} kW Motor | Suction Vel: ${suctionVelocityMs.toFixed(2)} m/s, Delivery Vel: ${deliveryVelocityMs.toFixed(2)} m/s
• *Control Panel:* ${panelMotorKw} kW ${starterType} Panel | FLA: ${motorFlaAmps.toFixed(1)}A | Incomer MCCB: ${recommendedMccbAmps}A

Please provide official commercial quotation and supply schedule.`;

  const waUrl = `https://wa.me/91${primaryPhone}?text=${encodeURIComponent(shareText)}`;

  return (
    <div
      style={{
        backgroundColor: "#ffffff",
        borderRadius: "20px",
        border: "1px solid var(--line)",
        boxShadow: "0 12px 32px rgba(11,19,43,0.08)",
        overflow: "hidden",
      }}
    >
      {/* Header Banner */}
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
            <Ruler size={13} /> IS:1239 • IS:808 • IS:10221 • IS:15301 • IS:13947
          </span>
          <h2
            style={{
              fontSize: "clamp(1.25rem, 2.2vw, 1.7rem)",
              fontWeight: 800,
              margin: 0,
              fontFamily: "var(--font-heading)",
            }}
          >
            Mechanical Piping, MS Angle Support &amp; Pump Engineering Suite
          </h2>
          <p style={{ margin: "0.35rem 0 0", fontSize: "0.86rem", color: "#cbd5e1" }}>
            Comprehensive 3D parametric calculation engine for heavy class pipes, structural steel supports, anti-corrosive coatings, fire pumps, and motor control panels.
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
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
              padding: "0.55rem 1rem",
              borderRadius: "8px",
              fontSize: "0.82rem",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            <Send size={13} /> Export to WhatsApp →
          </a>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div
        style={{
          display: "flex",
          borderBottom: "1px solid var(--line)",
          backgroundColor: "var(--surface-alt)",
          overflowX: "auto",
        }}
      >
        {[
          { id: "pipes", label: "1. Pipe Schedules & 3D Extrusion", icon: Ruler },
          { id: "angles", label: "2. MS Angle & Support Sizing", icon: Scale },
          { id: "wrapping", label: "3. Wrapping, Coating & Paint", icon: Layers },
          { id: "pumps", label: "4. Pump Station & Velocity", icon: Droplets },
          { id: "panels", label: "5. Motor Starter & Control Panel", icon: Zap },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          const IconComponent = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.45rem",
                padding: "0.95rem 1.4rem",
                fontSize: "0.85rem",
                fontWeight: isActive ? 800 : 600,
                color: isActive ? "var(--brand)" : "var(--navy)",
                border: 0,
                borderBottom: isActive ? "3px solid var(--brand)" : "3px solid transparent",
                backgroundColor: isActive ? "#ffffff" : "transparent",
                cursor: "pointer",
                whiteSpace: "nowrap",
                transition: "all 0.15s ease",
              }}
            >
              <IconComponent size={15} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT 1: PIPES & 3D VIEW */}
      {activeTab === "pipes" && (
        <div style={{ padding: "2rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "2rem", marginBottom: "2rem" }}>
            {/* Left Controls */}
            <div>
              <span style={{ fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", color: "var(--brand)", display: "block", marginBottom: "0.4rem" }}>
                Parametric Pipe Run Specifications
              </span>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--navy)", margin: "0 0 1.25rem" }}>
                Select Pipe Diameter &amp; Length
              </h3>

              <div style={{ display: "grid", gap: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                    Nominal Bore (NB)
                  </label>
                  <select
                    value={selectedPipeNb}
                    onChange={(e) => setSelectedPipeNb(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.65rem 0.85rem", borderRadius: "8px", border: "1px solid var(--line)", fontSize: "0.9rem", backgroundColor: "#ffffff" }}
                  >
                    {pipeScheduleData.map((p) => (
                      <option key={p.nbMm} value={p.nbMm}>
                        {p.nbMm} mm NB ({p.nbInches}) — OD: {p.odMm} mm (Wall: {p.thicknessMm} mm)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.35rem" }}>
                    <label style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)" }}>
                      Total Pipe Run Length (Meters)
                    </label>
                    <strong style={{ fontSize: "0.95rem", color: "var(--brand)" }}>{runLengthM} m</strong>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={1000}
                    step={10}
                    value={runLengthM}
                    onChange={(e) => setRunLengthM(Number(e.target.value))}
                    style={{ width: "100%", accentColor: "var(--brand)" }}
                  />
                </div>

                {/* Key Outputs */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginTop: "0.5rem" }}>
                  <div style={{ padding: "0.85rem", backgroundColor: "var(--surface-alt)", borderRadius: "10px", border: "1px solid var(--line)" }}>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Bare Steel Weight</span>
                    <strong style={{ fontSize: "1.1rem", color: "var(--navy)" }}>
                      {(totalSteelWeightKg / 1000).toFixed(2)} MT
                    </strong>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>
                      ({activePipe.emptyKgM.toFixed(2)} kg/m)
                    </span>
                  </div>

                  <div style={{ padding: "0.85rem", backgroundColor: "var(--surface-alt)", borderRadius: "10px", border: "1px solid var(--line)" }}>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Water Volume Contained</span>
                    <strong style={{ fontSize: "1.1rem", color: "#0284c7" }}>
                      {(totalWaterVolumeL / 1000).toFixed(2)} kL
                    </strong>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>
                      ({activePipe.waterLitresM.toFixed(2)} L/m)
                    </span>
                  </div>

                  <div style={{ padding: "0.85rem", backgroundColor: "var(--surface-alt)", borderRadius: "10px", border: "1px solid var(--line)" }}>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Total Full Operating Load</span>
                    <strong style={{ fontSize: "1.1rem", color: "var(--brand)" }}>
                      {(totalOperatingLoadKg / 1000).toFixed(2)} MT
                    </strong>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>
                      ({activePipe.filledKgM.toFixed(2)} kg/m)
                    </span>
                  </div>

                  <div style={{ padding: "0.85rem", backgroundColor: "var(--surface-alt)", borderRadius: "10px", border: "1px solid var(--line)" }}>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Recommended Support Spacing</span>
                    <strong style={{ fontSize: "1.1rem", color: "var(--navy)" }}>
                      Every {activePipe.hangerSpacingM} m
                    </strong>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>
                      (~{recommendedSupports} total supports)
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 3D Visualizer */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                <span style={{ fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", color: "var(--muted)" }}>
                  Interactive 3D Pipe Cross-Section
                </span>
                <span style={{ fontSize: "0.72rem", color: "#10b981", fontWeight: 700 }}>
                  ● Real-Time Parametric
                </span>
              </div>
              <Pipe3DVisualizer
                viewMode="pipe"
                pipeData={{
                  nbMm: activePipe.nbMm,
                  odMm: activePipe.odMm,
                  thicknessMm: activePipe.thicknessMm,
                  lengthM: runLengthM,
                  hasWater: true,
                  coatingType: "red_paint",
                }}
              />
            </div>
          </div>

          {/* Full IS:1239 Heavy Class Table */}
          <div style={{ marginTop: "2rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", flexWrap: "wrap", gap: "0.75rem" }}>
              <h4 style={{ margin: 0, fontSize: "1rem", fontWeight: 800, color: "var(--navy)" }}>
                Complete IS:1239 (Heavy 'C' Class) &amp; IS:3589 Pipe Dimensions Directory
              </h4>
              <input
                type="text"
                placeholder="Search diameter, inches or app..."
                value={pipeSearchQuery}
                onChange={(e) => setPipeSearchQuery(e.target.value)}
                style={{ padding: "0.45rem 0.8rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.82rem", minWidth: "240px" }}
              />
            </div>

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
                    <th style={{ padding: "0.85rem 1rem", fontWeight: 700 }}>Max Hanger Span</th>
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
                        <td style={{ padding: "0.75rem 1rem", color: "#0284c7" }}>{p.waterLitresM.toFixed(2)}</td>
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
        </div>
      )}

      {/* TAB CONTENT 2: MS STRUCTURAL ANGLES & SUPPORTS */}
      {activeTab === "angles" && (
        <div style={{ padding: "2rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "2rem" }}>
            {/* Support Configurator */}
            <div>
              <span style={{ fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", color: "var(--brand)", display: "block", marginBottom: "0.4rem" }}>
                IS:808 / IS:2062 Structural Steel Calculator
              </span>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--navy)", margin: "0 0 1.25rem" }}>
                MS Angle Trapeze &amp; Riser Support Sizing
              </h3>

              <div style={{ display: "grid", gap: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                    Select Structural Angle / Channel Profile
                  </label>
                  <select
                    value={selectedSteelCode}
                    onChange={(e) => setSelectedSteelCode(e.target.value)}
                    style={{ width: "100%", padding: "0.65rem 0.85rem", borderRadius: "8px", border: "1px solid var(--line)", fontSize: "0.88rem", backgroundColor: "#ffffff" }}
                  >
                    {structuralSteelOptions
                      .filter((s) => s.type !== "rod")
                      .map((s) => (
                        <option key={s.code} value={s.code}>
                          {s.label} — {s.kgPerMeter} kg/m ({s.suitableSpans})
                        </option>
                      ))}
                  </select>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                      Trapeze Span Width (mm)
                    </label>
                    <input
                      type="number"
                      value={supportSpanMm}
                      onChange={(e) => setSupportSpanMm(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                      Drop from Ceiling (mm)
                    </label>
                    <input
                      type="number"
                      value={supportDropMm}
                      onChange={(e) => setSupportDropMm(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                    />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                      Threaded Drop Rod Size
                    </label>
                    <select
                      value={dropRodCode}
                      onChange={(e) => setDropRodCode(e.target.value)}
                      style={{ width: "100%", padding: "0.65rem 0.85rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                    >
                      {structuralSteelOptions
                        .filter((s) => s.type === "rod")
                        .map((r) => (
                          <option key={r.code} value={r.code}>
                            {r.label} ({r.kgPerMeter} kg/m)
                          </option>
                        ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                      Number of Hanger Locations
                    </label>
                    <input
                      type="number"
                      value={supportCount}
                      onChange={(e) => setSupportCount(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                    />
                  </div>
                </div>

                {/* Bill of Quantities for Support Steel */}
                <div style={{ backgroundColor: "var(--surface-alt)", padding: "1.25rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
                  <span style={{ fontSize: "0.74rem", fontWeight: 700, textTransform: "uppercase", color: "var(--navy)", display: "block", marginBottom: "0.75rem" }}>
                    Structural Steel Schedule of Quantities (SOQ)
                  </span>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                    <div>
                      <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>MS Angle Weight (incl. 5% cut waste)</span>
                      <strong style={{ fontSize: "1.1rem", color: "var(--navy)" }}>
                        {totalAngleWeightWithWastageKg.toFixed(1)} kg
                      </strong>
                    </div>

                    <div>
                      <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Threaded Hanger Rods Weight</span>
                      <strong style={{ fontSize: "1.1rem", color: "var(--navy)" }}>
                        {totalRodWeightKg.toFixed(1)} kg
                      </strong>
                    </div>

                    <div>
                      <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Total Steel Tonnage</span>
                      <strong style={{ fontSize: "1.25rem", color: "var(--brand)" }}>
                        {totalSupportSteelTonnage.toFixed(2)} MT
                      </strong>
                    </div>

                    <div>
                      <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Anchor Fasteners (M10/M12)</span>
                      <strong style={{ fontSize: "1.1rem", color: "#10b981" }}>
                        {anchorBoltsCount} Sets
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 3D Support Model */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                <span style={{ fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", color: "var(--muted)" }}>
                  Interactive 3D Trapeze Support Assembly
                </span>
                <span style={{ fontSize: "0.72rem", color: "#10b981", fontWeight: 700 }}>
                  ● IS:808 Dimensioned
                </span>
              </div>
              <Pipe3DVisualizer
                viewMode="support"
                supportData={{
                  angleLabel: activeAngle.label,
                  widthMm: supportSpanMm,
                  dropMm: supportDropMm,
                  pipeCount: 1,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT 3: WRAPPING & COATING */}
      {activeTab === "wrapping" && (
        <div style={{ padding: "2rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "2rem" }}>
            <div>
              <span style={{ fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", color: "var(--brand)", display: "block", marginBottom: "0.4rem" }}>
                IS:10221 • AWWA C209 • IS:5 Paint Standards
              </span>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--navy)", margin: "0 0 1.25rem" }}>
                Anti-Corrosion Surface Treatment Estimator
              </h3>

              <div style={{ display: "grid", gap: "1.25rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.5rem" }}>
                    Installation Environment
                  </label>
                  <div style={{ display: "flex", gap: "0.75rem" }}>
                    <button
                      type="button"
                      onClick={() => setCoatingSystem("aboveground")}
                      style={{
                        flex: 1,
                        padding: "0.75rem",
                        borderRadius: "8px",
                        border: "1px solid",
                        borderColor: coatingSystem === "aboveground" ? "var(--brand)" : "var(--line)",
                        backgroundColor: coatingSystem === "aboveground" ? "rgba(200,24,29,0.06)" : "#ffffff",
                        fontWeight: 700,
                        fontSize: "0.85rem",
                        cursor: "pointer",
                      }}
                    >
                      Above-Ground Exposed (Paint)
                    </button>
                    <button
                      type="button"
                      onClick={() => setCoatingSystem("underground")}
                      style={{
                        flex: 1,
                        padding: "0.75rem",
                        borderRadius: "8px",
                        border: "1px solid",
                        borderColor: coatingSystem === "underground" ? "var(--brand)" : "var(--line)",
                        backgroundColor: coatingSystem === "underground" ? "rgba(200,24,29,0.06)" : "#ffffff",
                        fontWeight: 700,
                        fontSize: "0.85rem",
                        cursor: "pointer",
                      }}
                    >
                      Underground Buried (Wrapping)
                    </button>
                  </div>
                </div>

                <div style={{ padding: "1.25rem", backgroundColor: "var(--surface-alt)", borderRadius: "12px", border: "1px solid var(--line)" }}>
                  <span style={{ fontSize: "0.74rem", fontWeight: 700, textTransform: "uppercase", color: "var(--navy)", display: "block", marginBottom: "0.75rem" }}>
                    Pipe External Surface Area Calculation
                  </span>
                  <div style={{ fontSize: "0.82rem", color: "var(--muted)", marginBottom: "0.5rem" }}>
                    Formula: Surface Area = π × OD × Length = π × {activePipe.odMm} mm × {runLengthM} m
                  </div>
                  <strong style={{ fontSize: "1.5rem", color: "var(--brand)", display: "block" }}>
                    {pipeSurfaceAreaSqM.toFixed(1)} Sq. Meters (m²)
                  </strong>
                </div>

                {coatingSystem === "underground" ? (
                  <div style={{ backgroundColor: "#0f172a", color: "#ffffff", padding: "1.25rem", borderRadius: "12px" }}>
                    <h4 style={{ margin: "0 0 0.75rem", fontSize: "0.95rem", color: "#38bdf8" }}>
                      4mm Polymeric Asphalt / Coal Tar Tape Schedule (IS:10221)
                    </h4>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", fontSize: "0.85rem" }}>
                      <div>
                        <span style={{ color: "#94a3b8", display: "block" }}>Primer Requirement (0.2 L/m²)</span>
                        <strong style={{ fontSize: "1.1rem" }}>{primerLitresRequired.toFixed(1)} Litres</strong>
                      </div>
                      <div>
                        <span style={{ color: "#94a3b8", display: "block" }}>Wrapping Tape Area (15% Overlap)</span>
                        <strong style={{ fontSize: "1.1rem" }}>{wrappingTapeAreaSqM.toFixed(1)} m²</strong>
                      </div>
                      <div>
                        <span style={{ color: "#94a3b8", display: "block" }}>Standard 10m² Tape Rolls</span>
                        <strong style={{ fontSize: "1.2rem", color: "#fbbf24" }}>{wrappingRollsRequired} Rolls</strong>
                      </div>
                      <div>
                        <span style={{ color: "#94a3b8", display: "block" }}>Holiday Test Voltage</span>
                        <strong style={{ fontSize: "1.1rem", color: "#4ade80" }}>12 to 14 kV Spark</strong>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div style={{ backgroundColor: "#fef2f2", padding: "1.25rem", borderRadius: "12px", border: "1px solid #fecaca" }}>
                    <h4 style={{ margin: "0 0 0.75rem", fontSize: "0.95rem", color: "#991b1b" }}>
                      Above-Ground Paint Specification (IS:5 Signal Red Shade 537)
                    </h4>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", fontSize: "0.85rem" }}>
                      <div>
                        <span style={{ color: "#7f1d1d", display: "block" }}>Zinc Chromate Red Oxide Primer</span>
                        <strong style={{ fontSize: "1.1rem", color: "#991b1b" }}>
                          {(pipeSurfaceAreaSqM / 10).toFixed(1)} Litres (1 Coat)
                        </strong>
                      </div>
                      <div>
                        <span style={{ color: "#7f1d1d", display: "block" }}>Synthetic Enamel / PU Finish</span>
                        <strong style={{ fontSize: "1.1rem", color: "#991b1b" }}>
                          {enamelPaintLitres.toFixed(1)} Litres (2 Coats)
                        </strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 3D Visualizer showing selected coating */}
            <div>
              <span style={{ fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", color: "var(--muted)", display: "block", marginBottom: "0.5rem" }}>
                3D Visual Layer Representation
              </span>
              <Pipe3DVisualizer
                viewMode="pipe"
                pipeData={{
                  nbMm: activePipe.nbMm,
                  odMm: activePipe.odMm,
                  thicknessMm: activePipe.thicknessMm,
                  lengthM: runLengthM,
                  hasWater: false,
                  coatingType: coatingSystem === "underground" ? "tape_wrapping" : "red_paint",
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT 4: PUMP SIZING & VELOCITY */}
      {activeTab === "pumps" && (
        <div style={{ padding: "2rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "2rem" }}>
            <div>
              <span style={{ fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", color: "var(--brand)", display: "block", marginBottom: "0.4rem" }}>
                IS:15301 • NFPA 20 • NBC Part 4
              </span>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--navy)", margin: "0 0 1.25rem" }}>
                Fire &amp; Plumbing Pump Hydraulics &amp; Header Velocity
              </h3>

              <div style={{ display: "grid", gap: "1rem" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                      Pump Rated Flow (LPM)
                    </label>
                    <select
                      value={pumpFlowLpm}
                      onChange={(e) => setPumpFlowLpm(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                    >
                      <option value={450}>450 LPM (Small Terrace Booster)</option>
                      <option value={900}>900 LPM (Residential Hydrant)</option>
                      <option value={2280}>2,280 LPM / 600 GPM (Standard NBC Fire Pump)</option>
                      <option value={2850}>2,850 LPM / 750 GPM (Commercial &amp; High-Rise)</option>
                      <option value={4500}>4,500 LPM (Industrial &amp; Mall Main Pump)</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                      Total Dynamic Head (m)
                    </label>
                    <input
                      type="number"
                      value={pumpHeadM}
                      onChange={(e) => setPumpHeadM(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                    />
                  </div>
                </div>

                {/* Velocity Verifications */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
                  <div style={{ padding: "0.85rem", backgroundColor: suctionVelocityMs <= 1.5 ? "rgba(16,185,129,0.08)" : "rgba(239,68,68,0.08)", borderRadius: "10px", border: "1px solid var(--line)" }}>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Suction Header ({suctionPipeNb}mm NB)</span>
                    <strong style={{ fontSize: "1.1rem", color: suctionVelocityMs <= 1.5 ? "#10b981" : "#ef4444" }}>
                      {suctionVelocityMs.toFixed(2)} m/s
                    </strong>
                    <span style={{ fontSize: "0.7rem", color: "var(--muted)", display: "block" }}>
                      {suctionVelocityMs <= 1.5 ? "✓ Optimal (≤ 1.5 m/s)" : "⚠ Overspeed (Cavitation Risk)"}
                    </span>
                  </div>

                  <div style={{ padding: "0.85rem", backgroundColor: deliveryVelocityMs <= 2.5 ? "rgba(16,185,129,0.08)" : "rgba(239,68,68,0.08)", borderRadius: "10px", border: "1px solid var(--line)" }}>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Delivery Header ({deliveryPipeNb}mm NB)</span>
                    <strong style={{ fontSize: "1.1rem", color: deliveryVelocityMs <= 2.5 ? "#10b981" : "#ef4444" }}>
                      {deliveryVelocityMs.toFixed(2)} m/s
                    </strong>
                    <span style={{ fontSize: "0.7rem", color: "var(--muted)", display: "block" }}>
                      {deliveryVelocityMs <= 2.5 ? "✓ Compliant (≤ 2.5 m/s)" : "⚠ Exceeds Recommended Limit"}
                    </span>
                  </div>
                </div>

                {/* Motor & Foundation Results */}
                <div style={{ backgroundColor: "var(--surface-alt)", padding: "1.25rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
                  <span style={{ fontSize: "0.74rem", fontWeight: 700, textTransform: "uppercase", color: "var(--navy)", display: "block", marginBottom: "0.75rem" }}>
                    Motor &amp; Inertia Base Concrete Sizing
                  </span>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                    <div>
                      <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Recommended Electric Motor</span>
                      <strong style={{ fontSize: "1.15rem", color: "var(--brand)" }}>
                        {recommendedMotorKw} kW ({Math.round(recommendedMotorKw * 1.34)} HP)
                      </strong>
                    </div>

                    <div>
                      <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Concrete Inertia Base Mass</span>
                      <strong style={{ fontSize: "1.15rem", color: "var(--navy)" }}>
                        {Math.round(concreteInertiaMassKg)} kg
                      </strong>
                    </div>

                    <div>
                      <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Perimeter Channel Frame</span>
                      <strong style={{ fontSize: "1.1rem", color: "var(--navy)" }}>
                        ISMC 100 / 150
                      </strong>
                    </div>

                    <div>
                      <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Spring Isolator Load (4 Pts)</span>
                      <strong style={{ fontSize: "1.1rem", color: "#10b981" }}>
                        {Math.round(springIsolatorLoadPerPointKg)} kg / Mount
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 3D Pump Visualizer */}
            <div>
              <span style={{ fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", color: "var(--muted)", display: "block", marginBottom: "0.5rem" }}>
                3D Pump &amp; Inertia Base Frame View
              </span>
              <Pipe3DVisualizer
                viewMode="pump"
                pumpData={{
                  flowLpm: pumpFlowLpm,
                  motorKw: recommendedMotorKw,
                  suctionNb: suctionPipeNb,
                  deliveryNb: deliveryPipeNb,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT 5: MOTOR STARTER & CONTROL PANEL */}
      {activeTab === "panels" && (
        <div style={{ padding: "2rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "2rem" }}>
            <div>
              <span style={{ fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", color: "var(--brand)", display: "block", marginBottom: "0.4rem" }}>
                IS:13947 • IS:8623 • CEA Regulations
              </span>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--navy)", margin: "0 0 1.25rem" }}>
                Motor Control Center (MCC) &amp; Starter Panel
              </h3>

              <div style={{ display: "grid", gap: "1rem" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                      Pump Motor Rating (kW)
                    </label>
                    <select
                      value={panelMotorKw}
                      onChange={(e) => setPanelMotorKw(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                    >
                      <option value={7.5}>7.5 kW (10 HP) — Submersible / Booster</option>
                      <option value={15}>15 kW (20 HP) — Jockey Pump</option>
                      <option value={37}>37 kW (50 HP) — Terrace Fire Pump</option>
                      <option value={55}>55 kW (75 HP) — Standard Fire Hydrant Pump</option>
                      <option value={75}>75 kW (100 HP) — Sprinkler Main Pump</option>
                      <option value={93}>93 kW (125 HP) — High-Rise Fire Main</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                      Starter Topology
                    </label>
                    <select
                      value={starterType}
                      onChange={(e) => setStarterType(e.target.value as typeof starterType)}
                      style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                    >
                      <option value="DOL">Direct-on-Line (DOL, ≤ 7.5 kW)</option>
                      <option value="Star-Delta">Automatic Star-Delta (7.5 to 55 kW)</option>
                      <option value="Soft-Starter">Microprocessor Soft Starter (&gt; 55 kW)</option>
                    </select>
                  </div>
                </div>

                {/* Electrical Sizing Metrics */}
                <div style={{ backgroundColor: "#0b132b", color: "#ffffff", padding: "1.25rem", borderRadius: "12px" }}>
                  <span style={{ fontSize: "0.72rem", color: "#94a3b8", textTransform: "uppercase", fontWeight: 700, display: "block", marginBottom: "0.75rem" }}>
                    Switchgear &amp; Busbar Engineering Matrix (415V, 3-Phase, 50 Hz)
                  </span>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", fontSize: "0.85rem" }}>
                    <div>
                      <span style={{ color: "#94a3b8", display: "block" }}>Full Load Current (FLA)</span>
                      <strong style={{ fontSize: "1.15rem", color: "#38bdf8" }}>{motorFlaAmps.toFixed(1)} A</strong>
                    </div>

                    <div>
                      <span style={{ color: "#94a3b8", display: "block" }}>Starting Inrush Current</span>
                      <strong style={{ fontSize: "1.15rem", color: "#fbbf24" }}>{startingInrushAmps.toFixed(0)} A</strong>
                    </div>

                    <div>
                      <span style={{ color: "#94a3b8", display: "block" }}>Incomer MCCB Rating</span>
                      <strong style={{ fontSize: "1.2rem", color: "#4ade80" }}>{recommendedMccbAmps} A (35 kA)</strong>
                    </div>

                    <div>
                      <span style={{ color: "#94a3b8", display: "block" }}>Min Busbar Cross-Section</span>
                      <strong style={{ fontSize: "1.15rem", color: "#ffffff" }}>
                        {minBusbarAreaMm2} mm² ({busbarMaterial})
                      </strong>
                    </div>
                  </div>
                </div>

                <div style={{ padding: "0.85rem", backgroundColor: "var(--surface-alt)", borderRadius: "10px", border: "1px solid var(--line)", fontSize: "0.82rem" }}>
                  <strong style={{ color: "var(--navy)" }}>Enclosure Specification:</strong> Free-standing floor/wall mounted, 14/16 SWG CRCA Sheet, IP54 protection, RAL 7032 powder coated, with phase indicating lamps, ammeter, voltmeter, and auto/manual selector.
                </div>
              </div>
            </div>

            {/* 3D Panel Visualizer */}
            <div>
              <span style={{ fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", color: "var(--muted)", display: "block", marginBottom: "0.5rem" }}>
                3D Control Panel Cubicle View
              </span>
              <Pipe3DVisualizer
                viewMode="panel"
                panelData={{
                  motorKw: panelMotorKw,
                  starterType: starterType,
                  widthMm: 800,
                  heightMm: 1400,
                  depthMm: 350,
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
