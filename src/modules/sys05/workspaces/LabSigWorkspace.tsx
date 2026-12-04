import { LabViewfinder } from "./LabViewfinder";
import { workspaceNumber } from "../sys05Navigation";

export function LabSigWorkspace() {
  return (
    <section id="ws-labsig" className="swiss-grid workspace-view" data-copy-attrs="" aria-label="Audio Synth Lab and Direct Comms">
      <section className="grid-cell span-12 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line-faint)] pb-3">
          <div>
            <span className="spec-label" id="labsigHeading" lang="en">[ {workspaceNumber("labsig")} / 16×6 WEBAUDIO SYNTH SEQUENCER ]</span>
            <div className="text-[12px] text-[var(--ink-secondary)] mt-0.5" data-copy="">Zero-sample Web Audio API synthesizer with LPF, feedback delay, and real-time 1px analyser.</div>
          </div>
          <div className="flex flex-wrap items-center gap-2 telemetry text-[10.5px]">
            <button type="button" id="labPlayBtn" className="wire-btn is-signal py-1 px-3">[ ▶ PLAY ]</button>
            <label className="flex items-center gap-1.5 text-[var(--ink-secondary)]">BPM <input type="range" id="labBpmSlider" className="swiss-slider w-[62px]" min="90" max="180" defaultValue="162" /><span id="labBpmVal" className="text-[var(--ink-primary)] w-[22px]">162</span></label>
            <select id="labWaveSelect" className="hairline-input telemetry text-[10.5px] w-auto py-1" defaultValue="triangle">
              <option value="sine" lang="en">SINE</option>
              <option value="triangle" lang="en">TRIANGLE</option>
              <option value="sawtooth" lang="en">SAWTOOTH</option>
              <option value="square" lang="en">SQUARE</option>
            </select>
            <label className="flex items-center gap-1.5 text-[var(--ink-secondary)]">LPF <input type="range" id="labLpfSlider" className="swiss-slider w-[56px]" min="250" max="12000" step="100" defaultValue="5800" /><span id="labLpfVal">5.8k</span></label>
            <label className="flex items-center gap-1.5 text-[var(--ink-secondary)]">DLY <input type="range" id="labDlySlider" className="swiss-slider w-[48px]" min="0" max="65" defaultValue="25" /><span id="labDlyVal">25%</span></label>
            <select id="labPresetSelect" className="hairline-input telemetry text-[10.5px] w-auto py-1">
              <option value="flight" lang="en">50s FLIGHT</option>
              <option value="minimal" lang="en">MINIMAL PULSE</option>
              <option value="ambient" lang="en">AMBIENT GRID</option>
            </select>
            <button type="button" id="labClearBtn" className="sys-btn" data-copy="">[CLEAR]</button>
          </div>
        </div>
        <div id="labSeqMount" className="seq-grid"></div>
      </section>

      {/* Dual 1px Canvas Visualizer (7 Cols) */}
      <section className="grid-cell span-7 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="spec-label" lang="en">DUAL-MODE 1PX ANALYSER</span>
          <div className="flex items-center gap-1 telemetry text-[10.5px]" id="scopeModeBar">
            <button type="button" className="sys-btn is-active" data-scope="osc" data-copy-attrs="" title="OSCILLOSCOPE" lang="en"><span className="brk">[</span>OSCILLOSCOPE<span className="brk">]</span></button>
            <button type="button" className="sys-btn" data-scope="fft" data-copy-attrs="" title="FFT_SPECTRUM" lang="en">FFT_SPECTRUM</button>
          </div>
        </div>
        <div className="border border-[var(--line-hairline)] bg-[var(--bg-canvas)] h-[220px]">
          <canvas id="labScopeCanvas" className="w-full h-full block"></canvas>
        </div>
      </section>

      {/* bmukna Direct Comms Console (5 Cols) */}
      <section className="grid-cell span-5 p-5 flex flex-col justify-between gap-3">
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-[var(--line-faint)] pb-2">
            <span className="spec-label" lang="en">BMUKNA DIRECT COMMS CONSOLE</span>
            <span className="telemetry text-[10px] text-[var(--signal-accent)]" data-copy="">● OPEN</span>
          </div>
          <div className="flex flex-wrap gap-1 telemetry text-[10px]" id="commsTopicBar">
            <button type="button" className="wire-btn is-signal py-0.5 px-2" data-ctopic="PROJECT" data-copy="">[ PROJECT ]</button>
            <button type="button" className="wire-btn py-0.5 px-2" data-ctopic="HIRING" data-copy="">[ HIRING ]</button>
            <button type="button" className="wire-btn py-0.5 px-2" data-ctopic="COLLAB" data-copy="">[ COLLAB ]</button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input id="cName" type="text" className="hairline-input" data-copy-attrs="" placeholder="NAME / ORG" />
            <input id="cEmail" type="email" className="hairline-input" data-copy-attrs="" placeholder="EMAIL" />
          </div>
          <textarea id="cMsg" rows={3} className="hairline-input resize-none" data-copy-attrs="" placeholder="Brief, schedule, or message..."></textarea>
          <div className="flex flex-wrap justify-between items-center gap-2 telemetry text-[10.5px]">
            <button type="button" className="sys-btn p-0" data-copy-email="" data-copy="">joyksan@gmail.com [COPY]</button>
            <div className="flex gap-1.5">
              <button type="button" id="cCopyBriefBtn" className="wire-btn py-1 px-2" data-copy="">[ COPY BRIEF ]</button>
              <a id="cMailtoBtn" href="mailto:joyksan@gmail.com" className="wire-btn is-signal py-1 px-2" data-copy="">[ MAILTO ↗ ]</a>
            </div>
          </div>
        </div>
      </section>
      <LabViewfinder />
    </section>
  );
}
