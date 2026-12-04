import { useEffect, useRef, type ComponentType } from "react";
import { INSTRUMENT_MODULES, MODULE_LABELS, hashForModule, type InstrumentModuleId } from "../../moduleNavigation";
import { useTelemetryStore } from "../../stores/useTelemetryStore";
import { CommandPaletteTrigger } from "../navigation/CommandPalette";
import "./instrumentShell.css";

export interface InstrumentView {
  styles: readonly string[];
  start: (root: HTMLDivElement) => () => void;
  Toolbar: ComponentType;
  Panels: ComponentType;
}

export function InstrumentShell({ active, view }: { active: InstrumentModuleId; view: InstrumentView }) {
  const { styles, start, Toolbar, Panels } = view;
  const root = useRef<HTMLDivElement>(null);
  const setActiveModule = useTelemetryStore((state) => state.setActiveModule);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    // Strict Mode replays effects before this microtask runs.
    queueMicrotask(() => {
      if (!disposed) cleanup = start(node);
    });
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [start]);

  return (
    <>
      {styles.map((css, index) => <style key={index}>{css}</style>)}
      <div ref={root} className="viewport-frame">
        <div id={active === "spec" ? "swissShell" : undefined} className="swiss-shell">
          <header className="telemetry-bar" role="banner">
            <nav className="instrument-module-nav" aria-label="Instrument modules">
              {INSTRUMENT_MODULES.map((module) => (
                <a
                  key={module}
                  href={hashForModule(module)}
                  className="inst-btn"
                  aria-current={active === module ? "page" : undefined}
                  onClick={(event) => {
                    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    setActiveModule(module);
                  }}
                >
                  [{MODULE_LABELS[module].replace(":", ": ")}]
                </a>
              ))}
              <CommandPaletteTrigger className="inst-btn" />
            </nav>
            <Toolbar key={active} />
          </header>
          <Panels key={active} />
        </div>
      </div>
    </>
  );
}
