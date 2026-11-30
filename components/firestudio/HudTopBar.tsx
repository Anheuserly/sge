"use client";

import React from "react";
import Link from "next/link";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  ArrowLeft,
  Box,
  Camera,
  Check,
  Download,
  FileSpreadsheet,
  FileText,
  Footprints,
  Hand,
  HelpCircle,
  Maximize2,
  Minimize2,
  MoreHorizontal,
  Move3d,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  Search,
  Sparkles,
  SunMoon,
  Volume2,
  VolumeX,
} from "lucide-react";
import { HudButton, Tip, cx, hudStyles as styles } from "./HudPrimitives";

export type NavMode = "orbit" | "hand" | "walk";
export type HudRenderMode = "realistic" | "night" | "blueprint";

interface HudTopBarProps {
  presets: { id: string; name: string }[];
  presetId: string;
  showCustomOption: boolean;
  onLoadPreset: (id: string) => void;
  onBlankSite: () => void;
  navMode: NavMode;
  onNavMode: (mode: NavMode) => void;
  renderMode: HudRenderMode;
  onRenderMode: (mode: HudRenderMode) => void;
  soundMuted: boolean;
  onToggleSound: () => void;
  cinematicFx: boolean;
  onToggleCinematicFx: () => void;
  onExportGlb: () => void;
  onExportPng: () => void;
  onExportPdf: () => void;
  onExportCsv: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenPalette: () => void;
  onToggleHelp: () => void;
  drawerOpen: boolean;
  onToggleDrawer: () => void;
  /** Width of the 3D viewport in px — drives progressive label collapsing. */
  viewportWidth: number;
}

const RENDER_MODES: { id: HudRenderMode; label: string; hint: string }[] = [
  { id: "realistic", label: "Realistic", hint: "Daylight PBR" },
  { id: "night", label: "Night", hint: "Emergency lighting" },
  { id: "blueprint", label: "Blueprint", hint: "X-Ray technical" },
];

const NAV_MODES: { id: NavMode; label: string; icon: React.ElementType; shortcut: string }[] = [
  { id: "orbit", label: "Orbit", icon: Move3d, shortcut: "O" },
  { id: "hand", label: "Hand Pan", icon: Hand, shortcut: "H" },
  { id: "walk", label: "Walk (WASD)", icon: Footprints, shortcut: "V" },
];

/**
 * Zone 1 — single-row 44px command bar. Never wraps: labels collapse to icons
 * progressively as the viewport narrows, and secondary actions live in menus.
 */
export function HudTopBar(props: HudTopBarProps) {
  const {
    presets,
    presetId,
    showCustomOption,
    onLoadPreset,
    onBlankSite,
    navMode,
    onNavMode,
    renderMode,
    onRenderMode,
    soundMuted,
    onToggleSound,
    cinematicFx,
    onToggleCinematicFx,
    onExportGlb,
    onExportPng,
    onExportPdf,
    onExportCsv,
    isFullscreen,
    onToggleFullscreen,
    onOpenPalette,
    onToggleHelp,
    drawerOpen,
    onToggleDrawer,
    viewportWidth,
  } = props;

  const wide = viewportWidth >= 1080;
  const medium = viewportWidth >= 780;
  const activeRender = RENDER_MODES.find((r) => r.id === renderMode) || RENDER_MODES[0];

  return (
    <div className={cx(styles.glass, styles.topBar)} role="toolbar" aria-label="FireStudio command bar">
      {/* Left: navigation & project */}
      <div className={styles.group} style={{ flex: "0 1 auto" }}>
        <Tip label="Back to SGE Tools">
          <Link href="/tools" className={cx(styles.iconBtn, !wide && styles.iconOnly)} aria-label="Back to SGE Tools">
            <ArrowLeft size={15} />
            {wide && <span>Tools</span>}
          </Link>
        </Tip>
        <select
          className={styles.presetSelect}
          value={presetId}
          aria-label="Building preset"
          onChange={(e) => onLoadPreset(e.target.value)}
        >
          {presets.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
          {showCustomOption && <option value="custom-site">Custom Built Site</option>}
        </select>
        {medium && (
          <HudButton label="New blank site" onClick={onBlankSite} iconOnly={!wide}>
            <Plus size={15} />
            {wide && <span>Blank</span>}
          </HudButton>
        )}
      </div>

      <div className={styles.spacer} />

      {/* Center: interaction mode + command search */}
      <div className={styles.group}>
        <div className={styles.segmented} role="radiogroup" aria-label="Navigation mode">
          {NAV_MODES.map((m) => {
            const Icon = m.icon;
            const active = navMode === m.id;
            return (
              <Tip key={m.id} label={m.label} shortcut={m.shortcut}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-label={m.label}
                  className={cx(styles.segBtn, active && styles.segBtnActive)}
                  onClick={() => onNavMode(m.id)}
                >
                  <Icon size={14} />
                  {wide && <span>{m.id === "walk" ? "Walk" : m.id === "hand" ? "Pan" : "Orbit"}</span>}
                </button>
              </Tip>
            );
          })}
        </div>
        {medium ? (
          <button type="button" className={styles.searchPill} onClick={onOpenPalette} aria-label="Open command palette">
            <Search size={13} />
            {wide && <span>Search commands…</span>}
            <span className={styles.kbd}>⌘K</span>
          </button>
        ) : (
          <HudButton label="Command palette" shortcut="⌘K" iconOnly onClick={onOpenPalette}>
            <Search size={15} />
          </HudButton>
        )}
      </div>

      <div className={styles.spacer} />

      {/* Right: view, export, overflow, drawer */}
      <div className={styles.group}>
        <DropdownMenu.Root>
          <Tip label={`Render mode: ${activeRender.label}`}>
            <DropdownMenu.Trigger asChild>
              <button type="button" className={cx(styles.iconBtn, !wide && styles.iconOnly)} aria-label="Render mode">
                <SunMoon size={15} />
                {wide && <span>{activeRender.label}</span>}
              </button>
            </DropdownMenu.Trigger>
          </Tip>
          <DropdownMenu.Portal>
            <DropdownMenu.Content className={styles.menu} sideOffset={8} align="end">
              <DropdownMenu.Label className={styles.menuLabel}>Render mode</DropdownMenu.Label>
              {RENDER_MODES.map((rm) => (
                <DropdownMenu.Item key={rm.id} className={styles.menuItem} onSelect={() => onRenderMode(rm.id)}>
                  <span className={styles.menuCheck}>{renderMode === rm.id && <Check size={13} />}</span>
                  {rm.label}
                  <span className={styles.menuItemShortcut}>{rm.hint}</span>
                </DropdownMenu.Item>
              ))}
              <DropdownMenu.Separator className={styles.menuSeparator} />
              <DropdownMenu.Item className={styles.menuItem} onSelect={onToggleCinematicFx}>
                <span className={styles.menuCheck}>{cinematicFx && <Check size={13} />}</span>
                <Sparkles size={13} /> Cinematic FX (Bloom + Outline)
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>

        <DropdownMenu.Root>
          <Tip label="Export">
            <DropdownMenu.Trigger asChild>
              <button type="button" className={cx(styles.iconBtn, !wide && styles.iconOnly)} aria-label="Export">
                <Download size={15} />
                {wide && <span>Export</span>}
              </button>
            </DropdownMenu.Trigger>
          </Tip>
          <DropdownMenu.Portal>
            <DropdownMenu.Content className={styles.menu} sideOffset={8} align="end">
              <DropdownMenu.Label className={styles.menuLabel}>Export project</DropdownMenu.Label>
              <DropdownMenu.Item className={styles.menuItem} onSelect={onExportGlb}>
                <Box size={14} /> 3D Model <span className={styles.menuItemShortcut}>.glb</span>
              </DropdownMenu.Item>
              <DropdownMenu.Item className={styles.menuItem} onSelect={onExportPng}>
                <Camera size={14} /> Viewport Snapshot <span className={styles.menuItemShortcut}>.png</span>
              </DropdownMenu.Item>
              <DropdownMenu.Separator className={styles.menuSeparator} />
              <DropdownMenu.Item className={styles.menuItem} onSelect={onExportPdf}>
                <FileText size={14} /> NOC Audit &amp; BOQ Report <span className={styles.menuItemShortcut}>.pdf</span>
              </DropdownMenu.Item>
              <DropdownMenu.Item className={styles.menuItem} onSelect={onExportCsv}>
                <FileSpreadsheet size={14} /> BOQ Takeoff <span className={styles.menuItemShortcut}>.csv</span>
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>

        {medium && (
          <HudButton
            label={soundMuted ? "Unmute sound effects" : "Mute sound effects"}
            iconOnly
            onClick={onToggleSound}
          >
            {soundMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </HudButton>
        )}

        <DropdownMenu.Root>
          <Tip label="More">
            <DropdownMenu.Trigger asChild>
              <button type="button" className={cx(styles.iconBtn, styles.iconOnly)} aria-label="More options">
                <MoreHorizontal size={16} />
              </button>
            </DropdownMenu.Trigger>
          </Tip>
          <DropdownMenu.Portal>
            <DropdownMenu.Content className={styles.menu} sideOffset={8} align="end">
              {!medium && (
                <>
                  <DropdownMenu.Item className={styles.menuItem} onSelect={onBlankSite}>
                    <Plus size={14} /> New blank site
                  </DropdownMenu.Item>
                  <DropdownMenu.Item className={styles.menuItem} onSelect={onToggleSound}>
                    {soundMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    {soundMuted ? "Unmute sound effects" : "Mute sound effects"}
                  </DropdownMenu.Item>
                  <DropdownMenu.Separator className={styles.menuSeparator} />
                </>
              )}
              <DropdownMenu.Item className={styles.menuItem} onSelect={onToggleFullscreen}>
                {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                {isFullscreen ? "Exit fullscreen" : "Fullscreen"}
              </DropdownMenu.Item>
              <DropdownMenu.Item className={styles.menuItem} onSelect={onToggleHelp}>
                <HelpCircle size={14} /> Shortcuts &amp; controls <span className={styles.menuItemShortcut}>?</span>
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>

        <span className={styles.divider} />

        <HudButton
          label={drawerOpen ? "Hide studio panel" : "Open studio panel"}
          shortcut="\\"
          active={!drawerOpen}
          iconOnly={!medium}
          onClick={onToggleDrawer}
        >
          {drawerOpen ? <PanelRightClose size={15} /> : <PanelRightOpen size={15} />}
          {medium && <span>Studio</span>}
        </HudButton>
      </div>
    </div>
  );
}
