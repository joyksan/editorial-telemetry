import { lazy, Suspense, useEffect } from "react";
import { SwissShell } from "./components/layout/SwissShell";
import { CommandPalette } from "./components/navigation/CommandPalette";
import { MODULE_TITLES } from "./moduleNavigation";
import { handleModuleShortcut, syncModuleFromLocation, useTelemetryStore } from "./stores/useTelemetryStore";

const modules = {
  spec: lazy(() => import("./modules/spec/SpecModule")),
  signal: lazy(() => import("./modules/signal/SignalModule")),
  transit: lazy(() => import("./modules/transit/TransitModule")),
  index: lazy(() => import("./modules/index/IndexModule")),
};

export default function App() {
  const activeModule = useTelemetryStore((s) => s.activeModule);
  const Module = modules[activeModule];

  useEffect(() => {
    window.addEventListener("hashchange", syncModuleFromLocation);
    window.addEventListener("keydown", handleModuleShortcut);
    return () => {
      window.removeEventListener("hashchange", syncModuleFromLocation);
      window.removeEventListener("keydown", handleModuleShortcut);
    };
  }, []);

  useEffect(() => {
    document.title = MODULE_TITLES[activeModule];
  }, [activeModule]);

  return (
    <>
      <SwissShell activeModule={activeModule}>
        <Suspense
          key={activeModule}
          fallback={<p className="col-span-12 bg-canvas p-4 telemetry-num text-xs" role="status">SYNCING MODULE // STAND BY…</p>}
        >
          <Module />
        </Suspense>
      </SwissShell>
      <CommandPalette />
    </>
  );
}
