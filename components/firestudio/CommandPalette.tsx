"use client";

import React from "react";
import { Command } from "cmdk";
import {
  Building2,
  Camera,
  Flame,
  Hammer,
  Layers,
  Search,
  Sparkles,
} from "lucide-react";
import { hudStyles as styles } from "./HudPrimitives";
import { floorLabel, type CameraPresetId } from "./HudBottomDock";
import type { EquipmentCatalogItem } from "@/lib/fire-3d-data";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  presets: { id: string; name: string }[];
  floors: number;
  catalog: EquipmentCatalogItem[];
  onSelectPreset: (id: string) => void;
  onSelectCamera: (id: CameraPresetId) => void;
  onSelectFloor: (floor: number | "all") => void;
  onSelectEquipment: (item: EquipmentCatalogItem) => void;
  onToggleDrill: () => void;
  onToggleCoverage: () => void;
}

/** Cmd+K / Ctrl+K Command Palette for rapid BIM navigation and placement. */
export function CommandPalette({
  open,
  onOpenChange,
  presets,
  floors,
  catalog,
  onSelectPreset,
  onSelectCamera,
  onSelectFloor,
  onSelectEquipment,
  onToggleDrill,
  onToggleCoverage,
}: CommandPaletteProps) {
  if (!open) return null;

  const close = () => onOpenChange(false);

  const floorList: (number | "all")[] = [
    "all",
    -1,
    ...Array.from({ length: floors }, (_, i) => i),
    99,
  ];

  return (
    <>
      <div className={styles.paletteOverlay} onClick={close} aria-hidden />
      <div className={styles.palette} role="dialog" aria-label="FireStudio Command Palette">
        <Command label="FireStudio Commands">
          <div style={{ display: "flex", alignItems: "center", paddingLeft: 14 }}>
            <Search size={15} color="#38bdf8" />
            <Command.Input placeholder="Jump to floor, camera, building preset, or place equipment…" autoFocus />
          </div>
          <Command.List>
            <Command.Empty>No matching FireStudio commands found.</Command.Empty>

            <Command.Group heading="Quick Actions">
              <Command.Item
                value="Toggle Fire Drill Alarm"
                onSelect={() => {
                  onToggleDrill();
                  close();
                }}
              >
                <Flame size={14} color="#ef4444" />
                <span>Toggle Fire Drill &amp; Pump Sequence</span>
                <span className={styles.paletteHint}>Simulation</span>
              </Command.Item>
              <Command.Item
                value="Toggle Sprinkler Hydrant Coverage Rings"
                onSelect={() => {
                  onToggleCoverage();
                  close();
                }}
              >
                <Sparkles size={14} color="#22c55e" />
                <span>Toggle Sprinkler &amp; Hydrant Coverage Rings</span>
                <span className={styles.paletteHint}>Layer</span>
              </Command.Item>
            </Command.Group>

            <Command.Group heading="Camera Views">
              {(
                [
                  { id: "iso", label: "3D Isometric View", key: "1" },
                  { id: "pumproom", label: "Basement Pump Room", key: "2" },
                  { id: "terrace", label: "Terrace OHT & Booster", key: "3" },
                  { id: "front", label: "Front Elevation", key: "4" },
                ] as const
              ).map((c) => (
                <Command.Item
                  key={c.id}
                  value={`Camera ${c.label}`}
                  onSelect={() => {
                    onSelectCamera(c.id);
                    close();
                  }}
                >
                  <Camera size={14} color="#38bdf8" />
                  <span>{c.label}</span>
                  <span className={styles.paletteHint}>{c.key}</span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="Isolate / Jump to Floor">
              {floorList.map((f) => (
                <Command.Item
                  key={String(f)}
                  value={`Floor ${floorLabel(f)}`}
                  onSelect={() => {
                    onSelectFloor(f);
                    close();
                  }}
                >
                  <Layers size={14} color="#94a3b8" />
                  <span>{floorLabel(f)}</span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="Building Presets">
              {presets.map((p) => (
                <Command.Item
                  key={p.id}
                  value={`Preset ${p.name}`}
                  onSelect={() => {
                    onSelectPreset(p.id);
                    close();
                  }}
                >
                  <Building2 size={14} color="#38bdf8" />
                  <span>{p.name}</span>
                  <span className={styles.paletteHint}>Preset</span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="Place Equipment (Build Mode)">
              {catalog.map((item) => (
                <Command.Item
                  key={item.kind}
                  value={`Place ${item.label} ${item.shortLabel} ${item.codeRef}`}
                  onSelect={() => {
                    onSelectEquipment(item);
                    close();
                  }}
                >
                  <Hammer size={14} color="#fbbf24" />
                  <span>Place {item.label}</span>
                  <span className={styles.paletteHint}>{item.codeRef}</span>
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
          <div className={styles.paletteFooter}>
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>Esc Close</span>
          </div>
        </Command>
      </div>
    </>
  );
}
