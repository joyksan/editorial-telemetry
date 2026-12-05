import { useEffect, useRef, useState } from "react";
import { AppFrame } from "../../components/layout/AppFrame";
import { useTelemetryStore } from "../../stores/useTelemetryStore";
import { Sys05Footer, Sys05Overlays } from "./Sys05Chrome";
import { Sys05Header, type Sys05HeaderState } from "./Sys05Header";
import { startSys05 } from "./sys05Runtime";
import { GeoMapWorkspace } from "./workspaces/GeoMapWorkspace";
import { IndexWorkspace } from "./workspaces/IndexWorkspace";
import { LabSigWorkspace } from "./workspaces/LabSigWorkspace";
import { LandingWorkspace } from "./workspaces/LandingWorkspace";
import { MatrixWorkspace } from "./workspaces/MatrixWorkspace";
import { ResearchWorkspace } from "./workspaces/ResearchWorkspace";
import { TimelineWorkspace } from "./workspaces/TimelineWorkspace";
import { TransitWorkspace } from "./workspaces/TransitWorkspace";
import { TypeSpecWorkspace } from "./workspaces/TypeSpecWorkspace";
import { UiKitWorkspace } from "./workspaces/UiKitWorkspace";
import "./sys05Surface.css";
import "./sys05Utilities.css";

export default function Sys05() {
  const lang = useTelemetryStore((state) => state.lang);
  const root = useRef<HTMLDivElement>(null);
  const controller = useRef<ReturnType<typeof startSys05> | null>(null);
  const [transitActive, setTransitActive] = useState(false);
  const [headerState, setHeaderState] = useState<Sys05HeaderState>({
    workspace: "home",
    theme: "paper",
    hud: { sfx: false, xhair: false, grid: false },
    commandOpen: false,
  });

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    document.title = "BMUKNA // SYS.05 — Editorial Technical Minimalism";
    let disposed = false;
    // Let the Strict Mode effect replay finish before initializing the instruments.
    queueMicrotask(() => {
      if (!disposed) controller.current = startSys05(node, setTransitActive, setHeaderState);
    });
    return () => {
      disposed = true;
      controller.current?.dispose();
      controller.current = null;
    };
  }, []);

  return (
    <div className="sys05-surface" lang={lang} data-theme="paper" ref={root}>
      <AppFrame className="page-frame">
        <Sys05Header
          {...headerState}
          onTheme={(theme) => controller.current?.setTheme(theme)}
          onLanguage={(lang) => controller.current?.setLanguage(lang)}
          onHud={(control) => controller.current?.toggleHud(control)}
          onCommand={() => controller.current?.openCmd()}
        />
        <main>
          <LandingWorkspace />
          <IndexWorkspace />
          <GeoMapWorkspace />
          <TransitWorkspace active={transitActive} />
          <MatrixWorkspace />
          <LabSigWorkspace />
          <TimelineWorkspace />
          <TypeSpecWorkspace />
          <ResearchWorkspace />
          <UiKitWorkspace />
        </main>
        <Sys05Footer />
      </AppFrame>
      <Sys05Overlays />
    </div>
  );
}
