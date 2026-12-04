import { workspaceNumber } from "../sys05Navigation";

export function MatrixWorkspace() {
  return (
    <section id="ws-matrix" className="swiss-grid workspace-view" data-copy-attrs="" aria-label="Architecture Matrix and Token Studio">
      <div className="grid-cell span-12 px-5 py-3 flex flex-wrap items-center justify-between gap-2">
        <span className="spec-label" id="matrixHeading" lang="en">[ {workspaceNumber("matrix")} / ARCHITECTURE MATRIX &amp; LIVE TOKEN STUDIO ]</span>
        <span className="telemetry text-[10px] text-[var(--ink-muted)]" data-copy="">CLICK NODE TO INSPECT // CLICK TOKEN TO COPY</span>
      </div>

      {/* Clickable Architecture Bus Diagram (7 Cols) */}
      <section className="grid-cell span-7 p-5 space-y-3">
        <div className="flex justify-between items-center border-b border-[var(--line-faint)] pb-2">
          <span className="spec-label" lang="en">SYSTEM ARCHITECTURE BUS DIAGRAM</span>
          <span id="archNodeBadge" lang="en" className="telemetry text-[10.5px] text-[var(--signal-accent)]">NODE: CLIENT_UI</span>
        </div>
        <div className="border border-[var(--line-hairline)] bg-[var(--bg-canvas)] p-2">
          <svg id="archBusSvg" viewBox="0 0 640 240" className="w-full h-auto block"></svg>
        </div>
        <div id="archNodeDetail" className="border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-3.5 text-[12px] text-[var(--ink-secondary)]"></div>
      </section>

      {/* Live Design Token Inspector & Accent Override (5 Cols) */}
      <section className="grid-cell span-5 p-5 space-y-3">
        <div className="flex items-center justify-between border-b border-[var(--line-faint)] pb-2">
          <span className="spec-label" lang="en">LIVE CSS DESIGN TOKENS</span>
          <div className="flex items-center gap-1" id="accentSwatchBar">
            <button type="button" className="w-4 h-4 border border-[var(--line-hairline)] cursor-pointer" style={{"background": "#1E88E5"}} data-accent="#1E88E5" data-copy-attrs="" title="Signal Blue"></button>
            <button type="button" className="w-4 h-4 border border-[var(--line-hairline)] cursor-pointer" style={{"background": "#D83A1E"}} data-accent="#D83A1E" data-copy-attrs="" title="Vermilion"></button>
            <button type="button" className="w-4 h-4 border border-[var(--line-hairline)] cursor-pointer" style={{"background": "#0F9D58"}} data-accent="#0F9D58" data-copy-attrs="" title="Emerald"></button>
            <button type="button" className="w-4 h-4 border border-[var(--line-hairline)] cursor-pointer" style={{"background": "#D97706"}} data-accent="#D97706" data-copy-attrs="" title="Amber"></button>
            <button type="button" className="sys-btn telemetry text-[9.5px] px-1" data-accent="reset" data-copy="">[RST]</button>
          </div>
        </div>
        <div id="tokenTableMount" className="divide-y divide-[var(--line-faint)]"></div>
      </section>

      {/* Swiss Grid Density Simulator (12 Cols) */}
      <section className="grid-cell span-12 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line-faint)] pb-2">
          <span className="spec-label" lang="en">SWISS 12-COL BREAKPOINT DENSITY SIMULATOR</span>
          <div className="flex items-center gap-1 telemetry text-[10.5px]" id="gridSimBar">
            <button type="button" className="sys-btn is-active" data-gsim="1440"><span className="brk">[</span>1440px<span className="brk">]</span></button>
            <button type="button" className="sys-btn" data-gsim="768">768px</button>
            <button type="button" className="sys-btn" data-gsim="375">375px</button>
          </div>
        </div>
        <div id="gridSimStage" className="border border-[var(--line-hairline)] p-4 bg-[var(--bg-surface)] overflow-x-auto"></div>
      </section>
    </section>
  );
}
