import { useEffect, useRef, useState } from "react";
import { AppFrame } from "../../components/layout/AppFrame";
import { Sys05Footer, Sys05Header, Sys05Overlays } from "./Sys05Chrome";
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
  const root = useRef<HTMLDivElement>(null);
  const [transitActive, setTransitActive] = useState(false);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    document.title = "BMUKNA // SYS.05 — Editorial Technical Minimalism";
    let disposed = false;
    let stop: (() => void) | undefined;
    // Let the Strict Mode effect replay finish before initializing the instruments.
    queueMicrotask(() => {
      if (!disposed) stop = startSys05(node, setTransitActive);
    });
    return () => {
      disposed = true;
      stop?.();
    };
  }, []);

  return (
    <div className="sys05-surface" lang="ko" data-theme="paper" ref={root}>
      <AppFrame className="page-frame">
        <Sys05Header />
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
