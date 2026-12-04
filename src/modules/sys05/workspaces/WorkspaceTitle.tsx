import type { ReactNode } from "react";

export function WorkspaceTitle({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div className="grid-cell span-12 workspace-title">
      <h2 id={id} className="spec-label" lang="en">{children}</h2>
    </div>
  );
}
