export function IndexWorkspace() {
  return (
    <section id="ws-index" className="swiss-grid workspace-view is-active" data-copy-attrs="" aria-label="Editorial Overview and Project Index">
      {/* Left 8 Cols: Interactive MIDI Score + Waveform + Lyrical Title */}
      <section className="grid-cell span-8 p-5 sm:p-7 flex flex-col justify-between gap-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="spec-label" id="idxScoreLabel" lang="en">[ 01 / 162 BPM MIDI SIGNAL SCORE ]</span>
            <div className="flex items-center gap-1.5 telemetry text-[10.5px]">
              <button type="button" id="idxRunBtn" className="wire-btn py-0.5 px-2">[ PAUSE ]</button>
              <button type="button" id="idxAudioSyncBtn" className="wire-btn py-0.5 px-2">[ AUDIO SYNC: OFF ]</button>
            </div>
          </div>
          {/* Clickable 1px SVG MIDI Score */}
          <div className="border border-[var(--line-hairline)] bg-[var(--bg-canvas)] p-2">
            <svg id="heroMidiSvg" viewBox="0 0 640 132" className="w-full h-auto block cursor-pointer" role="img" data-copy-attrs="" aria-label="Interactive 162 BPM MIDI Score"></svg>
          </div>
          {/* Cursor-reactive 1px Waveform */}
          <div className="border border-[var(--line-faint)] h-[34px] bg-[var(--bg-canvas)]">
            <canvas id="heroWaveCanvas" className="w-full h-full block"></canvas>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <h1 id="heroHeadline" className="editorial-hero-title m-0">여백과 정밀함 사이의<br />인터페이스 아카이브.</h1>
          <p id="heroSubtitle" className="text-[13.5px] text-[var(--ink-secondary)] max-w-[60ch] m-0">
            bmukna — 1px 스위스 그리드, 텔레메트리 오버레이, 풀스택 시스템 엔지니어링을 결합하는 디자인 엔지니어 포트폴리오.
          </p>
        </div>
      </section>

      {/* Right 4 Cols: Scroll ArcGauge, 4-Ch 12-Seg Level Meters & Telemetry */}
      <aside className="grid-cell span-4 p-5 flex flex-col justify-between gap-5">
        <div className="flex items-center justify-between border-b border-[var(--line-faint)] pb-3">
          <div>
            <div className="spec-label text-[var(--ink-muted)]" data-i18n="railStatus">SYSTEM STATUS</div>
            <div className="telemetry text-[12px] text-[var(--signal-accent)] mt-0.5" lang="en">● ONLINE // 162 BPM</div>
          </div>
          {/* Scroll ArcGauge SVG */}
          <svg id="scrollArcSvg" viewBox="0 0 88 88" width="76" height="76" className="block shrink-0" data-copy-attrs="" aria-label="Scroll Progress Gauge">
            <circle cx="44" cy="44" r="34" fill="none" stroke="var(--line-hairline)" strokeWidth="1.5" />
            <circle id="scrollArcPath" cx="44" cy="44" r="34" fill="none" stroke="var(--signal-accent)" strokeWidth="1.8" strokeDasharray="213.63" strokeDashoffset="213.63" transform="rotate(-90 44 44)" />
            <text id="scrollArcText" x="44" y="47" textAnchor="middle" className="telemetry" fontSize="11" fill="var(--ink-primary)">00%</text>
          </svg>
        </div>

        {/* 4-Channel 12-Segment Level Meters */}
        <div className="space-y-2.5">
          <div className="flex justify-between items-center">
            <span className="spec-label text-[var(--ink-muted)]" lang="en">SIGNAL METERS // 4-CH</span>
            <span className="telemetry text-[10px] text-[var(--ink-muted)]" id="idxStepReadout">STEP 01/16</span>
          </div>
          <div className="space-y-2 telemetry text-[10px]">
            <div className="grid grid-cols-[54px_1fr] items-center gap-2"><span className="text-[var(--ink-secondary)]">KICK</span><div className="meter-12" id="meterCh0"></div></div>
            <div className="grid grid-cols-[54px_1fr] items-center gap-2"><span className="text-[var(--ink-secondary)]">SNARE</span><div className="meter-12" id="meterCh1"></div></div>
            <div className="grid grid-cols-[54px_1fr] items-center gap-2"><span className="text-[var(--ink-secondary)]">HIHAT</span><div className="meter-12" id="meterCh2"></div></div>
            <div className="grid grid-cols-[54px_1fr] items-center gap-2"><span className="text-[var(--ink-secondary)]">SYNTH</span><div className="meter-12" id="meterCh3"></div></div>
          </div>
        </div>

        {/* Live Telemetry Readouts */}
        <div className="grid grid-cols-2 gap-[1px] bg-[var(--line-hairline)] border border-[var(--line-hairline)] telemetry text-[10.5px]">
          <div className="bg-[var(--bg-canvas)] p-2.5"><div className="spec-label text-[9px] text-[var(--ink-muted)]" lang="en">SCROLL</div><div id="telScroll" className="mt-0.5">00000 PX</div></div>
          <div className="bg-[var(--bg-canvas)] p-2.5"><div className="spec-label text-[9px] text-[var(--ink-muted)]" lang="en">CURSOR</div><div id="telCursor" className="mt-0.5">X:000 Y:000</div></div>
          <div className="bg-[var(--bg-canvas)] p-2.5"><div className="spec-label text-[9px] text-[var(--ink-muted)]" lang="en">ENTRIES</div><div id="telEntries" lang="en" className="mt-0.5">08 TOTAL</div></div>
          <div className="bg-[var(--bg-canvas)] p-2.5"><div className="spec-label text-[9px] text-[var(--ink-muted)]" lang="en">OPERATOR</div><div className="mt-0.5 text-[var(--signal-accent)]">BMUKNA</div></div>
        </div>
      </aside>

      {/* Archive Filter, Search & Sort Bar */}
      <section className="grid-cell span-12 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1" id="idxCatBar">
          <span className="spec-label text-[var(--ink-muted)] mr-1" data-i18n="filterLbl">FILTER</span>
          <button type="button" className="sys-btn spec-label is-active" data-icat="ALL" lang="en"><span className="brk">[</span>ALL<span className="brk">]</span></button>
          <button type="button" className="sys-btn spec-label" data-icat="WEB" lang="en">WEB</button>
          <button type="button" className="sys-btn spec-label" data-icat="FUI" lang="en">FUI</button>
          <button type="button" className="sys-btn spec-label" data-icat="AUDIO" lang="en">AUDIO</button>
          <button type="button" className="sys-btn spec-label" data-icat="TOOL" lang="en">TOOL</button>
        </div>
        <div className="flex flex-wrap items-center gap-2 telemetry text-[11px]">
          <input type="text" id="idxSearchInput" className="hairline-input telemetry w-[190px] py-1" data-copy-attrs="" placeholder="SEARCH SPEC..." />
          <select id="idxSortSelect" className="hairline-input telemetry w-auto py-1">
            <option value="date_desc" data-copy="">SORT: DATE_DESC</option>
            <option value="date_asc" data-copy="">SORT: DATE_ASC</option>
            <option value="level_desc" data-copy="">SORT: LEVEL_DESC</option>
          </select>
        </div>
      </section>

      {/* 8-Project Spec Sheet Table */}
      <section id="idxArchiveMount" className="span-12"></section>
    </section>
  );
}
