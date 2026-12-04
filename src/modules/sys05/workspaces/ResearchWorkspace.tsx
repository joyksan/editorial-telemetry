import { workspaceNumber } from "../sys05Navigation";

export function ResearchWorkspace() {
  return (
    <section id="ws-research" className="swiss-grid workspace-view" data-copy-attrs="" aria-label="Deep Research Archive">
      <div className="grid-cell span-12 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="spec-label" id="resHeading" lang="en">[ {workspaceNumber("research")} / DEEP RESEARCH ARCHIVE ]</span>
          <span className="telemetry text-[10px] text-[var(--ink-muted)]" lang="en">JP WEB · SWISS GRID · ETM</span>
        </div>
        <div className="flex flex-wrap items-center gap-1" id="resSubTabBar">
          <button type="button" className="sys-btn spec-label is-active" data-rtab="jp" data-copy-attrs="" title="A: JP WEB ARCHIVE" lang="en"><span className="brk">[</span>A: JP WEB ARCHIVE<span className="brk">]</span></button>
          <button type="button" className="sys-btn spec-label" data-rtab="swiss" data-copy-attrs="" title="B: SWISS TYPOGRAPHY" lang="en">B: SWISS TYPOGRAPHY</button>
          <button type="button" className="sys-btn spec-label" data-rtab="etm" data-copy-attrs="" title="C: ETM MANIFESTO" lang="en">C: ETM MANIFESTO</button>
        </div>
      </div>
      <div id="resContentMount" className="span-12 swiss-grid"></div>
    </section>
  );
}
