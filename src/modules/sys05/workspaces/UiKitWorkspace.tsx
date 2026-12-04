import { workspaceNumber } from "../sys05Navigation";

export function UiKitWorkspace() {
  return (
    <section id="ws-uikit" className="swiss-grid workspace-view" data-copy-attrs="" aria-label="UI/UX Component Library and Motion Lab">
      <div className="grid-cell span-12 px-5 py-3 flex flex-wrap items-center justify-between gap-2">
        <span className="spec-label" id="uikitHeading">[ {workspaceNumber("uikit")} / PRECISION UI_KIT &amp; KINETIC MOTION LAB ]</span>
        <span className="telemetry text-[10px] text-[var(--ink-muted)]" data-copy="">0PX RADIUS // 1PX HAIRLINE // INTERACTIVE SPECIMENS</span>
      </div>

      {/* 01A: Rotary Encoder Knob & Vertical Fader */}
      <section className="grid-cell span-4 p-5 space-y-4">
        <div className="spec-label border-b border-[var(--line-faint)] pb-2" data-copy="">01A // ROTARY ENCODER &amp; LINEAR FADER</div>
        <div className="flex items-center justify-around gap-4 py-2">
          <div className="flex flex-col items-center gap-1.5">
            <svg id="uiRotarySvg" viewBox="0 0 120 120" width="112" height="112" className="cursor-ns-resize select-none" role="slider" data-copy-attrs="" aria-label="Rotary Encoder" aria-valuemin={0} aria-valuemax={100} aria-valuenow={64}></svg>
            <span id="uiRotaryReadout" className="telemetry text-[10.5px] text-[var(--signal-accent)]">VAL 064 // +045°</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center gap-2">
              <div className="telemetry text-[9px] text-[var(--ink-muted)] flex flex-col justify-between h-[96px]"><span>100</span><span>50</span><span>00</span></div>
              <input type="range" id="uiFaderIn" className="swiss-slider" min="0" max="100" defaultValue="72" style={{"width": "96px", "transform": "rotate(-90deg)", "margin": "38px -32px"}} />
            </div>
            <span id="uiFaderReadout" className="telemetry text-[10.5px]">GAIN 072%</span>
          </div>
        </div>
      </section>

      {/* 01B: Mechanical Switches & Numeric Stepper */}
      <section className="grid-cell span-4 p-5 space-y-4">
        <div className="spec-label border-b border-[var(--line-faint)] pb-2" data-copy="">01B // MECHANICAL SWITCHES &amp; STEPPER</div>
        <div className="space-y-3 telemetry text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-[var(--ink-secondary)]" data-copy="">2-STATE RELAY</span>
            <button type="button" id="uiTog2Btn" className="wire-btn is-signal py-1 px-2.5">[ ● ENGAGED ]</button>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[var(--ink-secondary)]" data-copy="">3-STATE MODE</span>
            <div className="flex border border-[var(--line-hairline)]" id="uiTog3Bar">
              <button type="button" className="sys-btn px-2 py-1" data-t3="OFF">OFF</button>
              <button type="button" className="sys-btn px-2 py-1 is-active" data-t3="AUTO"><span className="brk">[</span>AUTO<span className="brk">]</span></button>
              <button type="button" className="sys-btn px-2 py-1" data-t3="SYNC">SYNC</button>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[var(--ink-secondary)]" data-copy="">NUMERIC STEPPER</span>
            <div className="flex items-center border border-[var(--line-hairline)]">
              <button type="button" id="uiStepDec" className="sys-btn px-2.5 py-1">-</button>
              <span id="uiStepVal" className="px-3 text-[var(--ink-primary)]">016</span>
              <button type="button" id="uiStepInc" className="sys-btn px-2.5 py-1">+</button>
            </div>
          </div>
          <div className="pt-1 flex flex-wrap gap-1" id="uiChipBar">
            <button type="button" className="wire-btn is-signal py-0.5 px-2 text-[10px]" data-chip="SVG">SVG</button>
            <button type="button" className="wire-btn py-0.5 px-2 text-[10px]" data-chip="FUI">FUI</button>
            <button type="button" className="wire-btn is-signal py-0.5 px-2 text-[10px]" data-chip="1PX">1PX</button>
            <button type="button" className="wire-btn py-0.5 px-2 text-[10px]" data-chip="AUDIO" data-copy="">AUDIO</button>
          </div>
        </div>
      </section>

      {/* 01C: Regex Spec Input & Toast Dispatcher */}
      <section className="grid-cell span-4 p-5 space-y-3">
        <div className="spec-label border-b border-[var(--line-faint)] pb-2" data-copy="">01C // REGEX SPEC INPUT &amp; BYTE COUNTER</div>
        <div className="space-y-2">
          <div className="flex justify-between telemetry text-[10px]">
            <span className="text-[var(--ink-muted)]">PATTERN: ^[A-Z]&#123;2,4&#125;-[0-9]&#123;3&#125;$</span>
            <span id="uiInputStatus" className="text-[var(--signal-accent)]">VALID</span>
          </div>
          <input type="text" id="uiRegexInput" className="hairline-input telemetry" defaultValue="SYS-005" />
          <div className="flex justify-between telemetry text-[10px] text-[var(--ink-muted)]">
            <span id="uiInputBytes">007 BYTES // 007 CHARS</span>
            <span>ASCII_STRICT</span>
          </div>
        </div>
        <div className="pt-2 space-y-1.5">
          <div className="spec-label text-[9.5px] text-[var(--ink-muted)]" data-copy="">LIVE TOAST DISPATCHER</div>
          <div className="grid grid-cols-4 gap-1 telemetry text-[10px]" id="uiToastBar">
            <button type="button" className="wire-btn py-1" data-tkind="INFO" data-copy="">INFO</button>
            <button type="button" className="wire-btn is-signal py-1" data-tkind="SIGNAL" data-copy="">SIGNAL</button>
            <button type="button" className="wire-btn py-1" data-tkind="WARN" data-copy="">WARN</button>
            <button type="button" className="wire-btn py-1" data-tkind="SYNC" data-copy="">SYNC</button>
          </div>
        </div>
      </section>

      {/* 02A: Draggable 1px Split-Pane Resizer */}
      <section className="grid-cell span-6 p-5 space-y-3">
        <div className="flex items-center justify-between border-b border-[var(--line-faint)] pb-2">
          <span className="spec-label" data-copy="">02A // DRAGGABLE 1PX SPLIT-PANE RESIZER</span>
          <span id="uiSplitReadout" className="telemetry text-[10px] text-[var(--signal-accent)]">50% / 50%</span>
        </div>
        <div id="uiSplitBox" className="split-container">
          <div id="uiSplitLeft" className="p-3 overflow-hidden" style={{"width": "50%"}}>
            <div className="spec-label text-[9.5px] text-[var(--ink-muted)]" data-copy="">PANE_A // TELEMETRY</div>
            <div id="uiSplitPxA" className="telemetry text-[12px] mt-1">--- PX</div>
            <p className="text-[11.5px] text-[var(--ink-secondary)] mt-2 m-0" data-copy="">Drag the 1px vertical divider left or right to inspect fluid Swiss ratios.</p>
          </div>
          <div id="uiSplitHandle" className="split-handle" data-copy-attrs="" title="Drag to resize"><span className="telemetry text-[9px] text-[var(--ink-muted)]">‖</span></div>
          <div id="uiSplitRight" className="p-3 flex-1 overflow-hidden">
            <div className="spec-label text-[9.5px] text-[var(--ink-muted)]" data-copy="">PANE_B // VIEWPORT</div>
            <div id="uiSplitPxB" className="telemetry text-[12px] mt-1">--- PX</div>
            <div className="meter-12 mt-3" id="uiSplitVu"></div>
          </div>
        </div>
      </section>

      {/* 02B: 8x4 Interactive System Status Matrix */}
      <section className="grid-cell span-6 p-5 space-y-3">
        <div className="flex items-center justify-between border-b border-[var(--line-faint)] pb-2">
          <span className="spec-label" data-copy="">02B // 8×4 SYSTEM STATUS MATRIX (CLICK TO CYCLE)</span>
          <span className="telemetry text-[10px] text-[var(--ink-muted)]" data-copy="">IDLE / ACTIVE / SYNC / FAULT</span>
        </div>
        <div id="uiStatusMatrix" className="status-matrix"></div>
      </section>

      {/* 03A: Easing Curve Visualizer & 4-Lane Race Track */}
      <section className="grid-cell span-6 p-5 space-y-3">
        <div className="flex items-center justify-between border-b border-[var(--line-faint)] pb-2">
          <span className="spec-label" data-copy="">03A // EASING CURVE VISUALIZER &amp; RACE TRACK</span>
          <button type="button" id="uiRaceBtn" className="wire-btn is-signal py-0.5 px-2.5 telemetry text-[10px]" data-copy="">[ TRIGGER RACE ]</button>
        </div>
        <div className="grid grid-cols-[116px_1fr] gap-3 items-center">
          <svg viewBox="0 0 120 120" className="w-[116px] h-[116px] border border-[var(--line-hairline)] bg-[var(--bg-canvas)] block">
            <line x1="12" y1="108" x2="108" y2="12" stroke="var(--line-faint)" strokeDasharray="2 2" />
            <path d="M12 108 C27 12, 41 12, 108 12" fill="none" stroke="var(--signal-accent)" strokeWidth="1.4" />
            <text x="12" y="18" className="telemetry" fontSize="8" fill="var(--signal-accent)">0.16,1,0.3,1</text>
          </svg>
          <div className="space-y-1.5 telemetry text-[10px]">
            <div><div className="text-[var(--signal-accent)] mb-0.5" data-copy="">PRECISION cubic-bezier(0.16,1,0.3,1)</div><div className="race-lane"><div id="racePuck0" className="race-puck is-sig"></div></div></div>
            <div><div className="text-[var(--ink-secondary)] mb-0.5" data-copy="">MECHANICAL steps(6, end)</div><div className="race-lane"><div id="racePuck1" className="race-puck"></div></div></div>
            <div><div className="text-[var(--ink-secondary)] mb-0.5" data-copy="">LINEAR SWEEP</div><div className="race-lane"><div id="racePuck2" className="race-puck"></div></div></div>
            <div><div className="text-[var(--ink-secondary)] mb-0.5" data-copy="">SNAP 140ms</div><div className="race-lane"><div id="racePuck3" className="race-puck"></div></div></div>
          </div>
        </div>
      </section>

      {/* 03B: Kinetic Scramble Sandbox, Blueprint Scrubber & Shutter Reveal */}
      <section className="grid-cell span-6 p-5 space-y-3">
        <div className="flex items-center justify-between border-b border-[var(--line-faint)] pb-2">
          <span className="spec-label" data-copy="">03B // KINETIC SCRAMBLE · BLUEPRINT DRAW · SHUTTER</span>
          <button type="button" id="uiShutterBtn" className="wire-btn py-0.5 px-2 telemetry text-[10px]" data-copy="">[ SHUTTER REVEAL ]</button>
        </div>
        <div className="flex gap-2">
          <input type="text" id="uiScrambleIn" className="hairline-input telemetry" defaultValue="BMUKNA // EDITORIAL SIGNAL 05" />
          <button type="button" id="uiScrambleBtn" className="wire-btn is-signal telemetry text-[10px]" data-copy="">[ DECODE ]</button>
        </div>
        <div id="uiScrambleOut" className="border border-[var(--line-hairline)] p-2.5 telemetry text-[12.5px] tracking-[0.06em] bg-[var(--bg-surface)]">BMUKNA // EDITORIAL SIGNAL 05</div>
        <div className="grid grid-cols-2 gap-3 pt-1 items-center">
          <div className="space-y-1.5">
            <div className="flex justify-between telemetry text-[9.5px] text-[var(--ink-muted)]"><span data-copy="">BLUEPRINT SCRUB</span><span id="uiDrawVal">100%</span></div>
            <input type="range" id="uiDrawSlider" className="swiss-slider w-full" min="0" max="100" defaultValue="100" />
            <svg viewBox="0 0 220 64" className="w-full h-auto border border-[var(--line-hairline)] block">
              <path id="uiDrawPath" d="M12 52 L44 14 L92 14 L118 46 L168 18 L208 42 M12 32 L208 32" fill="none" stroke="var(--signal-accent)" strokeWidth="1.2" strokeDasharray="480" strokeDashoffset="0" />
            </svg>
          </div>
          <div id="uiShutterGrid" className="shutter-grid">
            <div className="shutter-cell telemetry">01</div><div className="shutter-cell telemetry">02</div><div className="shutter-cell telemetry">03</div><div className="shutter-cell telemetry">04</div>
            <div className="shutter-cell telemetry">05</div><div className="shutter-cell telemetry">06</div><div className="shutter-cell telemetry">07</div><div className="shutter-cell telemetry">08</div>
          </div>
        </div>
      </section>
    </section>
  );
}
