import { create } from "zustand";
import { hashForModule, moduleFromHash, moduleShortcut, type ModuleId } from "../moduleNavigation";
import type { RouteId } from "../modules/transit/transitData";

export type LangCode = "ko" | "ja" | "en";
export { MODULE_LABELS, type ModuleId } from "../moduleNavigation";

interface TelemetryState {
  lang: LangCode;
  activeModule: ModuleId;
  transitRoute: RouteId;
  phaseLabel: string;
  xRay: boolean;
  audioEnabled: boolean;
  commandPaletteOpen: boolean;
  cursor: { x: number; y: number };

  setLang: (lang: LangCode) => void;
  setActiveModule: (module: ModuleId, phaseLabel?: string) => void;
  setTransitRoute: (route: RouteId) => void;
  setPhaseLabel: (label: string) => void;
  toggleXRay: () => void;
  toggleAudio: () => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setCursor: (x: number, y: number) => void;
}

const DEFAULT_PHASE: Record<ModuleId, string> = {
  spec: "00 // DESIGN GRAMMAR",
  signal: "01 // SIGNAL STAGE",
  transit: "02 // RAIL TELEMETRY",
  index: "03 // SPEC ARCHIVE",
};

const initialModule = moduleFromHash(typeof window === "undefined" ? "" : window.location.hash);

export const useTelemetryStore = create<TelemetryState>((set) => ({
  lang: "ko",
  activeModule: initialModule,
  transitRoute: "hakone",
  phaseLabel: DEFAULT_PHASE[initialModule],
  xRay: false,
  audioEnabled: false,
  commandPaletteOpen: false,
  cursor: { x: 0, y: 0 },

  setLang: (lang) => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
    }
    set({ lang });
  },

  setActiveModule: (activeModule, phaseLabel) => {
    set((state) => ({
      activeModule,
      phaseLabel: phaseLabel ?? (state.activeModule === activeModule ? state.phaseLabel : DEFAULT_PHASE[activeModule]),
    }));
    if (typeof window !== "undefined") {
      const hash = hashForModule(activeModule);
      if (window.location.hash !== hash) window.history.pushState(null, "", hash);
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  },

  setPhaseLabel: (phaseLabel) => set({ phaseLabel }),
  setTransitRoute: (transitRoute) => set({ transitRoute }),
  toggleXRay: () => set((s) => ({ xRay: !s.xRay })),
  toggleAudio: () => set((s) => ({ audioEnabled: !s.audioEnabled })),
  setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
  setCursor: (x, y) => set({ cursor: { x, y } }),
}));

export function syncModuleFromLocation() {
  const activeModule = moduleFromHash(window.location.hash);
  if (useTelemetryStore.getState().activeModule !== activeModule) {
    useTelemetryStore.setState({ activeModule, phaseLabel: DEFAULT_PHASE[activeModule] });
  }
}

export function handleModuleShortcut(event: KeyboardEvent) {
  const module = moduleShortcut(event);
  const state = useTelemetryStore.getState();
  if (module && !event.repeat && !state.commandPaletteOpen) {
    event.preventDefault();
    state.setActiveModule(module);
  }
}
