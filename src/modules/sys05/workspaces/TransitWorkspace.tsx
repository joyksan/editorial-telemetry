import { lazy, Suspense } from "react";
import { workspaceNumber } from "../sys05Navigation";

const TransitModule = lazy(() => import("../../transit/TransitModule"));

export function TransitWorkspace({ active }: { active: boolean }) {
  return (
    <section id="ws-transit" className="swiss-grid workspace-view" data-copy-attrs="" aria-label="Railway simulation">
      <div className="grid-cell span-12 px-4 py-2.5">
        <span className="spec-label" id="transitHeading" lang="en">[ {workspaceNumber("transit")} / TRANSIT ]</span>
      </div>
      {active && (
        <Suspense fallback={null}>
          <TransitModule />
        </Suspense>
      )}
    </section>
  );
}
