"use client";

import React from "react";
import { X } from "lucide-react";
import { cx, hudStyles as styles } from "./HudPrimitives";

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

/** '?' Keyboard shortcuts and controls modal. */
export function HelpModal({ open, onClose }: HelpModalProps) {
  if (!open) return null;

  return (
    <div className={styles.modalOverlay} onClick={onClose} role="dialog" aria-label="FireStudio Controls & Shortcuts">
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <strong style={{ fontSize: "0.95rem", color: "#38bdf8" }}>FireStudio Controls &amp; Shortcuts</strong>
          <button
            type="button"
            className={cx(styles.iconBtn, styles.iconOnly)}
            onClick={onClose}
            aria-label="Close help"
          >
            <X size={15} />
          </button>
        </div>

        <div className={styles.shortcutGrid}>
          <div className={styles.shortcutSection}>Navigation</div>
          <span className={styles.kbd}>Drag / Scroll</span>
          <span>Orbit camera &amp; zoom (Hand Pan mode pans instead of rotating)</span>
          <span className={styles.kbd}>O / H / V</span>
          <span>Switch between Orbit, Hand Pan, and First-Person Walk mode</span>
          <span className={styles.kbd}>W A S D + E / Q</span>
          <span>Walkthrough movement (click 3D canvas to lock mouse, Esc to unlock)</span>
          <span className={styles.kbd}>1 2 3 4</span>
          <span>Camera presets: Iso, Pump Room, Terrace, Elevation</span>

          <div className={styles.shortcutSection}>Inspect &amp; Build</div>
          <span className={styles.kbd}>Click Valve / Node</span>
          <span>Open/close butterfly valves or inspect equipment specs &amp; NBC code</span>
          <span className={styles.kbd}>R / F / Del</span>
          <span>Rotate 90°, focus camera, or remove selected equipment</span>
          <span className={styles.kbd}>⌘K / Ctrl+K</span>
          <span>Open Command Palette (jump to floor, preset, or place equipment)</span>
          <span className={styles.kbd}>\</span>
          <span>Toggle right-hand Studio Drawer</span>
        </div>
      </div>
    </div>
  );
}
