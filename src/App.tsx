import { lazy, Suspense, useEffect, useSyncExternalStore } from "react";
import { SwissShell } from "./components/layout/SwissShell";
import { CommandPalette } from "./components/navigation/CommandPalette";
import { MODULE_TITLES } from "./moduleNavigation";
import { isSys05Hash } from "./modules/sys05/sys05Navigation";
import { handleModuleShortcut, syncModuleFromLocation, useTelemetryStore } from "./stores/useTelemetryStore";

const modules = {
  spec: lazy(() => import("./modules/spec/SpecModule")),
  signal: lazy(() => import("./modules/signal/SignalModule")),
  transit: lazy(() => import("./modules/transit/TransitModule")),
  index: lazy(() => import("./modules/index/IndexModule")),
};

const Sys05 = lazy(() => import("./modules/sys05/Sys05"));

function subscribeToHash(change: () => void) {
  window.addEventListener("hashchange", change);
  return () => window.removeEventListener("hashchange", change);
}

function isSys05Location() {
  return isSys05Hash(window.location.hash);
}

function EditorialApp() {
  const activeModule = useTelemetryStore((s) => s.activeModule);
  const Module = modules[activeModule];

  useEffect(() => {
    syncModuleFromLocation();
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

export default function App() {
  const showSys05 = useSyncExternalStore(subscribeToHash, isSys05Location, () => false);

  return showSys05 ? (
    <Suspense fallback={<p className="p-4 telemetry-num text-xs" role="status">SYNCING MODULE // STAND BY…</p>}>
      <Sys05 />
    </Suspense>
  ) : <EditorialApp />;
}
