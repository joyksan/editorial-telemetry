import { lazy, Suspense } from "react";
import { useTelemetryStore } from "../../../stores/useTelemetryStore";
import { translateSys05 } from "../sys05Copy";
import { workspaceNumber } from "../sys05Navigation";

const TransitModule = lazy(() => import("../../transit/TransitModule"));

function TransitLoading() {
  const locale = useTelemetryStore((state) => state.lang);
  return <p className="grid-cell span-12 p-4 telemetry" role="status">{translateSys05(locale, "LOADING RAILWAY INSTRUMENTS…")}</p>;
}

export function TransitWorkspace({ active }: { active: boolean }) {
  return (
    <section id="ws-transit" className="swiss-grid workspace-view" data-copy-attrs="" aria-label="Railway simulation">
      <div className="grid-cell span-12 px-4 py-2.5">
        <span className="spec-label" id="transitHeading" lang="en">[ {workspaceNumber("transit")} / TRANSIT ]</span>
      </div>
      {active && (
        <Suspense fallback={<TransitLoading />}>
          <TransitModule />
        </Suspense>
      )}
    </section>
  );
}
