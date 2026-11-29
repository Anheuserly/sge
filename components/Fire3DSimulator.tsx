"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  Bell,
  Building2,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Eye,
  Flame,
  Layers,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShieldCheck,
  Volume2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  BUILDING_PRESETS,
  type BuildingPreset,
  type BuildingTypeId,
  type EquipmentCategory,
  type SimNode3D,
  type SimulationMode,
} from "@/lib/fire-3d-data";

interface ProjectedPoint {
  x: number;
  y: number;
  depth: number;
  scale: number;
}

function project3D(
  wx: number,
  wy: number,
  wz: number,
  yaw: number,
  pitch: number,
  zoom: number,
  cx: number,
  cy: number
): ProjectedPoint {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const rx = wx * cosY - wz * sinY;
  const rz = wx * sinY + wz * cosY;

  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const ry = wy * cosP - rz * sinP;
  const finalZ = wy * sinP + rz * cosP;

  const cameraDist = 560;
  const perspective = cameraDist / Math.max(120, cameraDist - finalZ);
  const scale = zoom * perspective;

  return {
    x: cx + rx * scale,
    y: cy - ry * scale,
    depth: finalZ,
    scale,
  };
}

function drawBox3D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  yaw: number,
  pitch: number,
  zoom: number,
  cx: number,
  cy: number,
  topColor: string,
  sideColorA: string,
  sideColorB: string,
  strokeColor: string
) {
  const hw = w / 2;
  const hh = h / 2;
  const hd = d / 2;
  const pts = [
    project3D(x - hw, y - hh, z - hd, yaw, pitch, zoom, cx, cy), // 0: bbl
    project3D(x + hw, y - hh, z - hd, yaw, pitch, zoom, cx, cy), // 1: bbr
    project3D(x + hw, y - hh, z + hd, yaw, pitch, zoom, cx, cy), // 2: bfr
    project3D(x - hw, y - hh, z + hd, yaw, pitch, zoom, cx, cy), // 3: bfl
    project3D(x - hw, y + hh, z - hd, yaw, pitch, zoom, cx, cy), // 4: tbl
    project3D(x + hw, y + hh, z - hd, yaw, pitch, zoom, cx, cy), // 5: tbr
    project3D(x + hw, y + hh, z + hd, yaw, pitch, zoom, cx, cy), // 6: tfr
    project3D(x - hw, y + hh, z + hd, yaw, pitch, zoom, cx, cy), // 7: tfl
  ];

  const drawFace = (indices: number[], fill: string) => {
    ctx.beginPath();
    ctx.moveTo(pts[indices[0]].x, pts[indices[0]].y);
    for (let i = 1; i < indices.length; i++) {
      ctx.lineTo(pts[indices[i]].x, pts[indices[i]].y);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1;
    ctx.stroke();
  };

  // Front/Back/Side faces
  drawFace([3, 2, 6, 7], sideColorA);
  drawFace([2, 1, 5, 6], sideColorB);
  drawFace([0, 3, 7, 4], sideColorB);
  // Top face
  drawFace([4, 5, 6, 7], topColor);

  return pts[6];
}

const CATEGORY_COLORS: Record<EquipmentCategory, string> = {
  pump: "#2563eb",
  tank: "#0284c7",
  hydrant: "#dc2626",
  sprinkler: "#ea580c",
  alarm: "#f59e0b",
  suppression: "#7c3aed",
  extinguisher: "#16a34a",
};

const ADDABLE_ITEMS: Array<{
  key: string;
  label: string;
  category: EquipmentCategory;
  spec: string;
  codeRef: string;
}> = [
  {
    key: "sprinkler",
    label: "Sprinkler 68°C",
    category: "sprinkler",
    spec: "UL/FM 15mm Brass Pendant Sprinkler (K-80, 68°C)",
    codeRef: "IS 15105 / NFPA 13",
  },
  {
    key: "detector",
    label: "Smoke Detector",
    category: "alarm",
    spec: "Addressable Photoelectric Smoke Detector (24V DC Loop)",
    codeRef: "IS 2189 / EN 54-7",
  },
  {
    key: "hydrant",
    label: "Landing Valve",
    category: "hydrant",
    spec: "63mm Gunmetal Landing Valve + 2×15m RRL Hose + Branch Pipe",
    codeRef: "IS 5290 / IS 636",
  },
  {
    key: "mcp",
    label: "MCP + Hooter",
    category: "alarm",
    spec: "Break-Glass Manual Call Point + 24V DC Hooter-cum-Strobe",
    codeRef: "IS 2189",
  },
  {
    key: "extinguisher",
    label: "ABC 6kg",
    category: "extinguisher",
    spec: "IS:15683 ABC Stored Pressure 6 kg Fire Extinguisher",
    codeRef: "IS 15683 / IS 2190",
  },
];

interface WalkthroughStep {
  title: string;
  subtitle: string;
  mode: SimulationMode;
  floorCutaway: number | "all";
  yaw: number;
  pitch: number;
  zoom: number;
  focusNodeId: string;
}

const WALKTHROUGH_STEPS: WalkthroughStep[] = [
  {
    title: "1. Standby & Static Water Reserve",
    subtitle:
      "UGT & OHT are full. Jockey pump maintains 7.0 kg/cm² header pressure; FACP monitors all floor loops in green standby.",
    mode: "standby",
    floorCutaway: -1,
    yaw: -0.58,
    pitch: 0.45,
    zoom: 2.15,
    focusNodeId: "ugt-1",
  },
  {
    title: "2. Jockey Pressure Drop Check",
    subtitle:
      "Minor line drop to 6.5 kg/cm² triggers the Jockey Pump automatically to restore 7.0 kg/cm² without starting Main Pumps.",
    mode: "jockey-test",
    floorCutaway: -1,
    yaw: -0.35,
    pitch: 0.38,
    zoom: 2.3,
    focusNodeId: "pump-jockey",
  },
  {
    title: "3. Smoke Detection & FACP Alarm",
    subtitle:
      "Smoke rises on the active Fire Floor. Optical Smoke Detector triggers the Ground FACP, flashing floor Hooter-Strobes & MCPs.",
    mode: "fire-electric",
    floorCutaway: "all",
    yaw: -0.72,
    pitch: 0.44,
    zoom: 1.9,
    focusNodeId: "facp-main",
  },
  {
    title: "4. 68°C Sprinkler Burst & Water Spray",
    subtitle:
      "Ceiling sprinkler bulbs shatter at 68°C, spraying water cones over the fire zone while header pressure drops to 5.2 kg/cm².",
    mode: "fire-electric",
    floorCutaway: 1,
    yaw: -0.48,
    pitch: 0.52,
    zoom: 2.25,
    focusNodeId: "spr-f1-0",
  },
  {
    title: "5. Main Electric Fire Pump Auto-Start",
    subtitle:
      "Pressure switch starts the Main Electric Pump (Star-Delta). High-pressure water surges up the 150mm Wet Riser & Sprinkler Riser.",
    mode: "fire-electric",
    floorCutaway: "all",
    yaw: -0.62,
    pitch: 0.4,
    zoom: 1.85,
    focusNodeId: "pump-main",
  },
  {
    title: "6. Grid Power Fail → Diesel Standby Crank",
    subtitle:
      "On grid failure, Main Electric trips and the 12V/24V Diesel Engine Pump auto-cranks to sustain full 2280–2850 LPM firefighting flow.",
    mode: "fire-diesel",
    floorCutaway: -1,
    yaw: -0.42,
    pitch: 0.4,
    zoom: 2.3,
    focusNodeId: "pump-diesel",
  },
];

export default function Fire3DSimulator() {
  const [buildingId, setBuildingId] = useState<BuildingTypeId>("commercial-highrise");
  const preset: BuildingPreset = useMemo(
    () => BUILDING_PRESETS.find((b) => b.id === buildingId) || BUILDING_PRESETS[0],
    [buildingId]
  );

  const [customNodesByBuilding, setCustomNodesByBuilding] = useState<
    Record<string, SimNode3D[]>
  >({});
  const allNodes = useMemo(
    () => [...preset.nodes, ...(customNodesByBuilding[preset.id] || [])],
    [preset, customNodesByBuilding]
  );

  const [simMode, setSimMode] = useState<SimulationMode>("standby");
  const [fireFloor, setFireFloor] = useState<number>(1);
  const [floorFilter, setFloorFilter] = useState<number | "all">("all");
  const [layers, setLayers] = useState({
    hydrant: true,
    sprinkler: true,
    alarm: true,
    pumpTank: true,
    suppression: true,
  });

  const [placeItemKey, setPlaceItemKey] = useState<string | null>(null);
  const [placeFloor, setPlaceFloor] = useState<number>(0);
  const [selectedNode, setSelectedNode] = useState<SimNode3D | null>(
    preset.nodes.find((n) => n.id === "pump-main") || preset.nodes[0]
  );
  const [showInspector, setShowInspector] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Walkthrough state
  const [walkIdx, setWalkIdx] = useState<number>(0);
  const [walkPlaying, setWalkPlaying] = useState<boolean>(false);

  // Camera state (target + smooth lerp inside render loop)
  const [yaw, setYaw] = useState<number>(-0.62);
  const [pitch, setPitch] = useState<number>(0.42);
  const [zoom, setZoom] = useState<number>(1.85);
  const camCurrentRef = useRef({ yaw: -0.62, pitch: 0.42, zoom: 1.85 });

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{ active: boolean; x: number; y: number; moved: boolean }>({
    active: false,
    x: 0,
    y: 0,
    moved: false,
  });
  const screenNodesRef = useRef<Array<{ node: SimNode3D; sx: number; sy: number }>>([]);

  const applyWalkStep = (idx: number) => {
    const step = WALKTHROUGH_STEPS[idx];
    if (!step) return;
    setWalkIdx(idx);
    setSimMode(step.mode);
    setFloorFilter(step.floorCutaway === 1 ? Math.min(fireFloor, preset.floors - 1) : step.floorCutaway);
    setYaw(step.yaw);
    setPitch(step.pitch);
    setZoom(step.zoom);
    const focus = allNodes.find((n) => n.id === step.focusNodeId);
    if (focus) setSelectedNode(focus);
  };

  // Auto-advance walkthrough when playing
  useEffect(() => {
    if (!walkPlaying) return;
    const timer = setInterval(() => {
      setWalkIdx((prev) => {
        const next = (prev + 1) % WALKTHROUGH_STEPS.length;
        const step = WALKTHROUGH_STEPS[next];
        setSimMode(step.mode);
        setFloorFilter(step.floorCutaway === 1 ? Math.min(fireFloor, preset.floors - 1) : step.floorCutaway);
        setYaw(step.yaw);
        setPitch(step.pitch);
        setZoom(step.zoom);
        const focus = allNodes.find((n) => n.id === step.focusNodeId);
        if (focus) setSelectedNode(focus);
        return next;
      });
    }, 5200);
    return () => clearInterval(timer);
  }, [walkPlaying, fireFloor, preset.floors, allNodes]);

  const toggleBrowserFullscreen = async () => {
    if (!containerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // ignore if blocked
    }
  };

  const telemetry = useMemo(() => {
    if (simMode === "standby") {
      return {
        pressure: "7.0 kg/cm²",
        jockey: "STANDBY",
        mainPump: "OFF (AUTO)",
        dieselPump: "OFF (AUTO)",
        facp: "NORMAL (ALL LOOPS OK)",
        flowLpm: 0,
      };
    }
    if (simMode === "jockey-test") {
      return {
        pressure: "6.5 → 7.0 kg/cm²",
        jockey: "RUNNING (AUTO)",
        mainPump: "OFF (AUTO)",
        dieselPump: "OFF (AUTO)",
        facp: "NORMAL (PRESSURE MAINTAINED)",
        flowLpm: 180,
      };
    }
    if (simMode === "fire-electric") {
      return {
        pressure: "5.2 → 7.2 kg/cm²",
        jockey: "CUT-OUT",
        mainPump: "RUNNING (STAR-DELTA)",
        dieselPump: "STANDBY READY",
        facp: `FIRE ALARM — FLOOR ${fireFloor} ACTIVE`,
        flowLpm: 2280,
      };
    }
    return {
      pressure: "5.0 → 7.0 kg/cm²",
      jockey: "POWER FAIL",
      mainPump: "POWER FAIL (TRIPPED)",
      dieselPump: "RUNNING (24V AUTO CRANK)",
      facp: `FIRE ALARM (BATTERY) — FLOOR ${fireFloor}`,
      flowLpm: 2280,
    };
  }, [simMode, fireFloor]);

  const boqSummary = useMemo(() => {
    const counts = {
      pumps: 0,
      hydrants: 0,
      sprinklers: 0,
      alarms: 0,
      extinguishers: 0,
    };
    for (const n of allNodes) {
      if (n.category === "pump") counts.pumps++;
      else if (n.category === "hydrant") counts.hydrants++;
      else if (n.category === "sprinkler") counts.sprinklers++;
      else if (n.category === "alarm") counts.alarms++;
      else if (n.category === "extinguisher") counts.extinguishers++;
    }
    return counts;
  }, [allNodes]);

  // 3D Render Loop with smooth camera interpolation & realistic particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let tick = 0;

    const render = () => {
      tick += 1;
      // Smooth camera interpolation
      const cur = camCurrentRef.current;
      cur.yaw += (yaw - cur.yaw) * 0.14;
      cur.pitch += (pitch - cur.pitch) * 0.14;
      cur.zoom += (zoom - cur.zoom) * 0.14;

      const cYaw = cur.yaw;
      const cPitch = cur.pitch;
      const cZoom = cur.zoom;

      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (
        canvas.width !== Math.floor(rect.width * dpr) ||
        canvas.height !== Math.floor(rect.height * dpr)
      ) {
        canvas.width = Math.floor(rect.width * dpr);
        canvas.height = Math.floor(rect.height * dpr);
      }
      ctx.save();
      ctx.scale(dpr, dpr);

      const W = rect.width;
      const H = rect.height;
      const cx = showInspector ? W * 0.44 : W * 0.5;
      const cy = H * 0.58;

      // Deep engineering CAD gradient
      const grad = ctx.createRadialGradient(cx, cy * 0.8, 60, cx, cy, Math.max(W, H) * 0.8);
      grad.addColorStop(0, "#152544");
      grad.addColorStop(1, "#080f1e");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Ground blueprint grid
      ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
      ctx.lineWidth = 1;
      for (let gx = -160; gx <= 160; gx += 20) {
        const p1 = project3D(gx, 0, -110, cYaw, cPitch, cZoom, cx, cy);
        const p2 = project3D(gx, 0, 110, cYaw, cPitch, cZoom, cx, cy);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
      for (let gz = -110; gz <= 110; gz += 20) {
        const p1 = project3D(-160, 0, gz, cYaw, cPitch, cZoom, cx, cy);
        const p2 = project3D(160, 0, gz, cYaw, cPitch, cZoom, cx, cy);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }

      const hw = preset.width / 2;
      const hd = preset.depth / 2;
      const fh = preset.floorHeight;

      const floorLevels: Array<{ f: number; y: number; label: string }> = [
        { f: -1, y: -fh, label: "BASEMENT PUMP ROOM" },
      ];
      for (let f = 0; f < preset.floors; f++) {
        floorLevels.push({
          f,
          y: f * fh,
          label: f === 0 ? "GROUND FLOOR" : `FLOOR ${f}`,
        });
      }
      floorLevels.push({ f: 99, y: preset.floors * fh, label: "TERRACE / OHT" });

      // Floor slabs
      for (const fl of floorLevels) {
        if (floorFilter !== "all" && fl.f !== floorFilter) continue;
        const c1 = project3D(-hw, fl.y, -hd, cYaw, cPitch, cZoom, cx, cy);
        const c2 = project3D(hw, fl.y, -hd, cYaw, cPitch, cZoom, cx, cy);
        const c3 = project3D(hw, fl.y, hd, cYaw, cPitch, cZoom, cx, cy);
        const c4 = project3D(-hw, fl.y, hd, cYaw, cPitch, cZoom, cx, cy);

        const isFireFl =
          (simMode === "fire-electric" || simMode === "fire-diesel") &&
          fl.f === fireFloor;

        ctx.beginPath();
        ctx.moveTo(c1.x, c1.y);
        ctx.lineTo(c2.x, c2.y);
        ctx.lineTo(c3.x, c3.y);
        ctx.lineTo(c4.x, c4.y);
        ctx.closePath();

        if (fl.f === -1) {
          ctx.fillStyle = "rgba(30, 58, 138, 0.28)";
        } else if (isFireFl) {
          const pulse = 0.16 + 0.1 * Math.sin(tick * 0.18);
          ctx.fillStyle = `rgba(220, 38, 38, ${pulse})`;
        } else {
          ctx.fillStyle = "rgba(148, 163, 184, 0.08)";
        }
        ctx.fill();
        ctx.strokeStyle = isFireFl
          ? "rgba(248, 113, 113, 0.9)"
          : "rgba(148, 163, 184, 0.35)";
        ctx.lineWidth = isFireFl ? 1.8 : 1;
        ctx.stroke();

        ctx.fillStyle = isFireFl ? "#fca5a5" : "rgba(226, 232, 240, 0.78)";
        ctx.font = "700 10px Inter, sans-serif";
        ctx.fillText(fl.label, c4.x + 6, c4.y - 5);
      }

      // Vertical columns
      if (floorFilter === "all") {
        const cols: [number, number][] = [
          [-hw, -hd],
          [hw, -hd],
          [hw, hd],
          [-hw, hd],
        ];
        ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
        ctx.lineWidth = 1;
        for (const [colX, colZ] of cols) {
          const bot = project3D(colX, -fh, colZ, cYaw, cPitch, cZoom, cx, cy);
          const top = project3D(colX, preset.floors * fh, colZ, cYaw, cPitch, cZoom, cx, cy);
          ctx.beginPath();
          ctx.moveTo(bot.x, bot.y);
          ctx.lineTo(top.x, top.y);
          ctx.stroke();
        }
      }

      // Rising smoke plume on fire floor
      if (
        (simMode === "fire-electric" || simMode === "fire-diesel") &&
        (floorFilter === "all" || floorFilter === fireFloor)
      ) {
        const fy = fireFloor * fh;
        for (let s = 0; s < 14; s++) {
          const phase = ((tick * 0.015 + s * 0.07) % 1);
          const sx = Math.sin(s * 2.1 + tick * 0.03) * 14;
          const sz = Math.cos(s * 1.7 + tick * 0.03) * 10;
          const sy = fy + 4 + phase * (fh - 6);
          const sp = project3D(sx, sy, sz, cYaw, cPitch, cZoom, cx, cy);
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, (5 + phase * 11) * sp.scale * 0.45, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(249, 115, 22, ${(1 - phase) * 0.25})`;
          ctx.fill();
        }
      }

      // Pipes & water flow particles
      for (const pipe of preset.pipes) {
        if (pipe.system === "hydrant" && !layers.hydrant) continue;
        if (pipe.system === "sprinkler" && !layers.sprinkler) continue;

        const pA = project3D(pipe.from[0], pipe.from[1], pipe.from[2], cYaw, cPitch, cZoom, cx, cy);
        const pB = project3D(pipe.to[0], pipe.to[1], pipe.to[2], cYaw, cPitch, cZoom, cx, cy);

        ctx.beginPath();
        ctx.moveTo(pA.x, pA.y);
        ctx.lineTo(pB.x, pB.y);
        ctx.strokeStyle = pipe.system === "hydrant" ? "#ef4444" : "#f97316";
        ctx.lineWidth = Math.max(1.6, (pipe.diaMm / 55) * cZoom * 0.72);
        ctx.stroke();

        if (
          simMode === "fire-electric" ||
          simMode === "fire-diesel" ||
          (simMode === "jockey-test" && pipe.system === "hydrant")
        ) {
          for (let k = 0; k < 4; k++) {
            const t = (tick * 0.022 + k * 0.25) % 1;
            const fx = pA.x + (pB.x - pA.x) * t;
            const fy = pA.y + (pB.y - pA.y) * t;
            ctx.beginPath();
            ctx.arc(fx, fy, 3.2, 0, Math.PI * 2);
            ctx.fillStyle = "#38bdf8";
            ctx.fill();
          }
        }
      }

      // Equipment nodes depth-sorted
      const visibleNodes = allNodes.filter((n) => {
        if (floorFilter !== "all" && n.floor !== floorFilter) return false;
        if (n.category === "hydrant" && !layers.hydrant) return false;
        if (n.category === "sprinkler" && !layers.sprinkler) return false;
        if (n.category === "alarm" && !layers.alarm) return false;
        if ((n.category === "pump" || n.category === "tank") && !layers.pumpTank) return false;
        if ((n.category === "suppression" || n.category === "extinguisher") && !layers.suppression)
          return false;
        return true;
      });

      const projected = visibleNodes
        .map((node) => ({
          node,
          pt: project3D(node.x, node.y, node.z, cYaw, cPitch, cZoom, cx, cy),
        }))
        .sort((a, b) => a.pt.depth - b.pt.depth);

      const hitList: Array<{ node: SimNode3D; sx: number; sy: number }> = [];
      const isFireActive = simMode === "fire-electric" || simMode === "fire-diesel";

      for (const { node, pt } of projected) {
        const isSelected = selectedNode?.id === node.id;

        if (node.category === "tank") {
          drawBox3D(
            ctx,
            node.x,
            node.y,
            node.z,
            26,
            16,
            20,
            cYaw,
            cPitch,
            cZoom,
            cx,
            cy,
            "rgba(56, 189, 248, 0.55)",
            "rgba(14, 165, 233, 0.45)",
            "rgba(2, 132, 199, 0.5)",
            isSelected ? "#fde047" : "#7dd3fc"
          );
        } else if (node.category === "pump") {
          const isRunning =
            (simMode === "jockey-test" && node.id === "pump-jockey") ||
            (simMode === "fire-electric" && node.id === "pump-main") ||
            (simMode === "fire-diesel" && node.id === "pump-diesel");
          drawBox3D(
            ctx,
            node.x,
            node.y,
            node.z,
            14,
            10,
            12,
            cYaw,
            cPitch,
            cZoom,
            cx,
            cy,
            isRunning ? "#38bdf8" : "#3b82f6",
            "#1d4ed8",
            "#1e40af",
            isSelected ? "#fde047" : "#bfdbfe"
          );
          if (isRunning) {
            const haloR = 11 + 4 * Math.sin(tick * 0.25);
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, haloR, 0, Math.PI * 2);
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 2.2;
            ctx.stroke();
          }
        } else if (node.id === "facp-main" || node.category === "suppression") {
          drawBox3D(
            ctx,
            node.x,
            node.y,
            node.z,
            12,
            16,
            8,
            cYaw,
            cPitch,
            cZoom,
            cx,
            cy,
            node.category === "suppression" ? "#a78bfa" : "#fbbf24",
            node.category === "suppression" ? "#7c3aed" : "#d97706",
            node.category === "suppression" ? "#5b21b6" : "#b45309",
            isSelected ? "#fde047" : "#ffffff"
          );
        } else {
          const r =
            (node.category === "hydrant" ? 5.8 : 4.6) *
            Math.max(0.85, pt.scale * 0.5);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
          ctx.fillStyle = CATEGORY_COLORS[node.category];
          ctx.fill();
          ctx.lineWidth = isSelected ? 2.5 : 1.2;
          ctx.strokeStyle = isSelected ? "#fde047" : "#ffffff";
          ctx.stroke();
        }

        // Alarm strobe flash
        if (
          isFireActive &&
          node.category === "alarm" &&
          (node.floor === fireFloor || node.id === "facp-main") &&
          Math.floor(tick / 8) % 2 === 0
        ) {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 12, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(239, 68, 68, 0.45)";
          ctx.fill();
        }

        // Sprinkler spray cone + falling droplets
        if (isFireActive && node.category === "sprinkler" && node.floor === fireFloor) {
          ctx.beginPath();
          ctx.moveTo(pt.x, pt.y);
          ctx.lineTo(pt.x - 13 * pt.scale * 0.45, pt.y + 22 * pt.scale * 0.45);
          ctx.lineTo(pt.x + 13 * pt.scale * 0.45, pt.y + 22 * pt.scale * 0.45);
          ctx.closePath();
          ctx.fillStyle = `rgba(56, 189, 248, ${0.3 + 0.15 * Math.sin(tick * 0.3)})`;
          ctx.fill();
        }

        if (isSelected) {
          ctx.fillStyle = "#fde047";
          ctx.font = "700 11px Inter, sans-serif";
          ctx.fillText(node.label, pt.x + 11, pt.y - 8);
        }

        hitList.push({ node, sx: pt.x, sy: pt.y });
      }

      screenNodesRef.current = hitList;
      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [preset, allNodes, yaw, pitch, zoom, simMode, fireFloor, floorFilter, layers, selectedNode, showInspector]);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setWalkPlaying(false);
    dragRef.current = { active: true, x: e.clientX, y: e.clientY, moved: false };
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragRef.current.moved = true;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
    setYaw((y) => y + dx * 0.009);
    setPitch((p) => Math.max(-0.2, Math.min(1.25, p + dy * 0.007)));
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;
    if (wasMoved) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    if (placeItemKey) {
      const tpl = ADDABLE_ITEMS.find((i) => i.key === placeItemKey);
      if (tpl) {
        const randX = Math.round(((mx / rect.width) - 0.5) * preset.width * 0.85);
        const randZ = Math.round(((my / rect.height) - 0.55) * preset.depth * 0.7);
        const fy =
          placeFloor * preset.floorHeight +
          (tpl.category === "sprinkler" || tpl.category === "alarm"
            ? preset.floorHeight - 4
            : 10);
        const newNode: SimNode3D = {
          id: `custom-${Date.now()}`,
          label: `${tpl.label} (F${placeFloor})`,
          category: tpl.category,
          floor: placeFloor,
          x: Math.max(-preset.width * 0.45, Math.min(preset.width * 0.45, randX)),
          y: fy,
          z: Math.max(-preset.depth * 0.42, Math.min(preset.depth * 0.42, randZ)),
          spec: tpl.spec,
          codeRef: tpl.codeRef,
        };
        setCustomNodesByBuilding((prev) => ({
          ...prev,
          [preset.id]: [...(prev[preset.id] || []), newNode],
        }));
        setSelectedNode(newNode);
        setPlaceItemKey(null);
      }
      return;
    }

    let best: SimNode3D | null = null;
    let bestDist = 20;
    for (const item of screenNodesRef.current) {
      const dist = Math.hypot(item.sx - mx, item.sy - my);
      if (dist < bestDist) {
        bestDist = dist;
        best = item.node;
      }
    }
    if (best) setSelectedNode(best);
  };

  const currentStep = WALKTHROUGH_STEPS[walkIdx];

  return (
    <div
      ref={containerRef}
      style={{
        position: "relative",
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        background: "#080f1e",
        fontFamily: "var(--font-body), Inter, -apple-system, sans-serif",
      }}
    >
      {/* Full-Screen 3D Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onWheel={(e) => {
          setZoom((z) => Math.max(0.95, Math.min(3.4, z - e.deltaY * 0.0012)));
        }}
        style={{
          width: "100%",
          height: "100%",
          display: "block",
          cursor: placeItemKey ? "crosshair" : "grab",
          touchAction: "none",
        }}
      />

      {/* TOP FLOATING HUD */}
      <div
        style={{
          position: "absolute",
          top: 12,
          left: 14,
          right: 14,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          pointerEvents: "none",
        }}
      >
        {/* Left: Brand + Building + Cutaway */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 8,
            background: "rgba(15, 23, 42, 0.85)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(148, 163, 184, 0.25)",
            borderRadius: 12,
            padding: "7px 10px",
            pointerEvents: "auto",
          }}
        >
          <Link
            href="/tools"
            style={{
              color: "#e2e8f0",
              textDecoration: "none",
              fontSize: 12,
              fontWeight: 700,
              padding: "5px 9px",
              borderRadius: 7,
              background: "rgba(255,255,255,0.08)",
            }}
          >
            ← Tools
          </Link>
          <Building2 size={16} color="#f87171" />
          <select
            value={buildingId}
            onChange={(e) => {
              const nextId = e.target.value as BuildingTypeId;
              setBuildingId(nextId);
              setFloorFilter("all");
              setFireFloor(1);
            }}
            style={hudSelectStyle}
          >
            {BUILDING_PRESETS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} ({b.nbcGroup})
              </option>
            ))}
          </select>

          <select
            value={String(floorFilter)}
            onChange={(e) =>
              setFloorFilter(e.target.value === "all" ? "all" : Number(e.target.value))
            }
            style={hudSelectStyle}
          >
            <option value="all">Full 3D Building</option>
            <option value="-1">Cutaway: Basement Pump Room</option>
            {Array.from({ length: preset.floors }).map((_, f) => (
              <option key={f} value={f}>
                Cutaway: {f === 0 ? "Ground Floor" : `Floor ${f}`}
              </option>
            ))}
            <option value="99">Cutaway: Terrace / OHT</option>
          </select>
        </div>

        {/* Right: Quick Sim Modes + Camera + Inspector Toggle */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 6,
            background: "rgba(15, 23, 42, 0.85)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(148, 163, 184, 0.25)",
            borderRadius: 12,
            padding: "7px 10px",
            pointerEvents: "auto",
          }}
        >
          <button
            type="button"
            onClick={() => {
              setWalkPlaying(false);
              setSimMode("standby");
            }}
            style={hudSimBtn(simMode === "standby", "#059669")}
          >
            <ShieldCheck size={13} /> Standby
          </button>
          <button
            type="button"
            onClick={() => {
              setWalkPlaying(false);
              setSimMode("jockey-test");
            }}
            style={hudSimBtn(simMode === "jockey-test", "#0284c7")}
          >
            <Droplets size={13} /> Jockey
          </button>
          <button
            type="button"
            onClick={() => {
              setWalkPlaying(false);
              setSimMode("fire-electric");
            }}
            style={hudSimBtn(simMode === "fire-electric", "#dc2626")}
          >
            <Flame size={13} /> Fire Drill
          </button>
          <button
            type="button"
            onClick={() => {
              setWalkPlaying(false);
              setSimMode("fire-diesel");
            }}
            style={hudSimBtn(simMode === "fire-diesel", "#d97706")}
          >
            <AlertTriangle size={13} /> Diesel
          </button>

          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(3.4, z + 0.25))}
            style={hudIconBtn}
            title="Zoom In"
          >
            <ZoomIn size={14} />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.95, z - 0.25))}
            style={hudIconBtn}
            title="Zoom Out"
          >
            <ZoomOut size={14} />
          </button>
          <button
            type="button"
            onClick={() => {
              setWalkPlaying(false);
              setYaw(-0.62);
              setPitch(0.42);
              setZoom(1.85);
            }}
            style={hudIconBtn}
            title="Reset View"
          >
            <RotateCcw size={14} />
          </button>
          <button
            type="button"
            onClick={() => void toggleBrowserFullscreen()}
            style={hudIconBtn}
            title="Fullscreen"
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
          <button
            type="button"
            onClick={() => setShowInspector((v) => !v)}
            style={hudSimBtn(showInspector, "#334155")}
          >
            {showInspector ? "Hide Panel" : "Show Panel"}
          </button>
        </div>
      </div>

      {/* RIGHT FLOATING ENGINEERING PANEL */}
      {showInspector && (
        <aside
          style={{
            position: "absolute",
            top: 72,
            right: 14,
            bottom: 94,
            width: 345,
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          {/* Telemetry */}
          <div style={glassCard}>
            <div style={glassTitle}>
              <Activity size={14} color="#38bdf8" /> Pump Room &amp; FACP Telemetry
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, fontSize: 11.5 }}>
              <div style={teleBox}>
                <span>Header Pressure</span>
                <strong>{telemetry.pressure}</strong>
              </div>
              <div style={teleBox}>
                <span>Flow Rate</span>
                <strong>{telemetry.flowLpm} LPM</strong>
              </div>
              <div style={teleBox}>
                <span>Main Electric</span>
                <strong>{telemetry.mainPump}</strong>
              </div>
              <div style={teleBox}>
                <span>Diesel / Jockey</span>
                <strong>
                  {simMode === "fire-diesel" ? telemetry.dieselPump : telemetry.jockey}
                </strong>
              </div>
            </div>
            <div
              style={{
                marginTop: 7,
                padding: "6px 9px",
                borderRadius: 7,
                fontSize: 11,
                fontWeight: 700,
                background:
                  simMode === "fire-electric" || simMode === "fire-diesel"
                    ? "rgba(220, 38, 38, 0.22)"
                    : "rgba(16, 185, 129, 0.18)",
                color:
                  simMode === "fire-electric" || simMode === "fire-diesel"
                    ? "#fca5a5"
                    : "#6ee7b7",
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              {simMode === "fire-electric" || simMode === "fire-diesel" ? (
                <Volume2 size={13} />
              ) : (
                <Bell size={13} />
              )}
              {telemetry.facp}
            </div>
          </div>

          {/* Layers */}
          <div style={glassCard}>
            <div style={glassTitle}>
              <Layers size={14} color="#fbbf24" /> System Layers
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
              {(
                [
                  ["hydrant", "Hydrants"],
                  ["sprinkler", "Sprinklers"],
                  ["alarm", "Fire Alarm"],
                  ["pumpTank", "Pumps/Tanks"],
                  ["suppression", "FM-200/Ext"],
                ] as const
              ).map(([k, lbl]) => (
                <label
                  key={k}
                  style={{
                    fontSize: 11,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    padding: "3px 8px",
                    borderRadius: 999,
                    background: layers[k] ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.03)",
                    color: "#e2e8f0",
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={layers[k]}
                    onChange={(e) => setLayers({ ...layers, [k]: e.target.checked })}
                  />
                  {lbl}
                </label>
              ))}
            </div>
          </div>

          {/* Place Equipment */}
          <div style={glassCard}>
            <div style={glassTitle}>
              <Plus size={14} color="#f87171" /> Add Equipment on Floor
            </div>
            <div style={{ display: "flex", gap: 6, marginBottom: 6 }}>
              <select
                value={placeFloor}
                onChange={(e) => setPlaceFloor(Number(e.target.value))}
                style={{ ...hudSelectStyle, flex: 1, height: 28, fontSize: 11.5 }}
              >
                {Array.from({ length: preset.floors }).map((_, f) => (
                  <option key={f} value={f}>
                    Place on: {f === 0 ? "Ground Floor" : `Floor ${f}`}
                  </option>
                ))}
              </select>
              {placeItemKey && (
                <button
                  type="button"
                  onClick={() => setPlaceItemKey(null)}
                  style={{ ...hudIconBtn, width: "auto", padding: "0 8px", fontSize: 11 }}
                >
                  Cancel
                </button>
              )}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
              {ADDABLE_ITEMS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setPlaceItemKey(item.key)}
                  style={{
                    padding: "4px 8px",
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 600,
                    border:
                      placeItemKey === item.key
                        ? "1px solid #f87171"
                        : "1px solid rgba(148,163,184,0.28)",
                    background:
                      placeItemKey === item.key
                        ? "rgba(220,38,38,0.28)"
                        : "rgba(255,255,255,0.06)",
                    color: "#f1f5f9",
                    cursor: "pointer",
                  }}
                >
                  + {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Component Inspector */}
          {selectedNode && (
            <div style={glassCard}>
              <div style={glassTitle}>
                <Eye size={14} color="#fde047" /> Selected Component
              </div>
              <div style={{ fontSize: 13, fontWeight: 800, color: "#fde047" }}>
                {selectedNode.label}
              </div>
              <div style={{ fontSize: 11.5, color: "#cbd5e1", marginTop: 3, lineHeight: 1.4 }}>
                {selectedNode.spec}
              </div>
              <div style={{ fontSize: 10.5, color: "#7dd3fc", marginTop: 4, fontWeight: 700 }}>
                Code: {selectedNode.codeRef}
              </div>
            </div>
          )}

          {/* Auto BOQ */}
          <div style={glassCard}>
            <div style={glassTitle}>Live Building BOQ</div>
            <div style={{ fontSize: 11.5, color: "#cbd5e1", lineHeight: 1.6 }}>
              <div>
                <strong>Reserve:</strong> {(preset.ugtLitres / 1000).toLocaleString()} KL UGT +{" "}
                {(preset.ohtLitres / 1000).toLocaleString()} KL OHT
              </div>
              <div>
                <strong>Main Pump:</strong> {preset.mainPumpSpec}
              </div>
              <div>
                <strong>Items:</strong> {boqSummary.pumps} Pumps • {boqSummary.hydrants} Hydrants •{" "}
                {boqSummary.sprinklers} Sprinklers • {boqSummary.alarms} FAS •{" "}
                {boqSummary.extinguishers} Ext.
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* BOTTOM GUIDED SIMULATION WALKTHROUGH BAR */}
      <div
        style={{
          position: "absolute",
          bottom: 12,
          left: 14,
          right: 14,
          background: "rgba(15, 23, 42, 0.9)",
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(148, 163, 184, 0.3)",
          borderRadius: 14,
          padding: "10px 16px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          color: "#ffffff",
        }}
      >
        <div style={{ flex: 1, minWidth: 260 }}>
          <div style={{ fontSize: 12.5, fontWeight: 800, color: "#fde047" }}>
            {currentStep.title}
          </div>
          <div style={{ fontSize: 11.5, color: "#cbd5e1", marginTop: 2 }}>
            {currentStep.subtitle}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <button
            type="button"
            onClick={() => {
              setWalkPlaying(false);
              applyWalkStep((walkIdx - 1 + WALKTHROUGH_STEPS.length) % WALKTHROUGH_STEPS.length);
            }}
            style={hudIconBtn}
            title="Previous Step"
          >
            <ChevronLeft size={16} />
          </button>

          <button
            type="button"
            onClick={() => {
              if (!walkPlaying) applyWalkStep(walkIdx);
              setWalkPlaying((p) => !p);
            }}
            style={{
              height: 32,
              padding: "0 13px",
              borderRadius: 8,
              border: "none",
              background: walkPlaying ? "#d97706" : "#9f2d20",
              color: "#ffffff",
              fontSize: 12,
              fontWeight: 800,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            {walkPlaying ? <Pause size={14} /> : <Play size={14} />}
            {walkPlaying ? "Pause Walkthrough" : "Play Guided Walkthrough"}
          </button>

          <button
            type="button"
            onClick={() => {
              setWalkPlaying(false);
              applyWalkStep((walkIdx + 1) % WALKTHROUGH_STEPS.length);
            }}
            style={hudIconBtn}
            title="Next Step"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

const hudSelectStyle: React.CSSProperties = {
  height: 30,
  borderRadius: 7,
  border: "1px solid rgba(148, 163, 184, 0.35)",
  background: "#1e293b",
  color: "#f8fafc",
  fontSize: 12,
  fontWeight: 700,
  padding: "0 8px",
};

const hudSimBtn = (active: boolean, color: string): React.CSSProperties => ({
  height: 30,
  padding: "0 10px",
  borderRadius: 7,
  border: active ? `1px solid ${color}` : "1px solid rgba(148, 163, 184, 0.28)",
  background: active ? color : "rgba(255,255,255,0.06)",
  color: "#ffffff",
  fontSize: 11.5,
  fontWeight: 700,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: 5,
});

const hudIconBtn: React.CSSProperties = {
  width: 30,
  height: 30,
  borderRadius: 7,
  border: "1px solid rgba(148, 163, 184, 0.28)",
  background: "rgba(255,255,255,0.08)",
  color: "#f8fafc",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
};

const glassCard: React.CSSProperties = {
  background: "rgba(15, 23, 42, 0.84)",
  backdropFilter: "blur(10px)",
  border: "1px solid rgba(148, 163, 184, 0.25)",
  borderRadius: 12,
  padding: "11px 12px",
  color: "#f8fafc",
};

const glassTitle: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 800,
  textTransform: "uppercase",
  letterSpacing: "0.06em",
  color: "#94a3b8",
  marginBottom: 7,
  display: "flex",
  alignItems: "center",
  gap: 6,
};

const teleBox: React.CSSProperties = {
  background: "rgba(255,255,255,0.05)",
  borderRadius: 7,
  padding: "5px 7px",
  display: "flex",
  flexDirection: "column",
  gap: 1,
  color: "#f8fafc",
};
