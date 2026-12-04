export function Sys05Footer() {
  return (
    <>
      <div id="telemetryLogDrawer" className="grid-cell hidden border-t border-[var(--line-hairline)] px-4 py-2 bg-[var(--bg-surface)]">
        <div className="flex items-center justify-between mb-1 telemetry text-[10px] text-[var(--ink-muted)]">
          <span lang="en">LIVE TELEMETRY STREAM // BMUKNA SYS.05</span>
          <button type="button" id="clearLogBtn" className="sys-btn text-[10px]" data-copy="">[CLEAR]</button>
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
          <a href="mailto:joyksan@gmail.com" className="sys-btn p-0" data-copy="">MAILTO ↗</a>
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
      <div id="cmdBackdrop" className="cmd-backdrop" role="dialog" aria-modal="true" data-copy-attrs="" aria-label="Command Palette">
        <div className="cmd-modal">
          <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--line-hairline)]">
            <span className="signal-dot"></span>
            <input type="text" id="cmdInput" className="bg-transparent border-none text-[var(--ink-primary)] telemetry text-[12px] w-full focus:outline-none" data-copy-attrs="" placeholder="Search workspace, theme, language, or action..." autoComplete="off" />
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
