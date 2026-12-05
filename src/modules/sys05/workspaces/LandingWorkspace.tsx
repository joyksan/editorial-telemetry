import { useState } from "react";
import { useTelemetryStore } from "../../../stores/useTelemetryStore";
import { ViewfinderStage } from "../../signal/components/ViewfinderStage";
import { SIGNAL_I18N, type SceneMode } from "../../signal/signalData";
import { translateSys05 } from "../sys05Copy";
import { useLabSignal } from "../sys05LabSignal";
import { hashForWorkspace, workspaceLabel } from "../sys05Navigation";

const SCENES = ["paper", "dusk", "lunar"] as const;

const INTRO = {
  ko: {
    title: ["여백 위의", "정밀한 신호"],
    description: "1px 스위스 그리드에 계측값, 지도, 악보를 배치합니다. 색은 활성 신호와 조작 상태를 표시합니다.",
    staffDemo: "직원 웹 데모",
    lineage: "디자인 계보",
  },
  ja: {
    title: ["余白に", "精密な信号を"],
    description: "1pxのスイスグリッドに計測値、地図、楽譜を配置。色で稼働中の信号と操作状態を示します。",
    staffDemo: "スタッフWebデモ",
    lineage: "デザインの系譜",
  },
  en: {
    title: ["Precision", "in open space"],
    description: "Telemetry, maps, and scores on a 1px Swiss grid. Color marks live signals and interaction states.",
    staffDemo: "STAFF WEB DEMO",
    lineage: "Design lineage",
  },
} as const;

export function LandingWorkspace() {
  const lang = useTelemetryStore((state) => state.lang);
  const readout = useLabSignal();
  const [scene, setScene] = useState<SceneMode>("paper");
  const [composing, setComposing] = useState(true);
  const text = INTRO[lang];

  return (
    <section
      id="ws-home"
      className="swiss-grid workspace-view landing-workspace is-active"
      aria-labelledby="landingTitle"
      data-compose={composing ? "" : undefined}
      onAnimationEnd={(event) => {
        if (event.animationName === "landing-register") setComposing(false);
      }}
    >
      <div className="grid-cell span-12">
        <ViewfinderStage
          scene={scene}
          lang={lang}
          {...readout}
          exposureExtra={<span lang="en">KST <time id="kstClock">--:--:--</time></span>}
          sceneSelector={
            <div className="landing-scenes telemetry" role="group" aria-label={translateSys05(lang, "Viewfinder scene")} lang="en">
              {SCENES.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className="sys-btn"
                  aria-pressed={mode === scene}
                  onClick={() => setScene(mode)}
                >
                  {SIGNAL_I18N[lang].scenes[mode]}
                </button>
              ))}
            </div>
          }
          heading={
            <>
              <span className="viewfinder__track telemetry-num" lang="en">DESIGN ENGINEERING PORTFOLIO</span>
              <h1 id="landingTitle">
                <span className="landing-title-line"><span>{text.title[0]}</span></span>{" "}
                <span className="landing-title-line"><span>{text.title[1]}</span></span>
              </h1>
              <p>{text.description}</p>
              <div className="landing-actions">
                <a className="wire-btn landing-enter telemetry" href={hashForWorkspace("index")} lang="en">
                  {workspaceLabel("index")} <span aria-hidden="true">→</span>
                </a>
                <a className="wire-btn landing-staff telemetry" href="/s/A/work/">
                  {text.staffDemo} <span aria-hidden="true">→</span>
                </a>
              </div>
            </>
          }
        />
      </div>
      <div className="grid-cell span-12 landing-lineage">
        <div className="landing-lineage__copy">
          <h2 className="spec-label">{text.lineage}</h2>
          <ul className="telemetry">
            <li lang="en">Swiss Typography</li>
            <li lang="en">tDR / Vectorheart</li>
            <li lang="en">Ryoji Ikeda</li>
            <li>Symmetori <span lang="ja">「50秒碧落飛行」</span></li>
          </ul>
        </div>
        <a className="wire-btn telemetry" href={hashForWorkspace("research")} lang="en">
          {workspaceLabel("research")} <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  );
}
