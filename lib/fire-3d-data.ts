export type BuildingTypeId =
  | "commercial-highrise"
  | "hospital"
  | "industrial-warehouse"
  | "shopping-mall"
  | "custom-site";

export type EquipmentCategory =
  | "pump"
  | "tank"
  | "hydrant"
  | "sprinkler"
  | "alarm"
  | "suppression"
  | "extinguisher"
  | "architecture";

export type EquipmentKind =
  | "ugt-tank"
  | "oht-tank"
  | "pump-electric"
  | "pump-jockey"
  | "pump-diesel"
  | "pump-booster"
  | "pump-panel"
  | "landing-valve"
  | "yard-hydrant"
  | "fb-inlet"
  | "butterfly-valve"
  | "alarm-valve"
  | "sprinkler-pendent"
  | "sprinkler-upright"
  | "flow-switch"
  | "facp"
  | "annunciation-panel"
  | "smoke-detector"
  | "heat-detector"
  | "mcp"
  | "hooter-strobe"
  | "beam-detector"
  | "fm200-bank"
  | "novec1230-bank"
  | "co2-bank"
  | "gas-nozzle"
  | "gas-release-panel"
  | "vesda-detector"
  | "extinguisher-stand"
  | "fire-door"
  | "hose-door"
  | "pressurization-fan"
  | "fire-curtain"
  | "water-curtain"
  | "jet-fan"
  | "fire-damper"
  | "pa-speaker"
  | "orifice-plate"
  | "transformer-hvws"
  | "curtain-nozzle"
  | "deluge-valve"
  | "foam-tank"
  | "foam-monitor"
  | "kitchen-hood-suppression"
  | "exit-sign"
  | "y-strainer"
  | "custom-glb";

export type SimulationMode =
  | "standby"
  | "jockey-test"
  | "fire-electric"
  | "fire-diesel"
  | "gas-suppression";

export type PipeSystemType =
  | "hydrant"
  | "sprinkler"
  | "suction"
  | "fm200"
  | "alarm-loop";

export interface SimNode3D {
  id: string;
  label: string;
  category: EquipmentCategory;
  kind?: EquipmentKind;
  customModelKey?: string;
  floor: number; // -1 = basement/yard, 0 = ground, 1..N = upper floors, 99 = terrace
  x: number;
  y: number;
  z: number;
  rotationY?: number;
  spec: string;
  codeRef: string;
}

export interface PipeSegment3D {
  id: string;
  label: string;
  system: PipeSystemType;
  from: [number, number, number];
  to: [number, number, number];
  diaMm: number;
}

export interface BuildingZone3D {
  id: string;
  label: string;
  floor: number;
  x: number;
  z: number;
  width: number;
  depth: number;
  color: string;
  kind: "pump-room" | "server-room" | "staircase" | "electrical-room" | "partition";
}

export interface BuildingPreset {
  id: BuildingTypeId;
  name: string;
  nbcGroup: string;
  subtitle: string;
  floors: number; // above ground (excluding basement & terrace)
  floorHeight: number;
  width: number;
  depth: number;
  ugtLitres: number;
  ohtLitres: number;
  mainPumpSpec: string;
  jockeyPumpSpec: string;
  dieselPumpSpec: string;
  nodes: SimNode3D[];
  pipes: PipeSegment3D[];
  zones: BuildingZone3D[];
}

export interface EquipmentCatalogItem {
  kind: EquipmentKind;
  label: string;
  shortLabel: string;
  category: EquipmentCategory;
  mountType: "floor" | "ceiling" | "wall";
  defaultSpec: string;
  codeRef: string;
  unitLabel: string;
}

export const EQUIPMENT_CATALOG: EquipmentCatalogItem[] = [
  {
    kind: "pump-electric",
    label: "Main Electric Fire Pump",
    shortLabel: "Electric Pump",
    category: "pump",
    mountType: "floor",
    defaultSpec: "2280 LPM @ 70m Head Centrifugal Horizontal Split-Case + Star-Delta Panel",
    codeRef: "IS 12469 / NBC Part-IV",
    unitLabel: "Set",
  },
  {
    kind: "pump-jockey",
    label: "Jockey Pressure Pump",
    shortLabel: "Jockey Pump",
    category: "pump",
    mountType: "floor",
    defaultSpec: "180 LPM @ 70m Head Vertical Multistage Pressure Maintenance Pump",
    codeRef: "NBC 2016 Part-IV",
    unitLabel: "Set",
  },
  {
    kind: "pump-diesel",
    label: "Diesel Standby Fire Pump",
    shortLabel: "Diesel Pump",
    category: "pump",
    mountType: "floor",
    defaultSpec: "2280 LPM @ 70m Head Dual-Battery Auto-Start Engine + Day Fuel Tank",
    codeRef: "IS 12469 / NFPA 20",
    unitLabel: "Set",
  },
  {
    kind: "pump-panel",
    label: "Fire Pump Control Panel & Air Vessel",
    shortLabel: "Pump Panel",
    category: "pump",
    mountType: "floor",
    defaultSpec: "IP54 Main Fire Pump MCC Panel + Pressure Switches + 300L Air Vessel",
    codeRef: "IS 8623 / NBC Part-IV",
    unitLabel: "Set",
  },
  {
    kind: "ugt-tank",
    label: "Underground Fire Tank (UGT)",
    shortLabel: "UGT Tank",
    category: "tank",
    mountType: "floor",
    defaultSpec: "1,50,000 L RCC Static Fire Reserve Tank with Vortex Inhibitor",
    codeRef: "NBC 2016 Part-IV Table 7",
    unitLabel: "Nos",
  },
  {
    kind: "oht-tank",
    label: "Terrace Overhead Fire Tank (OHT)",
    shortLabel: "OHT Tank",
    category: "tank",
    mountType: "floor",
    defaultSpec: "20,000 L Terrace Fire Reserve Tank + Level Indicator",
    codeRef: "NBC 2016 Part-IV",
    unitLabel: "Nos",
  },
  {
    kind: "pump-booster",
    label: "Terrace Fire Booster Pump",
    shortLabel: "Booster Pump",
    category: "pump",
    mountType: "floor",
    defaultSpec: "900 LPM / 3.5 kg/cm² Terrace Booster Pump with Flow Switch",
    codeRef: "NBC 2016 Part-IV",
    unitLabel: "Set",
  },
  {
    kind: "landing-valve",
    label: "Landing Valve & Hose Reel Cabinet",
    shortLabel: "Landing Valve",
    category: "hydrant",
    mountType: "floor",
    defaultSpec: "63mm Gunmetal Single/Double Landing Valve + 30m Hose Reel + FHC Box",
    codeRef: "IS 5290 / IS 884",
    unitLabel: "Set",
  },
  {
    kind: "yard-hydrant",
    label: "External Yard Hydrant Pillar",
    shortLabel: "Yard Hydrant",
    category: "hydrant",
    mountType: "floor",
    defaultSpec: "80mm Standpost Yard Hydrant + Twin 63mm Hose Cabinet",
    codeRef: "IS 5290 / IS 908",
    unitLabel: "Set",
  },
  {
    kind: "fb-inlet",
    label: "Fire Brigade 4-Way Inlet",
    shortLabel: "4-Way Inlet",
    category: "hydrant",
    mountType: "floor",
    defaultSpec: "150mm 4-Way Collecting Head Breeching Inlet + NRV",
    codeRef: "IS 904 / NBC Part-IV",
    unitLabel: "Nos",
  },
  {
    kind: "butterfly-valve",
    label: "Isolation Butterfly Valve",
    shortLabel: "Butterfly Valve",
    category: "hydrant",
    mountType: "floor",
    defaultSpec: "PN16 Wafer/Flanged Butterfly Valve with Gear Handwheel & Tamper Switch",
    codeRef: "IS 13095",
    unitLabel: "Nos",
  },
  {
    kind: "alarm-valve",
    label: "Wet Alarm Control Valve Assembly",
    shortLabel: "Alarm Valve",
    category: "sprinkler",
    mountType: "floor",
    defaultSpec: "100mm/150mm Wet Alarm Valve + Retard Chamber + Water Motor Gong",
    codeRef: "IS 15105 / UL Listed",
    unitLabel: "Set",
  },
  {
    kind: "sprinkler-pendent",
    label: "Pendent Sprinkler (68°C Red Bulb)",
    shortLabel: "Sprinkler",
    category: "sprinkler",
    mountType: "ceiling",
    defaultSpec: "UL/FM 15mm Brass Pendent Sprinkler (68°C Red Glass Bulb, K-80)",
    codeRef: "IS 15105 / NFPA 13",
    unitLabel: "Nos",
  },
  {
    kind: "sprinkler-upright",
    label: "High-Bay Upright Sprinkler",
    shortLabel: "Upright Spr.",
    category: "sprinkler",
    mountType: "ceiling",
    defaultSpec: "UL/FM 15mm Brass Upright Sprinkler (79°C/93°C, K-115)",
    codeRef: "IS 15105 / NFPA 13",
    unitLabel: "Nos",
  },
  {
    kind: "flow-switch",
    label: "Zone Flow Switch & Test Valve",
    shortLabel: "Flow Switch",
    category: "sprinkler",
    mountType: "ceiling",
    defaultSpec: "Vane-Type Zone Water Flow Detector + 25mm Inspector Test & Drain",
    codeRef: "IS 15105 / NFPA 13",
    unitLabel: "Set",
  },
  {
    kind: "facp",
    label: "Addressable FACP Panel",
    shortLabel: "FACP Panel",
    category: "alarm",
    mountType: "wall",
    defaultSpec: "2-Loop Addressable Fire Alarm Control Panel + 24V Battery + Mimic",
    codeRef: "IS 2189 / EN 54",
    unitLabel: "Nos",
  },
  {
    kind: "annunciation-panel",
    label: "Repeater / Annunciation Panel",
    shortLabel: "Annunciation",
    category: "alarm",
    mountType: "wall",
    defaultSpec: "Guard Room LCD Annunciation Repeater Panel + Zone Fault & Pump Status",
    codeRef: "IS 2189 / NBC Part-IV",
    unitLabel: "Nos",
  },
  {
    kind: "smoke-detector",
    label: "Optical Smoke Detector",
    shortLabel: "Smoke Det.",
    category: "alarm",
    mountType: "ceiling",
    defaultSpec: "Addressable Photoelectric Smoke Detector on FRLS 2C×1.5 sq.mm Loop",
    codeRef: "IS 2189 / EN 54-7",
    unitLabel: "Nos",
  },
  {
    kind: "heat-detector",
    label: "ROR / Fixed Heat Detector",
    shortLabel: "Heat Det.",
    category: "alarm",
    mountType: "ceiling",
    defaultSpec: "Addressable Rate-of-Rise + 57°C Fixed Temp Heat Detector",
    codeRef: "IS 2189 / EN 54-5",
    unitLabel: "Nos",
  },
  {
    kind: "beam-detector",
    label: "Reflective Beam Smoke Detector",
    shortLabel: "Beam Det.",
    category: "alarm",
    mountType: "wall",
    defaultSpec: "Long-Range Optical Beam Smoke Detector (10–100m High-Bay)",
    codeRef: "IS 2189 / EN 54-12",
    unitLabel: "Set",
  },
  {
    kind: "mcp",
    label: "Manual Call Point (MCP)",
    shortLabel: "MCP",
    category: "alarm",
    mountType: "wall",
    defaultSpec: "Addressable Red Break-Glass Manual Call Point with Isolator",
    codeRef: "IS 2189 / EN 54-11",
    unitLabel: "Nos",
  },
  {
    kind: "hooter-strobe",
    label: "Hooter-cum-Strobe Sounder",
    shortLabel: "Hooter",
    category: "alarm",
    mountType: "wall",
    defaultSpec: "24V DC 95dB Electronic Sounder with High-Intensity Red Strobe",
    codeRef: "IS 2189 / EN 54-3",
    unitLabel: "Nos",
  },
  {
    kind: "fm200-bank",
    label: "FM-200 / HFC-227ea Cylinder Bank",
    shortLabel: "FM-200 Bank",
    category: "suppression",
    mountType: "floor",
    defaultSpec: "Clean Agent Seamless Cylinder Bank (25/42 bar) + Solenoid Actuator + PRD Vent",
    codeRef: "NFPA 2001 / ISO 14520",
    unitLabel: "Bank",
  },
  {
    kind: "novec1230-bank",
    label: "Novec 1230 (FK-5-1-12) Cylinder Bank",
    shortLabel: "Novec 1230",
    category: "suppression",
    mountType: "floor",
    defaultSpec: "FK-5-1-12 Clean Agent Cylinder Bank (25 bar N2) + Manifold + Pressure Switch",
    codeRef: "NFPA 2001 / UL / FM",
    unitLabel: "Bank",
  },
  {
    kind: "co2-bank",
    label: "CO2 High-Pressure Total Flooding Bank",
    shortLabel: "CO2 Bank",
    category: "suppression",
    mountType: "floor",
    defaultSpec: "45 kg High-Pressure CO2 Seamless Cylinders + Master Selector Valve + Manifold",
    codeRef: "NFPA 12 / IS 6382",
    unitLabel: "Bank",
  },
  {
    kind: "gas-nozzle",
    label: "Clean Agent 360° Discharge Nozzle",
    shortLabel: "Gas Nozzle",
    category: "suppression",
    mountType: "ceiling",
    defaultSpec: "360° Brass/SS Orifice Nozzle for 10-Second Uniform Total Flooding",
    codeRef: "NFPA 2001 Sec. 5.3",
    unitLabel: "Nos",
  },
  {
    kind: "gas-release-panel",
    label: "Gas Agent Releasing Panel + Abort/Manual",
    shortLabel: "Release Panel",
    category: "suppression",
    mountType: "wall",
    defaultSpec: "Cross-Zoned Agent Releasing FACP + 30s Pre-Discharge Timer + Abort Switch",
    codeRef: "NFPA 2001 / NFPA 72",
    unitLabel: "Set",
  },
  {
    kind: "vesda-detector",
    label: "VESDA Aspirating Smoke Detector",
    shortLabel: "VESDA ASD",
    category: "alarm",
    mountType: "wall",
    defaultSpec: "Laser-Based Early Warning Aspirating Smoke Detection + Sampling Pipe",
    codeRef: "NFPA 76 / EN 54-20",
    unitLabel: "Nos",
  },
  {
    kind: "extinguisher-stand",
    label: "ABC 6kg & CO2 4.5kg Extinguishers",
    shortLabel: "Extinguisher",
    category: "extinguisher",
    mountType: "floor",
    defaultSpec: "IS:15683 ABC Stored Pressure 6 kg + CO2 4.5 kg Twin Stand",
    codeRef: "IS 15683 / IS 2190",
    unitLabel: "Set",
  },
  {
    kind: "fire-door",
    label: "120-Min Fire Rated Door",
    shortLabel: "Fire Door",
    category: "architecture",
    mountType: "floor",
    defaultSpec: "2-Hour Fire Rated Galvanized Steel Door + Panic Bar + Vision Glass",
    codeRef: "IS 3614 / NBC Part-IV",
    unitLabel: "Nos",
  },
  {
    kind: "hose-door",
    label: "Fire Hose Shaft Double Door",
    shortLabel: "Hose Door",
    category: "hydrant",
    mountType: "floor",
    defaultSpec: "Double-Leaf MS Fire Hose Shaft Door + Wired Vision Glass + Handle",
    codeRef: "NBC 2016 Part-IV / IS 3614",
    unitLabel: "Nos",
  },
  {
    kind: "pressurization-fan",
    label: "Staircase Pressurization Fan",
    shortLabel: "Press. Fan",
    category: "architecture",
    mountType: "floor",
    defaultSpec: "Axial Flow Staircase Pressurization Fan (50 Pa Differential)",
    codeRef: "NBC 2016 Part-IV",
    unitLabel: "Set",
  },
  {
    kind: "fire-curtain",
    label: "Automatic Roller Fire / Smoke Curtain",
    shortLabel: "Fire Curtain",
    category: "architecture",
    mountType: "ceiling",
    defaultSpec: "120-Min Gravity Failsafe Automatic Roller Fire & Smoke Curtain",
    codeRef: "NBC Part-IV / EN 1634-1",
    unitLabel: "Set",
  },
  {
    kind: "water-curtain",
    label: "Deluge Water Curtain / Drencher",
    shortLabel: "Water Curtain",
    category: "sprinkler",
    mountType: "ceiling",
    defaultSpec: "Open Drencher Nozzle Header + Deluge Valve (37 LPM/m)",
    codeRef: "IS 15105 / NBC Part-IV",
    unitLabel: "Set",
  },
  {
    kind: "jet-fan",
    label: "Basement Smoke Exhaust / Jet Fan",
    shortLabel: "Jet Fan",
    category: "architecture",
    mountType: "ceiling",
    defaultSpec: "250°C 2-Hr Rated Impulse Jet Fan (6 ACH / 12 ACH Smoke Exhaust)",
    codeRef: "NBC Part-IV Cl. 3.4.6",
    unitLabel: "Nos",
  },
  {
    kind: "fire-damper",
    label: "Motorized Fire & Smoke Damper",
    shortLabel: "Fire Damper",
    category: "architecture",
    mountType: "ceiling",
    defaultSpec: "120-Min BMS-Controlled Motorized Fire/Smoke Damper + End Switch",
    codeRef: "NBC Part-IV / UL 555",
    unitLabel: "Nos",
  },
  {
    kind: "pa-speaker",
    label: "PA / Voice Evacuation Speaker",
    shortLabel: "PA Speaker",
    category: "alarm",
    mountType: "wall",
    defaultSpec: "6W/100V Line Fire-Rated Voice Evacuation Ceiling/Wall Speaker",
    codeRef: "IS 2189 / EN 54-24",
    unitLabel: "Nos",
  },
  {
    kind: "orifice-plate",
    label: "Pressure Reducing Orifice Plate / PRV",
    shortLabel: "PRV / Orifice",
    category: "hydrant",
    mountType: "floor",
    defaultSpec: "SS304 Pressure-Reducing Orifice Plate / PRV (Cap ≤ 7.0 kg/cm²)",
    codeRef: "IS 3844 / NBC Part-IV",
    unitLabel: "Nos",
  },
  {
    kind: "transformer-hvws",
    label: "Transformer Yard + HVWS Deluge",
    shortLabel: "Transf. HVWS",
    category: "suppression",
    mountType: "floor",
    defaultSpec: "Outdoor/Indoor Oil Transformer + Baffled Soak Pit + IS 15325 HVWS Ring",
    codeRef: "IS 15325 / CEA Regs",
    unitLabel: "Set",
  },
  {
    kind: "curtain-nozzle",
    label: "Water Curtain Drencher Nozzle",
    shortLabel: "Curtain Nozzle",
    category: "sprinkler",
    mountType: "ceiling",
    defaultSpec: "Open Flat-Fan Brass Water Curtain / Drencher Nozzle (K-57, 180° Spray)",
    codeRef: "NBC Part-IV / IS 15325",
    unitLabel: "Nos",
  },
  {
    kind: "deluge-valve",
    label: "Deluge Valve Assembly (HVWS / Curtain)",
    shortLabel: "Deluge Valve",
    category: "suppression",
    mountType: "floor",
    defaultSpec: "150mm Diaphragm Deluge Valve + Solenoid Actuator + Pilot Trim",
    codeRef: "IS 15325 / NFPA 15",
    unitLabel: "Set",
  },
  {
    kind: "foam-tank",
    label: "AFFF Foam Bladder Tank & Proportioner",
    shortLabel: "Foam Tank",
    category: "suppression",
    mountType: "floor",
    defaultSpec: "1000L AFFF 3% Foam Bladder Tank + Inline Ratio Proportioner",
    codeRef: "IS 12835 / NFPA 11",
    unitLabel: "Set",
  },
  {
    kind: "foam-monitor",
    label: "Fire & Foam Ground Monitor Cannon",
    shortLabel: "Foam Monitor",
    category: "hydrant",
    mountType: "floor",
    defaultSpec: "2400 LPM Oscillating Water/Foam Monitor with Jet/Fog Nozzle",
    codeRef: "IS 8442 / NFPA 11",
    unitLabel: "Nos",
  },
  {
    kind: "kitchen-hood-suppression",
    label: "Kitchen Hood Wet Chemical Suppression",
    shortLabel: "Kitchen Hood",
    category: "suppression",
    mountType: "wall",
    defaultSpec: "UL 300 Wet Chemical Cylinder + Fusible Link Manifold + Hood Nozzles",
    codeRef: "NFPA 17A / UL 300",
    unitLabel: "Set",
  },
  {
    kind: "exit-sign",
    label: "Illuminated Fire Exit & Emergency Light",
    shortLabel: "Exit Sign",
    category: "alarm",
    mountType: "wall",
    defaultSpec: "3-Hr Battery-Backed LED Photoluminescent Exit Sign + Twin Floods",
    codeRef: "NBC Part-IV Cl. 4.10",
    unitLabel: "Nos",
  },
  {
    kind: "y-strainer",
    label: "Y-Strainer (Suction / Deluge Line)",
    shortLabel: "Y-Strainer",
    category: "hydrant",
    mountType: "floor",
    defaultSpec: "150mm Flanged Cast-Iron / SS304 Mesh Y-Strainer with Blowdown Plug (PN16)",
    codeRef: "IS 15325 / IS 3844 / NFPA 20",
    unitLabel: "Nos",
  },
];

function buildPresetNodesAndPipes(
  floors: number,
  floorHeight: number,
  width: number,
  depth: number,
  includeGasSuppression: boolean,
  includeYardHydrants: boolean,
  isHighBay = false
): { nodes: SimNode3D[]; pipes: PipeSegment3D[]; zones: BuildingZone3D[] } {
  const nodes: SimNode3D[] = [];
  const pipes: PipeSegment3D[] = [];
  const zones: BuildingZone3D[] = [];

  const halfW = width / 2;
  const halfD = depth / 2;
  const riserX = -halfW + 18;
  const riserZ = -halfD + 16;
  const sprRiserX = -halfW + 30;
  const sprRiserZ = -halfD + 16;
  const baseY = -floorHeight;
  const topY = floors * floorHeight;

  // Architectural Zones (Basement Pump House + Multi-Zone Basement Parking, Guard Room, Staircase)
  zones.push(
    {
      id: "zone-pump-room",
      label: "Basement 1 — Fire Pump House",
      floor: -1,
      x: 0,
      z: halfD - 22,
      width: width - 20,
      depth: 38,
      color: "#1e293b",
      kind: "pump-room",
    },
    {
      id: "zone-basement-park-a",
      label: "Basement 1 — Parking Zone A",
      floor: -1,
      x: -halfW * 0.42,
      z: -16,
      width: width * 0.38,
      depth: depth * 0.42,
      color: "#334155",
      kind: "partition",
    },
    {
      id: "zone-basement-park-b",
      label: "Basement 1 — Parking Zone B",
      floor: -1,
      x: halfW * 0.42,
      z: -16,
      width: width * 0.38,
      depth: depth * 0.42,
      color: "#334155",
      kind: "partition",
    },
    {
      id: "zone-guard-room",
      label: "Guard & Maintenance Control Room",
      floor: 0,
      x: halfW - 18,
      z: halfD - 14,
      width: 28,
      depth: 22,
      color: "#334155",
      kind: "electrical-room",
    },
    {
      id: "zone-staircase",
      label: "Fire Escape Staircase Core",
      floor: 0,
      x: riserX + 2,
      z: riserZ + 2,
      width: 26,
      depth: 24,
      color: "#475569",
      kind: "staircase",
    }
  );

  if (includeGasSuppression) {
    zones.push({
      id: "zone-server-room",
      label: "Server / Electrical Panel Room",
      floor: 0,
      x: halfW - 24,
      z: -halfD + 20,
      width: 34,
      depth: 28,
      color: "#0f766e",
      kind: "server-room",
    });
  }

  // Basement / Ground Pump Room Equipment
  nodes.push(
    {
      id: "ugt-1",
      label: "Underground Fire Tank (UGT)",
      category: "tank",
      kind: "ugt-tank",
      floor: -1,
      x: -halfW + 26,
      y: baseY,
      z: halfD - 22,
      spec: "RCC Static Fire Reserve Tank with Vortex Inhibitor & Level Sensor",
      codeRef: "NBC 2016 Part-IV Table 7",
    },
    {
      id: "pump-main",
      label: "Main Electric Fire Pump",
      category: "pump",
      kind: "pump-electric",
      floor: -1,
      x: -18,
      y: baseY,
      z: halfD - 22,
      spec: "Centrifugal Horizontal Split-Case / End-Suction, Star-Delta Panel",
      codeRef: "IS 12469 / NBC Part-IV",
    },
    {
      id: "pump-jockey",
      label: "Jockey Pump (Auto Pressure)",
      category: "pump",
      kind: "pump-jockey",
      floor: -1,
      x: 2,
      y: baseY,
      z: halfD - 22,
      spec: "Vertical Multistage Pressure Maintenance Pump (Cut-in 6.5 kg/cm²)",
      codeRef: "NBC 2016 Part-IV",
    },
    {
      id: "pump-diesel",
      label: "Diesel Standby Fire Pump",
      category: "pump",
      kind: "pump-diesel",
      floor: -1,
      x: 24,
      y: baseY,
      z: halfD - 22,
      spec: "12V/24V Dual Battery Auto-Start Engine Pump + Day Fuel Tank",
      codeRef: "IS 12469 / NFPA 20",
    },
    {
      id: "pump-panel",
      label: "Fire Pump MCC Panel & Air Vessel",
      category: "pump",
      kind: "pump-panel",
      floor: -1,
      x: 48,
      y: baseY,
      z: halfD - 22,
      spec: "Auto-Mains Failure MCC Panel + Pressure Switches + Air Cushion Vessel",
      codeRef: "IS 8623 / NBC Part-IV",
    },
    {
      id: "alarm-valve-1",
      label: "Wet Alarm Control Valve",
      category: "sprinkler",
      kind: "alarm-valve",
      floor: -1,
      x: sprRiserX,
      y: baseY,
      z: sprRiserZ + 8,
      spec: "100mm Wet Alarm Valve + Retard Chamber + Water Motor Gong",
      codeRef: "IS 15105 / UL Listed",
    },
    {
      id: "facp-main",
      label: "Addressable FACP Panel",
      category: "alarm",
      kind: "facp",
      floor: 0,
      x: halfW - 14,
      y: 0,
      z: halfD - 10,
      spec: "2-Loop Addressable Fire Alarm Control Panel + Battery Backup + Repeater",
      codeRef: "IS 2189 / EN 54",
    },
    {
      id: "annunc-guard",
      label: "Guard Room Annunciation Panel",
      category: "alarm",
      kind: "annunciation-panel",
      floor: 0,
      x: halfW - 24,
      y: 0,
      z: halfD - 8,
      spec: "Guard / Maintenance Room Repeater Annunciation Panel (Zone + Pump + Valve Tamper)",
      codeRef: "IS 2189 / NBC Part-IV",
    }
  );

  if (includeGasSuppression) {
    nodes.push({
      id: "gas-bank",
      label: "FM-200 / Novec 1230 Bank",
      category: "suppression",
      kind: "fm200-bank",
      floor: 0,
      x: halfW - 22,
      y: 0,
      z: -halfD + 18,
      spec: "Clean Agent Cylinder Bank + Solenoid Actuator + Discharge Nozzles (Server/Panel Room)",
      codeRef: "NFPA 2001 / ISO 14520",
    });
    pipes.push({
      id: "fm200-manifold-pipe",
      label: "FM-200 High-Pressure Discharge Pipe (40mm Sch 80)",
      system: "fm200",
      from: [halfW - 22, 16, -halfD + 18],
      to: [halfW - 22, floorHeight - 4, -halfD + 20],
      diaMm: 40,
    });
  }

  if (includeYardHydrants) {
    // Route external 150mm MS yard ring main along inside face of compound boundary walls
    // (matching createSiteEnvironment plot dimensions, clearing the 6m fire-tender driveway)
    const plotW = Math.max(540, width + 260);
    const plotD = Math.max(420, depth + 240);
    const wallOffset = 8;
    const rxW = -(plotW / 2) + wallOffset;
    const rxE = plotW / 2 - wallOffset;
    const rzN = -(plotD / 2) + wallOffset;
    const rzS = plotD / 2 - wallOffset;
    const pipeY = 3;
    const trenchY = -1.2;
    const gateClear = 18;

    nodes.push(
      {
        id: "yard-hyd-nw",
        label: "Corner Yard Hydrant (NW Wall)",
        category: "hydrant",
        kind: "yard-hydrant",
        floor: 0,
        x: rxW + 3,
        y: 0,
        z: rzN + 14,
        rotationY: Math.PI / 2,
        spec: "63 mm Instantaneous Standpost Hydrant + Twin RRL Hose Cabinet (NW Corner)",
        codeRef: "IS 5290 / IS 908 / IS 13039",
      },
      {
        id: "yard-hyd-ne",
        label: "Corner Yard Hydrant (NE Wall)",
        category: "hydrant",
        kind: "yard-hydrant",
        floor: 0,
        x: rxE - 3,
        y: 0,
        z: rzN + 14,
        rotationY: -Math.PI / 2,
        spec: "63 mm Instantaneous Standpost Hydrant + Twin RRL Hose Cabinet (NE Corner)",
        codeRef: "IS 5290 / IS 908 / IS 13039",
      },
      {
        id: "yard-hyd-sw",
        label: "Corner Yard Hydrant (SW Wall)",
        category: "hydrant",
        kind: "yard-hydrant",
        floor: 0,
        x: rxW + 3,
        y: 0,
        z: rzS - 14,
        rotationY: Math.PI / 2,
        spec: "63 mm Instantaneous Standpost Hydrant + Twin RRL Hose Cabinet (SW Corner)",
        codeRef: "IS 5290 / IS 908 / IS 13039",
      },
      {
        id: "yard-hyd-se",
        label: "Corner Yard Hydrant (SE Wall)",
        category: "hydrant",
        kind: "yard-hydrant",
        floor: 0,
        x: rxE - 3,
        y: 0,
        z: rzS - 14,
        rotationY: -Math.PI / 2,
        spec: "63 mm Instantaneous Standpost Hydrant + Twin RRL Hose Cabinet (SE Corner)",
        codeRef: "IS 5290 / IS 908 / IS 13039",
      },
      {
        id: "yard-hyd-1",
        label: "Gate D Yard Hydrant (West Wall)",
        category: "hydrant",
        kind: "yard-hydrant",
        floor: 0,
        x: rxW + 3,
        y: 0,
        z: -26,
        rotationY: Math.PI / 2,
        spec: "63 mm Instantaneous Standpost Hydrant + Twin RRL Hose Cabinet",
        codeRef: "IS 5290 / IS 908",
      },
      {
        id: "yard-hyd-north",
        label: "Gate C Yard Hydrant (North Wall)",
        category: "hydrant",
        kind: "yard-hydrant",
        floor: 0,
        x: 26,
        y: 0,
        z: rzN + 3,
        rotationY: 0,
        spec: "63 mm Instantaneous Standpost Hydrant + Twin RRL Hose Cabinet",
        codeRef: "IS 5290 / IS 908",
      },
      {
        id: "yard-hyd-2",
        label: "Fire Brigade 4-Way Inlet (Gate A)",
        category: "hydrant",
        kind: "fb-inlet",
        floor: 0,
        x: -24,
        y: 0,
        z: rzS - 3,
        rotationY: Math.PI,
        spec: "4-Way Collecting Head Breeching Inlet at Main Gate A",
        codeRef: "IS 904 / NBC Part-IV",
      }
    );
    pipes.push(
      // West Compound Wall (split by Gate D underground culvert)
      {
        id: "yard-ring-west-n",
        label: "Yard Ring Main West-North Wall (150mm MS)",
        system: "hydrant",
        from: [rxW, pipeY, rzN],
        to: [rxW, pipeY, -gateClear],
        diaMm: 150,
      },
      {
        id: "yard-ring-west-drop-n",
        label: "Gate D Culvert Drop North",
        system: "hydrant",
        from: [rxW, pipeY, -gateClear],
        to: [rxW, trenchY, -gateClear],
        diaMm: 150,
      },
      {
        id: "yard-ring-west-culvert",
        label: "Gate D Underground Road Crossing (150mm MS)",
        system: "hydrant",
        from: [rxW, trenchY, -gateClear],
        to: [rxW, trenchY, gateClear],
        diaMm: 150,
      },
      {
        id: "yard-ring-west-rise-s",
        label: "Gate D Culvert Rise South",
        system: "hydrant",
        from: [rxW, trenchY, gateClear],
        to: [rxW, pipeY, gateClear],
        diaMm: 150,
      },
      {
        id: "yard-ring-west-s",
        label: "Yard Ring Main West-South Wall (150mm MS)",
        system: "hydrant",
        from: [rxW, pipeY, gateClear],
        to: [rxW, pipeY, rzS],
        diaMm: 150,
      },
      // North Compound Wall (split by Gate C underground culvert)
      {
        id: "yard-ring-north-w",
        label: "Yard Ring Main North-West Wall (150mm MS)",
        system: "hydrant",
        from: [rxW, pipeY, rzN],
        to: [-gateClear, pipeY, rzN],
        diaMm: 150,
      },
      {
        id: "yard-ring-north-drop-w",
        label: "Gate C Culvert Drop West",
        system: "hydrant",
        from: [-gateClear, pipeY, rzN],
        to: [-gateClear, trenchY, rzN],
        diaMm: 150,
      },
      {
        id: "yard-ring-north-culvert",
        label: "Gate C Underground Road Crossing (150mm MS)",
        system: "hydrant",
        from: [-gateClear, trenchY, rzN],
        to: [gateClear, trenchY, rzN],
        diaMm: 150,
      },
      {
        id: "yard-ring-north-rise-e",
        label: "Gate C Culvert Rise East",
        system: "hydrant",
        from: [gateClear, trenchY, rzN],
        to: [gateClear, pipeY, rzN],
        diaMm: 150,
      },
      {
        id: "yard-ring-north-e",
        label: "Yard Ring Main North-East Wall (150mm MS)",
        system: "hydrant",
        from: [gateClear, pipeY, rzN],
        to: [rxE, pipeY, rzN],
        diaMm: 150,
      },
      // East Compound Wall (split by Gate B underground culvert)
      {
        id: "yard-ring-east-n",
        label: "Yard Ring Main East-North Wall (150mm MS)",
        system: "hydrant",
        from: [rxE, pipeY, rzN],
        to: [rxE, pipeY, -gateClear],
        diaMm: 150,
      },
      {
        id: "yard-ring-east-drop-n",
        label: "Gate B Culvert Drop North",
        system: "hydrant",
        from: [rxE, pipeY, -gateClear],
        to: [rxE, trenchY, -gateClear],
        diaMm: 150,
      },
      {
        id: "yard-ring-east-culvert",
        label: "Gate B Underground Road Crossing (150mm MS)",
        system: "hydrant",
        from: [rxE, trenchY, -gateClear],
        to: [rxE, trenchY, gateClear],
        diaMm: 150,
      },
      {
        id: "yard-ring-east-rise-s",
        label: "Gate B Culvert Rise South",
        system: "hydrant",
        from: [rxE, trenchY, gateClear],
        to: [rxE, pipeY, gateClear],
        diaMm: 150,
      },
      {
        id: "yard-ring-east-s",
        label: "Yard Ring Main East-South Wall (150mm MS)",
        system: "hydrant",
        from: [rxE, pipeY, gateClear],
        to: [rxE, pipeY, rzS],
        diaMm: 150,
      },
      // South Compound Wall (split by Gate A underground culvert)
      {
        id: "yard-ring-south-w",
        label: "Yard Ring Main South-West Wall (150mm MS)",
        system: "hydrant",
        from: [rxW, pipeY, rzS],
        to: [-gateClear, pipeY, rzS],
        diaMm: 150,
      },
      {
        id: "yard-ring-south-drop-w",
        label: "Gate A Culvert Drop West",
        system: "hydrant",
        from: [-gateClear, pipeY, rzS],
        to: [-gateClear, trenchY, rzS],
        diaMm: 150,
      },
      {
        id: "yard-ring-south-culvert",
        label: "Gate A Underground Road Crossing (150mm MS)",
        system: "hydrant",
        from: [-gateClear, trenchY, rzS],
        to: [gateClear, trenchY, rzS],
        diaMm: 150,
      },
      {
        id: "yard-ring-south-rise-e",
        label: "Gate A Culvert Rise East",
        system: "hydrant",
        from: [gateClear, trenchY, rzS],
        to: [gateClear, pipeY, rzS],
        diaMm: 150,
      },
      {
        id: "yard-ring-south-e",
        label: "Yard Ring Main South-East Wall (150mm MS)",
        system: "hydrant",
        from: [gateClear, pipeY, rzS],
        to: [rxE, pipeY, rzS],
        diaMm: 150,
      },
      // Underground Tie-In from West Wall Ring Main to Building Hydrant Riser Shaft
      {
        id: "yard-ring-tie-drop",
        label: "Ring Main Tie-In Drop (West Wall)",
        system: "hydrant",
        from: [rxW, pipeY, riserZ],
        to: [rxW, trenchY, riserZ],
        diaMm: 150,
      },
      {
        id: "yard-ring-tie",
        label: "Underground Ring Main Tie-In to Riser Shaft (150mm MS)",
        system: "hydrant",
        from: [rxW, trenchY, riserZ],
        to: [riserX, trenchY, riserZ],
        diaMm: 150,
      },
      {
        id: "yard-ring-tie-rise",
        label: "Ring Main Tie-In Riser Entry",
        system: "hydrant",
        from: [riserX, trenchY, riserZ],
        to: [riserX, 2, riserZ],
        diaMm: 150,
      }
    );
  }

  // Suction + Delivery Headers + Vertical Risers
  pipes.push(
    {
      id: "suction-header",
      label: "Pump Room Suction Header (200mm MS)",
      system: "suction",
      from: [-halfW + 26, baseY + 8, halfD - 22],
      to: [24, baseY + 8, halfD - 22],
      diaMm: 200,
    },
    {
      id: "delivery-header-1",
      label: "Pump Delivery Manifold (150mm MS)",
      system: "hydrant",
      from: [-18, baseY + 14, halfD - 14],
      to: [24, baseY + 14, halfD - 14],
      diaMm: 150,
    },
    {
      id: "header-pump",
      label: "Pump Header to Riser Shaft (150mm MS)",
      system: "hydrant",
      from: [-18, baseY + 14, halfD - 14],
      to: [riserX, baseY + 14, riserZ],
      diaMm: 150,
    },
    {
      id: "header-sprinkler-feed",
      label: "Delivery Header to Sprinkler Alarm Valve (100mm MS)",
      system: "sprinkler",
      from: [riserX, baseY + 14, riserZ],
      to: [sprRiserX, baseY + 14, sprRiserZ],
      diaMm: 100,
    },
    {
      id: "riser-hydrant",
      label: "150mm MS Heavy Class Wet Riser",
      system: "hydrant",
      from: [riserX, baseY + 8, riserZ],
      to: [riserX, topY + 14, riserZ],
      diaMm: 150,
    },
    {
      id: "riser-sprinkler",
      label: "100mm MS Sprinkler Main Riser",
      system: "sprinkler",
      from: [sprRiserX, baseY + 8, sprRiserZ],
      to: [sprRiserX, topY + 6, sprRiserZ],
      diaMm: 100,
    }
  );

  // Per-Floor Equipment (Ground 0 to floors - 1)
  for (let f = 0; f < floors; f++) {
    const fy = f * floorHeight;
    const ceilY = fy + floorHeight - 3;

    // Landing Valve + Hose Box + Floor Butterfly Valves + Flow Switch + MCP + Hooter + Fire Door + Extinguisher
    nodes.push(
      {
        id: `lv-f${f}`,
        label: `Hydrant Hose Box & Reel (F${f})`,
        category: "hydrant",
        kind: "landing-valve",
        floor: f,
        x: riserX + 8,
        y: fy,
        z: riserZ + 6,
        spec: "63mm Landing Valve + Hose Box + 2×15m RRL Hoses + Branch Pipe + 30m Hose Reel Drum",
        codeRef: "IS 5290 / IS 884",
      },
      {
        id: `bv-hyd-f${f}`,
        label: `Hydrant Isolation Butterfly Valve (F${f})`,
        category: "hydrant",
        kind: "butterfly-valve",
        floor: f,
        x: riserX + 2,
        y: fy + 7,
        z: riserZ + 3,
        spec: `80mm/100mm PN16 Floor Hydrant Isolation Butterfly Valve (Floor ${f})`,
        codeRef: "IS 13095",
      },
      {
        id: `bv-spr-f${f}`,
        label: `Sprinkler Isolation Butterfly Valve (F${f})`,
        category: "sprinkler",
        kind: "butterfly-valve",
        floor: f,
        x: sprRiserX + 2,
        y: ceilY - 4,
        z: sprRiserZ + 2,
        spec: `65mm/100mm Floor Sprinkler Zone Butterfly Valve with Tamper Switch (Floor ${f})`,
        codeRef: "IS 13095 / IS 15105",
      },
      {
        id: `fs-f${f}`,
        label: `Zone Flow Switch & Test Valve (F${f})`,
        category: "sprinkler",
        kind: "flow-switch",
        floor: f,
        x: sprRiserX + 10,
        y: ceilY - 1,
        z: sprRiserZ,
        spec: `Addressable Vane Flow Switch triggering Zone-${String(f + 1).padStart(2, "0")} on FACP`,
        codeRef: "IS 15105 / IS 2189",
      },
      {
        id: `mcp-f${f}`,
        label: `MCP (F${f})`,
        category: "alarm",
        kind: "mcp",
        floor: f,
        x: riserX + 18,
        y: fy + 10,
        z: riserZ + 8,
        spec: "Addressable Break-Glass Manual Call Point with Isolator",
        codeRef: "IS 2189",
      },
      {
        id: `hooter-f${f}`,
        label: `Hooter-cum-Strobe (F${f})`,
        category: "alarm",
        kind: "hooter-strobe",
        floor: f,
        x: riserX + 24,
        y: fy + 16,
        z: riserZ + 8,
        spec: "24V DC 95dB Electronic Sounder with High-Intensity Strobe",
        codeRef: "IS 2189 / EN 54-3",
      },
      {
        id: `door-f${f}`,
        label: `120-Min Fire Door (F${f})`,
        category: "architecture",
        kind: "fire-door",
        floor: f,
        x: riserX + 14,
        y: fy,
        z: riserZ - 6,
        spec: "2-Hour Fire Rated Galvanized Steel Door with Panic Bar",
        codeRef: "IS 3614 / NBC Part-IV",
      },
      {
        id: `hosedoor-f${f}`,
        label: `Fire Hose Shaft Door (F${f})`,
        category: "hydrant",
        kind: "hose-door",
        floor: f,
        x: riserX + 4,
        y: fy,
        z: riserZ + 11,
        spec: "Double-Leaf Red MS Fire Hose Shaft Door with Vision Glass & Latch",
        codeRef: "NBC 2016 Part-IV / IS 3614",
      },
      {
        id: `ext-f${f}`,
        label: `ABC 6kg & CO2 4.5kg Extinguishers (F${f})`,
        category: "extinguisher",
        kind: "extinguisher-stand",
        floor: f,
        x: halfW - 14,
        y: fy,
        z: 0,
        spec: "IS:15683 ABC Stored Pressure 6 kg + CO2 4.5 kg Fire Extinguisher Stand",
        codeRef: "IS 15683 / IS 2190",
      }
    );

    // Ceiling Sprinklers (6 per floor grid)
    const sprCoords: [number, number][] = [
      [-halfW * 0.45, -halfD * 0.35],
      [0, -halfD * 0.35],
      [halfW * 0.45, -halfD * 0.35],
      [-halfW * 0.45, halfD * 0.35],
      [0, halfD * 0.35],
      [halfW * 0.45, halfD * 0.35],
    ];
    sprCoords.forEach(([sx, sz], idx) => {
      nodes.push({
        id: `spr-f${f}-${idx}`,
        label: `${isHighBay ? "Upright" : "Pendent"} Sprinkler ${isHighBay ? "79°C" : "68°C"} (F${f}-${idx + 1})`,
        category: "sprinkler",
        kind: isHighBay ? "sprinkler-upright" : "sprinkler-pendent",
        floor: f,
        x: sx,
        y: ceilY,
        z: sz,
        spec: isHighBay
          ? "UL/FM 15mm Brass Upright Sprinkler (79°C Yellow Bulb, K-115)"
          : "UL/FM 15mm Brass Pendent Sprinkler (68°C Red Bulb, K-80)",
        codeRef: "IS 15105 / NFPA 13",
      });
    });

    // Floor Sprinkler Branch Pipes (Header + 3 Cross-Branches)
    pipes.push(
      {
        id: `spr-main-f${f}`,
        label: `Floor ${f} Sprinkler Distribution Header (65mm)`,
        system: "sprinkler",
        from: [sprRiserX, ceilY, sprRiserZ],
        to: [halfW * 0.45, ceilY, -halfD * 0.35],
        diaMm: 65,
      },
      {
        id: `spr-branch-f${f}-a`,
        label: `Floor ${f} Sprinkler Branch A (32mm)`,
        system: "sprinkler",
        from: [-halfW * 0.45, ceilY, -halfD * 0.35],
        to: [-halfW * 0.45, ceilY, halfD * 0.35],
        diaMm: 32,
      },
      {
        id: `spr-branch-f${f}-b`,
        label: `Floor ${f} Sprinkler Branch B (32mm)`,
        system: "sprinkler",
        from: [0, ceilY, -halfD * 0.35],
        to: [0, ceilY, halfD * 0.35],
        diaMm: 32,
      },
      {
        id: `spr-branch-f${f}-c`,
        label: `Floor ${f} Sprinkler Branch C (32mm)`,
        system: "sprinkler",
        from: [halfW * 0.45, ceilY, -halfD * 0.35],
        to: [halfW * 0.45, ceilY, halfD * 0.35],
        diaMm: 32,
      }
    );

    // Smoke / Heat Detectors
    nodes.push(
      {
        id: `sd-f${f}-1`,
        label: `Optical Smoke Detector (F${f}-A)`,
        category: "alarm",
        kind: "smoke-detector",
        floor: f,
        x: -22,
        y: ceilY,
        z: 0,
        spec: "Addressable Photoelectric Smoke Detector on FRLS 2C×1.5 sq.mm Loop",
        codeRef: "IS 2189 / EN 54-7",
      },
      {
        id: `sd-f${f}-2`,
        label: `Optical Smoke Detector (F${f}-B)`,
        category: "alarm",
        kind: "smoke-detector",
        floor: f,
        x: 24,
        y: ceilY,
        z: 0,
        spec: "Addressable Photoelectric Smoke Detector on FRLS 2C×1.5 sq.mm Loop",
        codeRef: "IS 2189 / EN 54-7",
      }
    );

    // Alarm Loop Conduit
    pipes.push({
      id: `alarm-loop-f${f}`,
      label: `Floor ${f} FRLS Fire Alarm Loop`,
      system: "alarm-loop",
      from: [-22, ceilY, 0],
      to: [halfW - 14, ceilY, 0],
      diaMm: 25,
    });
  }

  // Terrace OHT & Booster Pump & Pressurization Fan
  nodes.push(
    {
      id: "oht-1",
      label: "Terrace Overhead Fire Tank (OHT)",
      category: "tank",
      kind: "oht-tank",
      floor: 99,
      x: -halfW + 30,
      y: topY,
      z: halfD - 20,
      spec: "Terrace Fire Reserve Tank connected to Downcomer & Booster Pump",
      codeRef: "NBC 2016 Part-IV",
    },
    {
      id: "pump-booster",
      label: "Terrace Fire Booster Pump",
      category: "pump",
      kind: "pump-booster",
      floor: 99,
      x: 10,
      y: topY,
      z: halfD - 20,
      spec: "900 LPM / 3.5 kg/cm² Terrace Booster Pump with Auto Flow Switch",
      codeRef: "NBC 2016 Part-IV",
    },
    {
      id: "press-fan-1",
      label: "Staircase Pressurization Fan",
      category: "architecture",
      kind: "pressurization-fan",
      floor: 99,
      x: riserX + 2,
      y: topY,
      z: riserZ + 2,
      spec: "Axial Flow Staircase Pressurization Fan (50 Pa Differential)",
      codeRef: "NBC 2016 Part-IV",
    },
    {
      id: "fire-curtain-1",
      label: "Automatic Roller Fire & Smoke Curtain (Lobby)",
      category: "architecture",
      kind: "fire-curtain",
      floor: 0,
      x: 0,
      y: floorHeight - 3,
      z: halfD - 6,
      spec: "120-Min Gravity Failsafe Roller Fire Curtain (Drops on FACP Alarm)",
      codeRef: "NBC Part-IV / EN 1634-1",
    },
    {
      id: "jet-fan-1",
      label: "Basement Parking Smoke Exhaust Jet Fan A (12 ACH)",
      category: "architecture",
      kind: "jet-fan",
      floor: -1,
      x: -36,
      y: baseY + floorHeight - 4,
      z: -18,
      spec: "250°C 2-Hr Rated Impulse Smoke Exhaust Jet Fan (Parking Zone A)",
      codeRef: "NBC Part-IV Cl. 3.4.6",
    },
    {
      id: "jet-fan-2",
      label: "Basement Parking Smoke Exhaust Jet Fan B (12 ACH)",
      category: "architecture",
      kind: "jet-fan",
      floor: -1,
      x: 36,
      y: baseY + floorHeight - 4,
      z: -18,
      spec: "250°C 2-Hr Rated Impulse Smoke Exhaust Jet Fan (Parking Zone B)",
      codeRef: "NBC Part-IV Cl. 3.4.6",
    },
    {
      id: "lv-basement",
      label: "Basement Parking Hydrant & Hose Box (B1)",
      category: "hydrant",
      kind: "landing-valve",
      floor: -1,
      x: riserX + 8,
      y: baseY,
      z: riserZ + 6,
      spec: "Basement 63mm Landing Valve + 2×15m RRL Hoses + 30m Hose Reel",
      codeRef: "IS 5290 / NBC Part-IV",
    },
    {
      id: "spr-basement-1",
      label: "Basement Parking Upright Sprinkler (B1-A)",
      category: "sprinkler",
      kind: "sprinkler-upright",
      floor: -1,
      x: -40,
      y: baseY + floorHeight - 3,
      z: -24,
      spec: "IS 15105 Ordinary Hazard Basement Parking Upright Sprinkler",
      codeRef: "IS 15105 / NBC Part-IV",
    },
    {
      id: "spr-basement-2",
      label: "Basement Parking Upright Sprinkler (B1-B)",
      category: "sprinkler",
      kind: "sprinkler-upright",
      floor: -1,
      x: 40,
      y: baseY + floorHeight - 3,
      z: -24,
      spec: "IS 15105 Ordinary Hazard Basement Parking Upright Sprinkler",
      codeRef: "IS 15105 / NBC Part-IV",
    },
    {
      id: "transformer-hvws-1",
      label: "Transformer Yard + HVWS Deluge",
      category: "suppression",
      kind: "transformer-hvws",
      floor: 0,
      x: halfW + 32,
      y: 0,
      z: -halfD + 16,
      spec: "1000 kVA Oil Transformer + Baffled Soak Pit + IS 15325 HVWS Ring",
      codeRef: "IS 15325 / CEA Regs",
    }
  );

  return { nodes, pipes, zones };
}

export const BUILDING_PRESETS: BuildingPreset[] = [
  (() => {
    const { nodes, pipes, zones } = buildPresetNodesAndPipes(4, 38, 220, 140, true, true);
    return {
      id: "commercial-highrise",
      name: "Commercial Office Tower",
      nbcGroup: "NBC Group E (Business)",
      subtitle: "Basement 1 (Pump Room + Multi-Zone Parking) + G+3 + Terrace OHT",
      floors: 4,
      floorHeight: 38,
      width: 220,
      depth: 140,
      ugtLitres: 150000,
      ohtLitres: 20000,
      mainPumpSpec: "2280 LPM @ 70m Head (50 HP Electric)",
      jockeyPumpSpec: "180 LPM @ 70m Head (12.5 HP)",
      dieselPumpSpec: "2280 LPM @ 70m Head (Diesel Engine)",
      nodes,
      pipes,
      zones,
    };
  })(),
  (() => {
    const { nodes, pipes, zones } = buildPresetNodesAndPipes(3, 40, 230, 145, true, true);
    return {
      id: "hospital",
      name: "Multi-Speciality Hospital",
      nbcGroup: "NBC Group C-1 (Institutional / Healthcare)",
      subtitle: "Basement 1 Parking & Pump Room + ICU Clean-Agent + Sprinklers",
      floors: 3,
      floorHeight: 40,
      width: 230,
      depth: 145,
      ugtLitres: 200000,
      ohtLitres: 25000,
      mainPumpSpec: "2850 LPM @ 70m Head (75 HP Electric)",
      jockeyPumpSpec: "180 LPM @ 70m Head (15 HP)",
      dieselPumpSpec: "2850 LPM @ 70m Head (Diesel Engine)",
      nodes,
      pipes,
      zones,
    };
  })(),
  (() => {
    const { nodes, pipes, zones } = buildPresetNodesAndPipes(2, 48, 250, 160, false, true, true);
    return {
      id: "industrial-warehouse",
      name: "Industrial Plant / Warehouse",
      nbcGroup: "NBC Group G / H (Industrial & Storage)",
      subtitle: "Wide High-Bay Sprinklers + Heavy Yard Ring + 2850 LPM Pump House",
      floors: 2,
      floorHeight: 48,
      width: 250,
      depth: 160,
      ugtLitres: 250000,
      ohtLitres: 20000,
      mainPumpSpec: "2850 LPM @ 70m Head (75 HP Electric)",
      jockeyPumpSpec: "180 LPM @ 70m Head (15 HP)",
      dieselPumpSpec: "2850 LPM @ 70m Head (Diesel Engine)",
      nodes,
      pipes,
      zones,
    };
  })(),
  (() => {
    const { nodes, pipes, zones } = buildPresetNodesAndPipes(3, 42, 240, 150, true, true);
    return {
      id: "shopping-mall",
      name: "Shopping Mall / Retail Complex",
      nbcGroup: "NBC Group D (Assembly / Mercantile)",
      subtitle: "Multi-Zone Basement Parking + High-Density Sprinklers + Atrium",
      floors: 3,
      floorHeight: 42,
      width: 240,
      depth: 150,
      ugtLitres: 200000,
      ohtLitres: 25000,
      mainPumpSpec: "2850 LPM @ 80m Head (90 HP Electric)",
      jockeyPumpSpec: "180 LPM @ 80m Head (20 HP)",
      dieselPumpSpec: "2850 LPM @ 80m Head (Diesel Engine)",
      nodes,
      pipes,
      zones,
    };
  })(),
];

export type ActivePumpType = "none" | "jockey" | "electric" | "diesel" | "terrace";

export interface FailoverResult {
  activePump: ActivePumpType;
  label: string;
  reason: string;
  basePressureKg: number;
}

export function resolveActivePump(params: {
  mode: SimulationMode;
  mainsPower: boolean;
  mainPumpHealthy: boolean;
  jockeyHealthy: boolean;
  dieselHealthy: boolean;
  terraceHealthy: boolean;
}): FailoverResult {
  const { mode, mainsPower, mainPumpHealthy, jockeyHealthy, dieselHealthy, terraceHealthy } = params;

  if (mode === "standby") {
    return {
      activePump: "none",
      label: "System Pressurized (Standby)",
      reason: mainsPower ? "Line held at 6.2 kg/cm²" : "Mains Power OFF — Battery & Diesel Auto-Ready",
      basePressureKg: 6.2,
    };
  }

  if (mode === "jockey-test") {
    if (mainsPower && jockeyHealthy) {
      return {
        activePump: "jockey",
        label: "Jockey Pump Running (180 LPM)",
        reason: "Maintaining 6.6 kg/cm² header pressure",
        basePressureKg: 6.6,
      };
    }
    if (dieselHealthy) {
      return {
        activePump: "diesel",
        label: "Diesel Backup Running",
        reason: !mainsPower ? "No Electricity — Diesel Auto-Started" : "Jockey Fault — Diesel Cut-In",
        basePressureKg: 7.2,
      };
    }
    if (terraceHealthy) {
      return {
        activePump: "terrace",
        label: "Terrace Booster Pump Active",
        reason: "Basement Pumps Unavailable — Terrace OHT Backup Active",
        basePressureKg: 4.8,
      };
    }
    return {
      activePump: "none",
      label: "ALL PUMPS UNAVAILABLE",
      reason: "Static OHT gravity head only",
      basePressureKg: 1.8,
    };
  }

  // Fire Drill Modes
  if (mode === "fire-electric") {
    if (mainsPower && mainPumpHealthy) {
      return {
        activePump: "electric",
        label: "Main Electric Pump Running",
        reason: "Full hydrant & sprinkler discharge at 7.2 kg/cm²",
        basePressureKg: 7.2,
      };
    }
    if (dieselHealthy) {
      return {
        activePump: "diesel",
        label: "Diesel Engine Pump Auto-Started",
        reason: !mainsPower
          ? "Mains Electricity Failed → Diesel Auto-Takeover!"
          : "Main Electric Pump Tripped → Diesel Auto-Takeover!",
        basePressureKg: 7.2,
      };
    }
    if (terraceHealthy) {
      return {
        activePump: "terrace",
        label: "Terrace Booster Pump Backup",
        reason: "Main + Diesel Failed → Terrace Booster Pump Active!",
        basePressureKg: 4.8,
      };
    }
    return {
      activePump: "none",
      label: "CRITICAL: ALL PUMPS FAILED",
      reason: "Gravity OHT pressure only",
      basePressureKg: 1.8,
    };
  }

  // mode === "fire-diesel"
  if (dieselHealthy) {
    return {
      activePump: "diesel",
      label: "Diesel Engine Pump Running",
      reason: "24V Dual Battery Auto-Start Active (7.2 kg/cm²)",
      basePressureKg: 7.2,
    };
  }
  if (mainsPower && mainPumpHealthy) {
    return {
      activePump: "electric",
      label: "Main Electric Pump Fallback",
      reason: "Diesel Fault → Electric Main Pump Active",
      basePressureKg: 7.2,
    };
  }
  if (terraceHealthy) {
    return {
      activePump: "terrace",
      label: "Terrace Booster Pump Backup",
      reason: "Basement Pumps Failed → Terrace OHT Booster Active!",
      basePressureKg: 4.8,
    };
  }
  return {
    activePump: "none",
    label: "CRITICAL: ALL PUMPS FAILED",
    reason: "Gravity OHT pressure only",
    basePressureKg: 1.8,
  };
}

export type CharacterRole =
  | "guard"
  | "maintenance"
  | "engineer"
  | "office-staff"
  | "medical-staff"
  | "factory-worker"
  | "shopper";

export interface CharacterActor3D {
  id: string;
  label: string;
  role: CharacterRole;
  floor: number;
  x: number;
  z: number;
  evacuateTo?: [number, number];
}

export function buildCharactersForPreset(
  buildingType: BuildingTypeId,
  floors: number,
  width: number,
  depth: number
): CharacterActor3D[] {
  const halfW = width / 2;
  const halfD = depth / 2;
  const riserX = -halfW + 18;
  const riserZ = -halfD + 16;

  const actors: CharacterActor3D[] = [
    {
      id: "char-guard",
      label: "Security Guard (Annunciation Room)",
      role: "guard",
      floor: 0,
      x: halfW - 22,
      z: halfD - 14,
    },
    {
      id: "char-maint",
      label: "Pump Room Maintenance Operator",
      role: "maintenance",
      floor: -1,
      x: -6,
      z: halfD - 12,
    },
    {
      id: "char-eng-1",
      label: "MEP Fire Safety Engineer",
      role: "engineer",
      floor: 0,
      x: riserX + 26,
      z: riserZ + 12,
    },
  ];

  const floorRole: CharacterRole =
    buildingType === "hospital"
      ? "medical-staff"
      : buildingType === "industrial-warehouse"
        ? "factory-worker"
        : buildingType === "shopping-mall"
          ? "shopper"
          : "office-staff";

  const roleTitle =
    floorRole === "medical-staff"
      ? "Doctor / Nurse"
      : floorRole === "factory-worker"
        ? "Plant Worker"
        : floorRole === "shopper"
          ? "Mall Visitor / Staff"
          : "Office Staff";

  for (let f = 0; f < floors; f++) {
    actors.push(
      {
        id: `char-f${f}-a`,
        label: `${roleTitle} (F${f})`,
        role: floorRole,
        floor: f,
        x: -14 + (f % 2) * 12,
        z: 10,
        evacuateTo: [riserX + 6, riserZ + 6],
      },
      {
        id: `char-f${f}-b`,
        label: `${roleTitle} (F${f})`,
        role: floorRole,
        floor: f,
        x: 24,
        z: -12 + (f % 2) * 8,
        evacuateTo: [riserX + 10, riserZ + 6],
      }
    );
  }

  return actors;
}

export interface HydraulicReading {
  floor: number;
  label: string;
  staticLossKg: number;
  frictionLossKg: number;
  residualPressureKg: number;
  velocityMs: number;
  overPressure: boolean;
  hydrantOpen: boolean;
  sprinklerOpen: boolean;
  status: "OK" | "LOW" | "HIGH (>7.0)" | "STANDBY" | "ISOLATED";
}

export function computeFloorHydraulics(
  floors: number,
  mode: SimulationMode,
  basePumpPressure = 7.2,
  hydrantValves: Record<number, boolean> = {},
  sprinklerValves: Record<number, boolean> = {}
): HydraulicReading[] {
  const isFire = mode === "fire-electric" || mode === "fire-diesel";
  const flowFrictionPerFloor = isFire ? 0.22 : 0.03;

  const readings: HydraulicReading[] = [];
  for (let f = 0; f < floors; f++) {
    const hydrantOpen = hydrantValves[f] !== false;
    const sprinklerOpen = sprinklerValves[f] !== false;
    const elevationMeters = f * 3.5;
    const staticLossKg = Number((elevationMeters * 0.1).toFixed(2));
    const frictionLossKg = Number(((f + 1) * flowFrictionPerFloor).toFixed(2));
    const rawResidual = Number(
      Math.max(0, basePumpPressure - staticLossKg - frictionLossKg).toFixed(2)
    );
    const residual = hydrantOpen ? rawResidual : 0;
    const overPressure = hydrantOpen && residual > 7.0;
    const velocityMs = !hydrantOpen
      ? 0
      : isFire
        ? Number((3.4 - f * 0.12).toFixed(2))
        : mode === "jockey-test"
          ? 0.45
          : 0;

    readings.push({
      floor: f,
      label: f === 0 ? "Ground Floor" : `Floor ${f}`,
      staticLossKg,
      frictionLossKg,
      residualPressureKg: residual,
      velocityMs,
      overPressure,
      hydrantOpen,
      sprinklerOpen,
      status: !hydrantOpen
        ? "ISOLATED"
        : mode === "standby"
          ? "STANDBY"
          : overPressure
            ? "HIGH (>7.0)"
            : residual >= 3.5
              ? "OK"
              : "LOW",
    });
  }
  return readings;
}

export interface BoqRow {
  item: string;
  spec: string;
  qty: number;
  unit: string;
}

export function computeProjectBOQ(
  nodes: SimNode3D[],
  pipes: PipeSegment3D[]
): BoqRow[] {
  const rows: BoqRow[] = [];

  // Group pipes by system + diaMm (convert world units ~0.1m/unit to approximate meters)
  const pipeGroups = new Map<string, { diaMm: number; system: PipeSystemType; meters: number }>();
  for (const p of pipes) {
    const dx = p.to[0] - p.from[0];
    const dy = p.to[1] - p.from[1];
    const dz = p.to[2] - p.from[2];
    const distMeters = Math.max(1, Math.round(Math.hypot(dx, dy, dz) * 0.12));
    const key = `${p.system}-${p.diaMm}`;
    const existing = pipeGroups.get(key);
    if (existing) {
      existing.meters += distMeters;
    } else {
      pipeGroups.set(key, { diaMm: p.diaMm, system: p.system, meters: distMeters });
    }
  }

  for (const [, g] of pipeGroups) {
    const sysName =
      g.system === "hydrant"
        ? "MS Heavy Class Hydrant Pipe (IS:1239/3589)"
        : g.system === "sprinkler"
          ? "MS/GI Sprinkler Pipe (IS:1239)"
          : g.system === "suction"
            ? "MS Suction Header Pipe"
            : g.system === "fm200"
              ? "Seamless Sch-80 FM-200 Manifold Pipe"
              : "FRLS 2C×1.5 sq.mm Alarm Conduit";
    rows.push({
      item: `${g.diaMm}mm NB ${sysName}`,
      spec: `Red Epoxy / Coded Finish`,
      qty: g.meters,
      unit: "Rmt",
    });
  }

  // Group equipment nodes by kind or label
  const nodeCounts = new Map<string, { label: string; spec: string; qty: number; unit: string }>();
  for (const n of nodes) {
    const catalogItem = n.kind ? EQUIPMENT_CATALOG.find((c) => c.kind === n.kind) : undefined;
    const key = n.kind || n.category;
    const existing = nodeCounts.get(key);
    if (existing) {
      existing.qty += 1;
    } else {
      nodeCounts.set(key, {
        label: catalogItem?.label || n.label,
        spec: n.codeRef,
        qty: 1,
        unit: catalogItem?.unitLabel || "Nos",
      });
    }
  }

  for (const [, v] of nodeCounts) {
    rows.push({
      item: v.label,
      spec: v.spec,
      qty: v.qty,
      unit: v.unit,
    });
  }

  return rows;
}

export interface NocAuditCheck {
  id: string;
  title: string;
  passed: boolean;
  detail: string;
}

export function autoPopulateFloorSafetyDevices(
  floors: number,
  floorHeight: number,
  width: number,
  depth: number,
  isOrdinaryHazard = false
): SimNode3D[] {
  const added: SimNode3D[] = [];
  const halfW = width / 2;
  const halfD = depth / 2;
  const stepX = isOrdinaryHazard ? 32 : 42;
  const stepZ = isOrdinaryHazard ? 28 : 36;

  for (let f = 0; f < floors; f++) {
    const ceilY = f * floorHeight + floorHeight - 3;
    let idx = 0;
    for (let x = -halfW + 22; x <= halfW - 18; x += stepX) {
      for (let z = -halfD + 18; z <= halfD - 18; z += stepZ) {
        idx += 1;
        added.push({
          id: `auto-spr-f${f}-${idx}-${Date.now()}`,
          label: `Auto Sprinkler (${isOrdinaryHazard ? "12m² OH" : "21m² LH"} F${f}-${idx})`,
          category: "sprinkler",
          kind: "sprinkler-pendent",
          floor: f,
          x: Math.round(x),
          y: ceilY,
          z: Math.round(z),
          spec: isOrdinaryHazard
            ? "IS 15105 Ordinary Hazard (≤12 m²/head, 68°C Red Bulb)"
            : "IS 15105 Light Hazard (≤21 m²/head, 68°C Red Bulb)",
          codeRef: "IS 15105:2021",
        });
      }
    }

    // Smoke detectors (IS 2189: 50-80 m2)
    let dIdx = 0;
    for (let x = -halfW + 28; x <= halfW - 24; x += 50) {
      dIdx += 1;
      added.push({
        id: `auto-sd-f${f}-${dIdx}-${Date.now()}`,
        label: `Auto Smoke Detector (IS 2189 F${f}-${dIdx})`,
        category: "alarm",
        kind: "smoke-detector",
        floor: f,
        x: Math.round(x),
        y: ceilY,
        z: 0,
        spec: "IS 2189 Addressable Optical Smoke Detector (50–80 m² coverage)",
        codeRef: "IS 2189 / EN 54-7",
      });
    }
  }
  return added;
}

export function runNbcComplianceAudit(
  nodes: SimNode3D[],
  pipes: PipeSegment3D[],
  floors: number
): NocAuditCheck[] {
  const hasUgt = nodes.some((n) => n.kind === "ugt-tank" || n.category === "tank");
  const hasMainPump = nodes.some((n) => n.kind === "pump-electric");
  const hasJockey = nodes.some((n) => n.kind === "pump-jockey");
  const hasDiesel = nodes.some((n) => n.kind === "pump-diesel");
  const hasFacp = nodes.some((n) => n.kind === "facp");
  const hasAnnunc = nodes.some((n) => n.kind === "annunciation-panel");
  const hasFbInlet = nodes.some((n) => n.kind === "fb-inlet");
  const hasFireDoor = nodes.some((n) => n.kind === "fire-door");
  const hasHoseDoor = nodes.some((n) => n.kind === "hose-door");
  const hasPressOrCurtain = nodes.some(
    (n) => n.kind === "pressurization-fan" || n.kind === "fire-curtain" || n.kind === "jet-fan"
  );
  const sprinklerCount = nodes.filter((n) => n.category === "sprinkler").length;
  const detectorCount = nodes.filter(
    (n) => n.kind === "smoke-detector" || n.kind === "heat-detector" || n.kind === "beam-detector"
  ).length;
  const hasRiser = pipes.some((p) => p.system === "hydrant" && p.diaMm >= 100);

  return [
    {
      id: "ugt",
      title: "2-Compartment Fire Water Storage (UGT/OHT)",
      passed: hasUgt,
      detail: hasUgt ? "NBC Table 7 tank reserve present" : "Add UGT / OHT tank",
    },
    {
      id: "pumps",
      title: "Triple Pump Redundancy (Electric + Jockey + Diesel)",
      passed: hasMainPump && hasJockey && hasDiesel,
      detail:
        hasMainPump && hasJockey && hasDiesel
          ? "IS:12469 / IS:15301 pump house complete"
          : "Requires Main, Jockey & Diesel pumps",
    },
    {
      id: "riser",
      title: "Wet Riser / Hydrant Main (≥ 100mm NB, ≤ 5 m/s)",
      passed: hasRiser,
      detail: hasRiser ? "Hydrant riser connected" : "Add ≥100mm hydrant riser",
    },
    {
      id: "sprinklers",
      title: `IS 15105 Sprinkler Coverage (${sprinklerCount} heads)`,
      passed: sprinklerCount >= floors * 2,
      detail:
        sprinklerCount >= floors * 2
          ? "Coverage meets baseline layout"
          : `Recommended ≥ ${floors * 2} sprinkler heads`,
    },
    {
      id: "fas",
      title: `IS 2189 FACP & Detection (${detectorCount} detectors)`,
      passed: hasFacp && detectorCount >= floors,
      detail:
        hasFacp && detectorCount >= floors
          ? "Addressable detection loop active"
          : "Needs FACP + detectors per floor",
    },
    {
      id: "annunc",
      title: "Guard Room Annunciation Repeater Panel",
      passed: hasAnnunc,
      detail: hasAnnunc ? "24×7 Guard Room repeater active" : "Add Annunciation Panel",
    },
    {
      id: "fb",
      title: "Fire Brigade 4-Way Inlet & Ring Main",
      passed: hasFbInlet,
      detail: hasFbInlet ? "External 4-Way inlet at Gate/Road" : "Add 4-Way Inlet",
    },
    {
      id: "doors",
      title: "120-Min Fire Doors & Riser Hose Shaft Doors",
      passed: hasFireDoor && hasHoseDoor,
      detail:
        hasFireDoor && hasHoseDoor
          ? "IS 3614 fire & hose doors installed"
          : "Add Fire Doors & Hose Doors",
    },
    {
      id: "smoke",
      title: "Pressurization / Smoke Curtains / Exhaust",
      passed: hasPressOrCurtain,
      detail: hasPressOrCurtain
        ? "Smoke containment / +50 Pa fan active"
        : "Add Pressurization Fan / Fire Curtain",
    },
  ];
}
