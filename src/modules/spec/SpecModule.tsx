function XRayGrid() {
  return (
    <div id="xrayOverlay" className="xray-overlay" aria-hidden="true">
      <div className="xray-col">
        <span className="xray-col-tag">01</span>
      </div>
      <div className="xray-col">
        <span className="xray-col-tag">02</span>
      </div>
      <div className="xray-col">
        <span className="xray-col-tag">03</span>
      </div>
      <div className="xray-col">
        <span className="xray-col-tag">04</span>
      </div>
      <div className="xray-col">
        <span className="xray-col-tag">05</span>
      </div>
      <div className="xray-col">
        <span className="xray-col-tag">06</span>
      </div>
      <div className="xray-col">
        <span className="xray-col-tag">07</span>
      </div>
      <div className="xray-col">
        <span className="xray-col-tag">08</span>
      </div>
      <div className="xray-col">
        <span className="xray-col-tag">09</span>
      </div>
      <div className="xray-col">
        <span className="xray-col-tag">10</span>
      </div>
      <div className="xray-col">
        <span className="xray-col-tag">11</span>
      </div>
      <div className="xray-col">
        <span className="xray-col-tag">12</span>
      </div>
    </div>
  );
}

export function SpecificationToolbar() {
  return (
    <>
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="signal-dot signal-dot--pulse" aria-hidden="true" />
        <span className="telemetry text-[11px] font-medium tracking-tight text-[#222222] truncate">
          {" SPEC.00 "}
          <span className="text-[#9E9E9A]">//</span>{" "}
          <span className="hidden sm:inline">EDITORIAL TECHNICAL MINIMALISM</span>
          <span className="sm:hidden">ETM.SYS</span>
        </span>
      </div>
      <div className="hidden lg:flex items-center gap-2">
        <span className="spec-label text-[11px]" id="phaseIndicator">PHASE 01: SIGNAL STAGE</span>
      </div>
      <div className="flex items-center gap-1 sm:gap-2 flex-wrap justify-end">
        <span id="liveClock" className="telemetry text-[11px] text-[#6E6E6B] pr-1 hidden md:inline">00:00:00.0</span>
        <button id="btnXray" type="button" className="inst-btn" aria-pressed="false" title="Toggle 12-column Swiss Grid coordinate overlay">[X-RAY]</button>
        <button id="btnAudio" type="button" className="inst-btn" aria-pressed="false" title="Toggle Web Audio precision signal synthesis">[AUDIO: OFF]</button>
        <div className="flex items-center border-l border-[#D4D4D0] pl-1 sm:pl-2 ml-0.5" role="group" aria-label="Language selector">
          <button type="button" className="inst-btn lang-btn is-active" data-lang="ko">[KO]</button>
          <span className="text-[#D4D4D0] text-[10px] select-none">|</span>
          <button type="button" className="inst-btn lang-btn" data-lang="ja">JA</button>
          <span className="text-[#D4D4D0] text-[10px] select-none">|</span>
          <button type="button" className="inst-btn lang-btn" data-lang="en">EN</button>
        </div>
      </div>
    </>
  );
}

function SignalStage() {
  return (
    <section id="phase-signal" data-phase-key="p1" className="grid-cell col-hero-left flex flex-col justify-between p-5 sm:p-7 lg:p-9 min-h-[540px] lg:min-h-[610px]" aria-label="Hero Signal Stage">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#D4D4D0]">
          <div className="flex items-center gap-2">
            <span className="signal-dot" aria-hidden="true" />
            <span className="spec-label" data-i18n="hero.stageLabel">01 / LIVE SIGNAL NOTATION — 클릭하여 노트 배치</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="telemetry text-[11px] text-[#6E6E6B]">
              {" CHORD: "}
              <strong id="activeChordReadout" className="font-medium text-[#1E88E5]">Fmaj7</strong>
            </span>
            <span id="hoverPitchReadout" className="telemetry text-[11px] text-[#9E9E9A] hidden sm:inline">STEP -- / --</span>
            <button id="btnResetNotes" type="button" className="inst-btn text-[10px]" data-i18n="hero.resetBtn">[RESET]</button>
            <button id="btnClearNotes" type="button" className="inst-btn text-[10px]" data-i18n="hero.clearBtn">[CLEAR]</button>
          </div>
        </div>
        <div className="canvas-stage-wrap mt-2" id="midiWrap">
          <canvas id="midiCanvas" aria-label="Interactive MIDI Signal Notation Stage" />
        </div>
        <div className="grid grid-cols-4 border-t border-[#D4D4D0] pt-2 mt-1">
          <div className="chord-cell telemetry text-[11px] text-[#9E9E9A] transition-colors" data-bar="0">01 // Fmaj7</div>
          <div className="chord-cell telemetry text-[11px] text-[#9E9E9A] transition-colors" data-bar="1">02 // Em7</div>
          <div className="chord-cell telemetry text-[11px] text-[#9E9E9A] transition-colors" data-bar="2">03 // Dm9</div>
          <div className="chord-cell telemetry text-[11px] text-[#9E9E9A] transition-colors" data-bar="3">04 // Cmaj7</div>
        </div>
      </div>
      <div className="flex-1 min-h-[72px] sm:min-h-[116px]" aria-hidden="true" />
      <div className="pt-6 border-t border-[#D4D4D0]">
        <div className="flex items-center justify-between mb-3">
          <span className="spec-label" data-i18n="hero.manifestoTag">MANIFESTO // 50秒碧落飛行 — WEB GRAMMAR</span>
          <span className="telemetry text-[11px] text-[#9E9E9A]">0PX RADIUS · 1PX HAIRLINE</span>
        </div>
        <h1 className="editorial-title text-[1.85rem] sm:text-[2.45rem] lg:text-[2.85rem] mb-4" data-i18n="hero.title">여백 위의 계측기, 침묵 속의 신호</h1>
        <p className="text-[13.5px] sm:text-[14.5px] text-[#6E6E6B] max-w-[62ch] leading-relaxed" data-i18n="hero.subtitle">카드와 그림자, 장식적 네온을 모두 걷어낸 종이 같은 캔버스 위에 오직 1px 헤어라인과 정밀한 수치 데이터를 올립니다. 색채는 오직 지금 살아 움직이는 단 하나의 신호에만 허락됩니다.</p>
      </div>
    </section>
  );
}

function BeatAndTelemetryRail() {
  return (
    <aside className="col-hero-right subgrid-hairline" style={{"gridTemplateRows":"1fr auto"}} aria-label="Telemetry Rail">
      <div className="grid-cell p-5 sm:p-6 flex flex-col justify-between gap-6">
        <div className="flex items-center justify-between border-b border-[#D4D4D0] pb-2.5">
          <span className="spec-label" data-i18n="rail.clockHeader">{"SPEC / BEAT & DEPTH"}</span>
          <span className="telemetry text-[11px] text-[#9E9E9A]" id="beatStepReadout">BAR 01 · 01/32</span>
        </div>
        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-between gap-5 py-1">
          <div className="relative w-[136px] h-[136px] flex-shrink-0">
            <svg viewBox="0 0 140 140" className="w-full h-full" aria-label="Scroll and Beat Phase Arc Gauge">
              <circle cx="70" cy="70" r="60" fill="none" stroke="#D4D4D0" strokeWidth="1" />
              <g stroke="#9E9E9A" strokeWidth="1">
                <line x1="70" y1="4" x2="70" y2="9" />
                <line x1="136" y1="70" x2="131" y2="70" />
                <line x1="70" y1="136" x2="70" y2="131" />
                <line x1="4" y1="70" x2="9" y2="70" />
              </g>
              <circle id="arcScroll" cx="70" cy="70" r="60" fill="none" stroke="#222222" strokeWidth="1.5" strokeDasharray="376.99" strokeDashoffset="376.99" transform="rotate(-90 70 70)" />
              <circle cx="70" cy="70" r="46" fill="none" stroke="#ECECE9" strokeWidth="1" />
              <circle id="arcBeat" cx="70" cy="70" r="46" fill="none" stroke="#1E88E5" strokeWidth="1.25" strokeDasharray="289.03" strokeDashoffset="289.03" transform="rotate(-90 70 70)" />
              <line x1="65" y1="70" x2="75" y2="70" stroke="#D4D4D0" strokeWidth="1" />
              <line x1="70" y1="65" x2="70" y2="75" stroke="#D4D4D0" strokeWidth="1" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="spec-label text-[9px] text-[#9E9E9A]">DEPTH</span>
              <span id="arcScrollPct" className="telemetry text-[15px] font-medium text-[#222222]">00%</span>
            </div>
          </div>
          <div className="flex flex-col items-center sm:items-end lg:items-center xl:items-end gap-2.5 flex-1">
            <div className="text-center sm:text-right lg:text-center xl:text-right">
              <div className="spec-label text-[10px] mb-0.5">TEMPO CLOCK</div>
              <div className="telemetry text-[22px] font-light tracking-tight text-[#222222]">
                {" BPM = "}
                <span id="bpmValue" className="font-medium">162</span>
              </div>
            </div>
            <div className="flex items-center gap-1" role="group" aria-label="BPM step controls">
              <button type="button" className="inst-btn inst-btn--bordered bpm-step" data-delta="-10">-10</button>
              <button type="button" className="inst-btn inst-btn--bordered bpm-step" data-delta="-1">-</button>
              <button type="button" className="inst-btn inst-btn--bordered bpm-step" data-delta="1">+</button>
              <button type="button" className="inst-btn inst-btn--bordered bpm-step" data-delta="10">+10</button>
            </div>
            <div className="telemetry text-[10px] text-[#9E9E9A]">RANGE 060–200 BPM</div>
          </div>
        </div>
        <div className="space-y-2.5 pt-3 border-t border-[#D4D4D0]">
          <div className="flex items-center gap-3">
            <span className="spec-label w-12 text-[11px]">KICK</span>
            <div className="flex-1 h-[3px] bg-[#ECECE9] relative overflow-hidden">
              <div id="meterKick" className="h-full bg-[#222222]" style={{"width":"12%","transition":"width 70ms linear"}} />
            </div>
            <span id="valKick" className="telemetry text-[10px] text-[#9E9E9A] w-8 text-right">-24dB</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="spec-label w-12 text-[11px]">SNARE</span>
            <div className="flex-1 h-[3px] bg-[#ECECE9] relative overflow-hidden">
              <div id="meterSnare" className="h-full bg-[#222222]" style={{"width":"8%","transition":"width 70ms linear"}} />
            </div>
            <span id="valSnare" className="telemetry text-[10px] text-[#9E9E9A] w-8 text-right">-32dB</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="spec-label w-12 text-[11px]">HIHAT</span>
            <div className="flex-1 h-[3px] bg-[#ECECE9] relative overflow-hidden">
              <div id="meterHihat" className="h-full bg-[#1E88E5]" style={{"width":"18%","transition":"width 55ms linear"}} />
            </div>
            <span id="valHihat" className="telemetry text-[10px] text-[#9E9E9A] w-8 text-right">-18dB</span>
          </div>
        </div>
      </div>
      <div className="grid-cell p-5 sm:p-6">
        <div className="flex items-center justify-between border-b border-[#D4D4D0] pb-2 mb-3">
          <span className="spec-label" data-i18n="rail.telemetryHeader">LIVE TELEMETRY</span>
          <span className="telemetry text-[10px] text-[#1E88E5]">SYNC // 60HZ</span>
        </div>
        <dl className="space-y-2 text-[11.5px] m-0">
          <div className="flex items-center justify-between">
            <dt className="spec-label text-[11px]">SCROLL</dt>
            <dd id="telScroll" className="telemetry m-0 text-[#222222]">00000 PX</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="spec-label text-[11px]">CURSOR</dt>
            <dd id="telCursor" className="telemetry m-0 text-[#222222]">X:0000 Y:0000</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="spec-label text-[11px]">VIEWPORT</dt>
            <dd id="telViewport" className="telemetry m-0 text-[#222222]">1440×0900</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="spec-label text-[11px]">SIGNAL NOTES</dt>
            <dd id="telNotes" className="telemetry m-0 text-[#1E88E5]">016 ACTIVE</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="spec-label text-[11px]">GRID</dt>
            <dd className="telemetry m-0 text-[#6E6E6B]">12-COL / 1PX</dd>
          </div>
        </dl>
      </div>
    </aside>
  );
}

function DesignPrinciples() {
  return (
    <>
      <div id="phase-axioms" data-phase-key="p2" className="grid-cell col-span-full px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <span className="spec-label text-[#222222]" data-i18n="axioms.header">02 / FIVE AXIOMS — 디자인 문법의 5대 공리</span>
        <span className="telemetry text-[11px] text-[#9E9E9A]" data-i18n="axioms.hint">HOVER CELL TO ACTIVATE SIGNAL</span>
      </div>
      <section className="axioms-grid" aria-label="Five Design Axioms">
        <article className="axiom-card">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="axiom-dot" aria-hidden="true" />
                <span className="telemetry text-[11px] text-[#6E6E6B]">AX.01</span>
              </div>
              <span className="telemetry text-[10px] text-[#9E9E9A]">COLOR</span>
            </div>
            <h2 className="spec-label text-[13px] text-[#222222] mb-2.5" data-i18n="axioms.a1Title">{"01 CANVAS & SIGNAL"}</h2>
            <p className="text-[12.5px] text-[#6E6E6B] leading-relaxed" data-i18n="axioms.a1Body">순백과 순흑을 피한 오프화이트 종이 캔버스와 4단계 무채색 잉크. 고채도 시그널 블루는 오직 활성 신호에만 제한적으로 점등합니다.</p>
          </div>
          <div className="pt-4 mt-5 border-t border-[#D4D4D0] telemetry text-[10.5px] text-[#6E6E6B]">
            {" bg: #F4F4F2"}
            <br />
            {"signal: #1E88E5 "}
          </div>
        </article>
        <article className="axiom-card">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="axiom-dot" aria-hidden="true" />
                <span className="telemetry text-[11px] text-[#6E6E6B]">AX.02</span>
              </div>
              <span className="telemetry text-[10px] text-[#9E9E9A]">LAYOUT</span>
            </div>
            <h2 className="spec-label text-[13px] text-[#222222] mb-2.5" data-i18n="axioms.a2Title">02 1PX SWISS GRID</h2>
            <p className="text-[12.5px] text-[#6E6E6B] leading-relaxed" data-i18n="axioms.a2Body">카드와 그림자, 둥근 모서리를 폐기합니다. 부모 배경을 선 색으로 깔고 1px gap을 주어 이중선 없는 정밀한 스위스 그리드를 형성합니다.</p>
          </div>
          <div className="pt-4 mt-5 border-t border-[#D4D4D0] telemetry text-[10.5px] text-[#6E6E6B]">
            {" gap: 1px;"}
            <br />
            {"border-radius: 0px; "}
          </div>
        </article>
        <article className="axiom-card">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="axiom-dot" aria-hidden="true" />
                <span className="telemetry text-[11px] text-[#6E6E6B]">AX.03</span>
              </div>
              <span className="telemetry text-[10px] text-[#9E9E9A]">TYPE</span>
            </div>
            <h2 className="spec-label text-[13px] text-[#222222] mb-2.5" data-i18n="axioms.a3Title">03 LYRICAL VS. SPEC</h2>
            <p className="text-[12.5px] text-[#6E6E6B] leading-relaxed" data-i18n="axioms.a3Body">얇은 웨이트(300)의 서정적 제목과 고정폭·장평 축소 스펙 라벨의 온도차. Pretendard JP로 한·일·영 기준선 단차를 제거합니다.</p>
          </div>
          <div className="pt-4 mt-5 border-t border-[#D4D4D0] telemetry text-[10.5px] text-[#6E6E6B]">
            {" tnum: 1; zero: 1;"}
            <br />
            {":lang(ja) palt: 1; "}
          </div>
        </article>
        <article className="axiom-card">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="axiom-dot" aria-hidden="true" />
                <span className="telemetry text-[11px] text-[#6E6E6B]">AX.04</span>
              </div>
              <span className="telemetry text-[10px] text-[#9E9E9A]">OBJECT</span>
            </div>
            <h2 className="spec-label text-[13px] text-[#222222] mb-2.5" data-i18n="axioms.a4Title">04 LIVE TELEMETRY</h2>
            <p className="text-[12.5px] text-[#6E6E6B] leading-relaxed" data-i18n="axioms.a4Body">무거운 장식 그래픽 대신 스크롤·마우스·비트에 실시간 반응하는 1px SVG 원호, MIDI 바, 오실로스코프를 주 비주얼로 삼습니다.</p>
          </div>
          <div className="pt-4 mt-5 border-t border-[#D4D4D0] telemetry text-[10.5px] text-[#6E6E6B]">
            {" stroke-width: 1px;"}
            <br />
            {"SVG + Canvas 2D "}
          </div>
        </article>
        <article className="axiom-card">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="axiom-dot" aria-hidden="true" />
                <span className="telemetry text-[11px] text-[#6E6E6B]">AX.05</span>
              </div>
              <span className="telemetry text-[10px] text-[#9E9E9A]">MOTION</span>
            </div>
            <h2 className="spec-label text-[13px] text-[#222222] mb-2.5" data-i18n="axioms.a5Title">05 PRECISION MOTION</h2>
            <p className="text-[12.5px] text-[#6E6E6B] leading-relaxed" data-i18n="axioms.a5Body">탄성 바운스를 배제합니다. 빠르게 출발해 칼같이 멈추는 정밀 감속 커브와 계측기 특유의 짧은 디지털 스텝 전환만 허용합니다.</p>
          </div>
          <div className="pt-4 mt-5 border-t border-[#D4D4D0] telemetry text-[10.5px] text-[#6E6E6B]">
            {" cubic-bezier("}
            <br />
            {"0.16, 1, 0.3, 1) "}
          </div>
        </article>
      </section>
    </>
  );
}

function VerificationLab() {
  return (
    <>
      <div id="phase-lab" data-phase-key="p3" className="grid-cell col-span-full px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <span className="spec-label text-[#222222]" data-i18n="lab.header">03 / VERIFICATION LAB — 타이포그래피 · 팔레트 · 모션 실측</span>
        <span className="telemetry text-[11px] text-[#9E9E9A]">INTERACTIVE DIAGNOSTICS</span>
      </div>
      <section className="grid-cell col-hero-left p-5 sm:p-7 flex flex-col justify-between gap-5" aria-label="Multilingual Typography Lab">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="spec-label" data-i18n="lab.typeTitle">{"MULTILINGUAL BASELINE & OPENTYPE TESTER"}</span>
            <div className="flex items-center flex-wrap gap-1">
              <button type="button" className="inst-btn preset-btn is-active" data-preset="mix">[50秒碧落飛行 MIX]</button>
              <button type="button" className="inst-btn preset-btn" data-preset="telemetry">[TELEMETRY 01:42:08]</button>
              <button type="button" className="inst-btn preset-btn" data-preset="spec">[SWISS SPEC]</button>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 py-2.5 border-y border-[#D4D4D0]">
            <div className="flex items-center flex-wrap gap-1.5">
              <button id="toggleGuides" type="button" className="inst-btn inst-btn--bordered is-active" aria-pressed="true">[GUIDES: ON]</button>
              <button id="toggleTnum" type="button" className="inst-btn inst-btn--bordered is-active" aria-pressed="true">[TABULAR-NUMS: ON]</button>
              <button id="togglePalt" type="button" className="inst-btn inst-btn--bordered is-active" aria-pressed="true">[JA PALT: ON]</button>
            </div>
            <div className="flex items-center flex-wrap gap-1" role="group" aria-label="Font Role Switcher">
              <button type="button" className="inst-btn role-btn is-active" data-role="display">[DISPLAY 300]</button>
              <button type="button" className="inst-btn role-btn" data-role="mono">MONO TELEMETRY</button>
              <button type="button" className="inst-btn role-btn" data-role="condensed">CONDENSED SPEC</button>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="typeInput" className="spec-label text-[10px]" data-i18n="lab.inputLabel">LIVE SPECIMEN INPUT (한글 · 日本語 · ENGLISH · 0-9)</label>
            <input id="typeInput" type="text" defaultValue="50秒碧落飛行 — 여백과 1px 그리드의 계측 0123456789" className="w-full bg-[#ECECE9] border border-[#D4D4D0] px-3 py-2 text-[13px] text-[#222222] focus:outline-none focus:border-[#1E88E5]" />
          </div>
          <div className="specimen-stage">
            <div id="specimenWrap" className="specimen-line-wrap editorial-title">
              <div id="opticalGuides" className="optical-guides is-visible" aria-hidden="true">
                <div className="guide-line" style={{"top":"12%"}}>
                  <span className="guide-tag">CAP</span>
                </div>
                <div className="guide-line" style={{"top":"38%"}}>
                  <span className="guide-tag">X-H</span>
                </div>
                <div className="guide-line guide-line--baseline" style={{"top":"79%"}}>
                  <span className="guide-tag">BASE</span>
                </div>
                <div className="guide-line" style={{"top":"96%"}}>
                  <span className="guide-tag">DESC</span>
                </div>
              </div>
              <span id="specimenText" />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#D4D4D0]">
          <div>
            <div className="spec-label text-[10px] mb-1" data-i18n="lab.jitterLabel">REAL-TIME ANTI-JITTER MONITOR</div>
            <div className="flex items-baseline gap-2">
              <span id="jitterClock" className="text-[18px] text-[#222222]" style={{"fontFamily":"var(--font-sans)"}}>00:00:00.000</span>
              <span className="text-[11px] text-[#9E9E9A] telemetry" id="jitterStatus">TNUM=1 · STABLE</span>
            </div>
          </div>
          <div>
            <div className="spec-label text-[10px] mb-1" data-i18n="lab.paltLabel">JAPANESE PALT METRICS SAMPLE</div>
            <div id="paltSample" lang="ja" className="text-[13.5px] text-[#222222] tracking-[0.02em]">「50秒碧落飛行」、計測・信号（162 BPM）</div>
          </div>
        </div>
      </section>
      <aside className="col-hero-right subgrid-hairline" style={{"gridTemplateRows":"auto 1fr"}} aria-label="Palette and Motion Lab">
        <div className="grid-cell p-5">
          <div className="flex items-center justify-between border-b border-[#D4D4D0] pb-2 mb-2">
            <span className="spec-label" data-i18n="lab.paletteTitle">PALETTE TOKENS — CLICK TO COPY</span>
            <span className="telemetry text-[10px] text-[#9E9E9A]">07 TOKENS</span>
          </div>
          <div id="swatchList" className="subgrid-hairline border border-[#D4D4D0]" />
        </div>
        <div className="grid-cell p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between border-b border-[#D4D4D0] pb-2">
            <span className="spec-label" data-i18n="lab.motionTitle">MOTION GRAMMAR COMPARATOR</span>
            <button id="btnTriggerPulse" type="button" className="inst-btn inst-btn--bordered is-active">[TRIGGER PULSE]</button>
          </div>
          <div className="space-y-4 py-1">
            <div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="telemetry text-[#1E88E5] font-medium">01 APPROVED // PRECISION</span>
                <span className="telemetry text-[#9E9E9A] text-[10px]">cubic-bezier(0.16, 1, 0.3, 1)</span>
              </div>
              <div className="motion-track">
                <div id="dotPrecision" className="motion-dot motion-dot--precision" />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="telemetry text-[#222222] font-medium">02 APPROVED // DIGITAL STEP</span>
                <span className="telemetry text-[#9E9E9A] text-[10px]">steps(6, end)</span>
              </div>
              <div className="motion-track">
                <div id="dotStep" className="motion-dot motion-dot--step" />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="telemetry text-[#9E9E9A] line-through">03 REJECTED // ELASTIC BOUNCE</span>
                <span className="telemetry text-[#9E9E9A] text-[10px]">BANNED</span>
              </div>
              <div className="motion-track">
                <div id="dotBounce" className="motion-dot motion-dot--bounce" />
              </div>
            </div>
          </div>
          <p className="text-[11.5px] text-[#6E6E6B] m-0 pt-2 border-t border-[#D4D4D0]" data-i18n="lab.motionNote">{" 계측기 바늘은 튕기지 않습니다. 즉각 가속 후 오차 없이 정지하는 감속 곡선만 허용합니다. "}</p>
        </div>
      </aside>
    </>
  );
}

function TechnicalArchive() {
  return (
    <>
      <section id="phase-archive" data-phase-key="p4" className="col-span-full subgrid-hairline" aria-label="Spec Sheet Archive">
        <div className="grid-cell px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center flex-wrap gap-1 sm:gap-2">
            <span className="spec-label text-[#222222] mr-2" data-i18n="archive.filterLabel">04 / SPEC ARCHIVE — FILTER:</span>
            <button type="button" className="inst-btn filter-btn is-active" data-cat="ALL">[ ALL ]</button>
            <button type="button" className="inst-btn filter-btn" data-cat="FUI">FUI</button>
            <button type="button" className="inst-btn filter-btn" data-cat="TELEMETRY">TELEMETRY</button>
            <button type="button" className="inst-btn filter-btn" data-cat="SWISS">SWISS</button>
            <button type="button" className="inst-btn filter-btn" data-cat="TYPOGRAPHY">TYPOGRAPHY</button>
            <button type="button" className="inst-btn filter-btn" data-cat="MOTION">MOTION</button>
          </div>
          <div className="telemetry text-[11px] text-[#6E6E6B]">
            {" ENTRIES: "}
            <span id="archiveCount" className="text-[#222222] font-medium">08 / 08</span>
          </div>
        </div>
        <div className="archive-row-header" aria-hidden="true">
          <span className="spec-label text-[11px]">ID</span>
          <span className="spec-label text-[11px]">ARTIFACT / GRAMMAR RULE</span>
          <span className="spec-label text-[11px]">CATEGORY</span>
          <span className="spec-label text-[11px]">METRIC / SPEC</span>
          <span className="spec-label text-[11px] text-right">SIGNAL LEVEL</span>
        </div>
        <div id="archiveRows" className="subgrid-hairline" />
      </section>
      <div className="grid-cell col-span-full osc-wrap" aria-label="Live Velocity and BPM Oscilloscope">
        <canvas id="oscCanvas" />
        <div className="pointer-events-none absolute top-1.5 left-4 flex items-center gap-2">
          <span className="spec-label text-[9px] text-[#9E9E9A]">OSC // LIVE WAVEFORM</span>
        </div>
        <div className="pointer-events-none absolute top-1.5 right-4">
          <span id="oscAmpReadout" className="telemetry text-[10px] text-[#9E9E9A]">AMP 0.12</span>
        </div>
      </div>
    </>
  );
}

function SpecificationFooter() {
  return (
    <footer className="grid-cell col-span-full px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-[11px]" role="contentinfo">
      <div className="telemetry text-[#6E6E6B]">
        {"37.5665° N, 126.9780° E "}
        <span className="text-[#D4D4D0]">//</span>
        {" SEOUL"}
      </div>
      <div className="telemetry text-[#9E9E9A]">BUILD v1.0.0 — ZERO-RADIUS / 1PX-HAIRLINE</div>
      <nav className="flex items-center gap-1 sm:gap-2 flex-wrap" aria-label="Quick Phase Jump">
        <a href="#phase-signal" className="inst-btn no-underline">[01 SIGNAL]</a>
        <a href="#phase-axioms" className="inst-btn no-underline">[02 AXIOMS]</a>
        <a href="#phase-lab" className="inst-btn no-underline">[03 LAB]</a>
        <a href="#phase-archive" className="inst-btn no-underline">[04 ARCHIVE]</a>
      </nav>
    </footer>
  );
}

export default function SpecModule() {
  return (
    <>
      <XRayGrid />
      <SignalStage />
      <BeatAndTelemetryRail />
      <DesignPrinciples />
      <VerificationLab />
      <TechnicalArchive />
      <SpecificationFooter />
    </>
  );
}

