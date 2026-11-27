export type BuildingTypeId =
  | "commercial-highrise"
  | "hospital"
  | "industrial-warehouse"
  | "shopping-mall";

export type EquipmentCategory =
  | "pump"
  | "tank"
  | "hydrant"
  | "sprinkler"
  | "alarm"
  | "suppression"
  | "extinguisher";

export type SimulationMode =
  | "standby"
  | "jockey-test"
  | "fire-electric"
  | "fire-diesel";

export interface SimNode3D {
  id: string;
  label: string;
  category: EquipmentCategory;
  floor: number; // -1 = basement/yard, 0 = ground, 1..N = upper floors, 99 = terrace
  x: number; // -120..120
  y: number; // vertical world units
  z: number; // -80..80
  spec: string;
  codeRef: string;
}

export interface PipeSegment3D {
  id: string;
  label: string;
  system: "hydrant" | "sprinkler" | "alarm-loop";
  from: [number, number, number];
  to: [number, number, number];
  diaMm: number;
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
}

function buildPresetNodesAndPipes(
  floors: number,
  floorHeight: number,
  width: number,
  depth: number,
  includeGasSuppression: boolean,
  includeYardHydrants: boolean
): { nodes: SimNode3D[]; pipes: PipeSegment3D[] } {
  const nodes: SimNode3D[] = [];
  const pipes: PipeSegment3D[] = [];

  const halfW = width / 2;
  const halfD = depth / 2;
  const riserX = -halfW + 18;
  const riserZ = -halfD + 16;
  const sprRiserX = -halfW + 30;
  const sprRiserZ = -halfD + 16;
  const baseY = -floorHeight;
  const topY = floors * floorHeight;

  // Basement / Ground Pump Room Equipment
  nodes.push(
    {
      id: "ugt-1",
      label: "Underground Fire Tank (UGT)",
      category: "tank",
      floor: -1,
      x: -halfW + 28,
      y: baseY + 12,
      z: halfD - 20,
      spec: "RCC Static Fire Reserve Tank with Vortex Inhibitor & Level Sensor",
      codeRef: "NBC 2016 Part-IV Table 7",
    },
    {
      id: "pump-main",
      label: "Main Electric Fire Pump",
      category: "pump",
      floor: -1,
      x: -16,
      y: baseY + 8,
      z: halfD - 22,
      spec: "Centrifugal Horizontal Split-Case / End-Suction, Star-Delta Panel",
      codeRef: "IS 12469 / NBC Part-IV",
    },
    {
      id: "pump-jockey",
      label: "Jockey Pump (Auto Pressure)",
      category: "pump",
      floor: -1,
      x: 4,
      y: baseY + 8,
      z: halfD - 22,
      spec: "Vertical Multistage Pressure Maintenance Pump (Cut-in 6.5 kg/cm²)",
      codeRef: "NBC 2016 Part-IV",
    },
    {
      id: "pump-diesel",
      label: "Diesel Standby Fire Pump",
      category: "pump",
      floor: -1,
      x: 24,
      y: baseY + 8,
      z: halfD - 22,
      spec: "12V/24V Dual Battery Auto-Start Engine Pump + Day Fuel Tank",
      codeRef: "IS 12469 / NFPA 20",
    },
    {
      id: "facp-main",
      label: "Addressable FACP Panel",
      category: "alarm",
      floor: 0,
      x: halfW - 18,
      y: 12,
      z: halfD - 14,
      spec: "2-Loop Addressable Fire Alarm Control Panel + Battery Backup + Repeater",
      codeRef: "IS 2189 / EN 54",
    }
  );

  if (includeGasSuppression) {
    nodes.push({
      id: "gas-bank",
      label: "FM-200 / Novec 1230 Bank",
      category: "suppression",
      floor: 0,
      x: halfW - 22,
      y: 12,
      z: -halfD + 18,
      spec: "Clean Agent Cylinder Bank + Solenoid Actuator + Discharge Nozzles (Server/Panel Room)",
      codeRef: "NFPA 2001 / ISO 14520",
    });
  }

  if (includeYardHydrants) {
    nodes.push(
      {
        id: "yard-hyd-1",
        label: "External Yard Hydrant (North)",
        category: "hydrant",
        floor: 0,
        x: -halfW - 18,
        y: 8,
        z: 0,
        spec: "63 mm Instantaneous Single-Headed Standpost Hydrant + Hose Cabinet",
        codeRef: "IS 5290 / IS 908",
      },
      {
        id: "yard-hyd-2",
        label: "Fire Brigade 4-Way Inlet",
        category: "hydrant",
        floor: 0,
        x: halfW + 18,
        y: 8,
        z: halfD - 10,
        spec: "4-Way Collecting Head Breeching Inlet at Main Gate",
        codeRef: "IS 904 / NBC Part-IV",
      }
    );
    pipes.push({
      id: "yard-ring-1",
      label: "External Hydrant Ring Main (150mm MS)",
      system: "hydrant",
      from: [-halfW - 18, 4, 0],
      to: [riserX, 4, riserZ],
      diaMm: 150,
    });
  }

  // Vertical Wet Riser & Sprinkler Riser
  pipes.push(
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
    },
    {
      id: "header-pump",
      label: "Pump Room Suction/Delivery Header (200mm)",
      system: "hydrant",
      from: [-halfW + 28, baseY + 10, halfD - 22],
      to: [riserX, baseY + 10, riserZ],
      diaMm: 200,
    }
  );

  // Per-Floor Equipment (Ground 0 to floors - 1)
  for (let f = 0; f < floors; f++) {
    const fy = f * floorHeight;
    const ceilY = fy + floorHeight - 4;

    // Landing Valve + Hose Reel + MCP + Hooter
    nodes.push(
      {
        id: `lv-f${f}`,
        label: `Landing Valve & Hose Reel (F${f})`,
        category: "hydrant",
        floor: f,
        x: riserX + 8,
        y: fy + 10,
        z: riserZ + 6,
        spec: "Single-Headed Gunmetal Landing Valve + 30m First-Aid Hose Reel Drum + Branch Pipe",
        codeRef: "IS 5290 / IS 884",
      },
      {
        id: `mcp-f${f}`,
        label: `MCP + Hooter Strobe (F${f})`,
        category: "alarm",
        floor: f,
        x: riserX + 20,
        y: fy + 12,
        z: riserZ + 8,
        spec: "Addressable Break-Glass Manual Call Point + 24V DC Hooter-cum-Strobe",
        codeRef: "IS 2189",
      },
      {
        id: `ext-f${f}`,
        label: `ABC 6kg & CO2 4.5kg Extinguishers (F${f})`,
        category: "extinguisher",
        floor: f,
        x: halfW - 16,
        y: fy + 7,
        z: 0,
        spec: "IS:15683 ABC Stored Pressure 6 kg + CO2 4.5 kg Fire Extinguisher Stand",
        codeRef: "IS 15683 / IS 2190",
      }
    );

    // Ceiling Sprinklers (4 per floor grid) & Smoke Detectors (2 per floor)
    const sprCoords: [number, number][] = [
      [-halfW * 0.45, -halfD * 0.35],
      [halfW * 0.45, -halfD * 0.35],
      [-halfW * 0.45, halfD * 0.35],
      [halfW * 0.45, halfD * 0.35],
    ];
    sprCoords.forEach(([sx, sz], idx) => {
      nodes.push({
        id: `spr-f${f}-${idx}`,
        label: `Sprinkler Head 68°C (F${f}-${idx + 1})`,
        category: "sprinkler",
        floor: f,
        x: sx,
        y: ceilY,
        z: sz,
        spec: "UL/FM 15mm Brass Pendant Sprinkler (68°C Red Bulb, K-80)",
        codeRef: "IS 15105 / NFPA 13",
      });
    });

    // Floor Sprinkler Branch Pipes
    pipes.push(
      {
        id: `spr-main-f${f}`,
        label: `Floor ${f} Sprinkler Distribution Header`,
        system: "sprinkler",
        from: [sprRiserX, ceilY, sprRiserZ],
        to: [halfW * 0.45, ceilY, -halfD * 0.35],
        diaMm: 65,
      },
      {
        id: `spr-branch-f${f}`,
        label: `Floor ${f} Sprinkler Cross-Branch`,
        system: "sprinkler",
        from: [-halfW * 0.45, ceilY, -halfD * 0.35],
        to: [-halfW * 0.45, ceilY, halfD * 0.35],
        diaMm: 32,
      },
      {
        id: `spr-branch2-f${f}`,
        label: `Floor ${f} Sprinkler Cross-Branch B`,
        system: "sprinkler",
        from: [halfW * 0.45, ceilY, -halfD * 0.35],
        to: [halfW * 0.45, ceilY, halfD * 0.35],
        diaMm: 32,
      }
    );

    // Smoke Detectors
    nodes.push(
      {
        id: `sd-f${f}-1`,
        label: `Optical Smoke Detector (F${f}-A)`,
        category: "alarm",
        floor: f,
        x: -18,
        y: ceilY,
        z: 0,
        spec: "Addressable Photoelectric Smoke Detector on FRLS 2C×1.5 sq.mm Loop",
        codeRef: "IS 2189 / EN 54-7",
      },
      {
        id: `sd-f${f}-2`,
        label: `Optical Smoke Detector (F${f}-B)`,
        category: "alarm",
        floor: f,
        x: 24,
        y: ceilY,
        z: 0,
        spec: "Addressable Photoelectric Smoke Detector on FRLS 2C×1.5 sq.mm Loop",
        codeRef: "IS 2189 / EN 54-7",
      }
    );
  }

  // Terrace OHT & Booster Pump
  nodes.push(
    {
      id: "oht-1",
      label: "Terrace Overhead Fire Tank (OHT)",
      category: "tank",
      floor: 99,
      x: -halfW + 30,
      y: topY + 14,
      z: halfD - 20,
      spec: "Terrace Fire Reserve Tank connected to Downcomer & Booster Pump",
      codeRef: "NBC 2016 Part-IV",
    },
    {
      id: "pump-booster",
      label: "Terrace Fire Booster Pump",
      category: "pump",
      floor: 99,
      x: 10,
      y: topY + 10,
      z: halfD - 20,
      spec: "900 LPM / 3.5 kg/cm² Terrace Booster Pump with Auto Flow Switch",
      codeRef: "NBC 2016 Part-IV",
    }
  );

  return { nodes, pipes };
}

export const BUILDING_PRESETS: BuildingPreset[] = [
  (() => {
    const { nodes, pipes } = buildPresetNodesAndPipes(4, 34, 150, 96, true, true);
    return {
      id: "commercial-highrise",
      name: "Commercial Office Tower",
      nbcGroup: "NBC Group E (Business)",
      subtitle: "Basement Pump Room + G+3 Floors + Terrace OHT + Yard Ring",
      floors: 4,
      floorHeight: 34,
      width: 150,
      depth: 96,
      ugtLitres: 150000,
      ohtLitres: 20000,
      mainPumpSpec: "2280 LPM @ 70m Head (50 HP Electric)",
      jockeyPumpSpec: "180 LPM @ 70m Head (12.5 HP)",
      dieselPumpSpec: "2280 LPM @ 70m Head (Diesel Engine)",
      nodes,
      pipes,
    };
  })(),
  (() => {
    const { nodes, pipes } = buildPresetNodesAndPipes(3, 36, 160, 100, true, true);
    return {
      id: "hospital",
      name: "Multi-Speciality Hospital",
      nbcGroup: "NBC Group C-1 (Institutional / Healthcare)",
      subtitle: "ICU Clean-Agent Suppression + Clinical Wet Riser + Sprinklers",
      floors: 3,
      floorHeight: 36,
      width: 160,
      depth: 100,
      ugtLitres: 200000,
      ohtLitres: 25000,
      mainPumpSpec: "2850 LPM @ 70m Head (75 HP Electric)",
      jockeyPumpSpec: "180 LPM @ 70m Head (15 HP)",
      dieselPumpSpec: "2850 LPM @ 70m Head (Diesel Engine)",
      nodes,
      pipes,
    };
  })(),
  (() => {
    const { nodes, pipes } = buildPresetNodesAndPipes(2, 46, 180, 110, false, true);
    return {
      id: "industrial-warehouse",
      name: "Industrial Plant / Warehouse",
      nbcGroup: "NBC Group G / H (Industrial & Storage)",
      subtitle: "High-Bay Sprinklers + Heavy Yard Hydrant Ring + 2850 LPM Pump House",
      floors: 2,
      floorHeight: 46,
      width: 180,
      depth: 110,
      ugtLitres: 250000,
      ohtLitres: 20000,
      mainPumpSpec: "2850 LPM @ 70m Head (75 HP Electric)",
      jockeyPumpSpec: "180 LPM @ 70m Head (15 HP)",
      dieselPumpSpec: "2850 LPM @ 70m Head (Diesel Engine)",
      nodes,
      pipes,
    };
  })(),
  (() => {
    const { nodes, pipes } = buildPresetNodesAndPipes(3, 38, 170, 105, true, true);
    return {
      id: "shopping-mall",
      name: "Shopping Mall / Retail Complex",
      nbcGroup: "NBC Group D (Assembly / Mercantile)",
      subtitle: "High-Density Sprinklers + Addressable FAS + Atrium Hydrants",
      floors: 3,
      floorHeight: 38,
      width: 170,
      depth: 105,
      ugtLitres: 200000,
      ohtLitres: 25000,
      mainPumpSpec: "2850 LPM @ 80m Head (90 HP Electric)",
      jockeyPumpSpec: "180 LPM @ 80m Head (20 HP)",
      dieselPumpSpec: "2850 LPM @ 80m Head (Diesel Engine)",
      nodes,
      pipes,
    };
  })(),
];
