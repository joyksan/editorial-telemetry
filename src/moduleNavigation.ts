export const MODULE_LABELS = {
  spec: "00:SPEC",
  signal: "01:SIGNAL",
  transit: "02:TRANSIT",
  index: "03:INDEX",
} as const;

export type ModuleId = keyof typeof MODULE_LABELS;
export const INSTRUMENT_MODULES = ["spec", "transit"] as const;
export type InstrumentModuleId = typeof INSTRUMENT_MODULES[number];

export const MODULE_TITLES: Record<ModuleId, string> = {
  spec: "SPEC.00 // Editorial Technical Minimalism",
  signal: "Editorial Telemetry",
  transit: "TRANSIT.SYS // EDITORIAL TECHNICAL TELEMETRY",
  index: "Editorial Telemetry",
};

const MODULES = Object.keys(MODULE_LABELS) as ModuleId[];

export function hashForModule(module: ModuleId) {
  return `#/${module}`;
}

export function moduleFromHash(hash: string): ModuleId {
  return MODULES.find((module) => hash === hashForModule(module)) ?? "spec";
}

export function moduleShortcut(event: Pick<KeyboardEvent, "code" | "altKey" | "shiftKey" | "ctrlKey" | "metaKey">) {
  if (!event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey) return;
  return MODULES.find((_, index) => event.code === `Digit${index + 1}`);
}
