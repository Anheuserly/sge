"use client";

import React from "react";
import { Tip, cx, hudStyles as styles } from "./HudPrimitives";

/** World-units → minimap-pixels mapping shared with the render loop. */
export const MINIMAP = {
  width: 120,
  height: 92,
  scale: 0.2, // 1 world unit = 0.2px  (600 x 460 world units visible)
  toPx(x: number, z: number): { left: number; top: number } {
    return {
      left: Math.max(5, Math.min(115, 60 + x * 0.2)),
      top: Math.max(5, Math.min(87, 46 + z * 0.2)),
    };
  },
  toWorld(px: number, py: number): { x: number; z: number } {
    return { x: (px - 60) / 0.2, z: (py - 46) / 0.2 };
  },
};

interface HudMinimapProps {
  width: number;
  depth: number;
  zones: { id: string; x: number; z: number; width: number; depth: number; color: string }[];
  dotRef: React.Ref<HTMLDivElement>;
  onNavigate: (x: number, z: number) => void;
}

/**
 * Zone 4 — live top-down minimap: building footprint, room zones and a camera
 * heading cone (positioned/rotated imperatively each frame). Click to fly there.
 */
export function HudMinimap({ width, depth, zones, dotRef, onNavigate }: HudMinimapProps) {
  const fw = width * MINIMAP.scale;
  const fd = depth * MINIMAP.scale;

  const uniqueZones = zones.filter(
    (z, i, arr) => arr.findIndex((o) => o.x === z.x && o.z === z.z && o.width === z.width && o.depth === z.depth) === i
  );

  return (
    <Tip label="Minimap — click to fly camera" side="left">
      <button
        type="button"
        aria-label="Live minimap. Click to move camera focus."
        className={cx(styles.glass, styles.minimap)}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const w = MINIMAP.toWorld(e.clientX - rect.left, e.clientY - rect.top);
          onNavigate(w.x, w.z);
        }}
      >
        {/* Site grid */}
        <span
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(rgba(148,163,184,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.07) 1px, transparent 1px)",
            backgroundSize: "12px 12px",
          }}
        />
        {/* Building footprint */}
        <span
          aria-hidden
          style={{
            position: "absolute",
            left: 60 - fw / 2,
            top: 46 - fd / 2,
            width: fw,
            height: fd,
            border: "1px solid rgba(125, 211, 252, 0.55)",
            background: "rgba(56, 189, 248, 0.06)",
            borderRadius: 2,
          }}
        />
        {uniqueZones.map((z) => (
          <span
            key={z.id}
            aria-hidden
            style={{
              position: "absolute",
              left: 60 + (z.x - z.width / 2) * MINIMAP.scale,
              top: 46 + (z.z - z.depth / 2) * MINIMAP.scale,
              width: Math.max(2, z.width * MINIMAP.scale),
              height: Math.max(2, z.depth * MINIMAP.scale),
              background: z.color,
              opacity: 0.45,
              borderRadius: 1,
            }}
          />
        ))}
        <span className={styles.minimapLabel} style={{ top: 2, left: "50%", transform: "translateX(-50%)", color: "#94a3b8" }}>
          N
        </span>
        <span className={styles.minimapLabel} style={{ bottom: 2, left: "50%", transform: "translateX(-50%)" }}>
          S
        </span>
        <span className={styles.minimapLabel} style={{ left: 4, top: "50%", transform: "translateY(-50%)" }}>
          W
        </span>
        <span className={styles.minimapLabel} style={{ right: 4, top: "50%", transform: "translateY(-50%)" }}>
          E
        </span>
        <div ref={dotRef} className={styles.minimapDot} />
      </button>
    </Tip>
  );
}
