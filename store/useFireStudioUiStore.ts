import { create } from "zustand";

/**
 * FireStudio UI chrome state (drawer, modals, command palette, cinematic FX).
 * Kept outside React component state so HUD widgets can subscribe independently
 * without re-rendering the heavy 3D simulator tree.
 */
export interface FireStudioUiState {
  drawerOpen: boolean;
  helpOpen: boolean;
  paletteOpen: boolean;
  cinematicFx: boolean;
  setDrawerOpen: (open: boolean) => void;
  toggleDrawer: () => void;
  setHelpOpen: (open: boolean) => void;
  toggleHelp: () => void;
  setPaletteOpen: (open: boolean) => void;
  togglePalette: () => void;
  setCinematicFx: (on: boolean) => void;
}

export const useFireStudioUiStore = create<FireStudioUiState>((set) => ({
  drawerOpen: true,
  helpOpen: false,
  paletteOpen: false,
  cinematicFx: true,
  setDrawerOpen: (open) => set({ drawerOpen: open }),
  toggleDrawer: () => set((s) => ({ drawerOpen: !s.drawerOpen })),
  setHelpOpen: (open) => set({ helpOpen: open }),
  toggleHelp: () => set((s) => ({ helpOpen: !s.helpOpen })),
  setPaletteOpen: (open) => set({ paletteOpen: open }),
  togglePalette: () => set((s) => ({ paletteOpen: !s.paletteOpen })),
  setCinematicFx: (on) => set({ cinematicFx: on }),
}));
