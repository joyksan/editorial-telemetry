import { useEffect, useRef } from "react";
import type { SignalAudioSynth } from "../../../engines/audioSynth";
import type { LangCode } from "../../../stores/useTelemetryStore";
import { PITCH_LANES, SIGNAL_I18N, TOTAL_STEPS } from "../signalData";

interface MidiScoreStageProps {
  pattern: number[][];
  activeStep: number;
  isPlaying: boolean;
  audioEnabled: boolean;
  lang: LangCode;
  synth: SignalAudioSynth;
  onToggleCell: (laneIdx: number, stepIdx: number) => void;
}

export function MidiScoreStage({
  pattern,
  activeStep,
  isPlaying,
  audioEnabled,
  lang,
  synth,
  onToggleCell,
}: MidiScoreStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const text = SIGNAL_I18N[lang];

  // 하단 1px 실시간 파형 오실로스코프 (모듈 언마운트 시 rAF 자동 해제)
  useEffect(() => {
    let rafId = 0;
    let phase = 0;

    const draw = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = window.devicePixelRatio || 1;
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
          canvas.width = Math.floor(w * dpr);
          canvas.height = Math.floor(h * dpr);
        }
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, w, h);

          // 중앙 1px 기준선
          ctx.strokeStyle = "#E2E2DE";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, h / 2);
          ctx.lineTo(w, h / 2);
          ctx.stroke();

          // 신호 파형 (오디오 ON이면 실제 AnalyserNode, OFF면 합성 사인파)
          ctx.strokeStyle = isPlaying ? "#1E88E5" : "#6E6E6B";
          ctx.lineWidth = 1;
          ctx.beginPath();

          if (audioEnabled && isPlaying) {
            const samples = synth.getWaveformSamples();
            const slice = w / samples.length;
            for (let i = 0; i < samples.length; i++) {
              const v = (samples[i] - 128) / 128;
              const y = h / 2 + v * (h * 0.44);
              if (i === 0) ctx.moveTo(0, y);
              else ctx.lineTo(i * slice, y);
            }
          } else {
            const amp = isPlaying ? h * 0.22 : 1.5;
            for (let x = 0; x <= w; x += 2) {
              const norm = x / w;
              const env = Math.sin(norm * Math.PI);
              const y = h / 2 + Math.sin(norm * 24 + phase) * amp * env;
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            if (isPlaying) phase += 0.14;
          }
          ctx.stroke();
        }
      }
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [audioEnabled, isPlaying, synth]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="spec-label">{text.scoreLabel}</span>
        <span className="telemetry-num text-[11px] text-ink-secondary">
          16-STEP // PENTATONIC + 2-STEP PERC
        </span>
      </div>

      {/* 종이 악보형 16스텝 MIDI 그리드 */}
      <div className="overflow-x-auto border border-hairline bg-hairline">
        <div className="grid min-w-[640px] grid-cols-[52px_repeat(16,minmax(0,1fr))] gap-px">
          {/* 상단 마디 번호 헤더 */}
          <div className="bg-surface px-2 py-1 text-[10px] spec-label">NOTE</div>
          {Array.from({ length: TOTAL_STEPS }).map((_, stepIdx) => {
            const isHead = stepIdx === activeStep;
            return (
              <div
                key={stepIdx}
                className={`telemetry-num py-1 text-center text-[10px] ${
                  isHead
                    ? "bg-signal text-canvas font-medium"
                    : stepIdx % 4 === 0
                      ? "bg-surface text-ink-primary"
                      : "bg-canvas text-ink-muted"
                }`}
              >
                {String(stepIdx + 1).padStart(2, "0")}
              </div>
            );
          })}

          {/* 각 음정/퍼커션 레인 */}
          {PITCH_LANES.map((lane, laneIdx) => (
            <div key={lane.id} className="contents">
              <div className="telemetry-num flex items-center justify-between bg-canvas px-2 py-1.5 text-[10px] text-ink-secondary">
                <span>{lane.note}</span>
                <span className="text-[9px] text-ink-muted">
                  {lane.kind === "perc" ? "P" : "M"}
                </span>
              </div>

              {Array.from({ length: TOTAL_STEPS }).map((_, stepIdx) => {
                const isOn = pattern[laneIdx][stepIdx] === 1;
                const isHead = stepIdx === activeStep;
                const isFiring = isOn && isHead;

                return (
                  <button
                    key={stepIdx}
                    type="button"
                    aria-label={`${lane.note} step ${stepIdx + 1}`}
                    onClick={() => onToggleCell(laneIdx, stepIdx)}
                    className={`relative flex h-7 cursor-pointer items-center justify-center transition-colors duration-140 ${
                      isHead ? "bg-surface" : "bg-canvas hover:bg-surface"
                    }`}
                  >
                    {/* 비활성 노트: 얇은 차콜 바 / 플레이헤드 교차 시에만 시그널 블루 점등 */}
                    {isOn && (
                      <span
                        className={`block h-2 w-4/5 ${
                          isFiring ? "bg-signal" : "bg-ink-primary"
                        }`}
                      />
                    )}
                    {!isOn && stepIdx % 4 === 0 && (
                      <span className="block h-1 w-px bg-hairline" />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* 하단 1px 실시간 파형 스트립 */}
      <div className="flex items-center gap-4 border-t border-hairline pt-3">
        <span className="spec-label shrink-0">WAVEFORM // 1PX</span>
        <canvas ref={canvasRef} className="h-9 w-full bg-canvas" />
      </div>
    </div>
  );
}