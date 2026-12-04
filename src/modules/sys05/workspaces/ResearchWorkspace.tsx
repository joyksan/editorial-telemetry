import { workspaceNumber } from "../sys05Navigation";

export function ResearchWorkspace() {
  return (
    <section id="ws-research" className="swiss-grid workspace-view" data-copy-attrs="" aria-label="Deep Research Archive">
      <div className="grid-cell span-12 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="spec-label" id="resHeading">[ {workspaceNumber("research")} / DEEP RESEARCH ARCHIVE ]</span>
          <span className="telemetry text-[10px] text-[var(--ink-muted)]" data-copy="">JP WEB · SWISS GRID · ETM</span>
        </div>
        <div className="flex flex-wrap items-center gap-1" id="resSubTabBar">
          <button type="button" className="sys-btn spec-label is-active" data-rtab="jp"><span className="brk">[</span>A: JP WEB ARCHIVE<span className="brk">]</span></button>
          <button type="button" className="sys-btn spec-label" data-rtab="swiss">B: SWISS TYPOGRAPHY</button>
          <button type="button" className="sys-btn spec-label" data-rtab="etm">C: ETM MANIFESTO</button>
        </div>
      </div>
      <div id="resContentMount" className="span-12 swiss-grid"></div>
    </section>
  );
}
