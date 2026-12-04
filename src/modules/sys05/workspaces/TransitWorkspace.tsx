import { lazy, Suspense } from "react";
import { workspaceNumber } from "../sys05Navigation";
import { WorkspaceTitle } from "./WorkspaceTitle";

const TransitModule = lazy(() => import("../../transit/TransitModule"));

export function TransitWorkspace({ active }: { active: boolean }) {
  return (
    <section id="ws-transit" className="swiss-grid workspace-view" data-copy-attrs="" aria-label="Railway simulation">
      <WorkspaceTitle id="transitHeading">[ {workspaceNumber("transit")} / TRANSIT ]</WorkspaceTitle>
      {active && (
        <Suspense fallback={null}>
          <TransitModule />
        </Suspense>
      )}
    </section>
  );
}
