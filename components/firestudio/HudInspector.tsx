"use client";

import React from "react";
import { motion } from "framer-motion";
import { Crosshair, RotateCw, Trash2, X } from "lucide-react";
import { Tip, cx, hudStyles as styles } from "./HudPrimitives";
import { floorLabel } from "./HudBottomDock";

interface HudInspectorProps {
  label: string;
  spec: string;
  codeRef: string;
  floor: number;
  rotationDeg: number;
  onRotate: () => void;
  onFocus: () => void;
  onDelete: () => void;
  onClose: () => void;
}

/** Floating equipment inspector with quick actions (rotate, focus, delete). */
export function HudInspector(props: HudInspectorProps) {
  const { label, spec, codeRef, floor, rotationDeg, onRotate, onFocus, onDelete, onClose } = props;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.16 }}
      className={cx(styles.glass, styles.inspector)}
      role="dialog"
      aria-label={`Inspector: ${label}`}
    >
      <div className={styles.inspectorHeader}>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: "flex", gap: 6, marginBottom: 4 }}>
            <span className={styles.badge}>{floorLabel(floor)}</span>
            <span className={styles.badge} style={{ background: "rgba(148,163,184,0.1)", color: "#cbd5e1", borderColor: "rgba(148,163,184,0.22)" }}>
              {rotationDeg}°
            </span>
          </div>
          <div className={styles.inspectorTitle}>{label}</div>
        </div>
        <button type="button" className={cx(styles.iconBtn, styles.iconOnly)} onClick={onClose} aria-label="Close inspector" style={{ height: 26, width: 26, minWidth: 26 }}>
          <X size={14} />
        </button>
      </div>
      <p className={styles.inspectorSpec}>{spec}</p>
      <div className={styles.inspectorCode}>{codeRef}</div>
      <div className={styles.inspectorActions}>
        <Tip label="Rotate 90°" shortcut="R" side="top">
          <button type="button" className={styles.actionBtn} onClick={onRotate}>
            <RotateCw size={13} /> Rotate
          </button>
        </Tip>
        <Tip label="Focus camera" shortcut="F" side="top">
          <button type="button" className={styles.actionBtn} onClick={onFocus}>
            <Crosshair size={13} /> Focus
          </button>
        </Tip>
        <Tip label="Remove equipment" shortcut="Del" side="top">
          <button type="button" className={styles.dangerBtn} onClick={onDelete}>
            <Trash2 size={13} /> Remove
          </button>
        </Tip>
      </div>
    </motion.div>
  );
}
