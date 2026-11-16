"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCw, ZoomIn, ZoomOut, Box } from "lucide-react";

export type ViewMode =
  | "pipe"
  | "angle"
  | "ibeam"
  | "zsection"
  | "sheet"
  | "channel"
  | "support"
  | "pump"
  | "panel";

interface Pipe3DVisualizerProps {
  viewMode: ViewMode;
  materialName?: string;
  // Pipe data
  pipeData?: {
    shape?: "round" | "square";
    nbMm: number;
    odMm: number;
    thicknessMm: number;
    lengthM: number;
    hasWater?: boolean;
    coatingType?: "none" | "red_paint" | "tape_wrapping";
  };
  // Angle data
  angleData?: {
    legAMm: number;
    legBMm: number;
    thicknessMm: number;
    lengthM: number;
  };
  // I-Beam data
  ibeamData?: {
    heightMm: number;
    flangeWidthMm: number;
    webThickMm: number;
    flangeThickMm: number;
    lengthM: number;
    designation?: string;
  };
  // Z-Section data
  zsectionData?: {
    heightMm: number;
    topFlangeMm: number;
    bottomFlangeMm: number;
    lipMm: number;
    thicknessMm: number;
    lengthM: number;
    designation?: string;
  };
  // Sheet data
  sheetData?: {
    lengthMm: number;
    widthMm: number;
    thicknessMm: number;
    isCheckered?: boolean;
  };
  // Channel data
  channelData?: {
    webMm: number;
    flangeMm: number;
    webThickMm: number;
    flangeThickMm: number;
    lengthM: number;
  };
  // Trapeze support
  supportData?: {
    angleLabel: string;
    widthMm: number;
    dropMm: number;
    pipeCount: number;
  };
  // Pump
  pumpData?: {
    flowLpm: number;
    motorKw: number;
    suctionNb: number;
    deliveryNb: number;
  };
  // Panel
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
  materialName = "Mild Steel",
  pipeData = {
    shape: "round",
    nbMm: 100,
    odMm: 114.3,
    thicknessMm: 5.4,
    lengthM: 6,
    hasWater: true,
    coatingType: "red_paint",
  },
  angleData = {
    legAMm: 50,
    legBMm: 50,
    thicknessMm: 6,
    lengthM: 6,
  },
  ibeamData = {
    heightMm: 200,
    flangeWidthMm: 100,
    webThickMm: 5.7,
    flangeThickMm: 10.0,
    lengthM: 6,
    designation: "ISMB 200",
  },
  zsectionData = {
    heightMm: 200,
    topFlangeMm: 60,
    bottomFlangeMm: 50,
    lipMm: 20,
    thicknessMm: 2.5,
    lengthM: 6,
    designation: "Z 200x60x50x20",
  },
  sheetData = {
    lengthMm: 2500,
    widthMm: 1250,
    thicknessMm: 5.0,
    isCheckered: false,
  },
  channelData = {
    webMm: 100,
    flangeMm: 50,
    webThickMm: 5.0,
    flangeThickMm: 7.5,
    lengthM: 6,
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

      // Perspective scale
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

    // CAD Floor Grid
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

    // DRAW SELECTED 3D GEOMETRY
    if (viewMode === "pipe") {
      drawPipeModel(ctx, project, pipeData);
    } else if (viewMode === "angle") {
      drawAngleModel(ctx, project, angleData);
    } else if (viewMode === "ibeam") {
      drawIBeamModel(ctx, project, ibeamData);
    } else if (viewMode === "zsection") {
      drawZSectionModel(ctx, project, zsectionData);
    } else if (viewMode === "sheet") {
      drawSheetModel(ctx, project, sheetData);
    } else if (viewMode === "channel") {
      drawChannelModel(ctx, project, channelData);
    } else if (viewMode === "support") {
      drawSupportModel(ctx, project, supportData);
    } else if (viewMode === "pump") {
      drawPumpModel(ctx, project, pumpData);
    } else if (viewMode === "panel") {
      drawPanelModel(ctx, project, panelData);
    }

    // CAD Watermark & Real-Time Specifications Badge
    ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
    ctx.font = "10px Arial";
    ctx.fillText("SGE 3D METAL CAD ENGINE • PARAMETRIC ISOMETRIC VIEW", 14, height - 14);
    ctx.fillStyle = "#c8181d";
    ctx.fillRect(14, height - 28, 4, 10);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 11px Arial";

    let titleText = "";
    if (viewMode === "pipe") titleText = `PIPE: ${pipeData.odMm}mm OD × ${pipeData.thicknessMm}mm (${materialName})`;
    else if (viewMode === "angle") titleText = `ANGLE: ISA ${angleData.legAMm}×${angleData.legBMm}×${angleData.thicknessMm}mm (${materialName})`;
    else if (viewMode === "ibeam") titleText = `I-SECTION: ${ibeamData.designation || "I-Beam"} (${ibeamData.heightMm}×${ibeamData.flangeWidthMm}mm)`;
    else if (viewMode === "zsection") titleText = `Z-PURLIN: ${zsectionData.designation || "Z-Section"} (${zsectionData.heightMm}mm Web)`;
    else if (viewMode === "sheet") titleText = `SHEET/PLATE: ${sheetData.lengthMm}×${sheetData.widthMm}×${sheetData.thicknessMm}mm (${materialName})`;
    else if (viewMode === "channel") titleText = `CHANNEL: ISMC ${channelData.webMm}×${channelData.flangeMm}mm`;
    else if (viewMode === "support") titleText = `TRAPEZE SUPPORT: ${supportData.angleLabel}`;
    else if (viewMode === "pump") titleText = `PUMP BASE: ${pumpData.flowLpm} LPM (${pumpData.motorKw} kW)`;
    else if (viewMode === "panel") titleText = `CONTROL PANEL: ${panelData.starterType} (${panelData.motorKw} kW)`;

    ctx.fillText(titleText, 24, height - 20);
  }, [
    rotX,
    rotY,
    zoom,
    viewMode,
    materialName,
    pipeData,
    angleData,
    ibeamData,
    zsectionData,
    sheetData,
    channelData,
    supportData,
    pumpData,
    panelData,
  ]);

  // 1. DRAW 3D PIPE
  function drawPipeModel(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    p: {
      shape?: "round" | "square";
      nbMm: number;
      odMm: number;
      thicknessMm: number;
      lengthM: number;
      hasWater?: boolean;
      coatingType?: "none" | "red_paint" | "tape_wrapping";
    }
  ) {
    const rOuter = Math.min(65, Math.max(24, p.odMm * 0.45));
    const rInner = Math.max(12, rOuter * (1 - (p.thicknessMm * 2) / Math.max(p.odMm, 1)));
    const pipeLen = 220;
    const segments = 24;
    const zStart = -pipeLen / 2;
    const zEnd = pipeLen / 2;

    // Outer Cylinder
    for (let i = 0; i < segments; i++) {
      const a1 = (i / segments) * Math.PI * 2;
      const a2 = ((i + 1) / segments) * Math.PI * 2;

      const cos1 = Math.cos(a1), sin1 = Math.sin(a1);
      const cos2 = Math.cos(a2), sin2 = Math.sin(a2);

      const [p1x, p1y] = project(cos1 * rOuter, sin1 * rOuter, zStart);
      const [p2x, p2y] = project(cos2 * rOuter, sin2 * rOuter, zStart);
      const [p3x, p3y] = project(cos2 * rOuter, sin2 * rOuter, zEnd);
      const [p4x, p4y] = project(cos1 * rOuter, sin1 * rOuter, zEnd);

      const normalY = (sin1 + sin2) / 2;
      const normalX = (cos1 + cos2) / 2;
      const shade = Math.max(0.2, 0.5 + normalY * 0.35 + normalX * 0.25);

      if (p.coatingType === "red_paint") {
        ctx.fillStyle = `rgb(${Math.floor(200 * shade)}, ${Math.floor(24 * shade)}, ${Math.floor(29 * shade)})`;
      } else if (p.coatingType === "tape_wrapping") {
        ctx.fillStyle = `rgb(${Math.floor(30 * shade)}, ${Math.floor(35 * shade)}, ${Math.floor(40 * shade)})`;
      } else {
        ctx.fillStyle = `rgb(${Math.floor(130 * shade)}, ${Math.floor(140 * shade)}, ${Math.floor(150 * shade)})`;
      }

      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.lineTo(p4x, p4y);
      ctx.closePath();
      ctx.fill();
    }

    // Front Face (Cutaway Ring)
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
    ctx.fillStyle = "#94a3b8"; // Machined steel
    ctx.fill();
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Water Core if enabled
    if (p.hasWater) {
      ctx.beginPath();
      for (let i = 0; i <= segments; i++) {
        const a = (i / segments) * Math.PI * 2;
        const [px, py] = project(Math.cos(a) * rInner, Math.sin(a) * rInner, zEnd);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = "rgba(2, 132, 199, 0.85)";
      ctx.fill();
    }

    // Dimension Leaders
    const [topX, topY] = project(0, -rOuter, zEnd);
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
  }

  // 2. DRAW 3D MS ANGLE (L-PROFILE)
  function drawAngleModel(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    a: { legAMm: number; legBMm: number; thicknessMm: number; lengthM: number }
  ) {
    const scale = Math.min(1.4, Math.max(0.6, 60 / Math.max(a.legAMm, a.legBMm)));
    const w = a.legBMm * scale;
    const h = a.legAMm * scale;
    const t = Math.max(6, a.thicknessMm * scale);
    const len = 220;
    const zStart = -len / 2;
    const zEnd = len / 2;

    // L-Cross Section 6 vertices in front face (zEnd)
    const pts = [
      [-w / 2, -h / 2],
      [-w / 2 + t, -h / 2],
      [-w / 2 + t, h / 2 - t],
      [w / 2, h / 2 - t],
      [w / 2, h / 2],
      [-w / 2, h / 2],
    ];

    // Longitudinal Faces
    for (let i = 0; i < pts.length; i++) {
      const next = (i + 1) % pts.length;
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[next];

      const [p1x, p1y] = project(x1, y1, zStart);
      const [p2x, p2y] = project(x2, y2, zStart);
      const [p3x, p3y] = project(x2, y2, zEnd);
      const [p4x, p4y] = project(x1, y1, zEnd);

      const shade = 0.5 + (i % 2 === 0 ? 0.3 : 0.1);
      ctx.fillStyle = `rgb(${Math.floor(200 * shade)}, ${Math.floor(24 * shade)}, ${Math.floor(29 * shade)})`;

      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.lineTo(p4x, p4y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(0, 0, 0, 0.25)";
      ctx.stroke();
    }

    // Front Face (L-shape)
    ctx.beginPath();
    pts.forEach(([x, y], idx) => {
      const [px, py] = project(x, y, zEnd);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = "#94a3b8";
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Dimension Callouts
    const [dimAx, dimAy] = project(-w / 2 - 15, 0, zEnd);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 11px Arial";
    ctx.fillText(`Leg A: ${a.legAMm} mm`, dimAx - 45, dimAy);

    const [dimBx, dimBy] = project(0, h / 2 + 18, zEnd);
    ctx.fillText(`Leg B: ${a.legBMm} mm (t: ${a.thicknessMm}mm)`, dimBx - 35, dimBy);
  }

  // 3. DRAW 3D I-BEAM (I-SECTION)
  function drawIBeamModel(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    b: {
      heightMm: number;
      flangeWidthMm: number;
      webThickMm: number;
      flangeThickMm: number;
      lengthM: number;
      designation?: string;
    }
  ) {
    const scale = Math.min(1.0, 110 / Math.max(b.heightMm, b.flangeWidthMm));
    const h = b.heightMm * scale;
    const bf = b.flangeWidthMm * scale;
    const tf = Math.max(6, b.flangeThickMm * scale);
    const tw = Math.max(5, b.webThickMm * scale);
    const len = 220;
    const zStart = -len / 2;
    const zEnd = len / 2;

    // 12 vertices of I-Section cross section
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

    // Longitudinal Faces
    for (let i = 0; i < pts.length; i++) {
      const next = (i + 1) % pts.length;
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[next];

      const [p1x, p1y] = project(x1, y1, zStart);
      const [p2x, p2y] = project(x2, y2, zStart);
      const [p3x, p3y] = project(x2, y2, zEnd);
      const [p4x, p4y] = project(x1, y1, zEnd);

      const shade = 0.45 + (i % 3 === 0 ? 0.35 : i % 2 === 0 ? 0.2 : 0.05);
      ctx.fillStyle = `rgb(${Math.floor(59 * shade)}, ${Math.floor(130 * shade)}, ${Math.floor(246 * shade)})`;

      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.lineTo(p4x, p4y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
      ctx.stroke();
    }

    // Front Face (I-profile)
    ctx.beginPath();
    pts.forEach(([x, y], idx) => {
      const [px, py] = project(x, y, zEnd);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = "#94a3b8";
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Callout
    const [c1x, c1y] = project(bf / 2 + 15, 0, zEnd);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 11px Arial";
    ctx.fillText(`Height: ${b.heightMm} mm`, c1x, c1y - 8);
    ctx.fillText(`Flange: ${b.flangeWidthMm} mm`, c1x, c1y + 8);
  }

  // 4. DRAW 3D Z-SECTION (Z-PURLIN)
  function drawZSectionModel(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    z: {
      heightMm: number;
      topFlangeMm: number;
      bottomFlangeMm: number;
      lipMm: number;
      thicknessMm: number;
      lengthM: number;
      designation?: string;
    }
  ) {
    const scale = Math.min(1.0, 110 / Math.max(z.heightMm, z.topFlangeMm + z.bottomFlangeMm));
    const h = z.heightMm * scale;
    const b1 = z.topFlangeMm * scale;
    const b2 = z.bottomFlangeMm * scale;
    const c = z.lipMm * scale;
    const t = Math.max(4, z.thicknessMm * scale * 2);
    const len = 220;
    const zStart = -len / 2;
    const zEnd = len / 2;

    // Centerline Z points: Top lip -> Top Flange -> Web -> Bottom Flange -> Bottom lip
    const pts = [
      // Top lip
      [-b1, -h / 2 + c],
      [-b1 + t, -h / 2 + c],
      [-b1 + t, -h / 2 + t],
      [0, -h / 2 + t],
      // Web
      [0, h / 2 - t],
      // Bottom flange
      [b2 - t, h / 2 - t],
      [b2 - t, h / 2 - c],
      [b2, h / 2 - c],
      [b2, h / 2],
      [-t, h / 2],
      [-t, -h / 2],
      [-b1, -h / 2],
    ];

    // Longitudinal Faces
    for (let i = 0; i < pts.length; i++) {
      const next = (i + 1) % pts.length;
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[next];

      const [p1x, p1y] = project(x1, y1, zStart);
      const [p2x, p2y] = project(x2, y2, zStart);
      const [p3x, p3y] = project(x2, y2, zEnd);
      const [p4x, p4y] = project(x1, y1, zEnd);

      const shade = 0.45 + (i % 2 === 0 ? 0.35 : 0.15);
      ctx.fillStyle = `rgb(${Math.floor(234 * shade)}, ${Math.floor(179 * shade)}, ${Math.floor(8 * shade)})`;

      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.lineTo(p4x, p4y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(0, 0, 0, 0.25)";
      ctx.stroke();
    }

    // Front Face (Z-profile)
    ctx.beginPath();
    pts.forEach(([x, y], idx) => {
      const [px, py] = project(x, y, zEnd);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = "#cbd5e1";
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Callout
    const [zx, zy] = project(0, 0, zEnd);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 11px Arial";
    ctx.fillText(`Z-Purlin Web: ${z.heightMm} mm`, zx + 15, zy);
    ctx.font = "10px Arial";
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText(`Flanges: ${z.topFlangeMm}/${z.bottomFlangeMm}mm • Lip: ${z.lipMm}mm`, zx + 15, zy + 15);
  }

  // 5. DRAW 3D SHEET / PLATE
  function drawSheetModel(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    s: { lengthMm: number; widthMm: number; thicknessMm: number; isCheckered?: boolean }
  ) {
    const w = 150;
    const l = 210;
    const t = Math.max(6, s.thicknessMm * 2.5);

    const corners = [
      [-w / 2, -t / 2, -l / 2],
      [w / 2, -t / 2, -l / 2],
      [w / 2, -t / 2, l / 2],
      [-w / 2, -t / 2, l / 2],
    ];

    // Top Sheet Face
    const [c1x, c1y] = project(corners[0][0], corners[0][1], corners[0][2]);
    const [c2x, c2y] = project(corners[1][0], corners[1][1], corners[1][2]);
    const [c3x, c3y] = project(corners[2][0], corners[2][1], corners[2][2]);
    const [c4x, c4y] = project(corners[3][0], corners[3][1], corners[3][2]);

    ctx.fillStyle = s.isCheckered ? "#64748b" : "#475569";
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

    // Checkered teardrop pattern if selected
    if (s.isCheckered) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.lineWidth = 1.5;
      for (let i = -w / 2 + 20; i < w / 2; i += 30) {
        for (let j = -l / 2 + 25; j < l / 2; j += 40) {
          const [px, py] = project(i, -t / 2 - 1, j);
          ctx.beginPath();
          ctx.moveTo(px - 5, py - 3);
          ctx.lineTo(px + 5, py + 3);
          ctx.stroke();
        }
      }
    }

    // Front Thickness Edge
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
    ctx.strokeStyle = "#64748b";
    ctx.stroke();

    // Side Thickness Edge
    const [b2x, b2y] = project(corners[1][0], corners[1][1] + t, corners[1][2]);
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.moveTo(c2x, c2y);
    ctx.lineTo(c3x, c3y);
    ctx.lineTo(b3x, b3y);
    ctx.lineTo(b2x, b2y);
    ctx.closePath();
    ctx.fill();

    // Callout
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 11px Arial";
    ctx.fillText(`Sheet: ${s.lengthMm} mm × ${s.widthMm} mm × ${s.thicknessMm} mm`, c4x - 20, c4y + 30);
  }

  // 6. DRAW 3D CHANNEL (ISMC)
  function drawChannelModel(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    c: { webMm: number; flangeMm: number; webThickMm: number; flangeThickMm: number; lengthM: number }
  ) {
    const scale = Math.min(1.1, 100 / Math.max(c.webMm, c.flangeMm * 2));
    const h = c.webMm * scale;
    const b = c.flangeMm * scale;
    const tf = Math.max(6, c.flangeThickMm * scale);
    const tw = Math.max(5, c.webThickMm * scale);
    const len = 220;
    const zStart = -len / 2;
    const zEnd = len / 2;

    // C-Section vertices
    const pts = [
      [-b / 2, -h / 2],
      [b / 2, -h / 2],
      [b / 2, -h / 2 + tf],
      [-b / 2 + tw, -h / 2 + tf],
      [-b / 2 + tw, h / 2 - tf],
      [b / 2, h / 2 - tf],
      [b / 2, h / 2],
      [-b / 2, h / 2],
    ];

    // Longitudinal Faces
    for (let i = 0; i < pts.length; i++) {
      const next = (i + 1) % pts.length;
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[next];

      const [p1x, p1y] = project(x1, y1, zStart);
      const [p2x, p2y] = project(x2, y2, zStart);
      const [p3x, p3y] = project(x2, y2, zEnd);
      const [p4x, p4y] = project(x1, y1, zEnd);

      const shade = 0.45 + (i % 2 === 0 ? 0.35 : 0.15);
      ctx.fillStyle = `rgb(${Math.floor(16 * shade)}, ${Math.floor(185 * shade)}, ${Math.floor(129 * shade)})`;

      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.lineTo(p4x, p4y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(0, 0, 0, 0.25)";
      ctx.stroke();
    }

    // Front Face (C-profile)
    ctx.beginPath();
    pts.forEach(([x, y], idx) => {
      const [px, py] = project(x, y, zEnd);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = "#94a3b8";
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // 7. DRAW TRAPEZE SUPPORT
  function drawSupportModel(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    s: { angleLabel: string; widthMm: number; dropMm: number; pipeCount: number }
  ) {
    const halfW = 100;
    const dropH = 110;
    const angleLeg = 14;

    // Ceiling Slab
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

    // Drop Threaded Rods (M10/M12)
    const rodX1 = -halfW + 15;
    const rodX2 = halfW - 15;
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 3;

    const [lr1x, lr1y] = project(rodX1, -dropH - 20, 0);
    const [lr2x, lr2y] = project(rodX1, 0, 0);
    ctx.beginPath();
    ctx.moveTo(lr1x, lr1y);
    ctx.lineTo(lr2x, lr2y);
    ctx.stroke();

    const [rr1x, rr1y] = project(rodX2, -dropH - 20, 0);
    const [rr2x, rr2y] = project(rodX2, 0, 0);
    ctx.beginPath();
    ctx.moveTo(rr1x, rr1y);
    ctx.lineTo(rr2x, rr2y);
    ctx.stroke();

    // Horizontal MS Angle Beam (L-Shape)
    const [a1x, a1y] = project(-halfW, 0, -10);
    const [a2x, a2y] = project(halfW, 0, -10);
    const [a3x, a3y] = project(halfW, angleLeg, -10);
    const [a4x, a4y] = project(-halfW, angleLeg, -10);

    ctx.fillStyle = "#c8181d";
    ctx.beginPath();
    ctx.moveTo(a1x, a1y);
    ctx.lineTo(a2x, a2y);
    ctx.lineTo(a3x, a3y);
    ctx.lineTo(a4x, a4y);
    ctx.closePath();
    ctx.fill();

    // Pipe on Support
    const pipeR = 26;
    const [pcx, pcy] = project(0, -pipeR, 0);
    ctx.fillStyle = "#b91c1c";
    ctx.beginPath();
    ctx.arc(pcx, pcy, pipeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // U-Bolt Clamp
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(pcx, pcy, pipeR + 3, Math.PI, 0);
    ctx.stroke();

    const [lblX, lblY] = project(0, angleLeg + 15, 0);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 11px Arial";
    ctx.textAlign = "center";
    ctx.fillText(`Structural Member: ${s.angleLabel}`, lblX, lblY);
    ctx.font = "10px Arial";
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText(`Span: ${s.widthMm} mm • Drop: ${s.dropMm} mm`, lblX, lblY + 15);
    ctx.textAlign = "left";
  }

  // 8. DRAW PUMP & INERTIA BASE
  function drawPumpModel(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    p: { flowLpm: number; motorKw: number; suctionNb: number; deliveryNb: number }
  ) {
    const bW = 85;
    const bL = 140;

    // Concrete Base
    const [b1x, b1y] = project(-bW, 50, -bL);
    const [b2x, b2y] = project(bW, 50, -bL);
    const [b3x, b3y] = project(bW, 50, bL);
    const [b4x, b4y] = project(-bW, 50, bL);

    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.moveTo(b1x, b1y);
    ctx.lineTo(b2x, b2y);
    ctx.lineTo(b3x, b3y);
    ctx.lineTo(b4x, b4y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#c8181d";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Electric Motor
    const [mc1x, mc1y] = project(0, 15, -60);
    ctx.fillStyle = "#0284c7";
    ctx.beginPath();
    ctx.arc(mc1x, mc1y, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#38bdf8";
    ctx.stroke();

    // Pump Volute
    const [pcx, pcy] = project(0, 20, 45);
    ctx.fillStyle = "#c8181d";
    ctx.beginPath();
    ctx.arc(pcx, pcy, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Headers
    const [dfx, dfy] = project(0, -35, 45);
    ctx.strokeStyle = "#c8181d";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(pcx, pcy);
    ctx.lineTo(dfx, dfy);
    ctx.stroke();
  }

  // 9. DRAW CONTROL PANEL
  function drawPanelModel(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => [number, number, number],
    p: { motorKw: number; starterType: string; widthMm: number; heightMm: number; depthMm: number }
  ) {
    const pw = 80;
    const ph = 130;
    const pd = 35;

    const [f1x, f1y] = project(-pw, -ph, pd);
    const [f2x, f2y] = project(pw, -ph, pd);
    const [f3x, f3y] = project(pw, ph, pd);
    const [f4x, f4y] = project(-pw, ph, pd);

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

    // Analog Meters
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

    // Rotary Isolator
    const [hx, hy] = project(0, 5, pd);
    ctx.fillStyle = "#c8181d";
    ctx.beginPath();
    ctx.arc(hx, hy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(hx - 3, hy - 10, 6, 20);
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
        <RotateCw size={11} /> 360° Drag to Orbit
      </div>
    </div>
  );
}
