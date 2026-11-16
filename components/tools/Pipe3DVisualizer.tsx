"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCw, ZoomIn, ZoomOut, Layers, Eye } from "lucide-react";

export type ViewMode = "pipe" | "support" | "pump" | "panel";

interface Pipe3DVisualizerProps {
  viewMode: ViewMode;
  pipeData?: {
    nbMm: number;
    odMm: number;
    thicknessMm: number;
    lengthM: number;
    hasWater: boolean;
    coatingType: "none" | "red_paint" | "tape_wrapping";
  };
  supportData?: {
    angleLabel: string;
    widthMm: number;
    dropMm: number;
    pipeCount: number;
  };
  pumpData?: {
    flowLpm: number;
    motorKw: number;
    suctionNb: number;
    deliveryNb: number;
  };
  panelData?: {
    motorKw: number;
    starterType: string;
    widthMm: number;
    heightMm: number;
    depthMm: number;
  };
}

export default function Pipe3DVisualizer({
  viewMode,
  pipeData = {
    nbMm: 100,
    odMm: 114.3,
    thicknessMm: 5.4,
    lengthM: 6,
    hasWater: true,
    coatingType: "red_paint",
  },
  supportData = {
    angleLabel: "ISA 50x50x6",
    widthMm: 450,
    dropMm: 600,
    pipeCount: 1,
  },
  pumpData = {
    flowLpm: 2280,
    motorKw: 55,
    suctionNb: 150,
    deliveryNb: 100,
  },
  panelData = {
    motorKw: 55,
    starterType: "Star-Delta",
    widthMm: 800,
    heightMm: 1400,
    depthMm: 350,
  },
}: Pipe3DVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rotX, setRotX] = useState<number>(25);
  const [rotY, setRotY] = useState<number>(-35);
  const [zoom, setZoom] = useState<number>(1.0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const lastMousePos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Handle Drag / Touch Rotation
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - lastMousePos.current.x;
    const dy = e.clientY - lastMousePos.current.y;
    setRotY((prev) => prev + dx * 0.5);
    setRotX((prev) => Math.max(-85, Math.min(85, prev - dy * 0.5)));
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      lastMousePos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - lastMousePos.current.x;
    const dy = e.touches[0].clientY - lastMousePos.current.y;
    setRotY((prev) => prev + dx * 0.5);
    setRotX((prev) => Math.max(-85, Math.min(85, prev - dy * 0.5)));
    lastMousePos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const resetView = () => {
    setRotX(25);
    setRotY(-35);
    setZoom(1.0);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Handle high DPI displays
    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // 3D projection math
    const cx = width / 2;
    const cy = height / 2;
    const radX = (rotX * Math.PI) / 180;
    const radY = (rotY * Math.PI) / 180;

    const project = (x: number, y: number, z: number): [number, number, number] => {
      // Rotate around Y
      const x1 = x * Math.cos(radY) + z * Math.sin(radY);
      const y1 = y;
      const z1 = -x * Math.sin(radY) + z * Math.cos(radY);

      // Rotate around X
      const x2 = x1;
      const y2 = y1 * Math.cos(radX) - z1 * Math.sin(radX);
      const z2 = y1 * Math.sin(radX) + z1 * Math.cos(radX);

      // Isometric / Orthographic projection with perspective scale
      const scale = (zoom * 1.0) / (1 + z2 * 0.0006);
      return [cx + x2 * scale, cy + y2 * scale, z2];
    };

    // Render loop
    ctx.clearRect(0, 0, width, height);

    // Background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, "#0b132b");
    bgGrad.addColorStop(1, "#111c3d");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // CAD Grid Floor
    ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
    ctx.lineWidth = 1;
    const gridSize = 240;
    const gridStep = 40;
    const gridY = 110;
    for (let x = -gridSize; x <= gridSize; x += gridStep) {
      const [p1x, p1y] = project(x, gridY, -gridSize);
      const [p2x, p2y] = project(x, gridY, gridSize);
      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.stroke();
    }
    for (let z = -gridSize; z <= gridSize; z += gridStep) {
      const [p1x, p1y] = project(-gridSize, gridY, z);
      const [p2x, p2y] = project(gridSize, gridY, z);
      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.stroke();
    }

    // DRAW SCENES BASED ON VIEWMODE
    if (viewMode === "pipe") {
      drawPipeModel(ctx, project, pipeData);
    } else if (viewMode === "support") {
      drawSupportModel(ctx, project, supportData, pipeData);
    } else if (viewMode === "pump") {
      drawPumpModel(ctx, project, pumpData);
    } else if (viewMode === "panel") {
      drawPanelModel(ctx, project, panelData);
    }

    // Overlay Brand / CAD watermark
    ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
    ctx.font = "10px Arial";
    ctx.fillText("SGE 3D CAD ENGINE • REAL-TIME PARAMETRIC ISOMETRIC", 14, height - 14);
    ctx.fillStyle = "#c8181d";
    ctx.fillRect(14, height - 28, 4, 10);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 11px Arial";
    ctx.fillText(
      viewMode === "pipe"
        ? `IS:1239 / IS:3589 HEAVY PIPE: ${pipeData.nbMm} mm NB`
        : viewMode === "support"
        ? `TRAPEZE SUPPORT: ${supportData.angleLabel}`
        : viewMode === "pump"
        ? `PUMP INERTIA BASE: ${pumpData.flowLpm} LPM (${pumpData.motorKw} kW)`
        : `CONTROL PANEL: ${panelData.starterType} (${panelData.motorKw} kW)`,
      24,
      height - 20
    );
  }, [rotX, rotY, zoom, viewMode, pipeData, supportData, pumpData, panelData]);

  // DRAW PIPE MODEL WITH 3D CUTAWAY
  function drawPipeModel(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    p: {
      nbMm: number;
      odMm: number;
      thicknessMm: number;
      lengthM: number;
      hasWater: boolean;
      coatingType: "none" | "red_paint" | "tape_wrapping";
    }
  ) {
    const rOuter = Math.min(65, Math.max(22, p.odMm * 0.45));
    const rInner = Math.max(12, rOuter * (1 - (p.thicknessMm * 2) / p.odMm));
    const pipeLen = 220;
    const segments = 24;

    // Generate rings along length
    const zStart = -pipeLen / 2;
    const zEnd = pipeLen / 2;

    // 1. Draw outer cylinder body
    for (let i = 0; i < segments; i++) {
      const a1 = (i / segments) * Math.PI * 2;
      const a2 = ((i + 1) / segments) * Math.PI * 2;

      const cos1 = Math.cos(a1), sin1 = Math.sin(a1);
      const cos2 = Math.cos(a2), sin2 = Math.sin(a2);

      const [p1x, p1y] = project(cos1 * rOuter, sin1 * rOuter, zStart);
      const [p2x, p2y] = project(cos2 * rOuter, sin2 * rOuter, zStart);
      const [p3x, p3y] = project(cos2 * rOuter, sin2 * rOuter, zEnd);
      const [p4x, p4y] = project(cos1 * rOuter, sin1 * rOuter, zEnd);

      // Shading based on normal
      const normalY = (sin1 + sin2) / 2;
      const normalX = (cos1 + cos2) / 2;
      const shade = Math.max(0.2, 0.5 + normalY * 0.35 + normalX * 0.25);

      if (p.coatingType === "red_paint") {
        ctx.fillStyle = `rgb(${Math.floor(200 * shade)}, ${Math.floor(24 * shade)}, ${Math.floor(29 * shade)})`;
      } else if (p.coatingType === "tape_wrapping") {
        ctx.fillStyle = `rgb(${Math.floor(30 * shade)}, ${Math.floor(35 * shade)}, ${Math.floor(40 * shade)})`;
      } else {
        ctx.fillStyle = `rgb(${Math.floor(120 * shade)}, ${Math.floor(130 * shade)}, ${Math.floor(140 * shade)})`;
      }

      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.lineTo(p4x, p4y);
      ctx.closePath();
      ctx.fill();

      // Spiral wrapping line if tape wrapping selected
      if (p.coatingType === "tape_wrapping" && i % 4 === 0) {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p1x, p1y);
        ctx.lineTo(p3x, p3y);
        ctx.stroke();
      }
    }

    // 2. Draw front face cutaway showing steel thickness & water core
    const [fcx, fcy] = project(0, 0, zEnd);

    // Front Outer Rim (Steel Cross-Section)
    ctx.beginPath();
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      const [px, py] = project(Math.cos(a) * rOuter, Math.sin(a) * rOuter, zEnd);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    // Cut inner hole
    for (let i = segments; i >= 0; i--) {
      const a = (i / segments) * Math.PI * 2;
      const [px, py] = project(Math.cos(a) * rInner, Math.sin(a) * rInner, zEnd);
      ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = "#94a3b8"; // Machined steel face
    ctx.fill();
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 3. Water Core in front face
    if (p.hasWater) {
      ctx.beginPath();
      for (let i = 0; i <= segments; i++) {
        const a = (i / segments) * Math.PI * 2;
        const [px, py] = project(Math.cos(a) * rInner, Math.sin(a) * rInner, zEnd);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = "rgba(2, 132, 199, 0.85)"; // Blue water
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
      ctx.stroke();
    }

    // 4. Dimension Annotations
    const [topX, topY] = project(0, -rOuter, zEnd);
    const [botX, botY] = project(0, rOuter, zEnd);
    const [inTopX, inTopY] = project(0, -rInner, zEnd);

    // OD Leader line
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.lineTo(topX - 35, topY - 15);
    ctx.lineTo(topX - 85, topY - 15);
    ctx.stroke();

    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 11px Arial";
    ctx.fillText(`OD: ${p.odMm} mm`, topX - 85, topY - 20);

    // Wall Thickness Leader
    ctx.strokeStyle = "#38bdf8";
    ctx.beginPath();
    ctx.moveTo((topX + inTopX) / 2, (topY + inTopY) / 2);
    ctx.lineTo(topX + 35, topY - 20);
    ctx.lineTo(topX + 90, topY - 20);
    ctx.stroke();

    ctx.fillStyle = "#38bdf8";
    ctx.fillText(`Wall: ${p.thicknessMm} mm`, topX + 40, topY - 25);
  }

  // DRAW TRAPEZE SUPPORT & MS ANGLE MODEL
  function drawSupportModel(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    s: { angleLabel: string; widthMm: number; dropMm: number; pipeCount: number },
    pipe: { odMm: number }
  ) {
    const halfW = 100;
    const dropH = 110;
    const angleThick = 7;
    const angleLeg = 14;

    // 1. Ceiling Slab
    const [s1x, s1y] = project(-halfW - 30, -dropH - 20, -50);
    const [s2x, s2y] = project(halfW + 30, -dropH - 20, -50);
    const [s3x, s3y] = project(halfW + 30, -dropH - 20, 50);
    const [s4x, s4y] = project(-halfW - 30, -dropH - 20, 50);

    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.moveTo(s1x, s1y);
    ctx.lineTo(s2x, s2y);
    ctx.lineTo(s3x, s3y);
    ctx.lineTo(s4x, s4y);
    ctx.closePath();
    ctx.fill();

    // 2. Drop Threaded Rods (M10/M12)
    const rodX1 = -halfW + 15;
    const rodX2 = halfW - 15;

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 3;

    // Left Rod
    const [lr1x, lr1y] = project(rodX1, -dropH - 20, 0);
    const [lr2x, lr2y] = project(rodX1, 0, 0);
    ctx.beginPath();
    ctx.moveTo(lr1x, lr1y);
    ctx.lineTo(lr2x, lr2y);
    ctx.stroke();

    // Right Rod
    const [rr1x, rr1y] = project(rodX2, -dropH - 20, 0);
    const [rr2x, rr2y] = project(rodX2, 0, 0);
    ctx.beginPath();
    ctx.moveTo(rr1x, rr1y);
    ctx.lineTo(rr2x, rr2y);
    ctx.stroke();

    // 3. Horizontal MS Angle Beam (L-Shape Profile)
    const [a1x, a1y] = project(-halfW, 0, -10);
    const [a2x, a2y] = project(halfW, 0, -10);
    const [a3x, a3y] = project(halfW, angleLeg, -10);
    const [a4x, a4y] = project(-halfW, angleLeg, -10);

    ctx.fillStyle = "#c8181d"; // Engineering Crimson coated angle
    ctx.beginPath();
    ctx.moveTo(a1x, a1y);
    ctx.lineTo(a2x, a2y);
    ctx.lineTo(a3x, a3y);
    ctx.lineTo(a4x, a4y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#991b1b";
    ctx.stroke();

    // Top flange of angle
    const [tf1x, tf1y] = project(-halfW, 0, -10);
    const [tf2x, tf2y] = project(halfW, 0, -10);
    const [tf3x, tf3y] = project(halfW, 0, 10);
    const [tf4x, tf4y] = project(-halfW, 0, 10);

    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.moveTo(tf1x, tf1y);
    ctx.lineTo(tf2x, tf2y);
    ctx.lineTo(tf3x, tf3y);
    ctx.lineTo(tf4x, tf4y);
    ctx.closePath();
    ctx.fill();

    // 4. Pipe sitting on the Angle Trapeze
    const pipeR = 26;
    const pipeZ = 0;
    const [pcx, pcy] = project(0, -pipeR, pipeZ);

    ctx.fillStyle = "#b91c1c";
    ctx.beginPath();
    ctx.arc(pcx, pcy, pipeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // U-Bolt Clamp around pipe
    ctx.strokeStyle = "#fbbf24"; // Zinc plated U-bolt
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(pcx, pcy, pipeR + 3, Math.PI, 0);
    ctx.stroke();

    // 5. Annotations
    const [lblX, lblY] = project(0, angleLeg + 15, 0);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 11px Arial";
    ctx.textAlign = "center";
    ctx.fillText(`Structural Member: ${s.angleLabel}`, lblX, lblY);
    ctx.font = "10px Arial";
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText(`Span Width: ${s.widthMm} mm • Drop: ${s.dropMm} mm`, lblX, lblY + 15);
    ctx.textAlign = "left";
  }

  // DRAW PUMP STATION & INERTIA BASE MODEL
  function drawPumpModel(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    p: { flowLpm: number; motorKw: number; suctionNb: number; deliveryNb: number }
  ) {
    const bW = 85;
    const bL = 140;
    const bH = 20;

    // 1. Concrete Inertia Base Block
    const [b1x, b1y] = project(-bW, 50, -bL);
    const [b2x, b2y] = project(bW, 50, -bL);
    const [b3x, b3y] = project(bW, 50, bL);
    const [b4x, b4y] = project(-bW, 50, bL);

    ctx.fillStyle = "#475569"; // Concrete grey
    ctx.beginPath();
    ctx.moveTo(b1x, b1y);
    ctx.lineTo(b2x, b2y);
    ctx.lineTo(b3x, b3y);
    ctx.lineTo(b4x, b4y);
    ctx.closePath();
    ctx.fill();

    // Perimeter ISMC Steel Channel Frame
    ctx.strokeStyle = "#c8181d";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // 2. Spring Vibration Isolators at 4 Corners
    const corners = [
      [-bW + 10, 50, -bL + 15],
      [bW - 10, 50, -bL + 15],
      [bW - 10, 50, bL - 15],
      [-bW + 10, 50, bL - 15],
    ];

    corners.forEach(([cx, cy, cz]) => {
      const [sx, sy] = project(cx, cy + 12, cz);
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(sx, sy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#d97706";
      ctx.stroke();
    });

    // 3. Electric Motor (Cylinder)
    const mR = 28;
    const [mc1x, mc1y] = project(0, 15, -60);
    ctx.fillStyle = "#0284c7"; // Electric Motor Blue
    ctx.beginPath();
    ctx.arc(mc1x, mc1y, mR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#38bdf8";
    ctx.stroke();

    // 4. Fire Pump Volute Casing
    const [pcx, pcy] = project(0, 20, 45);
    ctx.fillStyle = "#c8181d"; // Fire Red
    ctx.beginPath();
    ctx.arc(pcx, pcy, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    // 5. Suction & Delivery Headers
    // Delivery Vertical Flange
    const [dfx, dfy] = project(0, -35, 45);
    ctx.strokeStyle = "#c8181d";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(pcx, pcy);
    ctx.lineTo(dfx, dfy);
    ctx.stroke();

    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 10px Arial";
    ctx.fillText(`Delivery: ${p.deliveryNb} mm NB`, dfx + 10, dfy);

    // Suction Horizontal Flange
    const [sfx, sfy] = project(-65, 20, 45);
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(pcx, pcy);
    ctx.lineTo(sfx, sfy);
    ctx.stroke();
    ctx.fillText(`Suction: ${p.suctionNb} mm NB`, sfx - 85, sfy + 15);
  }

  // DRAW MOTOR CONTROL PANEL MODEL
  function drawPanelModel(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    p: { motorKw: number; starterType: string; widthMm: number; heightMm: number; depthMm: number }
  ) {
    const pw = 80;
    const ph = 130;
    const pd = 35;

    // 1. Main Cubicle Body (3D Box)
    const [p1x, p1y] = project(-pw, -ph, -pd);
    const [p2x, p2y] = project(pw, -ph, -pd);
    const [p3x, p3y] = project(pw, ph, -pd);
    const [p4x, p4y] = project(-pw, ph, -pd);

    const [f1x, f1y] = project(-pw, -ph, pd);
    const [f2x, f2y] = project(pw, -ph, pd);
    const [f3x, f3y] = project(pw, ph, pd);
    const [f4x, f4y] = project(-pw, ph, pd);

    // Top Face
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.moveTo(p1x, p1y);
    ctx.lineTo(p2x, p2y);
    ctx.lineTo(f2x, f2y);
    ctx.lineTo(f1x, f1y);
    ctx.closePath();
    ctx.fill();

    // Side Face
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.moveTo(p2x, p2y);
    ctx.lineTo(f2x, f2y);
    ctx.lineTo(f3x, f3y);
    ctx.lineTo(p3x, p3y);
    ctx.closePath();
    ctx.fill();

    // Front Door Face (Powder Coated RAL 7032 / 7035 Grey or Fire Crimson)
    ctx.fillStyle = "#f1f5f9";
    ctx.beginPath();
    ctx.moveTo(f1x, f1y);
    ctx.lineTo(f2x, f2y);
    ctx.lineTo(f3x, f3y);
    ctx.lineTo(f4x, f4y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 2. Front Door Components
    // Analog/Digital Meters
    const [m1x, m1y] = project(-35, -ph + 30, pd);
    const [m2x, m2y] = project(0, -ph + 30, pd);
    const [m3x, m3y] = project(35, -ph + 30, pd);

    [m1x, m2x, m3x].forEach((mx, idx) => {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(mx - 12, m1y - 12, 24, 24);
      ctx.fillStyle = "#38bdf8";
      ctx.font = "8px monospace";
      ctx.fillText(idx === 0 ? "V" : idx === 1 ? "A" : "Hz", mx - 5, m1y + 4);
    });

    // Indicating Lamps (R-Y-B, Run, Trip, Auto)
    const lamps = [
      { x: -40, color: "#ef4444" }, // Red
      { x: -20, color: "#eab308" }, // Yellow
      { x: 0, color: "#3b82f6" },   // Blue
      { x: 20, color: "#22c55e" },  // Run (Green)
      { x: 40, color: "#ef4444" },  // Trip (Amber/Red)
    ];

    lamps.forEach((l) => {
      const [lx, ly] = project(l.x, -ph + 65, pd);
      ctx.fillStyle = l.color;
      ctx.beginPath();
      ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Rotary Isolator Handle
    const [hx, hy] = project(0, 5, pd);
    ctx.fillStyle = "#c8181d";
    ctx.beginPath();
    ctx.arc(hx, hy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(hx - 3, hy - 10, 6, 20);

    // Start / Stop Push Buttons
    const [sbx, sby] = project(-25, 45, pd);
    const [pbx, pby] = project(25, 45, pd);

    // Green Start
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.arc(sbx, sby, 7, 0, Math.PI * 2);
    ctx.fill();

    // Red Emergency Stop
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(pbx, pby, 9, 0, Math.PI * 2);
    ctx.fill();

    // Cable Gland Entry Pedestal
    const [ped1x, ped1y] = project(-pw, ph, pd);
    const [ped2x, ped2y] = project(pw, ph, pd);
    const [ped3x, ped3y] = project(pw, ph + 25, pd);
    const [ped4x, ped4y] = project(-pw, ph + 25, pd);

    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.moveTo(ped1x, ped1y);
    ctx.lineTo(ped2x, ped2y);
    ctx.lineTo(ped3x, ped3y);
    ctx.lineTo(ped4x, ped4y);
    ctx.closePath();
    ctx.fill();
  }

  return (
    <div
      style={{
        position: "relative",
        borderRadius: "14px",
        overflow: "hidden",
        border: "1px solid rgba(255, 255, 255, 0.12)",
        backgroundColor: "#0b132b",
        userSelect: "none",
        boxShadow: "0 12px 30px rgba(0, 0, 0, 0.25)",
      }}
    >
      {/* 3D Canvas */}
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleMouseUp}
        style={{
          width: "100%",
          height: "360px",
          display: "block",
          cursor: isDragging ? "grabbing" : "grab",
        }}
      />

      {/* Floating Controls Overlay */}
      <div
        style={{
          position: "absolute",
          top: "12px",
          right: "12px",
          display: "flex",
          gap: "6px",
          backgroundColor: "rgba(11, 19, 43, 0.85)",
          padding: "4px",
          borderRadius: "8px",
          border: "1px solid rgba(255, 255, 255, 0.15)",
          backdropFilter: "blur(6px)",
        }}
      >
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2.0, z + 0.15))}
          title="Zoom In"
          style={{
            background: "transparent",
            border: 0,
            color: "#ffffff",
            padding: "5px",
            borderRadius: "4px",
            cursor: "pointer",
            display: "flex",
          }}
        >
          <ZoomIn size={15} />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.6, z - 0.15))}
          title="Zoom Out"
          style={{
            background: "transparent",
            border: 0,
            color: "#ffffff",
            padding: "5px",
            borderRadius: "4px",
            cursor: "pointer",
            display: "flex",
          }}
        >
          <ZoomOut size={15} />
        </button>
        <button
          type="button"
          onClick={resetView}
          title="Reset Isometric Angle"
          style={{
            background: "transparent",
            border: 0,
            color: "#ffffff",
            padding: "5px",
            borderRadius: "4px",
            cursor: "pointer",
            display: "flex",
          }}
        >
          <RotateCw size={15} />
        </button>
      </div>

      {/* Interactive Drag Hint */}
      <div
        style={{
          position: "absolute",
          top: "12px",
          left: "12px",
          backgroundColor: "rgba(11, 19, 43, 0.8)",
          color: "#94a3b8",
          fontSize: "0.72rem",
          padding: "4px 8px",
          borderRadius: "6px",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          pointerEvents: "none",
          display: "flex",
          alignItems: "center",
          gap: "5px",
        }}
      >
        <RotateCw size={11} /> Drag to orbit 3D model
      </div>
    </div>
  );
}
