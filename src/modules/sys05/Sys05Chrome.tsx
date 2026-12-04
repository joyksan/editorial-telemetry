export function Sys05Header() {
  return (
    <div className="chrome-sticky">
      <header className="telemetry-bar" role="banner">
        {/* Brand & Live Phase */}
        <div className="flex items-center gap-2.5 shrink-0">
          <a className="sys-btn telemetry text-[10px]" href="#/spec">ARCHIVE.SYS ↗</a>
          <span className="signal-dot signal-pulse" aria-hidden="true"></span>
          <button type="button" id="brandHomeBtn" className="sys-btn telemetry text-[11.5px] font-medium tracking-[0.05em] text-[var(--ink-primary)] p-0 hover:bg-transparent">
            BMUKNA // SYS.05
          </button>
          <span className="hide-md telemetry text-[10px] text-[var(--ink-muted)]" id="phaseIndicator">PHASE 01</span>
        </div>

        {/* 8 Workspace Tabs (Keys 1-8) */}
        <nav className="workspace-nav" aria-label="Workspaces" id="workspaceNav">
          <button type="button" className="ws-tab is-active" data-ws="index"><span className="spec-label"><span className="brk">[</span>01 INDEX<span className="brk">]</span></span></button>
          <button type="button" className="ws-tab" data-ws="geomap"><span className="spec-label">02 GEO_MAP</span></button>
          <button type="button" className="ws-tab" data-ws="matrix"><span className="spec-label">03 MATRIX</span></button>
          <button type="button" className="ws-tab" data-ws="labsig"><span className="spec-label">04 LAB_SIG</span></button>
          <button type="button" className="ws-tab" data-ws="timeline"><span className="spec-label">05 TIMELINE</span></button>
          <button type="button" className="ws-tab" data-ws="typespec"><span className="spec-label">06 TYPE_SPEC</span></button>
          <button type="button" className="ws-tab" data-ws="research"><span className="spec-label">07 RESEARCH</span></button>
          <button type="button" className="ws-tab" data-ws="uikit"><span className="spec-label">08 UI_KIT</span></button>
        </nav>

        {/* HUD Telemetry & Controls */}
        <div className="flex items-center gap-1 telemetry text-[10.5px] shrink-0">
          <span className="hide-md text-[var(--ink-secondary)]" id="kstClock">00:00:00.0</span>
          <span className="hide-md text-[var(--line-hairline)]">|</span>
          <button type="button" id="sfxToggleBtn" className="sys-btn hide-md" title="Mechanical SFX (M)">[SFX]</button>
          <button type="button" id="xhairToggleBtn" className="sys-btn hide-md" title="1px Cursor Crosshair (C)">[XHAIR]</button>
          <button type="button" id="gridOverlayBtn" className="sys-btn hide-md" title="12-Col Swiss Grid (G)">[GRID]</button>
          <button type="button" id="themeCycleBtn" className="sys-btn is-active" title="Cycle Theme (T)">
            <span className="brk">[</span><span id="themeLabel">PAPER</span><span className="brk">]</span>
          </button>
          <div className="flex items-center" id="langSwitcher" role="group" aria-label="Language">
            <button type="button" className="sys-btn is-active" data-lang="ko"><span className="brk">[</span>KO<span className="brk">]</span></button>
            <button type="button" className="sys-btn" data-lang="ja">JA</button>
            <button type="button" className="sys-btn" data-lang="en">EN</button>
          </div>
          <button type="button" id="cmdOpenBtn" className="wire-btn telemetry text-[10px] py-0.5 px-2" title="Command Palette (⌘K)">[⌘K]</button>
        </div>
      </header>
    </div>
  );
}

export function Sys05Footer() {
  return (
    <>
      <div id="telemetryLogDrawer" className="grid-cell hidden border-t border-[var(--line-hairline)] px-4 py-2 bg-[var(--bg-surface)]">
        <div className="flex items-center justify-between mb-1 telemetry text-[10px] text-[var(--ink-muted)]">
          <span>LIVE TELEMETRY STREAM // BMUKNA SYS.05</span>
          <button type="button" id="clearLogBtn" className="sys-btn text-[10px]">[CLEAR]</button>
        </div>
        <div id="eventLogList" className="telemetry text-[10.5px] text-[var(--ink-secondary)] max-h-[104px] overflow-y-auto space-y-0.5"></div>
      </div>

      <footer className="grid-cell px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 telemetry text-[11px]">
        <div className="flex items-center gap-3 text-[var(--ink-secondary)]">
          <span>BMUKNA // SYS.05 // 37.5665°N 126.9780°E</span>
          <button type="button" id="toggleLogBtn" className="sys-btn is-active">[LOG ▲]</button>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <a href="https://github.com/joyksan" target="_blank" rel="noopener noreferrer" className="sys-btn p-0">GITHUB ↗</a>
          <a href="https://x.com/bmukna?s=11&amp;t=whwe7JtQq8pyQFygA9I2qA" target="_blank" rel="noopener noreferrer" className="sys-btn p-0">X (@BMUKNA) ↗</a>
          <button type="button" className="sys-btn p-0 text-[var(--ink-primary)]" data-copy-email="">JOYKSAN@GMAIL.COM</button>
          <a href="mailto:joyksan@gmail.com" className="sys-btn p-0">MAILTO ↗</a>
          <button type="button" id="footerCmdBtn" className="sys-btn p-0 text-[var(--signal-accent)]">[⌘K]</button>
        </div>
      </footer>
    </>
  );
}

export function Sys05Overlays() {
  return (
    <>
      {/* 12-Column Swiss Grid Overlay (G Key) */}
      <div id="gridOverlay" aria-hidden="true">
        <div className="grid-overlay-inner" id="gridOverlayInner"></div>
      </div>

      {/* 1px Viewport Cursor Crosshair (C Key — pointer-events: none) */}
      <div id="xhairOverlay" aria-hidden="true">
        <div id="xhairH"></div>
        <div id="xhairV"></div>
        <div id="xhairTag" className="telemetry">X:0000 Y:0000</div>
      </div>

      {/* Scanline Wipe Overlay */}
      <div id="scanWipeOverlay" aria-hidden="true"></div>

      {/* COMMAND PALETTE MODAL (⌘K / Ctrl+K) */}
      <div id="cmdBackdrop" className="cmd-backdrop" role="dialog" aria-modal="true" aria-label="Command Palette">
        <div className="cmd-modal">
          <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--line-hairline)]">
            <span className="signal-dot"></span>
            <input type="text" id="cmdInput" className="bg-transparent border-none text-[var(--ink-primary)] telemetry text-[12px] w-full focus:outline-none" placeholder="Search workspace, theme, language, or action..." autoComplete="off" />
            <span className="telemetry text-[10px] text-[var(--ink-muted)]">[ESC]</span>
          </div>
          <div id="cmdList" className="overflow-y-auto flex-1"></div>
        </div>
      </div>

      {/* Toast Stack */}
      <div id="toastStack" className="toast-stack" role="status" aria-live="polite"></div>
    </>
  );
}
