"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  Bell,
  Building2,
  Droplets,
  Eye,
  Flame,
  Layers,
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

  const cameraDist = 520;
  const perspective = cameraDist / Math.max(120, cameraDist - finalZ);
  const scale = zoom * perspective;

  return {
    x: cx + rx * scale,
    y: cy - ry * scale,
    depth: finalZ,
    scale,
  };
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
    label: "Sprinkler Head (68°C)",
    category: "sprinkler",
    spec: "UL/FM 15mm Brass Pendant Sprinkler (K-80, 68°C)",
    codeRef: "IS 15105 / NFPA 13",
  },
  {
    key: "detector",
    label: "Optical Smoke Detector",
    category: "alarm",
    spec: "Addressable Photoelectric Smoke Detector (24V DC Loop)",
    codeRef: "IS 2189 / EN 54-7",
  },
  {
    key: "hydrant",
    label: "Landing Valve + Hose Box",
    category: "hydrant",
    spec: "63mm Gunmetal Landing Valve + 2×15m RRL Hose + Branch Pipe",
    codeRef: "IS 5290 / IS 636",
  },
  {
    key: "mcp",
    label: "MCP + Hooter Strobe",
    category: "alarm",
    spec: "Break-Glass Manual Call Point + 24V DC Hooter-cum-Strobe",
    codeRef: "IS 2189",
  },
  {
    key: "extinguisher",
    label: "ABC 6kg Extinguisher",
    category: "extinguisher",
    spec: "IS:15683 ABC Stored Pressure 6 kg Fire Extinguisher",
    codeRef: "IS 15683 / IS 2190",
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

  // Camera state
  const [yaw, setYaw] = useState<number>(-0.62);
  const [pitch, setPitch] = useState<number>(0.42);
  const [zoom, setZoom] = useState<number>(1.85);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{ active: boolean; x: number; y: number; moved: boolean }>({
    active: false,
    x: 0,
    y: 0,
    moved: false,
  });
  const screenNodesRef = useRef<Array<{ node: SimNode3D; sx: number; sy: number }>>([]);

  // Live telemetry values derived from simMode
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
      dieselPump: "RUNNING (12V/24V AUTO CRANK)",
      facp: `FIRE ALARM (BATTERY BACKUP) — FLOOR ${fireFloor}`,
      flowLpm: 2280,
    };
  }, [simMode, fireFloor]);

  // Auto-BOQ summary
  const boqSummary = useMemo(() => {
    const counts = {
      pumps: 0,
      tanks: 0,
      hydrants: 0,
      sprinklers: 0,
      alarms: 0,
      extinguishers: 0,
      suppression: 0,
    };
    for (const n of allNodes) {
      if (n.category === "pump") counts.pumps++;
      else if (n.category === "tank") counts.tanks++;
      else if (n.category === "hydrant") counts.hydrants++;
      else if (n.category === "sprinkler") counts.sprinklers++;
      else if (n.category === "alarm") counts.alarms++;
      else if (n.category === "extinguisher") counts.extinguishers++;
      else if (n.category === "suppression") counts.suppression++;
    }
    return counts;
  }, [allNodes]);

  // 3D Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let tick = 0;

    const render = () => {
      tick += 1;
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== Math.floor(rect.width * dpr) || canvas.height !== Math.floor(rect.height * dpr)) {
        canvas.width = Math.floor(rect.width * dpr);
        canvas.height = Math.floor(rect.height * dpr);
      }
      ctx.save();
      ctx.scale(dpr, dpr);

      const W = rect.width;
      const H = rect.height;
      const cx = W * 0.5;
      const cy = H * 0.62;

      // Dark Blueprint Background
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#0b1324");
      grad.addColorStop(1, "#132038");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Subtle Blueprint Grid on Ground Plane (y=0)
      ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
      ctx.lineWidth = 1;
      for (let gx = -140; gx <= 140; gx += 20) {
        const p1 = project3D(gx, 0, -100, yaw, pitch, zoom, cx, cy);
        const p2 = project3D(gx, 0, 100, yaw, pitch, zoom, cx, cy);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
      for (let gz = -100; gz <= 100; gz += 20) {
        const p1 = project3D(-140, 0, gz, yaw, pitch, zoom, cx, cy);
        const p2 = project3D(140, 0, gz, yaw, pitch, zoom, cx, cy);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }

      const hw = preset.width / 2;
      const hd = preset.depth / 2;
      const fh = preset.floorHeight;

      // Draw Floors (-1 Basement, 0..floors-1, Terrace)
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
      floorLevels.push({
        f: 99,
        y: preset.floors * fh,
        label: "TERRACE / OHT",
      });

      // Draw Floor Slabs & Wireframe Columns
      for (const fl of floorLevels) {
        if (floorFilter !== "all" && fl.f !== floorFilter) continue;
        const c1 = project3D(-hw, fl.y, -hd, yaw, pitch, zoom, cx, cy);
        const c2 = project3D(hw, fl.y, -hd, yaw, pitch, zoom, cx, cy);
        const c3 = project3D(hw, fl.y, hd, yaw, pitch, zoom, cx, cy);
        const c4 = project3D(-hw, fl.y, hd, yaw, pitch, zoom, cx, cy);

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
          ctx.fillStyle = "rgba(30, 58, 138, 0.25)";
        } else if (isFireFl) {
          const pulse = 0.14 + 0.1 * Math.sin(tick * 0.18);
          ctx.fillStyle = `rgba(220, 38, 38, ${pulse})`;
        } else {
          ctx.fillStyle = "rgba(148, 163, 184, 0.08)";
        }
        ctx.fill();
        ctx.strokeStyle = isFireFl
          ? "rgba(248, 113, 113, 0.85)"
          : "rgba(148, 163, 184, 0.35)";
        ctx.lineWidth = isFireFl ? 1.6 : 1;
        ctx.stroke();

        // Floor label
        ctx.fillStyle = isFireFl ? "#fca5a5" : "rgba(203, 213, 225, 0.72)";
        ctx.font = "700 10px Inter, sans-serif";
        ctx.fillText(fl.label, c4.x + 4, c4.y - 4);
      }

      // Draw Vertical Structural Columns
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
          const bot = project3D(colX, -fh, colZ, yaw, pitch, zoom, cx, cy);
          const top = project3D(colX, preset.floors * fh, colZ, yaw, pitch, zoom, cx, cy);
          ctx.beginPath();
          ctx.moveTo(bot.x, bot.y);
          ctx.lineTo(top.x, top.y);
          ctx.stroke();
        }
      }

      // Draw Pipes (Hydrant & Sprinkler Networks)
      for (const pipe of preset.pipes) {
        if (pipe.system === "hydrant" && !layers.hydrant) continue;
        if (pipe.system === "sprinkler" && !layers.sprinkler) continue;

        const pA = project3D(pipe.from[0], pipe.from[1], pipe.from[2], yaw, pitch, zoom, cx, cy);
        const pB = project3D(pipe.to[0], pipe.to[1], pipe.to[2], yaw, pitch, zoom, cx, cy);

        ctx.beginPath();
        ctx.moveTo(pA.x, pA.y);
        ctx.lineTo(pB.x, pB.y);
        ctx.strokeStyle = pipe.system === "hydrant" ? "#ef4444" : "#f97316";
        ctx.lineWidth = Math.max(1.5, (pipe.diaMm / 55) * zoom * 0.7);
        ctx.stroke();

        // Animated water flow pulses when pumps run
        if (
          simMode === "fire-electric" ||
          simMode === "fire-diesel" ||
          (simMode === "jockey-test" && pipe.system === "hydrant")
        ) {
          for (let k = 0; k < 3; k++) {
            const t = ((tick * 0.02 + k * 0.33) % 1);
            const fx = pA.x + (pB.x - pA.x) * t;
            const fy = pA.y + (pB.y - pA.y) * t;
            ctx.beginPath();
            ctx.arc(fx, fy, 3.2, 0, Math.PI * 2);
            ctx.fillStyle = "#38bdf8";
            ctx.fill();
          }
        }
      }

      // Filter & Depth-Sort 3D Nodes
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
          pt: project3D(node.x, node.y, node.z, yaw, pitch, zoom, cx, cy),
        }))
        .sort((a, b) => a.pt.depth - b.pt.depth);

      const hitList: Array<{ node: SimNode3D; sx: number; sy: number }> = [];

      for (const { node, pt } of projected) {
        const isSelected = selectedNode?.id === node.id;
        const baseColor = CATEGORY_COLORS[node.category];
        const isFireActive = simMode === "fire-electric" || simMode === "fire-diesel";

        // Draw 3D-ish Tanks & Pumps slightly larger
        if (node.category === "tank") {
          const w = 22 * pt.scale * 0.6;
          const h = 14 * pt.scale * 0.6;
          ctx.fillStyle = "rgba(14, 165, 233, 0.45)";
          ctx.strokeStyle = isSelected ? "#fde047" : "#38bdf8";
          ctx.lineWidth = isSelected ? 2.5 : 1.5;
          ctx.fillRect(pt.x - w / 2, pt.y - h / 2, w, h);
          ctx.strokeRect(pt.x - w / 2, pt.y - h / 2, w, h);
        } else {
          const r =
            (node.category === "pump" ? 7.5 : node.category === "hydrant" ? 5.5 : 4.5) *
            Math.max(0.8, pt.scale * 0.55);

          ctx.beginPath();
          ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
          ctx.fillStyle = baseColor;
          ctx.fill();
          ctx.lineWidth = isSelected ? 2.5 : 1.2;
          ctx.strokeStyle = isSelected ? "#fde047" : "#ffffff";
          ctx.stroke();

          // Pump Running Halo
          if (
            node.category === "pump" &&
            ((simMode === "jockey-test" && node.id === "pump-jockey") ||
              (simMode === "fire-electric" && node.id === "pump-main") ||
              (simMode === "fire-diesel" && node.id === "pump-diesel"))
          ) {
            const haloR = r + 4 + 3 * Math.sin(tick * 0.25);
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, haloR, 0, Math.PI * 2);
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 2;
            ctx.stroke();
          }

          // Alarm Strobe Flash on Fire Floor
          if (
            isFireActive &&
            node.category === "alarm" &&
            (node.floor === fireFloor || node.id === "facp-main")
          ) {
            if (Math.floor(tick / 8) % 2 === 0) {
              ctx.beginPath();
              ctx.arc(pt.x, pt.y, r + 6, 0, Math.PI * 2);
              ctx.fillStyle = "rgba(239, 68, 68, 0.45)";
              ctx.fill();
            }
          }

          // Sprinkler Water Spray Cone on Fire Floor
          if (isFireActive && node.category === "sprinkler" && node.floor === fireFloor) {
            ctx.beginPath();
            ctx.moveTo(pt.x, pt.y);
            ctx.lineTo(pt.x - 10 * pt.scale * 0.5, pt.y + 18 * pt.scale * 0.5);
            ctx.lineTo(pt.x + 10 * pt.scale * 0.5, pt.y + 18 * pt.scale * 0.5);
            ctx.closePath();
            ctx.fillStyle = `rgba(56, 189, 248, ${0.35 + 0.15 * Math.sin(tick * 0.3)})`;
            ctx.fill();
          }
        }

        if (isSelected) {
          ctx.fillStyle = "#fde047";
          ctx.font = "700 10.5px Inter, sans-serif";
          ctx.fillText(node.label, pt.x + 9, pt.y - 6);
        }

        hitList.push({ node, sx: pt.x, sy: pt.y });
      }

      screenNodesRef.current = hitList;
      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [preset, allNodes, yaw, pitch, zoom, simMode, fireFloor, floorFilter, layers, selectedNode]);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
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

    // Place mode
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

    // Select nearest 3D node
    let best: SimNode3D | null = null;
    let bestDist = 18;
    for (const item of screenNodesRef.current) {
      const dist = Math.hypot(item.sx - mx, item.sy - my);
      if (dist < bestDist) {
        bestDist = dist;
        best = item.node;
      }
    }
    if (best) setSelectedNode(best);
  };

  return (
    <div style={{ background: "#f1f5f9", minHeight: "100vh", padding: "20px 20px 48px" }}>
      <div style={{ maxWidth: 1420, margin: "0 auto" }}>
        {/* Header Bar */}
        <header
          style={{
            background: "#ffffff",
            border: "1px solid #dbe2ea",
            borderRadius: 14,
            padding: "16px 20px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: "#9f2d20", letterSpacing: "0.1em", textTransform: "uppercase" }}>
              Shree Ganesh Enterprises • Interactive 3D MEP Lab
            </div>
            <h1 style={{ margin: "3px 0 2px", fontSize: 21, fontWeight: 800, color: "#142234" }}>
              3D Fire Fighting, Sprinkler &amp; Fire Alarm System Simulator
            </h1>
            <div style={{ fontSize: 12.5, color: "#64748b" }}>
              Drag 360° to orbit • Click any pump, valve, sprinkler or detector to inspect • Place new equipment • Run live Fire Drills
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <Link href="/tools" style={navBtnStyle}>
              ← All Calculators
            </Link>
            <Link href="/offer" style={{ ...navBtnStyle, background: "#9f2d20", color: "#fff", border: "none" }}>
              Request Free Fire Audit
            </Link>
          </div>
        </header>

        {/* Building Selector + Live Simulation Bar */}
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #dbe2ea",
            borderRadius: 12,
            padding: "12px 16px",
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            <Building2 size={17} color="#9f2d20" />
            <select
              value={buildingId}
              onChange={(e) => {
                const nextId = e.target.value as BuildingTypeId;
                setBuildingId(nextId);
                setFloorFilter("all");
                setFireFloor(1);
                const nextPreset = BUILDING_PRESETS.find((b) => b.id === nextId);
                if (nextPreset) setSelectedNode(nextPreset.nodes[0]);
              }}
              style={{
                height: 36,
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                padding: "0 10px",
                fontWeight: 700,
                fontSize: 13,
              }}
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
              style={{
                height: 36,
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                padding: "0 10px",
                fontSize: 12.5,
                fontWeight: 600,
              }}
            >
              <option value="all">View: Full 3D Building</option>
              <option value="-1">Cutaway: Basement Pump Room</option>
              {Array.from({ length: preset.floors }).map((_, f) => (
                <option key={f} value={f}>
                  Cutaway: {f === 0 ? "Ground Floor" : `Floor ${f}`}
                </option>
              ))}
              <option value="99">Cutaway: Terrace / OHT</option>
            </select>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            <button
              type="button"
              onClick={() => setSimMode("standby")}
              style={simBtnStyle(simMode === "standby", "#047857")}
            >
              <ShieldCheck size={14} /> Normal Standby
            </button>
            <button
              type="button"
              onClick={() => setSimMode("jockey-test")}
              style={simBtnStyle(simMode === "jockey-test", "#0284c7")}
            >
              <Droplets size={14} /> Jockey Test
            </button>
            <button
              type="button"
              onClick={() => setSimMode("fire-electric")}
              style={simBtnStyle(simMode === "fire-electric", "#dc2626")}
            >
              <Flame size={14} /> Fire Drill (Main Pump)
            </button>
            <button
              type="button"
              onClick={() => setSimMode("fire-diesel")}
              style={simBtnStyle(simMode === "fire-diesel", "#b45309")}
            >
              <AlertTriangle size={14} /> Power Fail (Diesel)
            </button>
          </div>
        </div>

        {/* Main 3D Viewport + Engineering Sidebar */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1.55fr) 390px",
            gap: 16,
            alignItems: "start",
          }}
        >
          {/* 3D Canvas Container */}
          <div style={{ position: "relative", borderRadius: 14, overflow: "hidden", border: "1px solid #1e293b", boxShadow: "0 12px 32px rgba(15, 23, 42, 0.18)" }}>
            <canvas
              ref={canvasRef}
              onPointerDown={handleCanvasPointerDown}
              onPointerMove={handleCanvasPointerMove}
              onPointerUp={handleCanvasPointerUp}
              style={{
                width: "100%",
                height: 560,
                display: "block",
                cursor: placeItemKey ? "crosshair" : "grab",
                touchAction: "none",
              }}
            />

            {/* Top-left Overlay: Camera & Fire Floor */}
            <div
              style={{
                position: "absolute",
                top: 12,
                left: 12,
                display: "flex",
                flexWrap: "wrap",
                gap: 6,
              }}
            >
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(3.2, z + 0.25))}
                style={overlayBtnStyle}
                title="Zoom In"
              >
                <ZoomIn size={15} />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1.0, z - 0.25))}
                style={overlayBtnStyle}
                title="Zoom Out"
              >
                <ZoomOut size={15} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setYaw(-0.62);
                  setPitch(0.42);
                  setZoom(1.85);
                }}
                style={overlayBtnStyle}
                title="Reset Camera"
              >
                <RotateCcw size={15} />
              </button>

              {(simMode === "fire-electric" || simMode === "fire-diesel") && (
                <select
                  value={fireFloor}
                  onChange={(e) => setFireFloor(Number(e.target.value))}
                  style={{
                    height: 32,
                    borderRadius: 8,
                    background: "rgba(220, 38, 38, 0.92)",
                    color: "#fff",
                    border: "1px solid #fca5a5",
                    fontSize: 12,
                    fontWeight: 700,
                    padding: "0 8px",
                  }}
                >
                  {Array.from({ length: preset.floors }).map((_, f) => (
                    <option key={f} value={f}>
                      Fire Zone: {f === 0 ? "Ground Floor" : `Floor ${f}`}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Bottom-left Legend */}
            <div
              style={{
                position: "absolute",
                bottom: 12,
                left: 12,
                right: 12,
                display: "flex",
                flexWrap: "wrap",
                gap: 10,
                background: "rgba(15, 23, 42, 0.82)",
                backdropFilter: "blur(6px)",
                padding: "7px 12px",
                borderRadius: 9,
                fontSize: 11,
                color: "#e2e8f0",
              }}
            >
              <span><i style={dotStyle("#2563eb")} /> Fire Pumps</span>
              <span><i style={dotStyle("#0284c7")} /> UGT / OHT Tanks</span>
              <span><i style={dotStyle("#dc2626")} /> Hydrants &amp; Wet Riser</span>
              <span><i style={dotStyle("#ea580c")} /> Sprinklers</span>
              <span><i style={dotStyle("#f59e0b")} /> FACP / Smoke / MCP</span>
              <span><i style={dotStyle("#7c3aed")} /> FM-200 Clean Agent</span>
              <span><i style={dotStyle("#16a34a")} /> Extinguishers</span>
            </div>
          </div>

          {/* Right Engineering & Control Panel */}
          <aside style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {/* Live Pump House & FACP Telemetry */}
            <div style={panelStyle}>
              <div style={panelHeaderStyle}>
                <Activity size={15} color="#9f2d20" /> Live Pump House &amp; FACP Status
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, fontSize: 12 }}>
                <div style={statBoxStyle}>
                  <span style={statLabelStyle}>Header Pressure</span>
                  <strong>{telemetry.pressure}</strong>
                </div>
                <div style={statBoxStyle}>
                  <span style={statLabelStyle}>System Flow</span>
                  <strong>{telemetry.flowLpm} LPM</strong>
                </div>
                <div style={statBoxStyle}>
                  <span style={statLabelStyle}>Main Electric Pump</span>
                  <strong>{telemetry.mainPump}</strong>
                </div>
                <div style={statBoxStyle}>
                  <span style={statLabelStyle}>Diesel / Jockey</span>
                  <strong>{simMode === "fire-diesel" ? telemetry.dieselPump : telemetry.jockey}</strong>
                </div>
              </div>
              <div
                style={{
                  marginTop: 8,
                  padding: "7px 10px",
                  borderRadius: 8,
                  fontSize: 11.5,
                  fontWeight: 700,
                  background:
                    simMode === "fire-electric" || simMode === "fire-diesel"
                      ? "#fef2f2"
                      : "#ecfdf5",
                  color:
                    simMode === "fire-electric" || simMode === "fire-diesel"
                      ? "#b91c1c"
                      : "#047857",
                  border:
                    simMode === "fire-electric" || simMode === "fire-diesel"
                      ? "1px solid #fecaca"
                      : "1px solid #a7f3d0",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                {simMode === "fire-electric" || simMode === "fire-diesel" ? (
                  <Volume2 size={14} />
                ) : (
                  <Bell size={14} />
                )}
                {telemetry.facp}
              </div>
            </div>

            {/* Layer Visibility Toggles */}
            <div style={panelStyle}>
              <div style={panelHeaderStyle}>
                <Layers size={15} color="#142234" /> 3D System Layers
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {(
                  [
                    ["hydrant", "Hydrants & Riser"],
                    ["sprinkler", "Sprinklers"],
                    ["alarm", "Fire Alarm (FAS)"],
                    ["pumpTank", "Pumps & Tanks"],
                    ["suppression", "FM-200 & Extinguishers"],
                  ] as const
                ).map(([key, label]) => (
                  <label
                    key={key}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      fontSize: 11.5,
                      fontWeight: 600,
                      padding: "4px 9px",
                      borderRadius: 999,
                      border: "1px solid #cbd5e1",
                      background: layers[key] ? "#f8fafc" : "#fff",
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={layers[key]}
                      onChange={(e) =>
                        setLayers({ ...layers, [key]: e.target.checked })
                      }
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            {/* Place New Equipment Mode */}
            <div style={panelStyle}>
              <div style={panelHeaderStyle}>
                <Plus size={15} color="#9f2d20" /> Add Equipment to 3D Floor
              </div>
              <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
                <select
                  value={placeFloor}
                  onChange={(e) => setPlaceFloor(Number(e.target.value))}
                  style={{
                    flex: 1,
                    height: 32,
                    borderRadius: 7,
                    border: "1px solid #cbd5e1",
                    fontSize: 12,
                    padding: "0 8px",
                  }}
                >
                  {Array.from({ length: preset.floors }).map((_, f) => (
                    <option key={f} value={f}>
                      Target: {f === 0 ? "Ground Floor" : `Floor ${f}`}
                    </option>
                  ))}
                </select>
                {placeItemKey && (
                  <button
                    type="button"
                    onClick={() => setPlaceItemKey(null)}
                    style={{
                      height: 32,
                      padding: "0 10px",
                      borderRadius: 7,
                      border: "1px solid #fecaca",
                      background: "#fef2f2",
                      color: "#b91c1c",
                      fontSize: 11.5,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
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
                      borderRadius: 7,
                      fontSize: 11,
                      fontWeight: 600,
                      border:
                        placeItemKey === item.key
                          ? "1.5px solid #9f2d20"
                          : "1px solid #cbd5e1",
                      background: placeItemKey === item.key ? "#fef2f2" : "#fff",
                      color: placeItemKey === item.key ? "#9f2d20" : "#334155",
                      cursor: "pointer",
                    }}
                  >
                    + {item.label}
                  </button>
                ))}
              </div>
              {placeItemKey && (
                <div style={{ marginTop: 6, fontSize: 11, color: "#9f2d20", fontWeight: 700 }}>
                  Click anywhere inside the 3D viewport to place on{" "}
                  {placeFloor === 0 ? "Ground Floor" : `Floor ${placeFloor}`}!
                </div>
              )}
            </div>

            {/* Selected Node Engineering Inspector */}
            {selectedNode && (
              <div style={panelStyle}>
                <div style={panelHeaderStyle}>
                  <Eye size={15} color="#2563eb" /> Component Inspector
                </div>
                <div style={{ fontSize: 13.5, fontWeight: 800, color: "#142234" }}>
                  {selectedNode.label}
                </div>
                <div style={{ fontSize: 12, color: "#475569", marginTop: 4, lineHeight: 1.45 }}>
                  {selectedNode.spec}
                </div>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#9f2d20", marginTop: 6 }}>
                  Standard: {selectedNode.codeRef}
                </div>
              </div>
            )}

            {/* Live Auto-BOQ & NBC Capacities */}
            <div style={panelStyle}>
              <div style={panelHeaderStyle}>Live Building BOQ &amp; NBC Reserve</div>
              <div style={{ fontSize: 11.5, color: "#334155", lineHeight: 1.65 }}>
                <div>
                  <strong>UGT / OHT Reserve:</strong>{" "}
                  {(preset.ugtLitres / 1000).toLocaleString()} KL UGT +{" "}
                  {(preset.ohtLitres / 1000).toLocaleString()} KL OHT
                </div>
                <div>
                  <strong>Main Pump:</strong> {preset.mainPumpSpec}
                </div>
                <div>
                  <strong>Counts:</strong> {boqSummary.pumps} Pumps • {boqSummary.hydrants} Hydrants •{" "}
                  {boqSummary.sprinklers} Sprinklers • {boqSummary.alarms} FAS Devices •{" "}
                  {boqSummary.extinguishers} Extinguishers
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

const navBtnStyle: React.CSSProperties = {
  height: 36,
  padding: "0 13px",
  borderRadius: 8,
  border: "1px solid #cbd5e1",
  background: "#ffffff",
  color: "#1e293b",
  fontSize: 12.5,
  fontWeight: 700,
  textDecoration: "none",
  display: "inline-flex",
  alignItems: "center",
};

const simBtnStyle = (active: boolean, color: string): React.CSSProperties => ({
  height: 34,
  padding: "0 11px",
  borderRadius: 8,
  border: active ? `1.5px solid ${color}` : "1px solid #cbd5e1",
  background: active ? color : "#ffffff",
  color: active ? "#ffffff" : "#1e293b",
  fontSize: 12,
  fontWeight: 700,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: 5,
});

const overlayBtnStyle: React.CSSProperties = {
  width: 32,
  height: 32,
  borderRadius: 8,
  border: "1px solid rgba(148, 163, 184, 0.4)",
  background: "rgba(15, 23, 42, 0.85)",
  color: "#ffffff",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
};

const dotStyle = (color: string): React.CSSProperties => ({
  display: "inline-block",
  width: 8,
  height: 8,
  borderRadius: "50%",
  background: color,
  marginRight: 4,
});

const panelStyle: React.CSSProperties = {
  background: "#ffffff",
  border: "1px solid #dbe2ea",
  borderRadius: 12,
  padding: "12px 14px",
};

const panelHeaderStyle: React.CSSProperties = {
  fontSize: 11.5,
  fontWeight: 800,
  textTransform: "uppercase",
  letterSpacing: "0.06em",
  color: "#142234",
  marginBottom: 8,
  display: "flex",
  alignItems: "center",
  gap: 6,
};

const statBoxStyle: React.CSSProperties = {
  background: "#f8fafc",
  border: "1px solid #e2e8f0",
  borderRadius: 8,
  padding: "6px 8px",
  display: "flex",
  flexDirection: "column",
  gap: 2,
};

const statLabelStyle: React.CSSProperties = {
  fontSize: 10,
  color: "#64748b",
  fontWeight: 700,
  textTransform: "uppercase",
};
