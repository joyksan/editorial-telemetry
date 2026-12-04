import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import type { LangCode } from "../../../stores/useTelemetryStore";
import { SIGNAL_I18N, type SceneMode } from "../signalData";
import { ViewfinderArtwork } from "./ViewfinderArtwork";
import "./viewfinder.css";

interface ViewfinderStageProps {
  scene: SceneMode;
  lang: LangCode;
  isPlaying: boolean;
  activeStep: number;
  energy: number;
  heading?: ReactNode;
  sceneSelector?: ReactNode;
  exposureExtra?: ReactNode;
}

const START_POINT = { x: 0.65, y: 0.42 };
const DIRECTIONS = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
} as const;

type AimPoint = typeof START_POINT;

function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

function formatRA(normX: number) {
  const totalSec = Math.round((19 + normX * 2.5) * 3600);
  const h = Math.floor(totalSec / 3600) % 24;
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
}

function formatDEC(normY: number) {
  const arcSeconds = Math.round((24 - normY * 32) * 3600);
  const absolute = Math.abs(arcSeconds);
  const degrees = Math.floor(absolute / 3600);
  const minutes = Math.floor((absolute % 3600) / 60);
  const seconds = absolute % 60;
  return `${arcSeconds < 0 ? "−" : "+"}${String(degrees).padStart(2, "0")}° ${String(minutes).padStart(2, "0")}′ ${String(seconds).padStart(2, "0")}″`;
}

export function ViewfinderStage({ scene, lang, isPlaying, activeStep, energy, heading, sceneSelector, exposureExtra }: ViewfinderStageProps) {
  const text = SIGNAL_I18N[lang];
  const hintId = useId();
  const [aim, setAim] = useState(START_POINT);
  const pendingAim = useRef<AimPoint>(START_POINT);
  const frame = useRef(0);

  useEffect(() => () => window.cancelAnimationFrame(frame.current), []);

  function movePointer(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pendingAim.current = {
      x: clamp((event.clientX - rect.left) / rect.width),
      y: clamp((event.clientY - rect.top) / rect.height),
    };
    if (frame.current) return;
    frame.current = window.requestAnimationFrame(() => {
      setAim(pendingAim.current);
      frame.current = 0;
    });
  }

  function moveWithKeyboard(event: KeyboardEvent<HTMLElement>) {
    if (event.target !== event.currentTarget) return;
    const direction = DIRECTIONS[event.key as keyof typeof DIRECTIONS];
    if (!direction) return;
    event.preventDefault();
    if (frame.current) {
      window.cancelAnimationFrame(frame.current);
      frame.current = 0;
    }
    const [dx, dy] = direction;
    const step = event.shiftKey ? 0.05 : 0.015;
    const next = {
      x: clamp(pendingAim.current.x + dx * step),
      y: clamp(pendingAim.current.y + dy * step),
    };
    pendingAim.current = next;
    setAim(next);
  }

  return (
    <section
      aria-label={text.stageLabel}
      aria-describedby={scene === "lunar" ? `${hintId} ${hintId}-plate` : hintId}
      className="viewfinder"
      data-scene={scene}
      tabIndex={0}
      onPointerMove={movePointer}
      onPointerDown={movePointer}
      onKeyDown={moveWithKeyboard}
    >
      <div className="viewfinder__frame" aria-hidden="true"><i /><i /><i /><i /></div>

      <div className="viewfinder__header">
        <span className="viewfinder__label">{text.stageLabel}</span>
        {sceneSelector}
        <div className="viewfinder__readout telemetry-num">
          <span><span className="viewfinder__coordinate-label">RA</span> {formatRA(aim.x)}</span>
          <span><span className="viewfinder__coordinate-label">DEC</span> {formatDEC(aim.y)}</span>
          <span className="viewfinder__step">
            <i aria-hidden="true" data-playing={isPlaying} style={{ opacity: isPlaying ? 0.53 + energy * 0.47 : 0.7 }} />
            STEP {String(activeStep + 1).padStart(2, "0")}
          </span>
        </div>
      </div>

      <div className="viewfinder__figure" key={scene}>
        <ViewfinderArtwork scene={scene} />
      </div>

      <div className="viewfinder__heading" lang={lang}>
        {heading ?? (
          <>
            <span className="viewfinder__track telemetry-num">TRK // 01 — {text.scenes[scene]}</span>
            <h1>{text.title}</h1>
            <p>{text.subtitle}</p>
          </>
        )}
      </div>

      <svg
        className="viewfinder__reticle"
        style={{ left: `${aim.x * 100}%`, top: `${aim.y * 100}%` }}
        width="40"
        height="40"
        viewBox="0 0 40 40"
        aria-hidden="true"
      >
        <path d="M16 16h-2v2m10-2h2v2m-10 6h-2v-2m10 2h2v-2M2 20h8m20 0h8M20 2v8m0 20v8" />
        <rect x="19.25" y="19.25" width="1.5" height="1.5" />
      </svg>

      <div className="viewfinder__footer telemetry-num">
        <div className="viewfinder__exposure">
          <span>CAM_ID SYM-01</span>
          <span>50MM ƒ/1.4</span>
          <span>1/160S</span>
          <span>ISO {scene === "lunar" ? 1600 : scene === "dusk" ? 400 : 100}</span>
          {exposureExtra}
          {scene === "lunar" && <span id={`${hintId}-plate`} className="viewfinder__hint">{text.lunarNote}</span>}
        </div>
        <span id={hintId} className="viewfinder__hint">{text.hint}</span>
      </div>
    </section>
  );
}
