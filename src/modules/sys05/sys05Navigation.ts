export const WORKSPACES = ["index", "geomap", "matrix", "labsig", "timeline", "typespec", "research", "uikit"] as const;
export type Sys05Workspace = typeof WORKSPACES[number];

const SYS05_HASH = "#/sys05";

export function hashForWorkspace(workspace: Sys05Workspace) {
  return `${SYS05_HASH}/${workspace}`;
}

export function isSys05Hash(hash: string) {
  return hash === SYS05_HASH || hash.startsWith(`${SYS05_HASH}/`);
}

export function workspaceFromHash(hash: string): Sys05Workspace {
  return WORKSPACES.find((workspace) => hash === hashForWorkspace(workspace)) ?? "index";
}
