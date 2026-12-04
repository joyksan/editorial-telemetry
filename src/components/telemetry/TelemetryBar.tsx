import { useEffect, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { hashForModule, MODULE_LABELS, type ModuleId } from "../../moduleNavigation";
import { hashForWorkspace } from "../../modules/sys05/sys05Navigation";
import { CommandPaletteTrigger } from "../navigation/CommandPalette";
import { useTelemetryStore, type LangCode } from "../../stores/useTelemetryStore";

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
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-1.5 text-xs sm:px-4">
      {/* 좌측: 시그널 상태 도트 + 모듈 네비게이션 */}
      <nav aria-label="Modules" className="flex max-w-full items-center gap-x-1 sm:gap-x-4">
        <span className="flex items-center gap-2 font-mono text-[11px] font-medium tracking-tight">
          <span aria-hidden="true" className="inline-block h-1.5 w-1.5 bg-signal" />
          <span className="hidden sm:inline">ARCHIVE.SYS</span>
        </span>
        <div className="flex flex-wrap items-center gap-x-0.5 sm:gap-x-2">
          {MODULES.map((id) => {
            const active = activeModule === id;
            const label = MODULE_LABELS[id];
            return (
              <a
                key={id}
                href={hashForModule(id)}
                aria-current={active ? "page" : undefined}
                onClick={(event) => {
                  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  setActiveModule(id);
                }}
                className={[
                  "telemetry-num inline-flex min-h-7 items-center whitespace-nowrap px-0.5 text-[11px] transition-colors duration-140 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-signal sm:px-1",
                  active
                    ? "text-ink-primary font-medium"
                    : "text-ink-secondary hover:text-ink-primary",
                ].join(" ")}
              >
                <span aria-hidden="true" className={active ? undefined : "invisible"}>[</span>
                {label}
                <span aria-hidden="true" className={active ? undefined : "invisible"}>]</span>
              </a>
            );
          })}
          <a
            href={hashForWorkspace("index")}
            className="telemetry-num inline-flex min-h-7 items-center whitespace-nowrap px-0.5 text-[11px] text-ink-secondary hover:text-ink-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-signal sm:px-1"
          >
            SYS.05
          </a>
        </div>
      </nav>

      {/* 중앙: 현재 위상 라벨 */}
      <div className="spec-label hidden min-w-0 flex-1 truncate text-center lg:block">{phaseLabel}</div>

      {/* 우측: 제어 스위치 + 시계 + 언어 */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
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
