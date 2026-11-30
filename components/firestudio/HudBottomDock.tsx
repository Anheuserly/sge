"use client";

import React from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  Building2,
  Check,
  ChevronDown,
  Droplets,
  Eye,
  Gauge,
  Layers,
  Mountain,
  Users,
  Waves,
} from "lucide-react";
import { HudButton, Tip, cx, hudStyles as styles } from "./HudPrimitives";

export type CameraPresetId = "iso" | "pumproom" | "terrace" | "front";

interface HudBottomDockProps {
  floors: number;
  isolateFloor: number | "all";
  walkMode: boolean;
  onFloorSelect: (floor: number | "all") => void;
  onCameraPreset: (id: CameraPresetId) => void;
  xray: boolean;
  onXray: (v: boolean) => void;
  flow: boolean;
  onFlow: (v: boolean) => void;
  coverage: boolean;
  onCoverage: (v: boolean) => void;
  staff: boolean;
  onStaff: (v: boolean) => void;
  compact: boolean;
  showLabels: boolean;
}

const CAMERA_PRESETS: { id: CameraPresetId; label: string; short: string; icon: React.ElementType; key: string }[] = [
  { id: "iso", label: "3D Isometric", short: "Iso", icon: Building2, key: "1" },
  { id: "pumproom", label: "Pump Room", short: "Pump", icon: Gauge, key: "2" },
  { id: "terrace", label: "Terrace", short: "Terrace", icon: Mountain, key: "3" },
  { id: "front", label: "Front Elevation", short: "Elev", icon: Layers, key: "4" },
];

export function floorLabel(f: number | "all"): string {
  if (f === "all") return "All Floors";
  if (f === -1) return "Basement";
  if (f === 99) return "Terrace";
  if (f === 0) return "Ground";
  return `Floor ${f}`;
}

/**
 * Zone 3 — floating glass dock: camera presets, floor isolator / walk teleporter,
 * and quick visual layer toggles with tooltips.
 */
export function HudBottomDock(props: HudBottomDockProps) {
  const {
    floors,
    isolateFloor,
    walkMode,
    onFloorSelect,
    onCameraPreset,
    xray,
    onXray,
    flow,
    onFlow,
    coverage,
    onCoverage,
    staff,
    onStaff,
    compact,
    showLabels,
  } = props;

  const floorOptions: (number | "all")[] = [
    ...(walkMode ? [] : (["all"] as const)),
    -1,
    ...Array.from({ length: floors }, (_, i) => i),
    99,
  ];

  return (
    <div className={cx(styles.glass, styles.dock, compact && styles.dockCompact)} role="toolbar" aria-label="View dock">
      {!walkMode &&
        CAMERA_PRESETS.map((p) => {
          const Icon = p.icon;
          return (
            <HudButton key={p.id} label={p.label} shortcut={p.key} tipSide="top" iconOnly={!showLabels} onClick={() => onCameraPreset(p.id)}>
              <Icon size={15} />
              {showLabels && <span>{p.short}</span>}
            </HudButton>
          );
        })}
      {!walkMode && <span className={styles.divider} />}

      <DropdownMenu.Root>
        <Tip label={walkMode ? "Teleport to floor" : "Isolate floor"} side="top">
          <DropdownMenu.Trigger asChild>
            <button type="button" className={cx(styles.iconBtn, styles.floorTrigger)} aria-label="Floor selector">
              <Layers size={14} />
              <span>{walkMode ? "Go to…" : floorLabel(isolateFloor)}</span>
              <ChevronDown size={13} />
            </button>
          </DropdownMenu.Trigger>
        </Tip>
        <DropdownMenu.Portal>
          <DropdownMenu.Content className={styles.menu} side="top" sideOffset={10} align="center" style={{ maxHeight: 320, overflowY: "auto" }}>
            <DropdownMenu.Label className={styles.menuLabel}>{walkMode ? "Teleport to floor" : "Isolate floor"}</DropdownMenu.Label>
            {floorOptions.map((f) => (
              <DropdownMenu.Item key={String(f)} className={styles.menuItem} onSelect={() => onFloorSelect(f)}>
                <span className={styles.menuCheck}>{!walkMode && isolateFloor === f && <Check size={13} />}</span>
                {floorLabel(f)}
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      <span className={styles.divider} />

      <HudButton label="X-Ray glass walls" tipSide="top" iconOnly active={xray} onClick={() => onXray(!xray)}>
        <Eye size={15} />
      </HudButton>
      <HudButton label="Animated pipe water flow" tipSide="top" iconOnly active={flow} onClick={() => onFlow(!flow)}>
        <Waves size={15} />
      </HudButton>
      <HudButton label="Sprinkler & hydrant coverage" tipSide="top" iconOnly active={coverage} onClick={() => onCoverage(!coverage)}>
        <Droplets size={15} />
      </HudButton>
      <HudButton label="Staff, guards & engineers" tipSide="top" iconOnly active={staff} onClick={() => onStaff(!staff)}>
        <Users size={15} />
      </HudButton>
    </div>
  );
}
