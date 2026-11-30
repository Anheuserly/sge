"use client";

import React from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import styles from "./firestudio-hud.module.css";

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

interface TipProps {
  label: string;
  shortcut?: string;
  side?: "top" | "bottom" | "left" | "right";
  children: React.ReactElement;
}

/** Accessible instant tooltip for compact icon-only HUD controls. */
export function Tip({ label, shortcut, side = "bottom", children }: TipProps) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content side={side} sideOffset={6} className={styles.tooltip}>
          {label}
          {shortcut && <span className={styles.kbd}>{shortcut}</span>}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

interface HudButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  shortcut?: string;
  active?: boolean;
  iconOnly?: boolean;
  tipSide?: "top" | "bottom" | "left" | "right";
}

/** Icon (+ optional text) button with tooltip and a single accent active state. */
export const HudButton = React.forwardRef<HTMLButtonElement, HudButtonProps>(function HudButton(
  { label, shortcut, active, iconOnly, tipSide, className, children, ...rest },
  ref
) {
  return (
    <Tip label={label} shortcut={shortcut} side={tipSide}>
      <button
        ref={ref}
        type="button"
        aria-label={label}
        aria-pressed={active === undefined ? undefined : active}
        className={cx(styles.iconBtn, active && styles.iconBtnActive, iconOnly && styles.iconOnly, className)}
        {...rest}
      >
        {children}
      </button>
    </Tip>
  );
});

export { styles as hudStyles };
