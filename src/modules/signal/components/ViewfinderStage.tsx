/** @jsxRuntime classic */
/** @jsx React.createElement */
import * as React from "react";
import { useState, type PointerEvent } from "react";
import type { LangCode } from "../../../stores/useTelemetryStore";
import { SIGNAL_I18N, type SceneMode } from "../signalData";

interface ViewfinderStageProps {
  scene: SceneMode;
  lang: LangCode;
  isPlaying: boolean;
  activeStep: number;
  energy: number; // 0..1 현재 스텝의 신호 세기
}

function formatRA(normX: number): string {
  const totalSec = Math.round((19 + normX * 2.5) * 3600);
  const h = Math.floor(totalSec / 3600) % 24;
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
}

function formatDEC(normY: number): string {
  const degFloat = 24 - normY * 32;
  const sign = degFloat >= 0 ? "+" : "-";
  const abs = Math.abs(degFloat);
  const d = Math.floor(abs);
  const m = Math.floor((abs - d) * 60);
  const s = Math.floor(((abs - d) * 60 - m) * 60);
  return `${sign}${String(d).padStart(2, "0")}° ${String(m).padStart(2, "0")}' ${String(s).padStart(2, "0")}"`;
}

export function ViewfinderStage({
  scene,
  lang,
  isPlaying,
  activeStep,
  energy,
}: ViewfinderStageProps) {
  const text = SIGNAL_I18N[lang];
  const [normPos, setNormPos] = useState({ x: 0.62, y: 0.36 });
  const isDarkScene = scene === "lunar";

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    setNormPos({ x, y });
  };

  const fgPrimary = isDarkScene ? "text-[#EFEFED]" : "text-ink-primary";
  const fgMuted = isDarkScene ? "text-[#9A9A96]" : "text-ink-secondary";
  const strokeColor = isDarkScene ? "#44464C" : "#C8C8C2";
  const bgStyle =
    scene === "paper"
      ? "bg-canvas"
      : scene === "dusk"
        ? "bg-[#E6E7E4]"
        : "bg-[#15171A]";

  return (
    <div
      onPointerMove={handleMove}
      className={`relative flex min-h-[380px] flex-col justify-between overflow-hidden p-5 transition-colors duration-140 ${bgStyle} ${fgPrimary}`}
    >
      {/* 1. 절차적 서정 배경 레이어 (PAPER / DUSK 전봇대 / LUNAR 달·천구) */}
      <svg
        viewBox="0 0 800 420"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        {/* 공통 미세 십자 측량 그리드 */}
        {[160, 320, 480, 640].map((gx) =>
          [105, 210, 315].map((gy) => (
            <g key={`${gx}-${gy}`} stroke={strokeColor} strokeWidth="1" className="vector-hairline">
              <line x1={gx - 4} y1={gy} x2={gx + 4} y2={gy} />
              <line x1={gx} y1={gy - 4} x2={gx} y2={gy + 4} />
            </g>
          ))
        )}

        {scene === "paper" && (
          <g stroke={strokeColor} fill="none" strokeWidth="1" className="vector-hairline">
            <circle cx="520" cy="185" r="110" strokeDasharray="2 4" />
            <circle cx="520" cy="185" r={64 + energy * 10} stroke="#1E88E5" opacity={0.45 + energy * 0.5} />
            <line x1="80" y1="185" x2="720" y2="185" />
          </g>
        )}

        {scene === "dusk" && (
          <g fill="none" className="vector-hairline">
            {/* 일본 교외 전봇대와 처진 전선 실루엣 (Clean Cyber-minimalism) */}
            <line x1="0" y1="312" x2="800" y2="312" stroke="#B6B8B2" strokeWidth="1" />
            <line x1="610" y1="54" x2="610" y2="420" stroke="#2B2C2E" strokeWidth="2.5" />
            <line x1="572" y1="96" x2="648" y2="96" stroke="#2B2C2E" strokeWidth="1.5" />
            <line x1="582" y1="126" x2="638" y2="126" stroke="#2B2C2E" strokeWidth="1.2" />
            <path d="M 0 142 Q 310 194 576 96" stroke="#4D4F52" strokeWidth="1" />
            <path d="M 0 176 Q 320 228 584 126" stroke="#76787B" strokeWidth="1" />
            <path d="M 644 96 Q 724 128 800 112" stroke="#4D4F52" strokeWidth="1" />
            <circle cx="230" cy="128" r="24" stroke="#1E88E5" strokeWidth="1" opacity={0.4 + energy * 0.6} />
          </g>
        )}

        {scene === "lunar" && (
          <g fill="none" className="vector-hairline">
            {/* 적도좌표 동심원 + 달 위상 링 */}
            <circle cx="540" cy="160" r="138" stroke="#2C3038" strokeWidth="1" strokeDasharray="3 5" />
            <circle cx="540" cy="160" r="76" stroke="#3B404A" strokeWidth="1" />
            <circle cx="540" cy="160" r="34" fill="#EFEFED" opacity="0.92" />
            <circle cx="554" cy="152" r="32" fill="#15171A" />
            {/* 활성 신호 펄스 링 */}
            <circle
              cx="540"
              cy="160"
              r={46 + energy * 14}
              stroke="#1E88E5"
              strokeWidth="1"
              opacity={0.35 + energy * 0.65}
            />
          </g>
        )}

        {/* 커서 연동 실시간 1px 광학 조준선 (Reticle) */}
        <g stroke="#1E88E5" strokeWidth="1" opacity="0.7" className="vector-hairline">
          <line x1={normPos.x * 800 - 14} y1={normPos.y * 420} x2={normPos.x * 800 + 14} y2={normPos.y * 420} />
          <line x1={normPos.x * 800} y1={normPos.y * 420 - 14} x2={normPos.x * 800} y2={normPos.y * 420 + 14} />
          <rect x={normPos.x * 800 - 4} y={normPos.y * 420 - 4} width="8" height="8" fill="none" />
        </g>
      </svg>

      {/* 2. 상단 천문 텔레메트리 오버레이 */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className={`spec-label ${isDarkScene ? "!text-[#9A9A96]" : ""}`}>
          {text.stageLabel}
        </span>
        <div className="flex items-center gap-4">
          <span className="telemetry-num">RA {formatRA(normPos.x)}</span>
          <span className="telemetry-num">DEC {formatDEC(normPos.y)}</span>
          <span className="telemetry-num flex items-center gap-1.5">
            <span
              className={`inline-block h-1.5 w-1.5 ${
                isPlaying ? "bg-signal" : "bg-ink-muted"
              }`}
            />
            STEP {String(activeStep + 1).padStart(2, "0")}
          </span>
        </div>
      </div>

      {/* 3. 중앙 서정 타이틀 (여백 확보 + lang="ja" palt 적용) */}
      <div className="relative z-10 my-10 max-w-md">
        <div className={`telemetry-num mb-2 text-[10px] tracking-widest ${fgMuted}`}>
          TRK // 01 — {scene.toUpperCase()} MODE
        </div>
        <h1
          lang={lang}
          className="editorial-title text-3xl md:text-4xl"
        >
          {text.title}
        </h1>
        <p lang={lang} className={`mt-2 text-xs ${fgMuted}`}>
          {text.subtitle}
        </p>
      </div>

      {/* 4. 하단 카메라 뷰파인더 EXIF 메타데이터 바 */}
      <div
        className={`relative z-10 flex flex-wrap items-center justify-between gap-3 border-t pt-3 text-[11px] ${
          isDarkScene ? "border-[#2D3036]" : "border-hairline"
        }`}
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 telemetry-num">
          <span>CAM_ID: SYM-01</span>
          <span>LEN: 50MM F/1.4</span>
          <span>ISO: {scene === "lunar" ? "1600" : scene === "dusk" ? "400" : "100"}</span>
          <span>1/160S</span>
        </div>
        <span className={`text-[10px] ${fgMuted}`}>{text.hint}</span>
      </div>
    </div>
  );
}