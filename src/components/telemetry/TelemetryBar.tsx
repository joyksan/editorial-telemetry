import { useEffect, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { CommandPaletteTrigger } from "../navigation/CommandPalette";
import {
  useTelemetryStore,
  MODULE_LABELS,
  type LangCode,
  type ModuleId,
} from "../../stores/useTelemetryStore";

const MODULES = Object.keys(MODULE_LABELS) as ModuleId[];

const LANGS: LangCode[] = ["ko", "ja", "en"];

export function TelemetryBar() {
  const { lang, activeModule, phaseLabel, xRay, audioEnabled, setLang, setActiveModule, toggleXRay, toggleAudio } =
    useTelemetryStore(useShallow(({ lang, activeModule, phaseLabel, xRay, audioEnabled, setLang, setActiveModule, toggleXRay, toggleAudio }) => ({
      lang, activeModule, phaseLabel, xRay, audioEnabled, setLang, setActiveModule, toggleXRay, toggleAudio,
    })));
  const [clock, setClock] = useState(() => new Date().toTimeString().slice(0, 8));

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(new Date().toTimeString().slice(0, 8));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3 py-2 text-xs sm:px-4">
      {/* 좌측: 시그널 상태 도트 + 모듈 네비게이션 */}
      <nav aria-label="Modules" className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="flex items-center gap-2 font-mono text-[11px] font-medium tracking-tight">
          <span className="inline-block h-1.5 w-1.5 bg-signal" />
          ARCHIVE.SYS
        </span>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {MODULES.map((id) => {
            const active = activeModule === id;
            const label = MODULE_LABELS[id];
            return (
              <button
                key={id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => setActiveModule(id)}
                className={[
                  "telemetry-num cursor-pointer px-1 text-[11px] transition-colors duration-140",
                  active
                    ? "text-ink-primary font-medium"
                    : "text-ink-muted hover:text-ink-primary",
                ].join(" ")}
              >
                {active ? `[${label}]` : label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* 중앙: 현재 위상 라벨 */}
      <div className="hidden lg:block spec-label">{phaseLabel}</div>

      {/* 우측: 제어 스위치 + 시계 + 언어 */}
      <div className="flex items-center gap-3 text-[11px]">
        <button
          type="button"
          aria-pressed={xRay}
          onClick={toggleXRay}
          className={[
            "telemetry-num cursor-pointer",
            xRay ? "text-signal" : "text-ink-secondary hover:text-ink-primary",
          ].join(" ")}
        >
          {xRay ? "[X-RAY:ON]" : "X-RAY"}
        </button>

        <button
          type="button"
          aria-pressed={audioEnabled}
          onClick={toggleAudio}
          className={[
            "telemetry-num cursor-pointer",
            audioEnabled ? "text-signal" : "text-ink-secondary hover:text-ink-primary",
          ].join(" ")}
        >
          {audioEnabled ? "[AUDIO:ON]" : "AUDIO:OFF"}
        </button>

        <span className="telemetry-num hidden text-ink-secondary sm:inline">{clock}</span>

        <CommandPaletteTrigger className="telemetry-num cursor-pointer text-ink-secondary hover:text-ink-primary" />

        <div className="flex items-center gap-1 border-l border-hairline pl-3">
          {LANGS.map((code) => (
            <button
              key={code}
              type="button"
              aria-pressed={lang === code}
              onClick={() => setLang(code)}
              className={[
                "telemetry-num cursor-pointer uppercase",
                lang === code ? "text-ink-primary font-medium" : "text-ink-muted hover:text-ink-primary",
              ].join(" ")}
            >
              {lang === code ? `[${code}]` : code}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
