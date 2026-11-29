"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Circle,
  Download,
  Eraser,
  Grid3X3,
  Highlighter,
  Maximize2,
  Minimize2,
  Minus,
  PanelRightClose,
  PanelRightOpen,
  Pencil,
  Plus,
  Redo2,
  Square,
  Trash2,
  Type,
  Undo2,
} from "lucide-react";

type ToolType =
  | "pencil"
  | "highlighter"
  | "eraser"
  | "line"
  | "arrow"
  | "rect"
  | "circle"
  | "text";

type BoardPattern = "plain" | "grid" | "dots" | "lined";

type BoardTheme = {
  id: string;
  name: string;
  bg: string;
  isDark: boolean;
  gridColor: string;
  defaultInk: string;
};

type Point = { x: number; y: number };

type BoardAction =
  | {
      kind: "stroke";
      tool: "pencil" | "highlighter" | "eraser";
      color: string;
      size: number;
      points: Point[];
    }
  | {
      kind: "shape";
      tool: "line" | "arrow" | "rect" | "circle";
      color: string;
      size: number;
      start: Point;
      end: Point;
    }
  | {
      kind: "text";
      color: string;
      size: number;
      pos: Point;
      text: string;
    };

type PageHistory = {
  past: BoardAction[][];
  present: BoardAction[];
  future: BoardAction[][];
};

const BOARD_THEMES: BoardTheme[] = [
  {
    id: "whiteboard",
    name: "Whiteboard",
    bg: "#ffffff",
    isDark: false,
    gridColor: "rgba(15, 23, 42, 0.08)",
    defaultInk: "#0f172a",
  },
  {
    id: "green-chalk",
    name: "Green Board",
    bg: "#114232",
    isDark: true,
    gridColor: "rgba(255, 255, 255, 0.1)",
    defaultInk: "#ffffff",
  },
  {
    id: "blackboard",
    name: "Blackboard",
    bg: "#0f172a",
    isDark: true,
    gridColor: "rgba(255, 255, 255, 0.09)",
    defaultInk: "#ffffff",
  },
  {
    id: "blueprint",
    name: "Blueprint",
    bg: "#0c2340",
    isDark: true,
    gridColor: "rgba(147, 197, 253, 0.14)",
    defaultInk: "#e0f2fe",
  },
  {
    id: "teal-board",
    name: "Teal Board",
    bg: "#134e4a",
    isDark: true,
    gridColor: "rgba(255, 255, 255, 0.1)",
    defaultInk: "#fef08a",
  },
  {
    id: "cream-paper",
    name: "Warm Cream",
    bg: "#fefce8",
    isDark: false,
    gridColor: "rgba(120, 53, 15, 0.1)",
    defaultInk: "#1e293b",
  },
];

const INK_COLORS = [
  "#0f172a",
  "#ffffff",
  "#fde047",
  "#ef4444",
  "#3b82f6",
  "#22c55e",
  "#f97316",
  "#a855f7",
  "#06b6d4",
  "#ec4899",
];

const SIZE_PRESETS = [2, 5, 10, 18, 28];

const TOOLS: { id: ToolType; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { id: "pencil", label: "Pencil", icon: Pencil },
  { id: "highlighter", label: "Highlighter", icon: Highlighter },
  { id: "eraser", label: "Eraser", icon: Eraser },
  { id: "line", label: "Line", icon: Minus },
  { id: "arrow", label: "Arrow", icon: ArrowUpRight },
  { id: "rect", label: "Rectangle", icon: Square },
  { id: "circle", label: "Circle", icon: Circle },
  { id: "text", label: "Text", icon: Type },
];

function drawSingleAction(ctx: CanvasRenderingContext2D, action: BoardAction) {
  ctx.save();
  if (action.kind === "stroke") {
    const pts = action.points;
    if (pts.length === 0) {
      ctx.restore();
      return;
    }
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (action.tool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.strokeStyle = "rgba(0,0,0,1)";
      ctx.lineWidth = action.size * 2.2;
    } else if (action.tool === "highlighter") {
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = action.color;
      ctx.lineWidth = Math.max(12, action.size * 2.4);
    } else {
      ctx.strokeStyle = action.color;
      ctx.lineWidth = action.size;
    }

    ctx.beginPath();
    if (pts.length === 1) {
      ctx.arc(pts[0].x, pts[0].y, ctx.lineWidth / 2, 0, Math.PI * 2);
      ctx.fillStyle = action.tool === "eraser" ? "rgba(0,0,0,1)" : action.color;
      ctx.fill();
    } else {
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) {
        const midX = (pts[i].x + pts[i + 1].x) / 2;
        const midY = (pts[i].y + pts[i + 1].y) / 2;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
      }
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      ctx.stroke();
    }
  } else if (action.kind === "shape") {
    ctx.strokeStyle = action.color;
    ctx.lineWidth = action.size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const { start, end } = action;

    ctx.beginPath();
    if (action.tool === "line") {
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
    } else if (action.tool === "arrow") {
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
      const angle = Math.atan2(end.y - start.y, end.x - start.x);
      const headLen = Math.max(12, action.size * 3.2);
      ctx.beginPath();
      ctx.moveTo(end.x, end.y);
      ctx.lineTo(
        end.x - headLen * Math.cos(angle - Math.PI / 6),
        end.y - headLen * Math.sin(angle - Math.PI / 6)
      );
      ctx.moveTo(end.x, end.y);
      ctx.lineTo(
        end.x - headLen * Math.cos(angle + Math.PI / 6),
        end.y - headLen * Math.sin(angle + Math.PI / 6)
      );
      ctx.stroke();
    } else if (action.tool === "rect") {
      ctx.strokeRect(start.x, start.y, end.x - start.x, end.y - start.y);
    } else if (action.tool === "circle") {
      const rx = Math.abs(end.x - start.x) / 2;
      const ry = Math.abs(end.y - start.y) / 2;
      const cx = (start.x + end.x) / 2;
      const cy = (start.y + end.y) / 2;
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (action.kind === "text") {
    const fontSize = Math.max(16, action.size * 2.4 + 12);
    ctx.font = `600 ${fontSize}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = action.color;
    ctx.textBaseline = "top";
    const lines = action.text.split("\n");
    lines.forEach((line, idx) => {
      ctx.fillText(line, action.pos.x, action.pos.y + idx * fontSize * 1.25);
    });
  }
  ctx.restore();
}

function drawBoardBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  theme: BoardTheme,
  pattern: BoardPattern
) {
  ctx.save();
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, width, height);

  if (pattern === "plain") {
    ctx.restore();
    return;
  }

  const step = 32;
  ctx.strokeStyle = theme.gridColor;
  ctx.fillStyle = theme.gridColor;
  ctx.lineWidth = 1;

  if (pattern === "grid") {
    ctx.beginPath();
    for (let x = step; x < width; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = step; y < height; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();
  } else if (pattern === "lined") {
    ctx.beginPath();
    for (let y = step; y < height; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();
  } else if (pattern === "dots") {
    for (let x = step; x < width; x += step) {
      for (let y = step; y < height; y += step) {
        ctx.beginPath();
        ctx.arc(x, y, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

export default function SgeBoardClient() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inkCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [theme, setTheme] = useState<BoardTheme>(BOARD_THEMES[1]); // Default Green Board
  const [pattern, setPattern] = useState<BoardPattern>("plain");
  const [tool, setTool] = useState<ToolType>("pencil");
  const [inkColor, setInkColor] = useState<string>("#ffffff");
  const [brushSize, setBrushSize] = useState<number>(4);
  const [showSidePanel, setShowSidePanel] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const [pages, setPages] = useState<PageHistory[]>([
    { past: [], present: [], future: [] },
  ]);
  const [pageIndex, setPageIndex] = useState<number>(0);

  // Inline text input state
  const [textDraft, setTextDraft] = useState<{
    pos: Point;
    value: string;
  } | null>(null);
  const textInputRef = useRef<HTMLTextAreaElement>(null);

  // Live drawing ref (avoids re-renders during pointermove)
  const activeActionRef = useRef<BoardAction | null>(null);
  const isDrawingRef = useRef<boolean>(false);

  const currentPage = pages[pageIndex] || { past: [], present: [], future: [] };

  const commitAction = useCallback(
    (action: BoardAction) => {
      setPages((prev) =>
        prev.map((pg, idx) =>
          idx === pageIndex
            ? {
                past: [...pg.past, pg.present],
                present: [...pg.present, action],
                future: [],
              }
            : pg
        )
      );
    },
    [pageIndex]
  );

  const handleUndo = useCallback(() => {
    setPages((prev) =>
      prev.map((pg, idx) => {
        if (idx !== pageIndex || pg.past.length === 0) return pg;
        const previous = pg.past[pg.past.length - 1];
        return {
          past: pg.past.slice(0, -1),
          present: previous,
          future: [pg.present, ...pg.future],
        };
      })
    );
  }, [pageIndex]);

  const handleRedo = useCallback(() => {
    setPages((prev) =>
      prev.map((pg, idx) => {
        if (idx !== pageIndex || pg.future.length === 0) return pg;
        const next = pg.future[0];
        return {
          past: [...pg.past, pg.present],
          present: next,
          future: pg.future.slice(1),
        };
      })
    );
  }, [pageIndex]);

  const handleClear = useCallback(() => {
    setPages((prev) =>
      prev.map((pg, idx) => {
        if (idx !== pageIndex || pg.present.length === 0) return pg;
        return {
          past: [...pg.past, pg.present],
          present: [],
          future: [],
        };
      })
    );
  }, [pageIndex]);

  // Render committed actions + optional active live action onto main canvas
  const renderScene = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;

    // Ensure offscreen ink canvas matches dimensions
    if (!inkCanvasRef.current) {
      inkCanvasRef.current = document.createElement("canvas");
    }
    const inkCanvas = inkCanvasRef.current;
    if (inkCanvas.width !== canvas.width || inkCanvas.height !== canvas.height) {
      inkCanvas.width = canvas.width;
      inkCanvas.height = canvas.height;
    }
    const inkCtx = inkCanvas.getContext("2d");
    if (!inkCtx) return;

    // 1. Draw board background & pattern
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawBoardBackground(ctx, width, height, theme, pattern);
    ctx.restore();

    // 2. Draw all ink actions onto transparent offscreen ink layer
    inkCtx.save();
    inkCtx.setTransform(1, 0, 0, 1, 0, 0);
    inkCtx.clearRect(0, 0, inkCanvas.width, inkCanvas.height);
    inkCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    for (const act of currentPage.present) {
      drawSingleAction(inkCtx, act);
    }
    if (activeActionRef.current) {
      drawSingleAction(inkCtx, activeActionRef.current);
    }
    inkCtx.restore();

    // 3. Composite ink layer onto background
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(inkCanvas, 0, 0);
    ctx.restore();
  }, [currentPage.present, pattern, theme]);

  // Resize canvas cleanly with devicePixelRatio
  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;
      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      renderScene();
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [renderScene]);

  useEffect(() => {
    renderScene();
  }, [renderScene]);

  // Keyboard shortcuts (Undo/Redo/Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (textDraft) {
        if (e.key === "Escape") {
          setTextDraft(null);
        }
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleRedo, handleUndo, textDraft]);

  // Sync fullscreen state
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if browser blocks fullscreen
    }
  };

  const handleSelectTheme = (nextTheme: BoardTheme) => {
    setTheme(nextTheme);
    // Automatically keep ink high-contrast if user was on black or white
    if (nextTheme.isDark && (inkColor === "#0f172a" || inkColor === "#1e293b")) {
      setInkColor(nextTheme.defaultInk);
    } else if (!nextTheme.isDark && (inkColor === "#ffffff" || inkColor === "#e0f2fe")) {
      setInkColor(nextTheme.defaultInk);
    }
  };

  const getPointerPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const commitTextDraft = () => {
    if (textDraft && textDraft.value.trim()) {
      commitAction({
        kind: "text",
        color: inkColor,
        size: brushSize,
        pos: textDraft.pos,
        text: textDraft.value.trim(),
      });
    }
    setTextDraft(null);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;

    if (tool === "text") {
      if (textDraft) {
        commitTextDraft();
        return;
      }
      const pt = getPointerPoint(e);
      setTextDraft({ pos: pt, value: "" });
      setTimeout(() => textInputRef.current?.focus(), 10);
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getPointerPoint(e);
    isDrawingRef.current = true;

    if (tool === "pencil" || tool === "highlighter" || tool === "eraser") {
      activeActionRef.current = {
        kind: "stroke",
        tool,
        color: inkColor,
        size: brushSize,
        points: [pt],
      };
    } else {
      activeActionRef.current = {
        kind: "shape",
        tool,
        color: inkColor,
        size: brushSize,
        start: pt,
        end: pt,
      };
    }
    renderScene();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !activeActionRef.current) return;
    const pt = getPointerPoint(e);

    if (activeActionRef.current.kind === "stroke") {
      activeActionRef.current.points.push(pt);
    } else if (activeActionRef.current.kind === "shape") {
      activeActionRef.current.end = pt;
    }
    renderScene();
  };

  const finishDrawing = () => {
    if (!isDrawingRef.current || !activeActionRef.current) return;
    isDrawingRef.current = false;
    const finished = activeActionRef.current;
    activeActionRef.current = null;
    commitAction(finished);
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `sge-board-page-${pageIndex + 1}.png`;
    a.click();
  };

  const handleAddPage = () => {
    setPages((prev) => [...prev, { past: [], present: [], future: [] }]);
    setPageIndex(pages.length);
  };

  const panelBg = theme.isDark ? "rgba(15, 23, 42, 0.88)" : "rgba(255, 255, 255, 0.94)";
  const panelBorder = theme.isDark ? "rgba(255, 255, 255, 0.14)" : "rgba(15, 23, 42, 0.12)";
  const panelText = theme.isDark ? "#f8fafc" : "#0f172a";
  const panelMuted = theme.isDark ? "#94a3b8" : "#64748b";

  return (
    <div
      ref={containerRef}
      style={{
        position: "relative",
        width: "100vw",
        height: "100dvh",
        overflow: "hidden",
        backgroundColor: theme.bg,
        userSelect: "none",
      }}
    >
      {/* Main Drawing Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrawing}
        onPointerCancel={finishDrawing}
        style={{
          display: "block",
          width: "100%",
          height: "100%",
          touchAction: "none",
          cursor: tool === "text" ? "text" : "crosshair",
        }}
      />

      {/* Inline Floating Text Input */}
      {textDraft && (
        <textarea
          ref={textInputRef}
          value={textDraft.value}
          onChange={(e) => setTextDraft({ ...textDraft, value: e.target.value })}
          onBlur={commitTextDraft}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              commitTextDraft();
            }
          }}
          placeholder="Type text..."
          rows={2}
          style={{
            position: "absolute",
            left: textDraft.pos.x,
            top: textDraft.pos.y,
            minWidth: 180,
            padding: "6px 10px",
            fontSize: `${Math.max(16, brushSize * 2.4 + 12)}px`,
            fontWeight: 600,
            fontFamily: "Inter, system-ui, sans-serif",
            color: inkColor,
            backgroundColor: theme.isDark ? "rgba(15,23,42,0.72)" : "rgba(255,255,255,0.86)",
            border: `2px dashed ${inkColor}`,
            borderRadius: 6,
            outline: "none",
            resize: "both",
            zIndex: 40,
          }}
        />
      )}

      {/* Top-Left Brand & Exit to Tools */}
      <div
        style={{
          position: "absolute",
          top: 14,
          left: 14,
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "6px 10px",
          borderRadius: 10,
          backgroundColor: panelBg,
          border: `1px solid ${panelBorder}`,
          backdropFilter: "blur(10px)",
          color: panelText,
          boxShadow: "0 8px 24px rgba(0,0,0,0.16)",
          zIndex: 20,
        }}
      >
        <Link
          href="/tools"
          title="Back to SGE Tools"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            color: panelText,
            textDecoration: "none",
            fontSize: "0.78rem",
            fontWeight: 700,
            padding: "4px 8px",
            borderRadius: 6,
            backgroundColor: theme.isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.06)",
          }}
        >
          <ArrowLeft size={14} /> Tools
        </Link>
        <span style={{ fontSize: "0.84rem", fontWeight: 800, letterSpacing: "0.02em" }}>
          SGE Board
        </span>
      </div>

      {/* Top-Center Undo / Redo / Pages / Export Bar */}
      <div
        style={{
          position: "absolute",
          top: 14,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: "6px 10px",
          borderRadius: 10,
          backgroundColor: panelBg,
          border: `1px solid ${panelBorder}`,
          backdropFilter: "blur(10px)",
          color: panelText,
          boxShadow: "0 8px 24px rgba(0,0,0,0.16)",
          zIndex: 20,
        }}
      >
        <button
          type="button"
          onClick={handleUndo}
          disabled={currentPage.past.length === 0}
          title="Undo (Ctrl+Z)"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "6px 8px",
            borderRadius: 7,
            border: "none",
            background: "transparent",
            color: currentPage.past.length === 0 ? panelMuted : panelText,
            opacity: currentPage.past.length === 0 ? 0.4 : 1,
            cursor: currentPage.past.length === 0 ? "not-allowed" : "pointer",
          }}
        >
          <Undo2 size={17} />
        </button>

        <button
          type="button"
          onClick={handleRedo}
          disabled={currentPage.future.length === 0}
          title="Redo (Ctrl+Y)"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "6px 8px",
            borderRadius: 7,
            border: "none",
            background: "transparent",
            color: currentPage.future.length === 0 ? panelMuted : panelText,
            opacity: currentPage.future.length === 0 ? 0.4 : 1,
            cursor: currentPage.future.length === 0 ? "not-allowed" : "pointer",
          }}
        >
          <Redo2 size={17} />
        </button>

        <div style={{ width: 1, height: 20, backgroundColor: panelBorder, margin: "0 2px" }} />

        {/* Multi-page Slide Controls */}
        <button
          type="button"
          onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
          disabled={pageIndex === 0}
          title="Previous Page"
          style={{
            display: "inline-flex",
            padding: 5,
            border: "none",
            background: "transparent",
            color: pageIndex === 0 ? panelMuted : panelText,
            opacity: pageIndex === 0 ? 0.4 : 1,
            cursor: pageIndex === 0 ? "not-allowed" : "pointer",
          }}
        >
          <ChevronLeft size={16} />
        </button>
        <span style={{ fontSize: "0.78rem", fontWeight: 700, minWidth: 48, textAlign: "center" }}>
          {pageIndex + 1} / {pages.length}
        </span>
        <button
          type="button"
          onClick={() => setPageIndex((p) => Math.min(pages.length - 1, p + 1))}
          disabled={pageIndex >= pages.length - 1}
          title="Next Page"
          style={{
            display: "inline-flex",
            padding: 5,
            border: "none",
            background: "transparent",
            color: pageIndex >= pages.length - 1 ? panelMuted : panelText,
            opacity: pageIndex >= pages.length - 1 ? 0.4 : 1,
            cursor: pageIndex >= pages.length - 1 ? "not-allowed" : "pointer",
          }}
        >
          <ChevronRight size={16} />
        </button>
        <button
          type="button"
          onClick={handleAddPage}
          title="Add New Page"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 3,
            padding: "5px 8px",
            borderRadius: 6,
            border: `1px solid ${panelBorder}`,
            background: theme.isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.05)",
            color: panelText,
            fontSize: "0.74rem",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          <Plus size={14} /> Page
        </button>

        <div style={{ width: 1, height: 20, backgroundColor: panelBorder, margin: "0 2px" }} />

        <button
          type="button"
          onClick={handleClear}
          title="Clear Current Page (Undoable)"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            padding: "6px 8px",
            borderRadius: 7,
            border: "none",
            background: "transparent",
            color: "#ef4444",
            cursor: "pointer",
            fontSize: "0.76rem",
            fontWeight: 700,
          }}
        >
          <Trash2 size={16} />
        </button>

        <button
          type="button"
          onClick={handleDownloadPng}
          title="Download Board as PNG"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            padding: "6px 10px",
            borderRadius: 7,
            border: "none",
            backgroundColor: "#2563eb",
            color: "#ffffff",
            fontSize: "0.76rem",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          <Download size={14} /> Save PNG
        </button>

        <button
          type="button"
          onClick={toggleFullscreen}
          title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
          style={{
            display: "inline-flex",
            padding: "6px 8px",
            borderRadius: 7,
            border: "none",
            background: "transparent",
            color: panelText,
            cursor: "pointer",
          }}
        >
          {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        </button>
      </div>

      {/* Left Side Dock: Drawing Tools */}
      <div
        style={{
          position: "absolute",
          left: 14,
          top: "50%",
          transform: "translateY(-50%)",
          display: "flex",
          flexDirection: "column",
          gap: 6,
          padding: 8,
          borderRadius: 12,
          backgroundColor: panelBg,
          border: `1px solid ${panelBorder}`,
          backdropFilter: "blur(10px)",
          boxShadow: "0 10px 28px rgba(0,0,0,0.18)",
          zIndex: 20,
        }}
      >
        {TOOLS.map((t) => {
          const Icon = t.icon;
          const active = tool === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTool(t.id)}
              title={t.label}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 40,
                height: 40,
                borderRadius: 8,
                border: active ? "2px solid #3b82f6" : "1px solid transparent",
                backgroundColor: active
                  ? theme.isDark
                    ? "rgba(59, 130, 246, 0.25)"
                    : "rgba(37, 99, 235, 0.12)"
                  : "transparent",
                color: active ? (theme.isDark ? "#93c5fd" : "#1d4ed8") : panelText,
                cursor: "pointer",
              }}
            >
              <Icon size={18} />
            </button>
          );
        })}
      </div>

      {/* Top-Right Toggle for Side Options Panel */}
      <button
        type="button"
        onClick={() => setShowSidePanel((v) => !v)}
        title={showSidePanel ? "Hide Side Options" : "Show Side Options"}
        style={{
          position: "absolute",
          top: 14,
          right: 14,
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          padding: "8px 12px",
          borderRadius: 10,
          backgroundColor: panelBg,
          border: `1px solid ${panelBorder}`,
          backdropFilter: "blur(10px)",
          color: panelText,
          fontSize: "0.78rem",
          fontWeight: 700,
          cursor: "pointer",
          boxShadow: "0 8px 24px rgba(0,0,0,0.16)",
          zIndex: 25,
        }}
      >
        {showSidePanel ? <PanelRightClose size={16} /> : <PanelRightOpen size={16} />}
        {showSidePanel ? "Hide Options" : "Board Options"}
      </button>

      {/* Right Side Options Panel: Pencil Size, Ink Colors, Board Colors, Grid Patterns */}
      {showSidePanel && (
        <aside
          style={{
            position: "absolute",
            top: 62,
            right: 14,
            width: 244,
            maxHeight: "calc(100dvh - 80px)",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: 14,
            padding: 14,
            borderRadius: 12,
            backgroundColor: panelBg,
            border: `1px solid ${panelBorder}`,
            backdropFilter: "blur(12px)",
            color: panelText,
            boxShadow: "0 12px 32px rgba(0,0,0,0.22)",
            zIndex: 20,
          }}
        >
          {/* Pencil / Stroke Size */}
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: "0.74rem",
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                color: panelMuted,
                marginBottom: 8,
              }}
            >
              <span>Stroke Size</span>
              <span style={{ color: panelText }}>{brushSize} px</span>
            </div>
            <input
              type="range"
              min={1}
              max={36}
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              style={{ width: "100%", cursor: "pointer" }}
            />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
              {SIZE_PRESETS.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setBrushSize(sz)}
                  title={`${sz}px`}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 8,
                    border:
                      brushSize === sz
                        ? "2px solid #3b82f6"
                        : `1px solid ${panelBorder}`,
                    backgroundColor: "transparent",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                  }}
                >
                  <span
                    style={{
                      width: Math.min(22, Math.max(4, sz * 0.75)),
                      height: Math.min(22, Math.max(4, sz * 0.75)),
                      borderRadius: "50%",
                      backgroundColor: tool === "eraser" ? panelMuted : inkColor,
                      border: "1px solid rgba(128,128,128,0.4)",
                    }}
                  />
                </button>
              ))}
            </div>
          </div>

          <div style={{ height: 1, backgroundColor: panelBorder }} />

          {/* Ink / Chalk Color */}
          <div>
            <div
              style={{
                fontSize: "0.74rem",
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                color: panelMuted,
                marginBottom: 8,
              }}
            >
              Ink / Chalk Color
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 7 }}>
              {INK_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setInkColor(c);
                    if (tool === "eraser") setTool("pencil");
                  }}
                  title={c}
                  style={{
                    width: "100%",
                    aspectRatio: "1 / 1",
                    borderRadius: 8,
                    backgroundColor: c,
                    border:
                      inkColor === c
                        ? "3px solid #3b82f6"
                        : "1px solid rgba(148,163,184,0.5)",
                    cursor: "pointer",
                  }}
                />
              ))}
            </div>
            <label
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginTop: 8,
                fontSize: "0.78rem",
                fontWeight: 600,
                color: panelText,
                cursor: "pointer",
              }}
            >
              <span>Custom Color</span>
              <input
                type="color"
                value={inkColor}
                onChange={(e) => {
                  setInkColor(e.target.value);
                  if (tool === "eraser") setTool("pencil");
                }}
                style={{
                  width: 34,
                  height: 24,
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                }}
              />
            </label>
          </div>

          <div style={{ height: 1, backgroundColor: panelBorder }} />

          {/* Colored Boards */}
          <div>
            <div
              style={{
                fontSize: "0.74rem",
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                color: panelMuted,
                marginBottom: 8,
              }}
            >
              Board Surface
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              {BOARD_THEMES.map((b) => {
                const active = theme.id === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => handleSelectTheme(b)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 7,
                      padding: "7px 8px",
                      borderRadius: 8,
                      border: active ? "2px solid #3b82f6" : `1px solid ${panelBorder}`,
                      backgroundColor: "transparent",
                      color: panelText,
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <span
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: 4,
                        backgroundColor: b.bg,
                        border: "1px solid rgba(148,163,184,0.6)",
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {b.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ height: 1, backgroundColor: panelBorder }} />

          {/* Grid & Guide Overlays */}
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                fontSize: "0.74rem",
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                color: panelMuted,
                marginBottom: 8,
              }}
            >
              <Grid3X3 size={13} /> Board Pattern
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              {(
                [
                  { id: "plain", label: "Plain" },
                  { id: "grid", label: "Square Grid" },
                  { id: "dots", label: "Dot Grid" },
                  { id: "lined", label: "Ruled" },
                ] as { id: BoardPattern; label: string }[]
              ).map((p) => {
                const active = pattern === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPattern(p.id)}
                    style={{
                      padding: "6px 8px",
                      borderRadius: 7,
                      border: active ? "2px solid #3b82f6" : `1px solid ${panelBorder}`,
                      backgroundColor: active
                        ? theme.isDark
                          ? "rgba(59,130,246,0.22)"
                          : "rgba(37,99,235,0.1)"
                        : "transparent",
                      color: panelText,
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
