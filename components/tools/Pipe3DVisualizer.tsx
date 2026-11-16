"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCw, ZoomIn, ZoomOut, Play, Pause, Eye } from "lucide-react";

export type ProfileShapeType =
  | "profile"     // Square / Rectangular Tube
  | "pipe"        // Round Pipe / CHS
  | "round"       // Solid Round Bar
  | "hexagonal"   // Solid Hexagonal Bar
  | "square"      // Solid Square Bar
  | "angle"       // MS Angle (L-Profile)
  | "channel"     // U-Profile / Channel (ISMC)
  | "ibeam"       // I/H Profile (Beam)
  | "tprofile"    // T-Profile (T-Beam)
  | "zsection"    // Z-Purlin
  | "sheet";      // Sheet Metal / Plate

interface Pipe3DVisualizerProps {
  viewMode: ProfileShapeType | "support" | "pump" | "panel";
  materialName?: string;
  dim1?: number; // OD / Width / LegA / Web / Diameter / Length
  dim2?: number; // Height / LegB / Flange / Width
  dim3?: number; // Thickness / WebThick / Lip
  dim4?: number; // FlangeThick
  dim5?: number; // Extra (e.g. lip or bottom flange)
  lengthM?: number;
  isCheckered?: boolean;
  coatingType?: "none" | "red_paint" | "tape_wrapping";
}

function getMaterialBaseColor(mat: string) {
  const lower = mat.toLowerCase();
  if (lower.includes("copper")) return { r: 195, g: 110, b: 60, faceR: 220, faceG: 135, faceB: 85, stroke: "#ffaa77" };
  if (lower.includes("brass")) return { r: 212, g: 175, b: 55, faceR: 240, faceG: 200, faceB: 80, stroke: "#ffe066" };
  if (lower.includes("bronze")) return { r: 165, g: 125, b: 70, faceR: 190, faceG: 150, faceB: 95, stroke: "#d4af7a" };
  if (lower.includes("gold")) return { r: 245, g: 200, b: 20, faceR: 255, faceG: 225, faceB: 70, stroke: "#ffe680" };
  if (lower.includes("silver")) return { r: 210, g: 215, b: 225, faceR: 235, faceG: 240, faceB: 250, stroke: "#ffffff" };
  if (lower.includes("alumin") || lower.includes("6061") || lower.includes("7005") || lower.includes("7020") || lower.includes("7075") || lower.includes("duralumin")) {
    return { r: 180, g: 195, b: 210, faceR: 220, faceG: 230, faceB: 240, stroke: "#e2e8f0" };
  }
  if (lower.includes("stainless") || lower.includes("ss304") || lower.includes("ss316") || lower.includes("chrome") || lower.includes("nickel") || lower.includes("nichrome")) {
    return { r: 155, g: 170, b: 185, faceR: 200, faceG: 210, faceB: 225, stroke: "#cbd5e1" };
  }
  if (lower.includes("zinc") || lower.includes("galvanized") || lower.includes("gi")) {
    return { r: 145, g: 160, b: 170, faceR: 180, faceG: 190, faceB: 200, stroke: "#cbd5e1" };
  }
  if (lower.includes("titanium")) return { r: 135, g: 140, b: 150, faceR: 165, faceG: 170, faceB: 180, stroke: "#94a3b8" };
  if (lower.includes("cast iron")) return { r: 85, g: 90, b: 100, faceR: 115, faceG: 120, faceB: 130, stroke: "#64748b" };
  if (lower.includes("carbon") || lower.includes("paronite")) return { r: 40, g: 45, b: 50, faceR: 65, faceG: 70, faceB: 75, stroke: "#475569" };
  if (lower.includes("teflon") || lower.includes("delrin") || lower.includes("pom") || lower.includes("polyamide") || lower.includes("polietilen") || lower.includes("kestamid") || lower.includes("alpolen") || lower.includes("caprolon")) {
    return { r: 225, g: 225, b: 220, faceR: 245, faceG: 245, faceB: 240, stroke: "#ffffff" };
  }
  // Default Mild Steel / Structural Steel
  return { r: 100, g: 120, b: 145, faceR: 150, faceG: 170, faceB: 195, stroke: "#94a3b8" };
}

export default function Pipe3DVisualizer({
  viewMode,
  materialName = "Mild Steel",
  dim1 = 100,
  dim2 = 50,
  dim3 = 5.0,
  dim4 = 7.5,
  dim5 = 20,
  lengthM = 6,
  isCheckered = false,
  coatingType = "red_paint",
}: Pipe3DVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rotX, setRotX] = useState<number>(25);
  const [rotY, setRotY] = useState<number>(-35);
  const [zoom, setZoom] = useState<number>(1.0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [renderMode, setRenderMode] = useState<"solid" | "wireframe">("solid");
  const [isAutoRotating, setIsAutoRotating] = useState<boolean>(false);
  const lastMousePos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Auto-turntable animation loop
  useEffect(() => {
    if (!isAutoRotating || isDragging) return;
    let animId: number;
    const animate = () => {
      setRotY((prev) => (prev + 0.35) % 360);
      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [isAutoRotating, isDragging]);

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

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const cx = width / 2;
    const cy = height / 2;
    const radX = (rotX * Math.PI) / 180;
    const radY = (rotY * Math.PI) / 180;

    const project = (x: number, y: number, z: number): [number, number, number] => {
      const x1 = x * Math.cos(radY) + z * Math.sin(radY);
      const y1 = y;
      const z1 = -x * Math.sin(radY) + z * Math.cos(radY);

      const x2 = x1;
      const y2 = y1 * Math.cos(radX) - z1 * Math.sin(radX);
      const z2 = y1 * Math.sin(radX) + z1 * Math.cos(radX);

      const scale = (zoom * 1.0) / (1 + z2 * 0.0006);
      return [cx + x2 * scale, cy + y2 * scale, z2];
    };

    ctx.clearRect(0, 0, width, height);

    // Background CAD gradient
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

    const len = 220;
    const zStart = -len / 2;
    const zEnd = len / 2;

    const matColors = getMaterialBaseColor(materialName);

    // RENDER ACCORDING TO VIEWMODE (With dynamic alloy shading & wireframe support)
    if (viewMode === "pipe") {
      drawRoundPipe(ctx, project, dim1, dim3, zStart, zEnd, coatingType, matColors, renderMode);
    } else if (viewMode === "profile") {
      drawRectTube(ctx, project, dim1, dim2, dim3, zStart, zEnd, matColors, renderMode);
    } else if (viewMode === "round") {
      drawSolidRound(ctx, project, dim1, zStart, zEnd, matColors, renderMode);
    } else if (viewMode === "hexagonal") {
      drawHexBar(ctx, project, dim1, zStart, zEnd, matColors, renderMode);
    } else if (viewMode === "square") {
      drawSquareBar(ctx, project, dim1, zStart, zEnd, matColors, renderMode);
    } else if (viewMode === "angle") {
      drawAngle(ctx, project, dim1, dim2, dim3, zStart, zEnd, matColors, renderMode);
    } else if (viewMode === "channel") {
      drawChannel(ctx, project, dim1, dim2, dim3, dim4, zStart, zEnd, matColors, renderMode);
    } else if (viewMode === "ibeam") {
      drawIBeam(ctx, project, dim1, dim2, dim3, dim4, zStart, zEnd, matColors, renderMode);
    } else if (viewMode === "tprofile") {
      drawTProfile(ctx, project, dim1, dim2, dim3, dim4, zStart, zEnd, matColors, renderMode);
    } else if (viewMode === "zsection") {
      drawZSection(ctx, project, dim1, dim2, dim4, dim5, dim3, zStart, zEnd, matColors, renderMode);
    } else if (viewMode === "sheet") {
      drawSheet(ctx, project, dim1, dim2, dim3, isCheckered, matColors, renderMode);
    } else {
      drawRoundPipe(ctx, project, dim1, dim3, zStart, zEnd, coatingType, matColors, renderMode);
    }

    // Watermark
    ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
    ctx.font = "10px Arial";
    ctx.fillText("SGE 3D METAL CAD ENGINE • PARAMETRIC ISOMETRIC VIEW", 14, height - 14);
    ctx.fillStyle = "#c8181d";
    ctx.fillRect(14, height - 28, 4, 10);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 11px Arial";
    ctx.fillText(`${viewMode.toUpperCase()} PROFILE • ${materialName.toUpperCase()}`, 24, height - 20);
  }, [rotX, rotY, zoom, viewMode, materialName, dim1, dim2, dim3, dim4, dim5, lengthM, isCheckered, coatingType, renderMode]);

  // Helper 3D drawings
  function drawRoundPipe(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    od: number,
    t: number,
    zStart: number,
    zEnd: number,
    coating: string,
    mat: ReturnType<typeof getMaterialBaseColor>,
    mode: "solid" | "wireframe"
  ) {
    const rOuter = Math.min(65, Math.max(24, od * 0.45));
    const rInner = Math.max(12, rOuter * (1 - (t * 2) / Math.max(od, 1)));
    const segments = 24;

    // Interior Hollow Bore Depth Shading
    if (mode !== "wireframe") {
      ctx.beginPath();
      for (let i = 0; i <= segments; i++) {
        const a = (i / segments) * Math.PI * 2;
        const [px, py] = project(Math.cos(a) * rInner, Math.sin(a) * rInner, zEnd);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.fillStyle = `rgb(${Math.floor(mat.r * 0.28)}, ${Math.floor(mat.g * 0.28)}, ${Math.floor(mat.b * 0.28)})`;
      ctx.fill();
    }

    // Outer Cylindrical Longitudinal Facets
    for (let i = 0; i < segments; i++) {
      const a1 = (i / segments) * Math.PI * 2;
      const a2 = ((i + 1) / segments) * Math.PI * 2;
      const cos1 = Math.cos(a1), sin1 = Math.sin(a1);
      const cos2 = Math.cos(a2), sin2 = Math.sin(a2);

      const [p1x, p1y] = project(cos1 * rOuter, sin1 * rOuter, zStart);
      const [p2x, p2y] = project(cos2 * rOuter, sin2 * rOuter, zStart);
      const [p3x, p3y] = project(cos2 * rOuter, sin2 * rOuter, zEnd);
      const [p4x, p4y] = project(cos1 * rOuter, sin1 * rOuter, zEnd);

      const shade = Math.max(0.2, 0.5 + sin1 * 0.35 + cos1 * 0.25);
      if (mode === "wireframe") {
        ctx.fillStyle = "rgba(56, 189, 248, 0.04)";
        ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
      } else {
        if (coating === "red_paint") {
          ctx.fillStyle = `rgb(${Math.floor(200 * shade)}, ${Math.floor(24 * shade)}, ${Math.floor(29 * shade)})`;
        } else if (coating === "tape_wrapping") {
          ctx.fillStyle = `rgb(${Math.floor(35 * shade)}, ${Math.floor(40 * shade)}, ${Math.floor(45 * shade)})`;
        } else {
          ctx.fillStyle = `rgb(${Math.floor(mat.r * shade)}, ${Math.floor(mat.g * shade)}, ${Math.floor(mat.b * shade)})`;
        }
        ctx.strokeStyle = "rgba(0,0,0,0.12)";
      }

      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.lineTo(p4x, p4y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Front Ring (Cross-Section Face)
    ctx.beginPath();
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      const [px, py] = project(Math.cos(a) * rOuter, Math.sin(a) * rOuter, zEnd);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    for (let i = segments; i >= 0; i--) {
      const a = (i / segments) * Math.PI * 2;
      const [px, py] = project(Math.cos(a) * rInner, Math.sin(a) * rInner, zEnd);
      ctx.lineTo(px, py);
    }
    ctx.closePath();
    if (mode === "wireframe") {
      ctx.fillStyle = "rgba(56, 189, 248, 0.18)";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.5;
    } else {
      ctx.fillStyle = `rgb(${mat.faceR}, ${mat.faceG}, ${mat.faceB})`;
      ctx.strokeStyle = mat.stroke;
      ctx.lineWidth = 1.5;
    }
    ctx.fill();
    ctx.stroke();

    // Technical Dimension Callouts
    const idCalc = Math.max(0, od - 2 * t).toFixed(1);
    const [topX, topY] = project(0, -rOuter, zEnd);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 11px Arial";
    ctx.fillText(`OD: ${od} mm • ID: ${idCalc} mm (t: ${t} mm)`, topX - 58, topY - 14);
  }

  function drawRectTube(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    w: number,
    h: number,
    t: number,
    zStart: number,
    zEnd: number,
    mat: ReturnType<typeof getMaterialBaseColor>,
    mode: "solid" | "wireframe"
  ) {
    const scale = Math.min(1.2, 110 / Math.max(w, h));
    const sw = (w * scale) / 2;
    const sh = (h * scale) / 2;
    const st = Math.max(5, t * scale);

    const outer = [
      [-sw, -sh],
      [sw, -sh],
      [sw, sh],
      [-sw, sh],
    ];

    const inner = [
      [-sw + st, -sh + st],
      [sw - st, -sh + st],
      [sw - st, sh - st],
      [-sw + st, sh - st],
    ];

    // Interior Hollow Bore Depth Shading
    if (mode !== "wireframe") {
      ctx.beginPath();
      inner.forEach(([x, y], idx) => {
        const [px, py] = project(x, y, zEnd);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fillStyle = `rgb(${Math.floor(mat.r * 0.25)}, ${Math.floor(mat.g * 0.25)}, ${Math.floor(mat.b * 0.25)})`;
      ctx.fill();
    }

    // Longitudinal Walls
    for (let i = 0; i < 4; i++) {
      const next = (i + 1) % 4;
      const [p1x, p1y] = project(outer[i][0], outer[i][1], zStart);
      const [p2x, p2y] = project(outer[next][0], outer[next][1], zStart);
      const [p3x, p3y] = project(outer[next][0], outer[next][1], zEnd);
      const [p4x, p4y] = project(outer[i][0], outer[i][1], zEnd);

      const shade = 0.55 + (i % 2 === 0 ? 0.35 : 0.15);
      if (mode === "wireframe") {
        ctx.fillStyle = "rgba(56, 189, 248, 0.04)";
        ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
      } else {
        ctx.fillStyle = `rgb(${Math.floor(mat.r * shade)}, ${Math.floor(mat.g * shade)}, ${Math.floor(mat.b * shade)})`;
        ctx.strokeStyle = "rgba(0,0,0,0.2)";
      }
      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.lineTo(p4x, p4y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Front Rim (End Face)
    ctx.beginPath();
    outer.forEach(([x, y], idx) => {
      const [px, py] = project(x, y, zEnd);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    for (let i = 3; i >= 0; i--) {
      const [px, py] = project(inner[i][0], inner[i][1], zEnd);
      ctx.lineTo(px, py);
    }
    ctx.closePath();
    if (mode === "wireframe") {
      ctx.fillStyle = "rgba(56, 189, 248, 0.18)";
      ctx.strokeStyle = "#38bdf8";
    } else {
      ctx.fillStyle = `rgb(${mat.faceR}, ${mat.faceG}, ${mat.faceB})`;
      ctx.strokeStyle = mat.stroke;
    }
    ctx.fill();
    ctx.stroke();

    // Technical Dimension Callouts
    const [topX, topY] = project(0, -sh, zEnd);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 11px Arial";
    ctx.fillText(`RHS/SHS: ${w}×${h}×${t} mm`, topX - 45, topY - 14);
  }

  function drawSolidRound(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    dia: number,
    zStart: number,
    zEnd: number,
    mat: ReturnType<typeof getMaterialBaseColor>,
    mode: "solid" | "wireframe"
  ) {
    const r = Math.min(55, Math.max(16, dia * 0.7));
    const segments = 24;

    for (let i = 0; i < segments; i++) {
      const a1 = (i / segments) * Math.PI * 2;
      const a2 = ((i + 1) / segments) * Math.PI * 2;
      const cos1 = Math.cos(a1), sin1 = Math.sin(a1);
      const cos2 = Math.cos(a2), sin2 = Math.sin(a2);

      const [p1x, p1y] = project(cos1 * r, sin1 * r, zStart);
      const [p2x, p2y] = project(cos2 * r, sin2 * r, zStart);
      const [p3x, p3y] = project(cos2 * r, sin2 * r, zEnd);
      const [p4x, p4y] = project(cos1 * r, sin1 * r, zEnd);

      const shade = Math.max(0.25, 0.55 + sin1 * 0.35 + cos1 * 0.2);
      ctx.fillStyle = `rgb(${Math.floor(100 * shade)}, ${Math.floor(116 * shade)}, ${Math.floor(139 * shade)})`;
      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.lineTo(p4x, p4y);
      ctx.closePath();
      ctx.fill();
    }

    // Front Solid Cap
    ctx.beginPath();
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      const [px, py] = project(Math.cos(a) * r, Math.sin(a) * r, zEnd);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = "#cbd5e1";
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    const [topX, topY] = project(0, -r, zEnd);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 11px Arial";
    ctx.fillText(`Ø ${dia} mm Solid Bar`, topX - 45, topY - 12);
  }

  function drawHexBar(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    s: number,
    zStart: number,
    zEnd: number,
    mat: ReturnType<typeof getMaterialBaseColor>,
    mode: "solid" | "wireframe"
  ) {
    const r = Math.min(55, Math.max(18, s * 0.7));
    const pts: [number, number][] = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }

    for (let i = 0; i < 6; i++) {
      const next = (i + 1) % 6;
      const [p1x, p1y] = project(pts[i][0], pts[i][1], zStart);
      const [p2x, p2y] = project(pts[next][0], pts[next][1], zStart);
      const [p3x, p3y] = project(pts[next][0], pts[next][1], zEnd);
      const [p4x, p4y] = project(pts[i][0], pts[i][1], zEnd);

      const shade = 0.45 + (i % 2 === 0 ? 0.35 : 0.15);
      ctx.fillStyle = `rgb(${Math.floor(217 * shade)}, ${Math.floor(119 * shade)}, ${Math.floor(6 * shade)})`;
      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.lineTo(p4x, p4y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.2)";
      ctx.stroke();
    }

    // Front Face
    ctx.beginPath();
    pts.forEach(([x, y], idx) => {
      const [px, py] = project(x, y, zEnd);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = "#fbbf24";
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    const [topX, topY] = project(0, -r, zEnd);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 11px Arial";
    ctx.fillText(`AF ${s} mm Hex`, topX - 35, topY - 12);
  }

  function drawSquareBar(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    side: number,
    zStart: number,
    zEnd: number,
    mat: ReturnType<typeof getMaterialBaseColor>,
    mode: "solid" | "wireframe"
  ) {
    const s = Math.min(50, Math.max(16, side * 0.7));
    const pts = [
      [-s, -s],
      [s, -s],
      [s, s],
      [-s, s],
    ];

    for (let i = 0; i < 4; i++) {
      const next = (i + 1) % 4;
      const [p1x, p1y] = project(pts[i][0], pts[i][1], zStart);
      const [p2x, p2y] = project(pts[next][0], pts[next][1], zStart);
      const [p3x, p3y] = project(pts[next][0], pts[next][1], zEnd);
      const [p4x, p4y] = project(pts[i][0], pts[i][1], zEnd);

      const shade = 0.5 + (i % 2 === 0 ? 0.3 : 0.1);
      ctx.fillStyle = `rgb(${Math.floor(16 * shade)}, ${Math.floor(185 * shade)}, ${Math.floor(129 * shade)})`;
      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.lineTo(p4x, p4y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.2)";
      ctx.stroke();
    }

    ctx.beginPath();
    pts.forEach(([x, y], idx) => {
      const [px, py] = project(x, y, zEnd);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = "#34d399";
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    const [topX, topY] = project(0, -s, zEnd);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 11px Arial";
    ctx.fillText(`${side}×${side} mm Square`, topX - 40, topY - 12);
  }

  function drawAngle(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    a: number,
    b: number,
    t: number,
    zStart: number,
    zEnd: number,
    mat: ReturnType<typeof getMaterialBaseColor>,
    mode: "solid" | "wireframe"
  ) {
    const scale = Math.min(1.4, 60 / Math.max(a, b));
    const w = b * scale;
    const h = a * scale;
    const st = Math.max(5, t * scale);

    const pts = [
      [-w / 2, -h / 2],
      [-w / 2 + st, -h / 2],
      [-w / 2 + st, h / 2 - st],
      [w / 2, h / 2 - st],
      [w / 2, h / 2],
      [-w / 2, h / 2],
    ];

    for (let i = 0; i < pts.length; i++) {
      const next = (i + 1) % pts.length;
      const [p1x, p1y] = project(pts[i][0], pts[i][1], zStart);
      const [p2x, p2y] = project(pts[next][0], pts[next][1], zStart);
      const [p3x, p3y] = project(pts[next][0], pts[next][1], zEnd);
      const [p4x, p4y] = project(pts[i][0], pts[i][1], zEnd);

      const shade = 0.5 + (i % 2 === 0 ? 0.3 : 0.1);
      ctx.fillStyle = `rgb(${Math.floor(200 * shade)}, ${Math.floor(24 * shade)}, ${Math.floor(29 * shade)})`;
      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.lineTo(p4x, p4y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.2)";
      ctx.stroke();
    }

    ctx.beginPath();
    pts.forEach(([x, y], idx) => {
      const [px, py] = project(x, y, zEnd);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    if (mode === "wireframe") {
      ctx.fillStyle = "rgba(56, 189, 248, 0.18)";
      ctx.strokeStyle = "#38bdf8";
    } else {
      ctx.fillStyle = `rgb(${mat.faceR}, ${mat.faceG}, ${mat.faceB})`;
      ctx.strokeStyle = mat.stroke;
    }
    ctx.fill();
    ctx.stroke();

    const [dimAx, dimAy] = project(-w / 2 - 15, 0, zEnd);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 11px Arial";
    ctx.fillText(`ISA ${a}×${b}×${t}`, dimAx - 45, dimAy);
  }

  function drawChannel(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    web: number,
    flange: number,
    tw: number,
    tf: number,
    zStart: number,
    zEnd: number,
    mat: ReturnType<typeof getMaterialBaseColor>,
    mode: "solid" | "wireframe"
  ) {
    const scale = Math.min(1.1, 100 / Math.max(web, flange * 2));
    const h = web * scale;
    const b = flange * scale;
    const stf = Math.max(5, tf * scale);
    const stw = Math.max(5, tw * scale);

    const pts = [
      [-b / 2, -h / 2],
      [b / 2, -h / 2],
      [b / 2, -h / 2 + stf],
      [-b / 2 + stw, -h / 2 + stf],
      [-b / 2 + stw, h / 2 - stf],
      [b / 2, h / 2 - stf],
      [b / 2, h / 2],
      [-b / 2, h / 2],
    ];

    for (let i = 0; i < pts.length; i++) {
      const next = (i + 1) % pts.length;
      const [p1x, p1y] = project(pts[i][0], pts[i][1], zStart);
      const [p2x, p2y] = project(pts[next][0], pts[next][1], zStart);
      const [p3x, p3y] = project(pts[next][0], pts[next][1], zEnd);
      const [p4x, p4y] = project(pts[i][0], pts[i][1], zEnd);

      const shade = 0.55 + (i % 2 === 0 ? 0.35 : 0.15);
      if (mode === "wireframe") {
        ctx.fillStyle = "rgba(56, 189, 248, 0.05)";
        ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
      } else {
        ctx.fillStyle = `rgb(${Math.floor(mat.r * shade)}, ${Math.floor(mat.g * shade)}, ${Math.floor(mat.b * shade)})`;
        ctx.strokeStyle = "rgba(0,0,0,0.2)";
      }
      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.lineTo(p4x, p4y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.beginPath();
    pts.forEach(([x, y], idx) => {
      const [px, py] = project(x, y, zEnd);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    if (mode === "wireframe") {
      ctx.fillStyle = "rgba(56, 189, 248, 0.18)";
      ctx.strokeStyle = "#38bdf8";
    } else {
      ctx.fillStyle = `rgb(${mat.faceR}, ${mat.faceG}, ${mat.faceB})`;
      ctx.strokeStyle = mat.stroke;
    }
    ctx.fill();
    ctx.stroke();

    const [topX, topY] = project(0, -h / 2, zEnd);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 11px Arial";
    ctx.fillText(`Channel: ${web}×${flange} mm`, topX - 45, topY - 12);
  }

  function drawIBeam(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    hMm: number,
    bMm: number,
    twMm: number,
    tfMm: number,
    zStart: number,
    zEnd: number,
    mat: ReturnType<typeof getMaterialBaseColor>,
    mode: "solid" | "wireframe"
  ) {
    const scale = Math.min(1.0, 110 / Math.max(hMm, bMm));
    const h = hMm * scale;
    const bf = bMm * scale;
    const tf = Math.max(5, tfMm * scale);
    const tw = Math.max(5, twMm * scale);

    const pts = [
      [-bf / 2, -h / 2],
      [bf / 2, -h / 2],
      [bf / 2, -h / 2 + tf],
      [tw / 2, -h / 2 + tf],
      [tw / 2, h / 2 - tf],
      [bf / 2, h / 2 - tf],
      [bf / 2, h / 2],
      [-bf / 2, h / 2],
      [-bf / 2, h / 2 - tf],
      [-tw / 2, h / 2 - tf],
      [-tw / 2, -h / 2 + tf],
      [-bf / 2, -h / 2 + tf],
    ];

    for (let i = 0; i < pts.length; i++) {
      const next = (i + 1) % pts.length;
      const [p1x, p1y] = project(pts[i][0], pts[i][1], zStart);
      const [p2x, p2y] = project(pts[next][0], pts[next][1], zStart);
      const [p3x, p3y] = project(pts[next][0], pts[next][1], zEnd);
      const [p4x, p4y] = project(pts[i][0], pts[i][1], zEnd);

      const shade = 0.5 + (i % 3 === 0 ? 0.35 : i % 2 === 0 ? 0.2 : 0.05);
      if (mode === "wireframe") {
        ctx.fillStyle = "rgba(56, 189, 248, 0.05)";
        ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
      } else {
        ctx.fillStyle = `rgb(${Math.floor(mat.r * shade)}, ${Math.floor(mat.g * shade)}, ${Math.floor(mat.b * shade)})`;
        ctx.strokeStyle = "rgba(255,255,255,0.15)";
      }
      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.lineTo(p4x, p4y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.beginPath();
    pts.forEach(([x, y], idx) => {
      const [px, py] = project(x, y, zEnd);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    if (mode === "wireframe") {
      ctx.fillStyle = "rgba(56, 189, 248, 0.18)";
      ctx.strokeStyle = "#38bdf8";
    } else {
      ctx.fillStyle = `rgb(${mat.faceR}, ${mat.faceG}, ${mat.faceB})`;
      ctx.strokeStyle = mat.stroke;
    }
    ctx.fill();
    ctx.stroke();

    const [c1x, c1y] = project(bf / 2 + 15, 0, zEnd);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 11px Arial";
    ctx.fillText(`I-Beam: ${hMm}×${bMm} mm`, c1x, c1y);
  }

  function drawTProfile(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    bMm: number,
    hMm: number,
    tfMm: number,
    twMm: number,
    zStart: number,
    zEnd: number,
    mat: ReturnType<typeof getMaterialBaseColor>,
    mode: "solid" | "wireframe"
  ) {
    const scale = Math.min(1.1, 100 / Math.max(bMm, hMm));
    const b = bMm * scale;
    const h = hMm * scale;
    const tf = Math.max(5, tfMm * scale);
    const tw = Math.max(5, twMm * scale);

    const pts = [
      [-b / 2, -h / 2],
      [b / 2, -h / 2],
      [b / 2, -h / 2 + tf],
      [tw / 2, -h / 2 + tf],
      [tw / 2, h / 2],
      [-tw / 2, h / 2],
      [-tw / 2, -h / 2 + tf],
      [-b / 2, -h / 2 + tf],
    ];

    for (let i = 0; i < pts.length; i++) {
      const next = (i + 1) % pts.length;
      const [p1x, p1y] = project(pts[i][0], pts[i][1], zStart);
      const [p2x, p2y] = project(pts[next][0], pts[next][1], zStart);
      const [p3x, p3y] = project(pts[next][0], pts[next][1], zEnd);
      const [p4x, p4y] = project(pts[i][0], pts[i][1], zEnd);

      const shade = 0.5 + (i % 2 === 0 ? 0.35 : 0.15);
      if (mode === "wireframe") {
        ctx.fillStyle = "rgba(56, 189, 248, 0.05)";
        ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
      } else {
        ctx.fillStyle = `rgb(${Math.floor(mat.r * shade)}, ${Math.floor(mat.g * shade)}, ${Math.floor(mat.b * shade)})`;
        ctx.strokeStyle = "rgba(0,0,0,0.2)";
      }
      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.lineTo(p4x, p4y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.beginPath();
    pts.forEach(([x, y], idx) => {
      const [px, py] = project(x, y, zEnd);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    if (mode === "wireframe") {
      ctx.fillStyle = "rgba(56, 189, 248, 0.18)";
      ctx.strokeStyle = "#38bdf8";
    } else {
      ctx.fillStyle = `rgb(${mat.faceR}, ${mat.faceG}, ${mat.faceB})`;
      ctx.strokeStyle = mat.stroke;
    }
    ctx.fill();
    ctx.stroke();

    const [topX, topY] = project(0, -h / 2, zEnd);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 11px Arial";
    ctx.fillText(`T-Profile: ${bMm}×${hMm} mm`, topX - 45, topY - 12);
  }

  function drawZSection(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    hMm: number,
    topFlange: number,
    botFlange: number,
    lip: number,
    thick: number,
    zStart: number,
    zEnd: number,
    mat: ReturnType<typeof getMaterialBaseColor>,
    mode: "solid" | "wireframe"
  ) {
    const scale = Math.min(1.0, 110 / Math.max(hMm, topFlange + botFlange));
    const h = hMm * scale;
    const b1 = topFlange * scale;
    const b2 = botFlange * scale;
    const c = lip * scale;
    const t = Math.max(4, thick * scale * 2);

    const pts = [
      [-b1, -h / 2 + c],
      [-b1 + t, -h / 2 + c],
      [-b1 + t, -h / 2 + t],
      [0, -h / 2 + t],
      [0, h / 2 - t],
      [b2 - t, h / 2 - t],
      [b2 - t, h / 2 - c],
      [b2, h / 2 - c],
      [b2, h / 2],
      [-t, h / 2],
      [-t, -h / 2],
      [-b1, -h / 2],
    ];

    for (let i = 0; i < pts.length; i++) {
      const next = (i + 1) % pts.length;
      const [p1x, p1y] = project(pts[i][0], pts[i][1], zStart);
      const [p2x, p2y] = project(pts[next][0], pts[next][1], zStart);
      const [p3x, p3y] = project(pts[next][0], pts[next][1], zEnd);
      const [p4x, p4y] = project(pts[i][0], pts[i][1], zEnd);

      const shade = 0.5 + (i % 2 === 0 ? 0.35 : 0.15);
      if (mode === "wireframe") {
        ctx.fillStyle = "rgba(56, 189, 248, 0.05)";
        ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
      } else {
        ctx.fillStyle = `rgb(${Math.floor(mat.r * shade)}, ${Math.floor(mat.g * shade)}, ${Math.floor(mat.b * shade)})`;
        ctx.strokeStyle = "rgba(0,0,0,0.2)";
      }
      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.lineTo(p4x, p4y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.beginPath();
    pts.forEach(([x, y], idx) => {
      const [px, py] = project(x, y, zEnd);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    if (mode === "wireframe") {
      ctx.fillStyle = "rgba(56, 189, 248, 0.18)";
      ctx.strokeStyle = "#38bdf8";
    } else {
      ctx.fillStyle = `rgb(${mat.faceR}, ${mat.faceG}, ${mat.faceB})`;
      ctx.strokeStyle = mat.stroke;
    }
    ctx.fill();
    ctx.stroke();

    const [zx, zy] = project(0, 0, zEnd);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 11px Arial";
    ctx.fillText(`Z-Purlin: ${hMm} mm`, zx + 15, zy);
  }

  function drawSheet(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    lenMm: number,
    widMm: number,
    thickMm: number,
    checkered: boolean,
    mat: ReturnType<typeof getMaterialBaseColor>,
    mode: "solid" | "wireframe"
  ) {
    const w = 150;
    const l = 210;
    const t = Math.max(6, thickMm * 2.5);

    const corners = [
      [-w / 2, -t / 2, -l / 2],
      [w / 2, -t / 2, -l / 2],
      [w / 2, -t / 2, l / 2],
      [-w / 2, -t / 2, l / 2],
    ];

    const [c1x, c1y] = project(corners[0][0], corners[0][1], corners[0][2]);
    const [c2x, c2y] = project(corners[1][0], corners[1][1], corners[1][2]);
    const [c3x, c3y] = project(corners[2][0], corners[2][1], corners[2][2]);
    const [c4x, c4y] = project(corners[3][0], corners[3][1], corners[3][2]);

    if (mode === "wireframe") {
      ctx.fillStyle = "rgba(56, 189, 248, 0.08)";
    } else {
      ctx.fillStyle = `rgb(${mat.r}, ${mat.g}, ${mat.b})`;
    }
    ctx.beginPath();
    ctx.moveTo(c1x, c1y);
    ctx.lineTo(c2x, c2y);
    ctx.lineTo(c3x, c3y);
    ctx.lineTo(c4x, c4y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const [b3x, b3y] = project(corners[2][0], corners[2][1] + t, corners[2][2]);
    const [b4x, b4y] = project(corners[3][0], corners[3][1] + t, corners[3][2]);

    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.moveTo(c4x, c4y);
    ctx.lineTo(c3x, c3y);
    ctx.lineTo(b3x, b3y);
    ctx.lineTo(b4x, b4y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 11px Arial";
    ctx.fillText(`Sheet: ${lenMm}×${widMm}×${thickMm} mm`, c4x - 20, c4y + 30);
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
          onClick={() => setRenderMode((m) => (m === "solid" ? "wireframe" : "solid"))}
          title={renderMode === "solid" ? "Switch to Wireframe Blueprint" : "Switch to Solid Metallic 3D"}
          style={{
            background: renderMode === "wireframe" ? "rgba(56, 189, 248, 0.25)" : "transparent",
            border: 0,
            color: renderMode === "wireframe" ? "#38bdf8" : "#ffffff",
            padding: "5px",
            cursor: "pointer",
            display: "flex",
            borderRadius: "4px",
          }}
        >
          <Eye size={15} />
        </button>
        <button
          type="button"
          onClick={() => setIsAutoRotating((r) => !r)}
          title={isAutoRotating ? "Pause Turntable Orbit" : "Start Auto Turntable Orbit"}
          style={{
            background: isAutoRotating ? "rgba(34, 197, 94, 0.25)" : "transparent",
            border: 0,
            color: isAutoRotating ? "#4ade80" : "#ffffff",
            padding: "5px",
            cursor: "pointer",
            display: "flex",
            borderRadius: "4px",
          }}
        >
          {isAutoRotating ? <Pause size={15} /> : <Play size={15} />}
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2.0, z + 0.15))}
          title="Zoom In"
          style={{ background: "transparent", border: 0, color: "#ffffff", padding: "5px", cursor: "pointer", display: "flex" }}
        >
          <ZoomIn size={15} />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.6, z - 0.15))}
          title="Zoom Out"
          style={{ background: "transparent", border: 0, color: "#ffffff", padding: "5px", cursor: "pointer", display: "flex" }}
        >
          <ZoomOut size={15} />
        </button>
        <button
          type="button"
          onClick={resetView}
          title="Reset Isometric Angle"
          style={{ background: "transparent", border: 0, color: "#ffffff", padding: "5px", cursor: "pointer", display: "flex" }}
        >
          <RotateCw size={15} />
        </button>
      </div>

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
        <RotateCw size={11} /> 360° Drag to Orbit 3D CAD
      </div>
    </div>
  );
}
