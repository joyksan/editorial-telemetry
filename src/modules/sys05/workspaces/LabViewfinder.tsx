import { useState } from "react";
import { useTelemetryStore } from "../../../stores/useTelemetryStore";
import { ViewfinderStage } from "../../signal/components/ViewfinderStage";
import { SIGNAL_I18N, type SceneMode } from "../../signal/signalData";
import { translateSys05 } from "../sys05Copy";
import { useLabSignal } from "../sys05LabSignal";

const SCENES: SceneMode[] = ["paper", "dusk", "lunar"];

export function LabViewfinder() {
  const lang = useTelemetryStore((state) => state.lang);
  const readout = useLabSignal();
  const [scene, setScene] = useState<SceneMode>("paper");

  return (
    <div className="grid-cell span-12 lab-viewfinder">
      <div className="lab-viewfinder-toolbar" role="group" aria-label={translateSys05(lang, "Viewfinder scene")}>
        {SCENES.map((mode) => {
          const active = mode === scene;
          const label = SIGNAL_I18N[lang].scenes[mode];
          return (
            <button
              key={mode}
              type="button"
              className={`sys-btn telemetry${active ? " is-active" : ""}`}
              aria-pressed={active}
              onClick={() => setScene(mode)}
            >
              {active ? <><span className="brk">[</span>{label}<span className="brk">]</span></> : label}
            </button>
          );
        })}
      </div>
      <ViewfinderStage scene={scene} lang={lang} {...readout} />
    </div>
  );
}
