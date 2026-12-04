import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTelemetryStore } from "../../stores/useTelemetryStore";
import { translateSys05 } from "./sys05Copy";
import { THEMES } from "./sys05Data";
import {
  hashForWorkspace, WORKSPACE_DESCRIPTIONS, workspaceLabel, workspaceNumber,
  type Sys05View, type Sys05Workspace,
} from "./sys05Navigation";

const LABS = ["geomap", "transit", "matrix", "labsig"] as const;
const SPEC = ["timeline", "typespec", "uikit"] as const;
const LANGUAGES = { ko: "한국어", ja: "日本語", en: "English" } as const;
const HUD_LABELS = {
  sfx: ["SFX", "Mechanical SFX (M)"],
  xhair: ["XHAIR", "1px Cursor Crosshair (C)"],
  grid: ["GRID", "12-Col Swiss Grid (G)"],
} as const;

export type HudControl = keyof typeof HUD_LABELS;
type Panel = "labs" | "spec" | "hud" | "language" | "menu";

export interface Sys05HeaderState {
  workspace: Sys05View;
  theme: string;
  hud: Record<HudControl, boolean>;
  commandOpen: boolean;
}

interface Sys05HeaderProps extends Sys05HeaderState {
  onTheme: (theme: string) => void;
  onLanguage: (lang: keyof typeof LANGUAGES) => void;
  onHud: (control: HudControl) => void;
  onCommand: () => void;
}

export function Sys05Header({ workspace, theme, hud, commandOpen, onTheme, onLanguage, onHud, onCommand }: Sys05HeaderProps) {
  const lang = useTelemetryStore((state) => state.lang);
  const [panel, setPanel] = useState<Panel | null>(null);
  const header = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const t = (label: string) => translateSys05(lang, label);

  if (commandOpen && panel) setPanel(null);

  useEffect(() => {
    if (!panel) return;
    const breakpoint = window.matchMedia("(max-width: 1024px)");
    function closeOutside(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) setPanel(null);
    }
    function closeForResize() {
      setPanel(null);
    }
    document.addEventListener("pointerdown", closeOutside);
    breakpoint.addEventListener("change", closeForResize);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      breakpoint.removeEventListener("change", closeForResize);
    };
  }, [panel]);

  function closeAndFocus() {
    setPanel(null);
    trigger.current?.focus();
  }

  function toggle(id: Panel, label: string, active = false, className = "") {
    return (
      <button
        type="button"
        className={`chrome-control ${className}`}
        aria-expanded={panel === id}
        aria-controls={`sys05-sheet-${id}`}
        data-current={active || undefined}
        onClick={(event) => {
          trigger.current = event.currentTarget;
          setPanel(panel === id ? null : id);
        }}
      >
        {label} <span className="chrome-chevron" aria-hidden="true" />
      </button>
    );
  }

  function sheet(id: Panel, children: ReactNode, className = "") {
    return (
      <div id={`sys05-sheet-${id}`} className={`chrome-sheet ${className}`} hidden={panel !== id}>
        {children}
      </div>
    );
  }

  function workspaceLink(id: Sys05Workspace, withDescription = false) {
    return (
      <a
        key={id}
        className={withDescription ? "chrome-entry" : "chrome-control"}
        data-ws={id}
        href={hashForWorkspace(id)}
        aria-current={workspace === id ? "page" : undefined}
        title={workspaceLabel(id, lang)}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          if (withDescription) closeAndFocus();
          else setPanel(null);
        }}
      >
        <span className="chrome-entry__code" lang="en">{workspaceLabel(id)}</span>
        {withDescription && <span className="chrome-entry__detail">{t(WORKSPACE_DESCRIPTIONS[id])}</span>}
      </a>
    );
  }

  function workspaceGroup(name: string, modules: readonly Sys05Workspace[], grid = false) {
    return (
      <>
        <p className="chrome-sheet__label" lang="en">{name}</p>
        <div className={grid ? "chrome-entries chrome-entries--grid" : "chrome-entries"}>
          {modules.map((id) => workspaceLink(id, true))}
        </div>
      </>
    );
  }

  function hudOptions() {
    return (
      <div className="chrome-hud" role="group" aria-label={t("Instrument overlays")}>
        {(Object.keys(HUD_LABELS) as HudControl[]).map((id) => (
          <button key={id} type="button" className="chrome-hud__row" aria-pressed={hud[id]} onClick={() => onHud(id)}>
            <span lang="en">{HUD_LABELS[id][0]}</span>
            <span>{t(HUD_LABELS[id][1])}</span>
            <span className="chrome-hud__state" lang="en">{hud[id] ? "ON" : "OFF"}</span>
          </button>
        ))}
      </div>
    );
  }

  function languageOptions() {
    return (
      <div className="chrome-options" role="group" aria-label={t("Language")}>
        {(Object.keys(LANGUAGES) as (keyof typeof LANGUAGES)[]).map((code) => (
          <button
            key={code}
            type="button"
            className="chrome-option"
            lang={code}
            aria-pressed={lang === code}
            onClick={() => onLanguage(code)}
          >
            {LANGUAGES[code]}
          </button>
        ))}
      </div>
    );
  }

  const phase = workspace === "home" ? "00" : workspaceNumber(workspace);
  const labsActive = LABS.some((id) => id === workspace);
  const specActive = SPEC.some((id) => id === workspace);
  const hudCount = Object.values(hud).filter(Boolean).length;

  return (
    <div className="chrome-sticky">
      <header
        className="telemetry-bar telemetry"
        ref={header}
        onBlur={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setPanel(null);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && panel) {
            event.preventDefault();
            closeAndFocus();
          }
        }}
      >
        <a
          className="chrome-control chrome-brand"
          id="brandHomeBtn"
          href={hashForWorkspace("home")}
          aria-current={workspace === "home" ? "page" : undefined}
          title={t("Return to the introduction")}
          onClick={() => setPanel(null)}
        >
          <span className="signal-dot" aria-hidden="true" />
          <span lang="en">BMUKNA // SYS.05</span>
        </a>

        <nav className="chrome-nav chrome-desktop" aria-label={t("Workspaces")}>
          {workspaceLink("index")}
          <div className="chrome-anchor">
            {toggle("labs", labsActive ? `LABS · ${phase}` : "LABS", labsActive)}
            {sheet("labs", workspaceGroup("LABS / 02–05", LABS, true), "chrome-sheet--labs")}
          </div>
          {workspaceLink("research")}
          <div className="chrome-anchor">
            {toggle("spec", specActive ? `SPEC · ${phase}` : "SPEC", specActive)}
            {sheet("spec", workspaceGroup("SPEC / 06 · 07 · 09", SPEC), "chrome-sheet--spec")}
          </div>
        </nav>

        <div className="chrome-tools chrome-desktop" role="group" aria-label={t("System controls")}>
          <button
            type="button"
            id="themeCycleBtn"
            className="chrome-control"
            title={t("Cycle Theme (T)")}
            onClick={() => {
              setPanel(null);
              onTheme(THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length]);
            }}
          >
            <span className="chrome-key" lang="en">THM</span> {theme.toUpperCase()}
          </button>
          <div className="chrome-anchor">
            {toggle("hud", hudCount > 0 ? `HUD · ${hudCount}` : "HUD", hudCount > 0)}
            {sheet("hud", hudOptions(), "chrome-sheet--hud")}
          </div>
          <div className="chrome-anchor">
            {toggle("language", lang.toUpperCase())}
            {sheet("language", languageOptions(), "chrome-sheet--language")}
          </div>
        </div>

        {toggle("menu", `INDEX ${phase}/09`, workspace !== "home", "chrome-mobile")}
        <button
          type="button"
          id="cmdOpenBtn"
          className="chrome-control chrome-command"
          title={t("Command Palette (⌘K)")}
          aria-label={t("Command Palette")}
          onClick={onCommand}
        >
          [⌘K]
        </button>

        <nav className="chrome-mobile chrome-mobile-nav" aria-label={t("Workspaces")}>
          {sheet("menu", <>
            <div className="chrome-entries chrome-entries--grid">
              {workspaceLink("index", true)}
              {workspaceLink("research", true)}
            </div>
            {workspaceGroup("LABS / 02–05", LABS, true)}
            {workspaceGroup("SPEC / 06 · 07 · 09", SPEC)}
            <p className="chrome-sheet__label">{t("Theme")}</p>
            <div className="chrome-options" role="group" aria-label={t("Theme")}>
              {THEMES.map((name) => (
                <button key={name} type="button" className="chrome-option" aria-pressed={theme === name} onClick={() => onTheme(name)} lang="en">
                  {name.toUpperCase()}
                </button>
              ))}
            </div>
            <p className="chrome-sheet__label" lang="en">HUD</p>
            {hudOptions()}
            <p className="chrome-sheet__label">{t("Language")}</p>
            {languageOptions()}
          </>, "chrome-sheet--mobile")}
        </nav>
      </header>
    </div>
  );
}
