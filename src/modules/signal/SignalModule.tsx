import { useEffect, useMemo, useRef, useState } from "react";
import { GridCell } from "../../components/layout/GridCell";
import { SignalAudioSynth } from "../../engines/audioSynth";
import { useTelemetryStore } from "../../stores/useTelemetryStore";
import { MidiScoreStage } from "./components/MidiScoreStage";
import { ViewfinderStage } from "./components/ViewfinderStage";
import {
  CHORD_PROGRESSION,
  DEFAULT_BPM,
  INITIAL_PATTERN,
  PITCH_LANES,
  SIGNAL_I18N,
  TOTAL_STEPS,
  type SceneMode,
} from "./signalData";

const SCENES: SceneMode[] = ["paper", "dusk", "lunar"];

function SegmentMeter({ label, level }: { label: string; level: number }) {
  const filled = Math.round(level * 8);
  return (
    <div className="flex items-center justify-between gap-3 text-[11px]">
      <span className="spec-label w-12">{label}</span>
      <div className="flex flex-1 gap-1">
        {Array.from({ length: 8 }).map((_, i) => (
          <span
            key={i}
            className={`h-2 flex-1 ${
              i < filled ? (i >= 6 ? "bg-signal" : "bg-ink-primary") : "bg-hairline"
            }`}
          />
        ))}
      </div>
      <span className="telemetry-num w-8 text-right text-ink-secondary">
        {Math.round(level * 100)}
      </span>
    </div>
  );
}

export default function SignalModule() {
  const lang = useTelemetryStore((state) => state.lang);
  const audioEnabled = useTelemetryStore((state) => state.audioEnabled);
  const setPhaseLabel = useTelemetryStore((state) => state.setPhaseLabel);
  const [scene, setScene] = useState<SceneMode>("paper");
  const [bpm, setBpm] = useState(DEFAULT_BPM);
  const [isPlaying, setIsPlaying] = useState(true);
  const [activeStep, setActiveStep] = useState(0);
  const [pattern, setPattern] = useState<number[][]>(() =>
    INITIAL_PATTERN.map((row) => [...row])
  );

  const synth = useMemo(() => new SignalAudioSynth(), []);
  const stepRef = useRef(0);
  const patternRef = useRef(pattern);
  const audioRef = useRef(audioEnabled);

  useEffect(() => {
    patternRef.current = pattern;
    audioRef.current = audioEnabled;
  }, [audioEnabled, pattern]);

  // 전역 상단 TelemetryBar 위상 라벨 동기화
  useEffect(() => {
    setPhaseLabel(`01 // SIGNAL · ${bpm} BPM · ${scene.toUpperCase()}`);
  }, [bpm, scene, setPhaseLabel]);

  // 모듈 이탈 시 Web Audio 리소스 완전 해제
  useEffect(() => {
    return () => synth.dispose();
  }, [synth]);

  // 16분음표 마스터 시퀀서 클록
  useEffect(() => {
    if (!isPlaying) return;
    const stepMs = (60 / bpm / 4) * 1000;

    const id = window.setInterval(() => {
      const next = (stepRef.current + 1) % TOTAL_STEPS;
      stepRef.current = next;
      setActiveStep(next);
      if (!audioRef.current) return;
      PITCH_LANES.forEach((lane, laneIdx) => {
        if (patternRef.current[laneIdx][next] !== 1) return;
        if (lane.kind === "melody") synth.triggerTone(lane.freq);
        else synth.triggerPerc(lane.id as "hh" | "kd");
      });
    }, stepMs);

    return () => window.clearInterval(id);
  }, [bpm, isPlaying, synth]);

  const handleToggleCell = (laneIdx: number, stepIdx: number) => {
    setPattern((prev) =>
      prev.map((row, r) =>
        r === laneIdx ? row.map((v, c) => (c === stepIdx ? (v ? 0 : 1) : v)) : row
      )
    );
  };

  // 현재 스텝의 채널별 신호 강도 산출
  const melodyHits = PITCH_LANES.slice(0, 6).reduce(
    (acc, _, idx) => acc + pattern[idx][activeStep],
    0
  );
  const arpLevel = Math.min(1, melodyHits / 3);
  const hhLevel = pattern[6][activeStep] ? 0.85 : 0.12;
  const kdLevel = pattern[7][activeStep] ? 1.0 : 0.08;
  const currentChord = CHORD_PROGRESSION[Math.floor(activeStep / 4) % 4];
  const progress = (activeStep + 1) / TOTAL_STEPS;
  const arcRadius = 34;
  const arcCircumference = 2 * Math.PI * arcRadius;

  return (
    <>
      {/* 좌측 8컬럼: 광학 뷰파인더 & 천문/카메라 오버레이 */}
      <GridCell flush className="col-span-12 lg:col-span-8">
        <ViewfinderStage
          scene={scene}
          lang={lang}
          isPlaying={isPlaying}
          activeStep={activeStep}
          energy={Math.max(arpLevel, kdLevel * 0.6)}
        />
      </GridCell>

      {/* 우측 4컬럼: 트랜스포트 원호 게이지 + 채널 텔레메트리 레일 */}
      <div className="col-span-12 grid grid-rows-[auto_1fr] gap-px bg-hairline lg:col-span-4">
        <GridCell className="flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="spec-label">01B / TRANSPORT & SCENE</span>
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className={`telemetry-num cursor-pointer text-xs ${
                isPlaying ? "text-signal" : "text-ink-primary"
              }`}
            >
              {isPlaying ? "[RUN]" : "[HOLD]"}
            </button>
          </div>

          {/* BPM 원호 게이지 + 현재 코드 */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <svg width="82" height="82" viewBox="0 0 82 82" className="-rotate-90">
                <circle cx="41" cy="41" r={arcRadius} fill="none" stroke="#D4D4D0" strokeWidth="1" />
                <circle
                  cx="41"
                  cy="41"
                  r={arcRadius}
                  fill="none"
                  stroke="#1E88E5"
                  strokeWidth="1.5"
                  strokeDasharray={arcCircumference}
                  strokeDashoffset={arcCircumference * (1 - progress)}
                />
              </svg>
              <div>
                <div className="spec-label">TEMPO</div>
                <div className="telemetry-num text-2xl font-light">BPM {bpm}</div>
                <div className="mt-1 flex gap-2 text-[11px] telemetry-num text-ink-secondary">
                  <button type="button" className="cursor-pointer hover:text-ink-primary" onClick={() => setBpm((b) => Math.max(90, b - 6))}>
                    [-6]
                  </button>
                  <button type="button" className="cursor-pointer hover:text-ink-primary" onClick={() => setBpm(DEFAULT_BPM)}>
                    [162]
                  </button>
                  <button type="button" className="cursor-pointer hover:text-ink-primary" onClick={() => setBpm((b) => Math.min(186, b + 6))}>
                    [+6]
                  </button>
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="spec-label">CHORD</div>
              <div className="telemetry-num text-lg text-ink-primary">{currentChord}</div>
            </div>
          </div>

          {/* 배경 모드 스위치 (PAPER / DUSK / LUNAR) */}
          <div className="flex items-center justify-between border-t border-hairline pt-3 text-[11px]">
            <span className="spec-label">SCENE MODE</span>
            <div className="flex gap-2" role="group" aria-label="Scene mode">
              {SCENES.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={scene === mode}
                  onClick={() => setScene(mode)}
                  className={`telemetry-num cursor-pointer ${
                    scene === mode ? "text-signal font-medium" : "text-ink-muted hover:text-ink-primary"
                  }`}
                >
                  {scene === mode
                    ? `[${SIGNAL_I18N[lang].scenes[mode]}]`
                    : SIGNAL_I18N[lang].scenes[mode]}
                </button>
              ))}
            </div>
          </div>
        </GridCell>

        {/* 채널별 1px 레벨 미터 */}
        <GridCell className="flex flex-col justify-between gap-3">
          <span className="spec-label">01C / LIVE CHANNEL LEVELS</span>
          <div className="flex flex-col gap-2.5">
            <SegmentMeter label="SYNTH" level={arpLevel} />
            <SegmentMeter label="HIHAT" level={hhLevel} />
            <SegmentMeter label="KICK" level={kdLevel} />
          </div>
          <div className="flex items-center justify-between border-t border-hairline pt-2 text-[10px] telemetry-num text-ink-secondary">
            <span>AUDIO BUS: {audioEnabled ? "LIVE" : "MUTED (SYNTH WAVE)"}</span>
            <span>BAR 01.{String(activeStep + 1).padStart(2, "0")}</span>
          </div>
        </GridCell>
      </div>

      {/* 하단 12컬럼: 종이 악보 MIDI 시퀀서 & 1px 오실로스코프 */}
      <GridCell className="col-span-12">
        <MidiScoreStage
          pattern={pattern}
          activeStep={activeStep}
          isPlaying={isPlaying}
          audioEnabled={audioEnabled}
          lang={lang}
          synth={synth}
          onToggleCell={handleToggleCell}
        />
      </GridCell>
    </>
  );
}
