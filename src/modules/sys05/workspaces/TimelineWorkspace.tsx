import { workspaceNumber } from "../sys05Navigation";

export function TimelineWorkspace() {
  return (
    <section id="ws-timeline" className="swiss-grid workspace-view" data-copy-attrs="" aria-label="2023 to 2026 Release Ledger">
      <div className="grid-cell span-12 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <span className="spec-label" id="timelineHeading" lang="en">[ {workspaceNumber("timeline")} / 2023–2026 GANTT &amp; PHASE RELEASE LEDGER ]</span>
        <div className="flex flex-wrap items-center gap-1" id="tlCatBar">
          <button type="button" className="sys-btn spec-label is-active" data-tlcat="ALL" lang="en"><span className="brk">[</span>ALL<span className="brk">]</span></button>
          <button type="button" className="sys-btn spec-label" data-tlcat="WEB" lang="en">WEB</button>
          <button type="button" className="sys-btn spec-label" data-tlcat="FUI" lang="en">FUI</button>
          <button type="button" className="sys-btn spec-label" data-tlcat="AUDIO" lang="en">AUDIO</button>
          <button type="button" className="sys-btn spec-label" data-tlcat="TOOL" lang="en">TOOL</button>
        </div>
      </div>

      <section className="grid-cell span-12 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 telemetry text-[10.5px]">
          <label className="flex items-center gap-3 flex-1 min-w-[240px]">
            <span className="text-[var(--ink-secondary)]" lang="en">TIMELINE SCRUBBER</span>
            <input type="range" id="tlScrubSlider" className="swiss-slider flex-1" min="0" max="15" defaultValue="14" />
          </label>
          <span id="tlScrubReadout" lang="en" className="text-[var(--signal-accent)]">CURSOR: 2026 Q3 // ACTIVE: 03</span>
        </div>

        <div id="tlGanttMount" className="overflow-x-auto border border-[var(--line-hairline)]"></div>
      </section>

      <section className="grid-cell span-12 p-5 space-y-2">
        <div className="flex justify-between items-center">
          <span className="spec-label" lang="en">QUARTERLY RELEASE DENSITY HISTOGRAM (2023 Q1 – 2026 Q4)</span>
          <span className="telemetry text-[10px] text-[var(--ink-muted)]" lang="en">16 QUARTERS // 1PX VECTOR</span>
        </div>
        <div className="border border-[var(--line-hairline)] bg-[var(--bg-canvas)] p-2">
          <svg id="tlHistSvg" viewBox="0 0 960 120" className="w-full h-auto block"></svg>
        </div>
      </section>
    </section>
  );
}
