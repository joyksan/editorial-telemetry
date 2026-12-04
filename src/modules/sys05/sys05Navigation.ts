import type { LangCode } from "../../stores/useTelemetryStore";
import { translateSys05 } from "./sys05Copy.ts";

export const WORKSPACES = ["index", "geomap", "transit", "matrix", "labsig", "timeline", "typespec", "research", "uikit"] as const;
export type Sys05Workspace = typeof WORKSPACES[number];
export type Sys05View = "home" | Sys05Workspace;

const WORKSPACE_NAMES: Record<Sys05Workspace, string> = {
  index: "INDEX",
  geomap: "GEO_MAP",
  transit: "TRANSIT",
  matrix: "MATRIX",
  labsig: "LAB_SIG",
  timeline: "TIMELINE",
  typespec: "TYPE_SPEC",
  research: "RESEARCH",
  uikit: "UI_KIT",
};

const ARCHIVE_ROUTES: Readonly<Record<string, Sys05Workspace>> = {
  "#/spec": "research",
  "#/signal": "labsig",
  "#/transit": "transit",
  "#/index": "index",
  "#phase-signal": "labsig",
  "#phase-axioms": "research",
  "#phase-lab": "typespec",
  "#phase-archive": "index",
};

export function workspaceNumber(workspace: Sys05Workspace) {
  return String(WORKSPACES.indexOf(workspace) + 1).padStart(2, "0");
}

export function workspaceLabel(workspace: Sys05Workspace, locale: LangCode = "en") {
  return `${workspaceNumber(workspace)} ${translateSys05(locale, WORKSPACE_NAMES[workspace])}`;
}

export function hashForWorkspace(workspace: Sys05View) {
  return workspace === "home" ? "#/sys05" : `#/sys05/${workspace}`;
}

export function workspaceFromHash(hash: string): Sys05View {
  if (!hash || hash === hashForWorkspace("home")) return "home";
  if (Object.hasOwn(ARCHIVE_ROUTES, hash)) return ARCHIVE_ROUTES[hash];
  return WORKSPACES.find((workspace) => hash === hashForWorkspace(workspace)) ?? "index";
}
