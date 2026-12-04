import { lazy, Suspense, use, useDeferredValue, useEffect } from "react";
import { InstrumentShell, type InstrumentView } from "./components/layout/InstrumentShell";
import { SwissShell } from "./components/layout/SwissShell";
import { CommandPalette } from "./components/navigation/CommandPalette";
import { MODULE_TITLES, type InstrumentModuleId } from "./moduleNavigation";
import { handleModuleShortcut, syncModuleFromLocation, useTelemetryStore } from "./stores/useTelemetryStore";

const modules = {
  signal: lazy(() => import("./modules/signal/SignalModule")),
  index: lazy(() => import("./modules/index/IndexModule")),
};

const loadInstrument = {
  spec: () => import("./modules/spec/specView"),
  transit: () => import("./modules/transit/transitView"),
};
const instrumentLoads: Partial<Record<InstrumentModuleId, Promise<{ default: InstrumentView }>>> = {};

function loadInstrumentView(active: InstrumentModuleId): Promise<{ default: InstrumentView }> {
  return instrumentLoads[active] ??= loadInstrument[active]();
}

function InstrumentWorkspace({ active }: { active: InstrumentModuleId }) {
  const visibleModule = useDeferredValue(active);
  const { default: view } = use(loadInstrumentView(visibleModule));
  return <InstrumentShell active={visibleModule} view={view} />;
}

export default function App() {
  const activeModule = useTelemetryStore((s) => s.activeModule);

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

  let workspace;
  if (activeModule === "spec" || activeModule === "transit") {
    workspace = <InstrumentWorkspace active={activeModule} />;
  } else {
    const Module = modules[activeModule];
    workspace = <SwissShell><Module key={activeModule} /></SwissShell>;
  }

  return (
    <>
      <Suspense fallback={<p role="status">SYNCING MODULE // STAND BY…</p>}>
        {workspace}
      </Suspense>
      <CommandPalette />
    </>
  );
}
