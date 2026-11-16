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
  Box,
  Plus,
  Trash2,
  Download,
  Share2,
} from "lucide-react";
import { company } from "@/lib/content";
import Pipe3DVisualizer, { ViewMode } from "./Pipe3DVisualizer";

// --- MATERIAL DENSITIES (g/cm³ or kg/dm³) ---
interface MaterialOption {
  id: string;
  name: string;
  density: number; // in g/cm³ (kg/dm³)
}

const materialList: MaterialOption[] = [
  { id: "ms", name: "Mild Steel / Carbon Steel (IS:2062)", density: 7.85 },
  { id: "ss304", name: "Stainless Steel 304 (SS304)", density: 7.93 },
  { id: "ss316", name: "Stainless Steel 316 (SS316)", density: 8.00 },
  { id: "gi", name: "Galvanized Steel / GI", density: 7.85 },
  { id: "al", name: "Aluminium (6061 / 6063)", density: 2.70 },
  { id: "cu", name: "Copper (Electrolytic)", density: 8.96 },
  { id: "brass", name: "Commercial Brass", density: 8.50 },
];

// --- STANDARD IS:1239 / IS:3589 PIPE SCHEDULE ---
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

// --- STANDARD ISMB BEAMS (IS:808) ---
interface StandardIBeam {
  designation: string;
  hMm: number;
  bMm: number;
  twMm: number;
  tfMm: number;
  weightKgM: number;
}

const standardIBeams: StandardIBeam[] = [
  { designation: "ISMB 100", hMm: 100, bMm: 75, twMm: 4.0, tfMm: 7.0, weightKgM: 11.5 },
  { designation: "ISMB 125", hMm: 125, bMm: 75, twMm: 4.4, tfMm: 7.6, weightKgM: 13.3 },
  { designation: "ISMB 150", hMm: 150, bMm: 80, twMm: 4.8, tfMm: 7.6, weightKgM: 15.0 },
  { designation: "ISMB 200", hMm: 200, bMm: 100, twMm: 5.7, tfMm: 10.0, weightKgM: 25.4 },
  { designation: "ISMB 250", hMm: 250, bMm: 125, twMm: 6.9, tfMm: 12.5, weightKgM: 37.3 },
  { designation: "ISMB 300", hMm: 300, bMm: 140, twMm: 7.5, tfMm: 12.4, weightKgM: 44.2 },
  { designation: "ISMB 350", hMm: 350, bMm: 140, twMm: 8.1, tfMm: 14.2, weightKgM: 52.4 },
  { designation: "ISMB 400", hMm: 400, bMm: 140, twMm: 8.9, tfMm: 16.0, weightKgM: 61.6 },
  { designation: "ISMB 500", hMm: 500, bMm: 180, twMm: 10.2, tfMm: 17.2, weightKgM: 86.9 },
  { designation: "ISMB 600", hMm: 600, bMm: 210, twMm: 12.0, tfMm: 20.8, weightKgM: 122.6 },
];

// --- STANDARD Z-PURLIN SECTIONS ---
interface StandardZPurlin {
  designation: string;
  hMm: number;
  topFlangeMm: number;
  botFlangeMm: number;
  lipMm: number;
  thicknessMm: number;
  weightKgM: number;
}

const standardZPurlins: StandardZPurlin[] = [
  { designation: "Z 150x50x50x15 (1.5mm)", hMm: 150, topFlangeMm: 50, botFlangeMm: 50, lipMm: 15, thicknessMm: 1.5, weightKgM: 3.30 },
  { designation: "Z 150x50x50x15 (2.0mm)", hMm: 150, topFlangeMm: 50, botFlangeMm: 50, lipMm: 15, thicknessMm: 2.0, weightKgM: 4.40 },
  { designation: "Z 175x60x50x18 (2.0mm)", hMm: 175, topFlangeMm: 60, botFlangeMm: 50, lipMm: 18, thicknessMm: 2.0, weightKgM: 4.75 },
  { designation: "Z 200x60x50x20 (2.0mm)", hMm: 200, topFlangeMm: 60, botFlangeMm: 50, lipMm: 20, thicknessMm: 2.0, weightKgM: 5.50 },
  { designation: "Z 200x60x50x20 (2.5mm)", hMm: 200, topFlangeMm: 60, botFlangeMm: 50, lipMm: 20, thicknessMm: 2.5, weightKgM: 6.85 },
  { designation: "Z 250x75x65x20 (2.5mm)", hMm: 250, topFlangeMm: 75, botFlangeMm: 65, lipMm: 20, thicknessMm: 2.5, weightKgM: 8.45 },
  { designation: "Z 300x85x75x25 (3.0mm)", hMm: 300, topFlangeMm: 85, botFlangeMm: 75, lipMm: 25, thicknessMm: 3.0, weightKgM: 11.90 },
];

// --- STANDARD ISMC CHANNELS ---
interface StandardISMC {
  designation: string;
  webMm: number;
  flangeMm: number;
  twMm: number;
  tfMm: number;
  weightKgM: number;
}

const standardISMCList: StandardISMC[] = [
  { designation: "ISMC 75", webMm: 75, flangeMm: 40, twMm: 4.4, tfMm: 7.3, weightKgM: 7.14 },
  { designation: "ISMC 100", webMm: 100, flangeMm: 50, twMm: 4.7, tfMm: 7.5, weightKgM: 9.56 },
  { designation: "ISMC 125", webMm: 125, flangeMm: 65, twMm: 5.0, tfMm: 8.1, weightKgM: 13.1 },
  { designation: "ISMC 150", webMm: 150, flangeMm: 75, twMm: 5.4, tfMm: 9.0, weightKgM: 16.8 },
  { designation: "ISMC 200", webMm: 200, flangeMm: 75, twMm: 6.1, tfMm: 11.4, weightKgM: 22.3 },
  { designation: "ISMC 250", webMm: 250, flangeMm: 80, twMm: 7.1, tfMm: 14.1, weightKgM: 30.4 },
  { designation: "ISMC 300", webMm: 300, flangeMm: 90, twMm: 7.6, tfMm: 13.6, weightKgM: 35.8 },
];

// --- BOM Item Interface ---
interface BomItem {
  id: string;
  category: string;
  description: string;
  quantity: number;
  unitWeightKg: number;
  totalWeightKg: number;
}

export default function PipeSchedulesMatrix() {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<
    "pipe" | "angle" | "ibeam" | "zsection" | "sheet" | "channel" | "mep_suite"
  >("pipe");

  // Material selection
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>("ms");
  const activeMaterial = materialList.find((m) => m.id === selectedMaterialId) || materialList[0];
  const rho = activeMaterial.density; // g/cm³

  // 1. PIPE / TUBE SIZING
  const [pipeMode, setPipeMode] = useState<"preset" | "custom">("preset");
  const [pipePresetNb, setPipePresetNb] = useState<number>(100);
  const [customPipeOd, setCustomPipeOd] = useState<number>(114.3);
  const [customPipeThick, setCustomPipeThick] = useState<number>(5.4);
  const [pipeLengthM, setPipeLengthM] = useState<number>(100);
  const [pipeQty, setPipeQty] = useState<number>(1);
  const [pipeSearchQuery, setPipeSearchQuery] = useState("");

  const presetPipe = pipeScheduleData.find((p) => p.nbMm === pipePresetNb) || pipeScheduleData[8];
  const activePipeOd = pipeMode === "preset" ? presetPipe.odMm : customPipeOd;
  const activePipeThick = pipeMode === "preset" ? presetPipe.thicknessMm : customPipeThick;
  const activePipeId = Math.max(1, activePipeOd - 2 * activePipeThick);

  // Pipe Formula: Weight (kg/m) = π * t * (OD - t) * (density / 1000)
  const pipeUnitWeightKgM =
    (Math.PI * activePipeThick * (activePipeOd - activePipeThick) * rho) / 1000;
  const pipeTotalWeightKg = pipeUnitWeightKgM * pipeLengthM * pipeQty;
  const pipeWaterLitreM = (Math.PI * Math.pow(activePipeId, 2) * 1000) / (4 * 1000000);
  const pipeSurfaceAreaSqM = (Math.PI * activePipeOd * pipeLengthM * pipeQty) / 1000;

  // 2. MS ANGLE (L-PROFILE) SIZING
  const [angleType, setAngleType] = useState<"equal" | "unequal">("equal");
  const [angleLegA, setAngleLegA] = useState<number>(50);
  const [angleLegB, setAngleLegB] = useState<number>(50);
  const [angleThick, setAngleThick] = useState<number>(6);
  const [angleLengthM, setAngleLengthM] = useState<number>(6);
  const [angleQty, setAngleQty] = useState<number>(20);

  // Angle Formula: Area = t * (A + B - t), Weight = Area * rho / 1000
  const angleAreaMm2 = angleThick * (angleLegA + angleLegB - angleThick);
  const angleUnitWeightKgM = (angleAreaMm2 * rho) / 1000;
  const angleTotalWeightKg = angleUnitWeightKgM * angleLengthM * angleQty;

  // 3. I-SECTION (I-BEAM / ISMB) SIZING
  const [ibeamMode, setIbeamMode] = useState<"preset" | "custom">("preset");
  const [selectedIbeamIdx, setSelectedIbeamIdx] = useState<number>(3); // ISMB 200
  const [customIbeamH, setCustomIbeamH] = useState<number>(200);
  const [customIbeamB, setCustomIbeamB] = useState<number>(100);
  const [customIbeamTw, setCustomIbeamTw] = useState<number>(5.7);
  const [customIbeamTf, setCustomIbeamTf] = useState<number>(10.0);
  const [ibeamLengthM, setIbeamLengthM] = useState<number>(12);
  const [ibeamQty, setIbeamQty] = useState<number>(10);

  const presetIbeam = standardIBeams[selectedIbeamIdx];
  const ibeamH = ibeamMode === "preset" ? presetIbeam.hMm : customIbeamH;
  const ibeamB = ibeamMode === "preset" ? presetIbeam.bMm : customIbeamB;
  const ibeamTw = ibeamMode === "preset" ? presetIbeam.twMm : customIbeamTw;
  const ibeamTf = ibeamMode === "preset" ? presetIbeam.tfMm : customIbeamTf;

  const ibeamAreaMm2 = 2 * (ibeamB * ibeamTf) + (ibeamH - 2 * ibeamTf) * ibeamTw;
  const ibeamUnitWeightKgM = (ibeamAreaMm2 * rho) / 1000;
  const ibeamTotalWeightKg = ibeamUnitWeightKgM * ibeamLengthM * ibeamQty;

  // 4. Z-SECTION (Z-PURLIN) SIZING
  const [zMode, setZMode] = useState<"preset" | "custom">("preset");
  const [selectedZIdx, setSelectedZIdx] = useState<number>(3); // Z 200x60x50x20
  const [customZH, setCustomZH] = useState<number>(200);
  const [customZTop, setCustomZTop] = useState<number>(60);
  const [customZBot, setCustomZBot] = useState<number>(50);
  const [customZLip, setCustomZLip] = useState<number>(20);
  const [customZT, setCustomZT] = useState<number>(2.0);
  const [zLengthM, setZLengthM] = useState<number>(6);
  const [zQty, setZQty] = useState<number>(30);

  const presetZ = standardZPurlins[selectedZIdx];
  const zH = zMode === "preset" ? presetZ.hMm : customZH;
  const zTop = zMode === "preset" ? presetZ.topFlangeMm : customZTop;
  const zBot = zMode === "preset" ? presetZ.botFlangeMm : customZBot;
  const zLip = zMode === "preset" ? presetZ.lipMm : customZLip;
  const zT = zMode === "preset" ? presetZ.thicknessMm : customZT;

  // Developed Width (Girth) = H + Top + Bot + 2*Lip
  const zGirthMm = zH + zTop + zBot + 2 * zLip;
  const zUnitWeightKgM = (zGirthMm * zT * rho) / 1000;
  const zTotalWeightKg = zUnitWeightKgM * zLengthM * zQty;

  // 5. SHEET & PLATE SIZING
  const [sheetLengthMm, setSheetLengthMm] = useState<number>(2500); // 8 ft ≈ 2500 mm
  const [sheetWidthMm, setSheetWidthMm] = useState<number>(1250); // 4 ft ≈ 1250 mm
  const [sheetThickMm, setSheetThickMm] = useState<number>(4.0);
  const [isCheckered, setIsCheckered] = useState<boolean>(false);
  const [sheetQty, setSheetQty] = useState<number>(15);

  // Sheet Weight Formula: (L/1000) * (W/1000) * (t) * rho
  const sheetAreaSqM = (sheetLengthMm * sheetWidthMm) / 1000000;
  const sheetBaseWeightOne = sheetAreaSqM * sheetThickMm * rho;
  const sheetPatternWeight = isCheckered ? sheetAreaSqM * 2.1 : 0; // +2.1 kg/m² for teardrop
  const sheetUnitWeightKg = sheetBaseWeightOne + sheetPatternWeight;
  const sheetTotalWeightKg = sheetUnitWeightKg * sheetQty;

  // 6. CHANNEL (ISMC) SIZING
  const [channelMode, setChannelMode] = useState<"preset" | "custom">("preset");
  const [selectedChannelIdx, setSelectedChannelIdx] = useState<number>(1); // ISMC 100
  const [customChanWeb, setCustomChanWeb] = useState<number>(100);
  const [customChanFlange, setCustomChanFlange] = useState<number>(50);
  const [customChanTw, setCustomChanTw] = useState<number>(4.7);
  const [customChanTf, setCustomChanTf] = useState<number>(7.5);
  const [channelLengthM, setChannelLengthM] = useState<number>(6);
  const [channelQty, setChannelQty] = useState<number>(10);

  const presetChan = standardISMCList[selectedChannelIdx];
  const chanWeb = channelMode === "preset" ? presetChan.webMm : customChanWeb;
  const chanFlange = channelMode === "preset" ? presetChan.flangeMm : customChanFlange;
  const chanTw = channelMode === "preset" ? presetChan.twMm : customChanTw;
  const chanTf = channelMode === "preset" ? presetChan.tfMm : customChanTf;

  const chanAreaMm2 = 2 * (chanFlange * chanTf) + (chanWeb - 2 * chanTf) * chanTw;
  const chanUnitWeightKgM = (chanAreaMm2 * rho) / 1000;
  const chanTotalWeightKg = chanUnitWeightKgM * channelLengthM * channelQty;

  // 7. BOM / SCHEDULE CART
  const [bomList, setBomList] = useState<BomItem[]>([]);

  const addItemToBom = (category: string, description: string, quantity: number, unitWeight: number) => {
    const newItem: BomItem = {
      id: Date.now().toString(),
      category,
      description,
      quantity,
      unitWeightKg: unitWeight,
      totalWeightKg: unitWeight * quantity,
    };
    setBomList((prev) => [...prev, newItem]);
  };

  const removeBomItem = (id: string) => {
    setBomList((prev) => prev.filter((item) => item.id !== id));
  };

  const bomTotalTonnage = bomList.reduce((acc, cur) => acc + cur.totalWeightKg, 0) / 1000;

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
  const shareText = `*SGE Universal Metal & Structural Steel Schedule*
• *Material:* ${activeMaterial.name} (Density: ${rho} g/cm³)
${bomList.length > 0 ? bomList.map((item, idx) => `${idx + 1}. [${item.category}] ${item.description} × ${item.quantity} -> ${item.totalWeightKg.toFixed(1)} kg`).join("\n") : `• Current Section: ${activeTab.toUpperCase()} (${pipeTotalWeightKg.toFixed(1)} kg)`}
• *Total Schedule Tonnage:* ${bomList.length > 0 ? bomTotalTonnage.toFixed(2) : (pipeTotalWeightKg / 1000).toFixed(2)} Metric Tonnes

Please quote official market supply rate and dispatch schedule.`;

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
            <Box size={13} /> Complete Structural Steel &amp; Metal Calculator
          </span>
          <h2
            style={{
              fontSize: "clamp(1.25rem, 2.2vw, 1.7rem)",
              fontWeight: 800,
              margin: 0,
              fontFamily: "var(--font-heading)",
            }}
          >
            Universal Metal Weight &amp; Structural Sizing Workstation
          </h2>
          <p style={{ margin: "0.35rem 0 0", fontSize: "0.86rem", color: "#cbd5e1" }}>
            Precision engineering calculations for Pipes, Angles, I-Sections, Z-Purlins, Sheets/Plates, and Channels with real-time 3D CAD visualization.
          </p>
        </div>

        {/* Material Density Selector */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.7rem", color: "#94a3b8", textTransform: "uppercase", fontWeight: 700 }}>
              Metal Density
            </label>
            <select
              value={selectedMaterialId}
              onChange={(e) => setSelectedMaterialId(e.target.value)}
              style={{
                backgroundColor: "#1e293b",
                color: "#ffffff",
                border: "1px solid rgba(255,255,255,0.2)",
                padding: "0.45rem 0.75rem",
                borderRadius: "6px",
                fontSize: "0.82rem",
                fontWeight: 600,
              }}
            >
              {materialList.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.density} g/cm³)
                </option>
              ))}
            </select>
          </div>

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
            <Send size={13} /> Share Tonnage →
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
          { id: "pipe", label: "1. Pipe & Tube", icon: Ruler },
          { id: "angle", label: "2. MS Angle (L-Profile)", icon: Scale },
          { id: "ibeam", label: "3. I-Section (I-Beam)", icon: Box },
          { id: "zsection", label: "4. Z-Section (Z-Purlin)", icon: Layers },
          { id: "sheet", label: "5. Sheet & Plate", icon: FileText },
          { id: "channel", label: "6. Channel (ISMC)", icon: Layers },
          { id: "mep_suite", label: "7. Wrapping, Pumps & Panels", icon: Zap },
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
                padding: "0.95rem 1.35rem",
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

      {/* TAB 1: PIPE & TUBE */}
      {activeTab === "pipe" && (
        <div style={{ padding: "2rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "2rem" }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                <span style={{ fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", color: "var(--brand)" }}>
                  Pipe &amp; Hollow Section Sizing
                </span>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    type="button"
                    onClick={() => setPipeMode("preset")}
                    style={{
                      padding: "0.3rem 0.7rem",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      border: "1px solid var(--line)",
                      backgroundColor: pipeMode === "preset" ? "var(--brand)" : "#ffffff",
                      color: pipeMode === "preset" ? "#ffffff" : "var(--navy)",
                      cursor: "pointer",
                    }}
                  >
                    IS:1239 Presets
                  </button>
                  <button
                    type="button"
                    onClick={() => setPipeMode("custom")}
                    style={{
                      padding: "0.3rem 0.7rem",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      border: "1px solid var(--line)",
                      backgroundColor: pipeMode === "custom" ? "var(--brand)" : "#ffffff",
                      color: pipeMode === "custom" ? "#ffffff" : "var(--navy)",
                      cursor: "pointer",
                    }}
                  >
                    Custom OD &amp; Wall
                  </button>
                </div>
              </div>

              {pipeMode === "preset" ? (
                <div style={{ marginBottom: "1rem" }}>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                    Select Standard Nominal Bore (NB)
                  </label>
                  <select
                    value={pipePresetNb}
                    onChange={(e) => setPipePresetNb(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.65rem 0.85rem", borderRadius: "8px", border: "1px solid var(--line)", fontSize: "0.88rem", backgroundColor: "#ffffff" }}
                  >
                    {pipeScheduleData.map((p) => (
                      <option key={p.nbMm} value={p.nbMm}>
                        {p.nbMm} mm NB ({p.nbInches}) — OD: {p.odMm}mm, Wall: {p.thicknessMm}mm
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem", marginBottom: "1rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                      Outer Diameter (OD mm)
                    </label>
                    <input
                      type="number"
                      step={0.1}
                      value={customPipeOd}
                      onChange={(e) => setCustomPipeOd(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                      Wall Thickness (mm)
                    </label>
                    <input
                      type="number"
                      step={0.1}
                      value={customPipeThick}
                      onChange={(e) => setCustomPipeThick(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                    />
                  </div>
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem", marginBottom: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                    Pipe Length per Piece (Meters)
                  </label>
                  <input
                    type="number"
                    value={pipeLengthM}
                    onChange={(e) => setPipeLengthM(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                    Quantity (Nos)
                  </label>
                  <input
                    type="number"
                    value={pipeQty}
                    onChange={(e) => setPipeQty(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                  />
                </div>
              </div>

              {/* Real-Time Computed Outputs */}
              <div style={{ backgroundColor: "var(--surface-alt)", padding: "1.25rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <div>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Weight per Meter</span>
                    <strong style={{ fontSize: "1.2rem", color: "var(--navy)" }}>{pipeUnitWeightKgM.toFixed(2)} kg/m</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Total Steel Weight</span>
                    <strong style={{ fontSize: "1.25rem", color: "var(--brand)" }}>
                      {(pipeTotalWeightKg / 1000).toFixed(2)} MT ({pipeTotalWeightKg.toFixed(0)} kg)
                    </strong>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Surface Area (Wrapping/Paint)</span>
                    <strong style={{ fontSize: "1.05rem", color: "var(--navy)" }}>{pipeSurfaceAreaSqM.toFixed(1)} m²</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Water Volume</span>
                    <strong style={{ fontSize: "1.05rem", color: "#0284c7" }}>
                      {(pipeWaterLitreM * pipeLengthM * pipeQty).toFixed(0)} Litres
                    </strong>
                  </div>
                </div>

                <div style={{ marginTop: "1rem" }}>
                  <button
                    type="button"
                    onClick={() =>
                      addItemToBom(
                        "Pipe",
                        `${activePipeOd}mm OD × ${activePipeThick}mm (${pipeLengthM}m) ${activeMaterial.name}`,
                        pipeQty,
                        pipeUnitWeightKgM * pipeLengthM
                      )
                    }
                    style={{
                      width: "100%",
                      padding: "0.6rem",
                      backgroundColor: "var(--navy)",
                      color: "#ffffff",
                      borderRadius: "8px",
                      border: 0,
                      fontWeight: 700,
                      fontSize: "0.82rem",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "0.4rem",
                    }}
                  >
                    <Plus size={14} /> Add Pipe to Schedule / BOM
                  </button>
                </div>
              </div>
            </div>

            {/* 3D Visualizer */}
            <div>
              <Pipe3DVisualizer
                viewMode="pipe"
                materialName={activeMaterial.name}
                pipeData={{
                  nbMm: presetPipe.nbMm,
                  odMm: activePipeOd,
                  thicknessMm: activePipeThick,
                  lengthM: pipeLengthM,
                  hasWater: true,
                  coatingType: "red_paint",
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MS ANGLE (L-PROFILE) */}
      {activeTab === "angle" && (
        <div style={{ padding: "2rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "2rem" }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                <span style={{ fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", color: "var(--brand)" }}>
                  IS:808 / IS:2062 Angle Calculator
                </span>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    type="button"
                    onClick={() => {
                      setAngleType("equal");
                      setAngleLegB(angleLegA);
                    }}
                    style={{
                      padding: "0.3rem 0.7rem",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      border: "1px solid var(--line)",
                      backgroundColor: angleType === "equal" ? "var(--brand)" : "#ffffff",
                      color: angleType === "equal" ? "#ffffff" : "var(--navy)",
                      cursor: "pointer",
                    }}
                  >
                    Equal Angle
                  </button>
                  <button
                    type="button"
                    onClick={() => setAngleType("unequal")}
                    style={{
                      padding: "0.3rem 0.7rem",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      border: "1px solid var(--line)",
                      backgroundColor: angleType === "unequal" ? "var(--brand)" : "#ffffff",
                      color: angleType === "unequal" ? "#ffffff" : "var(--navy)",
                      cursor: "pointer",
                    }}
                  >
                    Unequal Angle
                  </button>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem", marginBottom: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                    Leg A (mm)
                  </label>
                  <input
                    type="number"
                    value={angleLegA}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setAngleLegA(v);
                      if (angleType === "equal") setAngleLegB(v);
                    }}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                    Leg B (mm)
                  </label>
                  <input
                    type="number"
                    disabled={angleType === "equal"}
                    value={angleLegB}
                    onChange={(e) => setAngleLegB(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)", backgroundColor: angleType === "equal" ? "#f1f5f9" : "#ffffff" }}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.85rem", marginBottom: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                    Thickness (mm)
                  </label>
                  <input
                    type="number"
                    step={0.5}
                    value={angleThick}
                    onChange={(e) => setAngleThick(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                    Length (m)
                  </label>
                  <input
                    type="number"
                    value={angleLengthM}
                    onChange={(e) => setAngleLengthM(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                    Quantity
                  </label>
                  <input
                    type="number"
                    value={angleQty}
                    onChange={(e) => setAngleQty(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                  />
                </div>
              </div>

              {/* Outputs */}
              <div style={{ backgroundColor: "var(--surface-alt)", padding: "1.25rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <div>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Weight per Meter</span>
                    <strong style={{ fontSize: "1.25rem", color: "var(--navy)" }}>{angleUnitWeightKgM.toFixed(2)} kg/m</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Total Steel Weight</span>
                    <strong style={{ fontSize: "1.25rem", color: "var(--brand)" }}>
                      {(angleTotalWeightKg / 1000).toFixed(2)} MT ({angleTotalWeightKg.toFixed(0)} kg)
                    </strong>
                  </div>
                </div>

                <div style={{ marginTop: "1rem" }}>
                  <button
                    type="button"
                    onClick={() =>
                      addItemToBom(
                        "Angle",
                        `ISA ${angleLegA}×${angleLegB}×${angleThick}mm (${angleLengthM}m) ${activeMaterial.name}`,
                        angleQty,
                        angleUnitWeightKgM * angleLengthM
                      )
                    }
                    style={{
                      width: "100%",
                      padding: "0.6rem",
                      backgroundColor: "var(--navy)",
                      color: "#ffffff",
                      borderRadius: "8px",
                      border: 0,
                      fontWeight: 700,
                      fontSize: "0.82rem",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "0.4rem",
                    }}
                  >
                    <Plus size={14} /> Add Angle to Schedule / BOM
                  </button>
                </div>
              </div>
            </div>

            {/* 3D Visualizer */}
            <div>
              <Pipe3DVisualizer
                viewMode="angle"
                materialName={activeMaterial.name}
                angleData={{
                  legAMm: angleLegA,
                  legBMm: angleLegB,
                  thicknessMm: angleThick,
                  lengthM: angleLengthM,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: I-SECTION (I-BEAM / ISMB) */}
      {activeTab === "ibeam" && (
        <div style={{ padding: "2rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "2rem" }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                <span style={{ fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", color: "var(--brand)" }}>
                  IS:808 Indian Standard Beams (ISMB)
                </span>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    type="button"
                    onClick={() => setIbeamMode("preset")}
                    style={{
                      padding: "0.3rem 0.7rem",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      border: "1px solid var(--line)",
                      backgroundColor: ibeamMode === "preset" ? "var(--brand)" : "#ffffff",
                      color: ibeamMode === "preset" ? "#ffffff" : "var(--navy)",
                      cursor: "pointer",
                    }}
                  >
                    Standard ISMB
                  </button>
                  <button
                    type="button"
                    onClick={() => setIbeamMode("custom")}
                    style={{
                      padding: "0.3rem 0.7rem",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      border: "1px solid var(--line)",
                      backgroundColor: ibeamMode === "custom" ? "var(--brand)" : "#ffffff",
                      color: ibeamMode === "custom" ? "#ffffff" : "var(--navy)",
                      cursor: "pointer",
                    }}
                  >
                    Custom I-Beam
                  </button>
                </div>
              </div>

              {ibeamMode === "preset" ? (
                <div style={{ marginBottom: "1rem" }}>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                    Select Standard Beam Profile
                  </label>
                  <select
                    value={selectedIbeamIdx}
                    onChange={(e) => setSelectedIbeamIdx(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.65rem 0.85rem", borderRadius: "8px", border: "1px solid var(--line)", fontSize: "0.88rem", backgroundColor: "#ffffff" }}
                  >
                    {standardIBeams.map((b, idx) => (
                      <option key={b.designation} value={idx}>
                        {b.designation} — {b.hMm}×{b.bMm}mm (tw: {b.twMm}mm, tf: {b.tfMm}mm) — {b.weightKgM} kg/m
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem", marginBottom: "1rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                      Height (H mm)
                    </label>
                    <input
                      type="number"
                      value={customIbeamH}
                      onChange={(e) => setCustomIbeamH(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                      Flange Width (B mm)
                    </label>
                    <input
                      type="number"
                      value={customIbeamB}
                      onChange={(e) => setCustomIbeamB(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                      Web Thick (tw mm)
                    </label>
                    <input
                      type="number"
                      step={0.1}
                      value={customIbeamTw}
                      onChange={(e) => setCustomIbeamTw(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                      Flange Thick (tf mm)
                    </label>
                    <input
                      type="number"
                      step={0.1}
                      value={customIbeamTf}
                      onChange={(e) => setCustomIbeamTf(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                    />
                  </div>
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem", marginBottom: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                    Length per Beam (Meters)
                  </label>
                  <input
                    type="number"
                    value={ibeamLengthM}
                    onChange={(e) => setIbeamLengthM(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                    Quantity (Nos)
                  </label>
                  <input
                    type="number"
                    value={ibeamQty}
                    onChange={(e) => setIbeamQty(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                  />
                </div>
              </div>

              {/* Outputs */}
              <div style={{ backgroundColor: "var(--surface-alt)", padding: "1.25rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <div>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Weight per Meter</span>
                    <strong style={{ fontSize: "1.25rem", color: "var(--navy)" }}>{ibeamUnitWeightKgM.toFixed(2)} kg/m</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Total Steel Weight</span>
                    <strong style={{ fontSize: "1.25rem", color: "var(--brand)" }}>
                      {(ibeamTotalWeightKg / 1000).toFixed(2)} MT ({ibeamTotalWeightKg.toFixed(0)} kg)
                    </strong>
                  </div>
                </div>

                <div style={{ marginTop: "1rem" }}>
                  <button
                    type="button"
                    onClick={() =>
                      addItemToBom(
                        "I-Beam",
                        `${presetIbeam?.designation || "I-Beam"} ${ibeamH}×${ibeamB}mm (${ibeamLengthM}m) ${activeMaterial.name}`,
                        ibeamQty,
                        ibeamUnitWeightKgM * ibeamLengthM
                      )
                    }
                    style={{
                      width: "100%",
                      padding: "0.6rem",
                      backgroundColor: "var(--navy)",
                      color: "#ffffff",
                      borderRadius: "8px",
                      border: 0,
                      fontWeight: 700,
                      fontSize: "0.82rem",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "0.4rem",
                    }}
                  >
                    <Plus size={14} /> Add I-Beam to Schedule / BOM
                  </button>
                </div>
              </div>
            </div>

            {/* 3D Visualizer */}
            <div>
              <Pipe3DVisualizer
                viewMode="ibeam"
                materialName={activeMaterial.name}
                ibeamData={{
                  heightMm: ibeamH,
                  flangeWidthMm: ibeamB,
                  webThickMm: ibeamTw,
                  flangeThickMm: ibeamTf,
                  lengthM: ibeamLengthM,
                  designation: presetIbeam?.designation,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Z-SECTION (Z-PURLIN) */}
      {activeTab === "zsection" && (
        <div style={{ padding: "2rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "2rem" }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                <span style={{ fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", color: "var(--brand)" }}>
                  Industrial PEB &amp; Roof Z-Purlin Sizing
                </span>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    type="button"
                    onClick={() => setZMode("preset")}
                    style={{
                      padding: "0.3rem 0.7rem",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      border: "1px solid var(--line)",
                      backgroundColor: zMode === "preset" ? "var(--brand)" : "#ffffff",
                      color: zMode === "preset" ? "#ffffff" : "var(--navy)",
                      cursor: "pointer",
                    }}
                  >
                    Standard Z-Purlin
                  </button>
                  <button
                    type="button"
                    onClick={() => setZMode("custom")}
                    style={{
                      padding: "0.3rem 0.7rem",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      border: "1px solid var(--line)",
                      backgroundColor: zMode === "custom" ? "var(--brand)" : "#ffffff",
                      color: zMode === "custom" ? "#ffffff" : "var(--navy)",
                      cursor: "pointer",
                    }}
                  >
                    Custom Z-Profile
                  </button>
                </div>
              </div>

              {zMode === "preset" ? (
                <div style={{ marginBottom: "1rem" }}>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                    Select Standard Z-Purlin
                  </label>
                  <select
                    value={selectedZIdx}
                    onChange={(e) => setSelectedZIdx(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.65rem 0.85rem", borderRadius: "8px", border: "1px solid var(--line)", fontSize: "0.88rem", backgroundColor: "#ffffff" }}
                  >
                    {standardZPurlins.map((zp, idx) => (
                      <option key={zp.designation} value={idx}>
                        {zp.designation} — {zp.weightKgM} kg/m
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem", marginBottom: "1rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                      Web Height (H mm)
                    </label>
                    <input
                      type="number"
                      value={customZH}
                      onChange={(e) => setCustomZH(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                      Top Flange (mm)
                    </label>
                    <input
                      type="number"
                      value={customZTop}
                      onChange={(e) => setCustomZTop(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                      Bottom Flange (mm)
                    </label>
                    <input
                      type="number"
                      value={customZBot}
                      onChange={(e) => setCustomZBot(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                      Lip C (mm) &amp; Thick (t mm)
                    </label>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <input
                        type="number"
                        placeholder="Lip"
                        value={customZLip}
                        onChange={(e) => setCustomZLip(Number(e.target.value))}
                        style={{ width: "50%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                      />
                      <input
                        type="number"
                        step={0.1}
                        placeholder="Thick"
                        value={customZT}
                        onChange={(e) => setCustomZT(Number(e.target.value))}
                        style={{ width: "50%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem", marginBottom: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                    Length per Purlin (Meters)
                  </label>
                  <input
                    type="number"
                    value={zLengthM}
                    onChange={(e) => setZLengthM(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                    Quantity (Nos)
                  </label>
                  <input
                    type="number"
                    value={zQty}
                    onChange={(e) => setZQty(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                  />
                </div>
              </div>

              {/* Outputs */}
              <div style={{ backgroundColor: "var(--surface-alt)", padding: "1.25rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <div>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Developed Width (Girth)</span>
                    <strong style={{ fontSize: "1.1rem", color: "var(--navy)" }}>{zGirthMm} mm</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Weight per Meter</span>
                    <strong style={{ fontSize: "1.25rem", color: "var(--navy)" }}>{zUnitWeightKgM.toFixed(2)} kg/m</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Total Steel Weight</span>
                    <strong style={{ fontSize: "1.25rem", color: "var(--brand)" }}>
                      {(zTotalWeightKg / 1000).toFixed(2)} MT ({zTotalWeightKg.toFixed(0)} kg)
                    </strong>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Total Linear Run</span>
                    <strong style={{ fontSize: "1.1rem", color: "var(--navy)" }}>{zLengthM * zQty} Meters</strong>
                  </div>
                </div>

                <div style={{ marginTop: "1rem" }}>
                  <button
                    type="button"
                    onClick={() =>
                      addItemToBom(
                        "Z-Purlin",
                        `${presetZ?.designation || "Z-Purlin"} (${zLengthM}m) ${activeMaterial.name}`,
                        zQty,
                        zUnitWeightKgM * zLengthM
                      )
                    }
                    style={{
                      width: "100%",
                      padding: "0.6rem",
                      backgroundColor: "var(--navy)",
                      color: "#ffffff",
                      borderRadius: "8px",
                      border: 0,
                      fontWeight: 700,
                      fontSize: "0.82rem",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "0.4rem",
                    }}
                  >
                    <Plus size={14} /> Add Z-Purlin to Schedule / BOM
                  </button>
                </div>
              </div>
            </div>

            {/* 3D Visualizer */}
            <div>
              <Pipe3DVisualizer
                viewMode="zsection"
                materialName={activeMaterial.name}
                zsectionData={{
                  heightMm: zH,
                  topFlangeMm: zTop,
                  bottomFlangeMm: zBot,
                  lipMm: zLip,
                  thicknessMm: zT,
                  lengthM: zLengthM,
                  designation: presetZ?.designation,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: SHEET & PLATE */}
      {activeTab === "sheet" && (
        <div style={{ padding: "2rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "2rem" }}>
            <div>
              <span style={{ fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", color: "var(--brand)", display: "block", marginBottom: "0.4rem" }}>
                Flat Sheet, Plate &amp; Checkered Floor Plate
              </span>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--navy)", margin: "0 0 1.25rem" }}>
                Sheet Dimensions &amp; Tonnage Calculator
              </h3>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem", marginBottom: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                    Sheet Length (mm)
                  </label>
                  <input
                    type="number"
                    value={sheetLengthMm}
                    onChange={(e) => setSheetLengthMm(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                    Sheet Width (mm)
                  </label>
                  <input
                    type="number"
                    value={sheetWidthMm}
                    onChange={(e) => setSheetWidthMm(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem", marginBottom: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                    Thickness (mm)
                  </label>
                  <input
                    type="number"
                    step={0.5}
                    value={sheetThickMm}
                    onChange={(e) => setSheetThickMm(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                    Quantity (Sheets)
                  </label>
                  <input
                    type="number"
                    value={sheetQty}
                    onChange={(e) => setSheetQty(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: "1.25rem" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.85rem", fontWeight: 600, color: "var(--navy)", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={isCheckered}
                    onChange={(e) => setIsCheckered(e.target.checked)}
                    style={{ accentColor: "var(--brand)", width: "16px", height: "16px" }}
                  />
                  Checkered / Chequered Diamond Floor Plate (+2.1 kg/m² pattern weight)
                </label>
              </div>

              {/* Outputs */}
              <div style={{ backgroundColor: "var(--surface-alt)", padding: "1.25rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <div>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Area per Sheet</span>
                    <strong style={{ fontSize: "1.1rem", color: "var(--navy)" }}>{sheetAreaSqM.toFixed(2)} m²</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Weight per Sheet</span>
                    <strong style={{ fontSize: "1.25rem", color: "var(--navy)" }}>{sheetUnitWeightKg.toFixed(2)} kg</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Total Weight ({sheetQty} Sheets)</span>
                    <strong style={{ fontSize: "1.25rem", color: "var(--brand)" }}>
                      {(sheetTotalWeightKg / 1000).toFixed(2)} MT ({sheetTotalWeightKg.toFixed(0)} kg)
                    </strong>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Total Coverage Area</span>
                    <strong style={{ fontSize: "1.1rem", color: "var(--navy)" }}>{(sheetAreaSqM * sheetQty).toFixed(1)} m²</strong>
                  </div>
                </div>

                <div style={{ marginTop: "1rem" }}>
                  <button
                    type="button"
                    onClick={() =>
                      addItemToBom(
                        "Sheet/Plate",
                        `${sheetLengthMm}×${sheetWidthMm}×${sheetThickMm}mm ${isCheckered ? "(Checkered)" : "(Plain)"} ${activeMaterial.name}`,
                        sheetQty,
                        sheetUnitWeightKg
                      )
                    }
                    style={{
                      width: "100%",
                      padding: "0.6rem",
                      backgroundColor: "var(--navy)",
                      color: "#ffffff",
                      borderRadius: "8px",
                      border: 0,
                      fontWeight: 700,
                      fontSize: "0.82rem",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "0.4rem",
                    }}
                  >
                    <Plus size={14} /> Add Sheet to Schedule / BOM
                  </button>
                </div>
              </div>
            </div>

            {/* 3D Visualizer */}
            <div>
              <Pipe3DVisualizer
                viewMode="sheet"
                materialName={activeMaterial.name}
                sheetData={{
                  lengthMm: sheetLengthMm,
                  widthMm: sheetWidthMm,
                  thicknessMm: sheetThickMm,
                  isCheckered,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: CHANNEL (ISMC) */}
      {activeTab === "channel" && (
        <div style={{ padding: "2rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "2rem" }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                <span style={{ fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", color: "var(--brand)" }}>
                  IS:808 Indian Standard Medium Channels (ISMC)
                </span>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    type="button"
                    onClick={() => setChannelMode("preset")}
                    style={{
                      padding: "0.3rem 0.7rem",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      border: "1px solid var(--line)",
                      backgroundColor: channelMode === "preset" ? "var(--brand)" : "#ffffff",
                      color: channelMode === "preset" ? "#ffffff" : "var(--navy)",
                      cursor: "pointer",
                    }}
                  >
                    Standard ISMC
                  </button>
                  <button
                    type="button"
                    onClick={() => setChannelMode("custom")}
                    style={{
                      padding: "0.3rem 0.7rem",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      border: "1px solid var(--line)",
                      backgroundColor: channelMode === "custom" ? "var(--brand)" : "#ffffff",
                      color: channelMode === "custom" ? "#ffffff" : "var(--navy)",
                      cursor: "pointer",
                    }}
                  >
                    Custom Channel
                  </button>
                </div>
              </div>

              {channelMode === "preset" ? (
                <div style={{ marginBottom: "1rem" }}>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                    Select Standard ISMC
                  </label>
                  <select
                    value={selectedChannelIdx}
                    onChange={(e) => setSelectedChannelIdx(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.65rem 0.85rem", borderRadius: "8px", border: "1px solid var(--line)", fontSize: "0.88rem", backgroundColor: "#ffffff" }}
                  >
                    {standardISMCList.map((c, idx) => (
                      <option key={c.designation} value={idx}>
                        {c.designation} — {c.webMm}×{c.flangeMm}mm — {c.weightKgM} kg/m
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem", marginBottom: "1rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                      Web Depth (mm)
                    </label>
                    <input
                      type="number"
                      value={customChanWeb}
                      onChange={(e) => setCustomChanWeb(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                      Flange Width (mm)
                    </label>
                    <input
                      type="number"
                      value={customChanFlange}
                      onChange={(e) => setCustomChanFlange(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                    />
                  </div>
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem", marginBottom: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                    Length per Channel (Meters)
                  </label>
                  <input
                    type="number"
                    value={channelLengthM}
                    onChange={(e) => setChannelLengthM(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.35rem" }}>
                    Quantity (Nos)
                  </label>
                  <input
                    type="number"
                    value={channelQty}
                    onChange={(e) => setChannelQty(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--line)" }}
                  />
                </div>
              </div>

              {/* Outputs */}
              <div style={{ backgroundColor: "var(--surface-alt)", padding: "1.25rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <div>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Weight per Meter</span>
                    <strong style={{ fontSize: "1.25rem", color: "var(--navy)" }}>{chanUnitWeightKgM.toFixed(2)} kg/m</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Total Steel Weight</span>
                    <strong style={{ fontSize: "1.25rem", color: "var(--brand)" }}>
                      {(chanTotalWeightKg / 1000).toFixed(2)} MT ({chanTotalWeightKg.toFixed(0)} kg)
                    </strong>
                  </div>
                </div>

                <div style={{ marginTop: "1rem" }}>
                  <button
                    type="button"
                    onClick={() =>
                      addItemToBom(
                        "Channel",
                        `${presetChan?.designation || "ISMC"} ${chanWeb}×${chanFlange}mm (${channelLengthM}m) ${activeMaterial.name}`,
                        channelQty,
                        chanUnitWeightKgM * channelLengthM
                      )
                    }
                    style={{
                      width: "100%",
                      padding: "0.6rem",
                      backgroundColor: "var(--navy)",
                      color: "#ffffff",
                      borderRadius: "8px",
                      border: 0,
                      fontWeight: 700,
                      fontSize: "0.82rem",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "0.4rem",
                    }}
                  >
                    <Plus size={14} /> Add Channel to Schedule / BOM
                  </button>
                </div>
              </div>
            </div>

            {/* 3D Visualizer */}
            <div>
              <Pipe3DVisualizer
                viewMode="channel"
                materialName={activeMaterial.name}
                channelData={{
                  webMm: chanWeb,
                  flangeMm: chanFlange,
                  webThickMm: chanTw,
                  flangeThickMm: chanTf,
                  lengthM: channelLengthM,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: MEP SUITE (WRAPPING, PUMPS, PANELS) */}
      {activeTab === "mep_suite" && (
        <div style={{ padding: "2rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "2rem" }}>
            <div>
              <span style={{ fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", color: "var(--brand)", display: "block", marginBottom: "0.4rem" }}>
                IS:10221 • IS:15301 • IS:13947
              </span>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--navy)", margin: "0 0 1.25rem" }}>
                Piping Wrapping, Pump Sizing &amp; Control Panel Engine
              </h3>

              <div style={{ display: "grid", gap: "1.25rem" }}>
                {/* Surface Protection */}
                <div style={{ padding: "1.25rem", backgroundColor: "var(--surface-alt)", borderRadius: "12px", border: "1px solid var(--line)" }}>
                  <h4 style={{ margin: "0 0 0.5rem", fontSize: "0.92rem", color: "var(--navy)" }}>
                    1. Anti-Corrosive Pipe Surface Wrapping (IS:10221)
                  </h4>
                  <p style={{ margin: "0 0 0.75rem", fontSize: "0.82rem", color: "var(--muted)" }}>
                    Underground 4mm polymeric asphalt / coal-tar tape wrapping with 15% spiral overlap.
                  </p>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", fontSize: "0.85rem" }}>
                    <div>
                      <span style={{ color: "var(--muted)", display: "block" }}>Surface Area (100m of 100mm NB)</span>
                      <strong style={{ fontSize: "1.1rem", color: "var(--navy)" }}>35.9 m²</strong>
                    </div>
                    <div>
                      <span style={{ color: "var(--muted)", display: "block" }}>10m² Tape Rolls Required</span>
                      <strong style={{ fontSize: "1.1rem", color: "var(--brand)" }}>5 Rolls</strong>
                    </div>
                  </div>
                </div>

                {/* Pump Sizing */}
                <div style={{ padding: "1.25rem", backgroundColor: "var(--surface-alt)", borderRadius: "12px", border: "1px solid var(--line)" }}>
                  <h4 style={{ margin: "0 0 0.5rem", fontSize: "0.92rem", color: "var(--navy)" }}>
                    2. Fire &amp; Plumbing Pump Header Velocities (IS:15301)
                  </h4>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", fontSize: "0.85rem" }}>
                    <div>
                      <span style={{ color: "var(--muted)", display: "block" }}>2280 LPM Suction (150mm NB)</span>
                      <strong style={{ fontSize: "1.1rem", color: "#10b981" }}>1.43 m/s (≤ 1.5 m/s ✓)</strong>
                    </div>
                    <div>
                      <span style={{ color: "var(--muted)", display: "block" }}>2280 LPM Delivery (100mm NB)</span>
                      <strong style={{ fontSize: "1.1rem", color: "#10b981" }}>2.34 m/s (≤ 2.5 m/s ✓)</strong>
                    </div>
                  </div>
                </div>

                {/* Control Panel */}
                <div style={{ padding: "1.25rem", backgroundColor: "var(--surface-alt)", borderRadius: "12px", border: "1px solid var(--line)" }}>
                  <h4 style={{ margin: "0 0 0.5rem", fontSize: "0.92rem", color: "var(--navy)" }}>
                    3. Motor Control Center &amp; Starter Switchgear (IS:13947)
                  </h4>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", fontSize: "0.85rem" }}>
                    <div>
                      <span style={{ color: "var(--muted)", display: "block" }}>55 kW (75 HP) Fire Pump FLA</span>
                      <strong style={{ fontSize: "1.1rem", color: "var(--brand)" }}>100 Amps</strong>
                    </div>
                    <div>
                      <span style={{ color: "var(--muted)", display: "block" }}>Incomer MCCB Rating</span>
                      <strong style={{ fontSize: "1.1rem", color: "var(--navy)" }}>160A (35 kA)</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 3D Visualizer */}
            <div>
              <Pipe3DVisualizer
                viewMode="pump"
                pumpData={{
                  flowLpm: 2280,
                  motorKw: 55,
                  suctionNb: 150,
                  deliveryNb: 100,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* BILL OF MATERIALS (BOM) & SCHEDULE CART SECTION */}
      {bomList.length > 0 && (
        <div style={{ padding: "1.75rem 2rem", backgroundColor: "#0f172a", color: "#ffffff", borderTop: "2px solid var(--brand)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", flexWrap: "wrap", gap: "0.75rem" }}>
            <div>
              <span style={{ fontSize: "0.72rem", color: "#38bdf8", textTransform: "uppercase", fontWeight: 700 }}>
                Consolidated Steel Schedule
              </span>
              <h3 style={{ margin: "0.2rem 0 0", fontSize: "1.2rem", fontWeight: 800, color: "#ffffff" }}>
                Bill of Materials (BOM) &amp; Total Tonnage Summary
              </h3>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <div style={{ textAlign: "right" }}>
                <span style={{ fontSize: "0.72rem", color: "#94a3b8", display: "block" }}>Grand Total Steel Weight</span>
                <strong style={{ fontSize: "1.4rem", color: "#fbbf24" }}>
                  {bomTotalTonnage.toFixed(2)} Metric Tonnes
                </strong>
              </div>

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
                  padding: "0.6rem 1.1rem",
                  borderRadius: "8px",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  textDecoration: "none",
                }}
              >
                <Send size={14} /> Send BOM to WhatsApp →
              </a>
            </div>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem", textAlign: "left" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.15)", color: "#94a3b8" }}>
                  <th style={{ padding: "0.65rem 0.75rem" }}>#</th>
                  <th style={{ padding: "0.65rem 0.75rem" }}>Category</th>
                  <th style={{ padding: "0.65rem 0.75rem" }}>Description</th>
                  <th style={{ padding: "0.65rem 0.75rem" }}>Qty</th>
                  <th style={{ padding: "0.65rem 0.75rem" }}>Unit Wt (kg)</th>
                  <th style={{ padding: "0.65rem 0.75rem" }}>Total Wt (kg)</th>
                  <th style={{ padding: "0.65rem 0.75rem", textAlign: "right" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {bomList.map((item, idx) => (
                  <tr key={item.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                    <td style={{ padding: "0.65rem 0.75rem", color: "#94a3b8" }}>{idx + 1}</td>
                    <td style={{ padding: "0.65rem 0.75rem", fontWeight: 700, color: "#38bdf8" }}>{item.category}</td>
                    <td style={{ padding: "0.65rem 0.75rem" }}>{item.description}</td>
                    <td style={{ padding: "0.65rem 0.75rem", fontWeight: 700 }}>{item.quantity}</td>
                    <td style={{ padding: "0.65rem 0.75rem" }}>{item.unitWeightKg.toFixed(1)}</td>
                    <td style={{ padding: "0.65rem 0.75rem", fontWeight: 700, color: "#fbbf24" }}>{item.totalWeightKg.toFixed(1)}</td>
                    <td style={{ padding: "0.65rem 0.75rem", textAlign: "right" }}>
                      <button
                        type="button"
                        onClick={() => removeBomItem(item.id)}
                        style={{ background: "transparent", border: 0, color: "#ef4444", cursor: "pointer", padding: "4px" }}
                        title="Remove item"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FOOTER DIRECTORY TABLE FOR IS:1239 */}
      <div style={{ padding: "1.5rem 2rem", borderTop: "1px solid var(--line)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem", flexWrap: "wrap", gap: "0.5rem" }}>
          <h4 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 800, color: "var(--navy)" }}>
            IS:1239 Heavy Class Steel Pipe Reference Table (15mm to 300mm NB)
          </h4>
          <input
            type="text"
            placeholder="Search diameter, inches or app..."
            value={pipeSearchQuery}
            onChange={(e) => setPipeSearchQuery(e.target.value)}
            style={{ padding: "0.45rem 0.8rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.82rem", minWidth: "220px" }}
          />
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem", textAlign: "left" }}>
            <thead>
              <tr style={{ backgroundColor: "var(--surface-alt)", borderBottom: "2px solid var(--line)", color: "var(--navy)" }}>
                <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>Nominal Size</th>
                <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>OD (mm)</th>
                <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>Wall (mm)</th>
                <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>Empty (kg/m)</th>
                <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>Water (L/m)</th>
                <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>Filled (kg/m)</th>
                <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>Max Hanger Span</th>
                <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>Application</th>
              </tr>
            </thead>
            <tbody>
              {filteredPipes.map((p) => (
                <tr key={p.nbMm} style={{ borderBottom: "1px solid var(--line)" }}>
                  <td style={{ padding: "0.65rem 0.85rem", fontWeight: 700, color: "var(--navy)" }}>
                    {p.nbMm} mm ({p.nbInches})
                  </td>
                  <td style={{ padding: "0.65rem 0.85rem" }}>{p.odMm} mm</td>
                  <td style={{ padding: "0.65rem 0.85rem" }}>{p.thicknessMm} mm</td>
                  <td style={{ padding: "0.65rem 0.85rem", fontWeight: 600 }}>{p.emptyKgM.toFixed(2)}</td>
                  <td style={{ padding: "0.65rem 0.85rem", color: "#0284c7" }}>{p.waterLitresM.toFixed(2)}</td>
                  <td style={{ padding: "0.65rem 0.85rem", fontWeight: 700, color: "var(--navy)" }}>{p.filledKgM.toFixed(2)}</td>
                  <td style={{ padding: "0.65rem 0.85rem" }}>Every {p.hangerSpacingM} m</td>
                  <td style={{ padding: "0.65rem 0.85rem", color: "var(--muted)", fontSize: "0.78rem" }}>{p.standardApp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
