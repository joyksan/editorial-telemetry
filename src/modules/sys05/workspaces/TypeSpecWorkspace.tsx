import { workspaceNumber } from "../sys05Navigation";

export function TypeSpecWorkspace() {
  return (
    <section id="ws-typespec" className="swiss-grid workspace-view" data-copy-attrs="" aria-label="Multilingual Typography Workbench">
      <div className="grid-cell span-12 px-5 py-3 flex flex-wrap items-center justify-between gap-2">
        <span className="spec-label" id="typespecHeading" lang="en">[ {workspaceNumber("typespec")} / KO · JA · EN TYPOGRAPHY WORKBENCH &amp; COVER COMPOSER ]</span>
        <span className="telemetry text-[10px] text-[var(--ink-muted)]">PRETENDARD JP VARIABLE · GEIST MONO · BARLOW CONDENSED</span>
      </div>

      <section className="grid-cell span-7 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line-faint)] pb-2">
          <span className="spec-label" lang="en">OPENTYPE &amp; OPTICAL METRICS TESTER</span>
          <div className="flex flex-wrap gap-1 telemetry text-[10px]">
            <button type="button" id="tsPaltBtn" title="PALT_JA" data-copy-attrs="" lang="en" className="sys-btn is-active">[x] PALT_JA</button>
            <button type="button" id="tsTnumBtn" title="TABULAR" data-copy-attrs="" lang="en" className="sys-btn is-active">[x] TABULAR</button>
            <button type="button" id="tsZeroBtn" title="SLASHED_0" data-copy-attrs="" lang="en" className="sys-btn is-active">[x] SLASHED_0</button>
            <button type="button" id="tsGridBtn" title="BASELINE" data-copy-attrs="" lang="en" className="sys-btn is-active">[x] BASELINE</button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 telemetry text-[10.5px] text-[var(--ink-secondary)]">
          <label><span lang="en">WEIGHT</span> <span id="tsWtV" className="text-[var(--ink-primary)]">300</span><input type="range" id="tsWt" className="swiss-slider w-full mt-1" min="300" max="600" step="100" defaultValue="300" /></label>
          <label><span lang="en">TRACKING</span> <span id="tsTrkV" className="text-[var(--ink-primary)]">0.01em</span><input type="range" id="tsTrk" className="swiss-slider w-full mt-1" min="-4" max="16" defaultValue="1" /></label>
        </div>
        <div id="tsEditableWrap" className="border border-[var(--line-hairline)] p-4 baseline-bg">
          <textarea id="tsSampleInput" rows={4} className="w-full bg-transparent border-none text-[var(--ink-primary)] focus:outline-none resize-y" style={{"fontSize": "26px", "fontWeight": 300, "letterSpacing": "0.01em", "lineHeight": "1.45"}} defaultValue={"50秒碧落飛行 / 構造と余白のあいだ / 정밀한 여백 위의 신호 0123456789"} />
        </div>
        <div className="grid grid-cols-3 gap-[1px] bg-[var(--line-hairline)] border border-[var(--line-hairline)] telemetry text-[10.5px]">
          <div className="bg-[var(--bg-canvas)] p-2.5"><div className="spec-label text-[9px] text-[var(--ink-muted)]" lang="en">KO SPECIMEN</div><div lang="ko" className="mt-1">스위스 그리드 조판</div></div>
          <div className="bg-[var(--bg-canvas)] p-2.5"><div className="spec-label text-[9px] text-[var(--ink-muted)]" lang="en">JA SPECIMEN</div><div lang="ja" className="mt-1">「余白」と信号設計</div></div>
          <div className="bg-[var(--bg-canvas)] p-2.5"><div className="spec-label text-[9px] text-[var(--ink-muted)]" lang="en">TELEMETRY</div><div className="mt-1">00:50.162 // 00420</div></div>
        </div>
      </section>

      <section className="grid-cell span-5 p-5 flex flex-col justify-between gap-3">
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-[var(--line-faint)] pb-2">
            <span className="spec-label" lang="en">16:9 EDITORIAL COVER COMPOSER</span>
            <button type="button" id="covDownloadBtn" className="wire-btn is-signal py-0.5 px-2 telemetry text-[10px]" data-copy="">[ EXPORT .SVG ]</button>
          </div>
          <div id="covPreviewMount" className="border border-[var(--line-hairline)] bg-[var(--bg-canvas)]"></div>
          <div className="grid grid-cols-2 gap-2 telemetry text-[10.5px]">
            <input type="text" id="covTitleIn" className="hairline-input" defaultValue="50秒碧落飛行" data-copy-attrs="" placeholder="TITLE" />
            <input type="text" id="covSubIn" className="hairline-input" defaultValue="BMUKNA // EDITORIAL SCORE" data-copy-attrs="" placeholder="SUBTITLE" />
            <input type="text" id="covCodeIn" className="hairline-input" defaultValue="CAT // SYS-05" data-copy-attrs="" placeholder="CODE" />
            <input type="text" id="covStampIn" className="hairline-input" defaultValue="162 BPM · 37.56°N" data-copy-attrs="" placeholder="STAMP" />
          </div>
          <div className="flex items-center justify-between gap-3 telemetry text-[10px] text-[var(--ink-secondary)]">
            <label className="flex items-center gap-2 flex-1"><span lang="en">DENSITY</span> <input type="range" id="covDensIn" className="swiss-slider flex-1" min="6" max="24" defaultValue="12" /></label>
            <button type="button" id="covAccentBtn" className="sys-btn is-active">[x] ACCENT</button>
          </div>
        </div>
      </section>
    </section>
  );
}
