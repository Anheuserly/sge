"use client";

import React, { useState } from "react";
import { cx, hudStyles as styles } from "./HudPrimitives";

export type StatusTone = "ok" | "warn" | "alarm";

interface HudStatusProps {
  tone: StatusTone;
  title: string;
  detail: string;
  compassRef: React.Ref<HTMLSpanElement>;
  perfRef: React.Ref<HTMLSpanElement>;
}

/**
 * Zone 2 — compact FACP status chip (click to expand detail) and a monospace
 * telemetry line updated imperatively at 60fps by the render loop.
 */
export function HudStatus({ tone, title, detail, compassRef, perfRef }: HudStatusProps) {
  const [expanded, setExpanded] = useState(false);
  const showDetail = expanded || tone === "alarm";

  return (
    <div className={styles.statusRow}>
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={showDetail}
        aria-live="polite"
        className={cx(
          styles.glass,
          tone === "alarm" && styles.statusAlarm,
          tone === "warn" && styles.statusWarn
        )}
        style={{ display: "block", padding: 0, maxWidth: "100%", cursor: "pointer", font: "inherit" }}
      >
        <span className={styles.statusChip}>
          <span
            className={cx(
              styles.statusDot,
              tone === "ok" && styles.statusDotOk,
              tone === "warn" && styles.statusDotWarn,
              tone === "alarm" && styles.statusDotAlarm
            )}
          />
          <span className={styles.truncate}>{title}</span>
        </span>
        {showDetail && <span className={cx(styles.statusDetail, styles.truncate)} style={{ display: "block" }}>{detail}</span>}
      </button>

      <div className={cx(styles.glass, styles.telemetry)} aria-label="Camera heading and performance">
        <span ref={compassRef} className={styles.telemetryAccent}>
          N 0° • Ground
        </span>
        <span style={{ color: "#334155" }}>│</span>
        <span ref={perfRef}>-- FPS</span>
      </div>
    </div>
  );
}

interface ModeHintProps {
  title: string;
  children: React.ReactNode;
}

/** Contextual one-line hint, only shown while a special tool/mode is active. */
export function HudModeHint({ title, children }: ModeHintProps) {
  return (
    <div className={cx(styles.glass, styles.modeHint)} role="status">
      <span className={styles.modeHintTitle}>{title}</span>
      {children}
    </div>
  );
}
