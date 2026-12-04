import { createSpecSynth } from "../../engines/specSynth";
import { createInstrumentRuntime, translatedText } from "../../engines/prototypeRuntime";
import { useTelemetryStore, type LangCode } from "../../stores/useTelemetryStore";
import { I18N, PALETTE_TOKENS, ARCHIVE_ENTRIES, PITCH_NAMES, PITCH_FREQS, CHORD_NAMES, DEFAULT_NOTES } from "./specContent";

type Phase = keyof typeof I18N.ko.phases;

export function startSpecInstruments(root: HTMLDivElement) {
  const runtime = createInstrumentRuntime(root);
  const { element, all, listenWindow, animate, later, cancelTimer } = runtime;

  const state = {
    lang: useTelemetryStore.getState().lang,
    bpm: 162,
    audioEnabled: false,
    xrayEnabled: false,
    reducedMotion: window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    currentPhase: "p1" as Phase,
    activeFilter: "ALL",
    expandedRowId: null as string | null,
    scrollY: 0,
    scrollPct: 0,
    cursorX: 0,
    cursorY: 0,
    cursorVel: 0,
    // MIDI Sequencer: 32 steps (4 bars * 8 eighth notes), 10 pitch rows (top = highest)
    steps: 32,
    rows: 10,
    playheadPos: 0, // continuous float 0..32
    lastStepIndex: -1,
    beatEnergy: { kick: 0, snare: 0, hihat: 0, note: 0 },
    hoverCell: null as { row: number; step: number } | null,
    notes: new Set<string>(),
    // Lab controls
    guidesOn: true,
    tnumOn: true,
    paltOn: true,
    fontRole: "display"
  };

  const { ensureAudioContext, playTone, playMicroPerc, dispose: disposeAudio } =
    createSpecSynth(() => state.audioEnabled);

  function resetDefaultNotes() {
    state.notes = new Set(DEFAULT_NOTES);
    updateNotesTelemetry();
  }
  resetDefaultNotes();

  /* =======================================================================
     03. UTILITY: CLIPBOARD COPY
     ======================================================================= */
  function copyTextSafely(text: string) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      if (ok) return true;
    } catch {
      // Fallback below
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        void navigator.clipboard.writeText(text).catch(() => {});
        return true;
      }
    } catch {
      return false;
    }
    return false;
  }

  function pad(num: number, size: number) {
    return String(Math.floor(num)).padStart(size, "0");
  }

  /* =======================================================================
     05. TOP BAR CONTROLS: X-RAY, AUDIO, LANGUAGE, CLOCK, PHASE OBSERVER
     ======================================================================= */
  const btnXray = element("btnXray");
  const xrayOverlay = element("xrayOverlay");
  const btnAudio = element("btnAudio");
  const phaseIndicator = element("phaseIndicator");
  const liveClock = element("liveClock");
  const jitterClock = element("jitterClock");

  btnXray.addEventListener("click", () => {
    state.xrayEnabled = !state.xrayEnabled;
    btnXray.classList.toggle("is-active", state.xrayEnabled);
    btnXray.setAttribute("aria-pressed", String(state.xrayEnabled));
    xrayOverlay.classList.toggle("is-active", state.xrayEnabled);
  });

  btnAudio.addEventListener("click", () => {
    if (!state.audioEnabled) {
      const ok = ensureAudioContext();
      if (ok) {
        state.audioEnabled = true;
        btnAudio.textContent = "[AUDIO: ON]";
        btnAudio.classList.add("is-active");
        btnAudio.setAttribute("aria-pressed", "true");
        playTone(523.25, 0.14, 0.16);
      }
    } else {
      state.audioEnabled = false;
      btnAudio.textContent = "[AUDIO: OFF]";
      btnAudio.classList.remove("is-active");
      btnAudio.setAttribute("aria-pressed", "false");
    }
  });

  // Language Switcher
  function applyLanguage(lang: LangCode) {
    state.lang = lang;
    const dict = I18N[lang];

    all(".lang-btn").forEach((btn) => {
      const code = (btn.getAttribute("data-lang") ?? "");
      const active = code === lang;
      btn.classList.toggle("is-active", active);
      btn.textContent = active ? `[${code.toUpperCase()}]` : code.toUpperCase();
    });

    all("[data-i18n]").forEach((el) => {
      const label = translatedText(dict, el.dataset.i18n ?? "");
      if (label !== undefined) el.textContent = label;
    });

    // Update phase indicator
    phaseIndicator.textContent = dict.phases[state.currentPhase];
    // Re-render archive rows in chosen language
    renderArchiveRows();
  }

  all(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      useTelemetryStore.getState().setLang(btn.dataset.lang as LangCode);
    });
  });

  // Scroll-linked Phase Indicator
  const phaseSections = [
    element("phase-signal"),
    element("phase-axioms"),
    element("phase-lab"),
    element("phase-archive")
  ];

  function updateScrollPhase() {
    const y = window.scrollY || window.pageYOffset || 0;
    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    state.scrollY = y;
    state.scrollPct = Math.min(1, Math.max(0, y / docH));

    // Update telemetry scroll readout & SVG ArcGauge scroll ring
    element("telScroll").textContent = `${pad(y, 5)} PX`;
    const pctNum = Math.round(state.scrollPct * 100);
    element("arcScrollPct").textContent = `${pad(pctNum, 2)}%`;

    const arcScroll = element<SVGElement>("arcScroll");
    const circumference = 376.99;
    arcScroll.style.strokeDashoffset = (circumference * (1 - state.scrollPct)).toFixed(2);

    // Determine active section
    let activeKey: Phase = "p1";
    const triggerLine = 140;
    for (const sec of phaseSections) {
      if (!sec) continue;
      const rect = sec.getBoundingClientRect();
      if (rect.top <= triggerLine) {
        activeKey = sec.dataset.phaseKey as Phase;
      }
    }
    if (activeKey !== state.currentPhase) {
      state.currentPhase = activeKey;
      phaseIndicator.textContent = I18N[state.lang].phases[activeKey];
      phaseIndicator.classList.remove("phase-step-flash");
      void phaseIndicator.offsetWidth;
      phaseIndicator.classList.add("phase-step-flash");
    }
  }

  listenWindow("scroll", updateScrollPhase, { passive: true });

  // Viewport & Cursor Telemetry
  function updateViewportTelemetry() {
    element("telViewport").textContent =
      `${pad(window.innerWidth, 4)}×${pad(window.innerHeight, 4)}`;
  }
  listenWindow("resize", updateViewportTelemetry);
  updateViewportTelemetry();

  let lastMouseX = 0;
  let lastMouseY = 0;
  listenWindow("mousemove", (e) => {
    const dx = e.clientX - lastMouseX;
    const dy = e.clientY - lastMouseY;
    const speed = Math.min(40, Math.hypot(dx, dy));
    state.cursorVel = Math.max(state.cursorVel, speed);
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    state.cursorX = e.clientX;
    state.cursorY = e.clientY;
    element("telCursor").textContent =
      `X:${pad(e.clientX, 4)} Y:${pad(e.clientY, 4)}`;
  }, { passive: true });

  function updateNotesTelemetry() {
    element("telNotes").textContent = `${pad(state.notes.size, 3)} ACTIVE`;
  }

  /* =======================================================================
     06. INTERACTIVE MIDI SIGNAL NOTATION CANVAS (HERO STAGE)
     ======================================================================= */
  const midiWrap = element("midiWrap");
  const midiCanvas = element<HTMLCanvasElement>("midiCanvas");
  const midiCtx = midiCanvas.getContext("2d");
  const hoverPitchReadout = element("hoverPitchReadout");
  const activeChordReadout = element("activeChordReadout");
  const beatStepReadout = element("beatStepReadout");
  const chordCells = all(".chord-cell");

  let midiW = 0;
  let midiH = 0;

  function resizeMidiCanvas() {
    try {
      const rect = midiWrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      midiW = Math.max(240, rect.width);
      midiH = Math.max(160, rect.height);
      midiCanvas.width = Math.round(midiW * dpr);
      midiCanvas.height = Math.round(midiH * dpr);
      midiCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    } catch {
      // Safe fallback
    }
  }

  const MIDI_PAD_LEFT = 32;
  const MIDI_PAD_RIGHT = 8;
  const MIDI_PAD_TOP = 14;
  const MIDI_PAD_BOTTOM = 16;

  function getMidiCellFromCoords(clientX: number, clientY: number) {
    const rect = midiCanvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const plotW = midiW - MIDI_PAD_LEFT - MIDI_PAD_RIGHT;
    const plotH = midiH - MIDI_PAD_TOP - MIDI_PAD_BOTTOM;
    if (x < MIDI_PAD_LEFT || x > midiW - MIDI_PAD_RIGHT || y < MIDI_PAD_TOP || y > midiH - MIDI_PAD_BOTTOM) {
      return null;
    }
    const step = Math.min(state.steps - 1, Math.max(0, Math.floor(((x - MIDI_PAD_LEFT) / plotW) * state.steps)));
    const row = Math.min(state.rows - 1, Math.max(0, Math.floor(((y - MIDI_PAD_TOP) / plotH) * state.rows)));
    return { row, step };
  }

  midiCanvas.addEventListener("mousemove", (e) => {
    const cell = getMidiCellFromCoords(e.clientX, e.clientY);
    state.hoverCell = cell;
    if (cell) {
      hoverPitchReadout.textContent = `STEP ${pad(cell.step + 1, 2)} / ${PITCH_NAMES[cell.row]}`;
    } else {
      hoverPitchReadout.textContent = "STEP -- / --";
    }
  });

  midiCanvas.addEventListener("mouseleave", () => {
    state.hoverCell = null;
    hoverPitchReadout.textContent = "STEP -- / --";
  });

  midiCanvas.addEventListener("click", (e) => {
    const cell = getMidiCellFromCoords(e.clientX, e.clientY);
    if (!cell) return;
    const key = `${cell.row},${cell.step}`;
    if (state.notes.has(key)) {
      state.notes.delete(key);
    } else {
      state.notes.add(key);
      if (state.audioEnabled) {
        playTone(PITCH_FREQS[cell.row], 0.24, 0.24);
      }
      state.beatEnergy.note = 1;
    }
    updateNotesTelemetry();
  });

  element("btnResetNotes").addEventListener("click", resetDefaultNotes);
  element("btnClearNotes").addEventListener("click", () => {
    state.notes.clear();
    updateNotesTelemetry();
  });

  // BPM Step Controls (60–200 BPM)
  const bpmValueEl = element("bpmValue");
  all(".bpm-step").forEach((btn) => {
    btn.addEventListener("click", () => {
      const delta = parseInt((btn.getAttribute("data-delta") ?? ""), 10);
      state.bpm = Math.min(200, Math.max(60, state.bpm + delta));
      bpmValueEl.textContent = String(state.bpm);
    });
  });

  function drawMidiStage() {
    if (!midiCtx || !midiW || !midiH) return;
    midiCtx.clearRect(0, 0, midiW, midiH);

    const plotW = midiW - MIDI_PAD_LEFT - MIDI_PAD_RIGHT;
    const plotH = midiH - MIDI_PAD_TOP - MIDI_PAD_BOTTOM;
    const stepW = plotW / state.steps;
    const rowH = plotH / state.rows;

    // Horizontal staff hairlines + pitch labels
    midiCtx.font = '10px "Geist Mono", monospace';
    midiCtx.textBaseline = "middle";
    for (let r = 0; r < state.rows; r++) {
      const cy = Math.round(MIDI_PAD_TOP + (r + 0.5) * rowH) + 0.5;

      midiCtx.beginPath();
      midiCtx.moveTo(MIDI_PAD_LEFT, cy);
      midiCtx.lineTo(midiW - MIDI_PAD_RIGHT, cy);
      midiCtx.strokeStyle = r % 3 === 0 ? "#D4D4D0" : "#E6E6E2";
      midiCtx.lineWidth = 1;
      midiCtx.stroke();

      if (r % 2 === 0) {
        midiCtx.fillStyle = "#9E9E9A";
        midiCtx.fillText(PITCH_NAMES[r], 2, cy);
      }
    }

    // Vertical beat & bar hairline ticks
    for (let s = 0; s <= state.steps; s++) {
      const x = Math.round(MIDI_PAD_LEFT + s * stepW) + 0.5;
      const isBar = s % 8 === 0;
      const isBeat = s % 2 === 0;
      if (!isBeat) continue;

      midiCtx.beginPath();
      midiCtx.moveTo(x, isBar ? MIDI_PAD_TOP - 4 : MIDI_PAD_TOP);
      midiCtx.lineTo(x, isBar ? midiH - MIDI_PAD_BOTTOM + 4 : midiH - MIDI_PAD_BOTTOM);
      midiCtx.strokeStyle = isBar ? "#C8C8C4" : "#EAEAE6";
      midiCtx.lineWidth = 1;
      midiCtx.stroke();
    }

    // Hover crosshair cell guide
    if (state.hoverCell) {
      const hx = MIDI_PAD_LEFT + state.hoverCell.step * stepW;
      const hy = MIDI_PAD_TOP + state.hoverCell.row * rowH;
      midiCtx.fillStyle = "rgba(30, 136, 229, 0.09)";
      midiCtx.fillRect(hx, hy, stepW, rowH);
      midiCtx.strokeStyle = "rgba(30, 136, 229, 0.45)";
      midiCtx.lineWidth = 1;
      midiCtx.strokeRect(Math.round(hx) + 0.5, Math.round(hy) + 0.5, Math.max(2, Math.round(stepW) - 1), Math.max(2, Math.round(rowH) - 1));
    }

    // Draw MIDI Note Bars (Gray idle, Signal Blue when intersected by playhead)
    const playStep = state.playheadPos;
    const barHeight = Math.max(4, Math.min(7, rowH * 0.42));

    state.notes.forEach((key) => {
      const [rStr, sStr] = key.split(",");
      const r = parseInt(rStr, 10);
      const s = parseInt(sStr, 10);
      const noteSpan = 1.85; // crisp horizontal rectangular note bar
      const nx = MIDI_PAD_LEFT + s * stepW + 1;
      const nw = Math.max(6, stepW * noteSpan - 2);
      const ny = MIDI_PAD_TOP + (r + 0.5) * rowH - barHeight / 2;

      // Check playhead intersection (with wrap-around support)
      const active =
        (playStep >= s && playStep < s + noteSpan) ||
        (s + noteSpan > state.steps && playStep < (s + noteSpan) % state.steps);

      if (active) {
        // Subtle active pitch guide hairline
        const cy = Math.round(MIDI_PAD_TOP + (r + 0.5) * rowH) + 0.5;
        midiCtx.beginPath();
        midiCtx.moveTo(MIDI_PAD_LEFT, cy);
        midiCtx.lineTo(midiW - MIDI_PAD_RIGHT, cy);
        midiCtx.strokeStyle = "rgba(30, 136, 229, 0.25)";
        midiCtx.lineWidth = 1;
        midiCtx.stroke();
      }

      midiCtx.fillStyle = active ? "#1E88E5" : "#B8B8B3";
      midiCtx.fillRect(Math.round(nx), Math.round(ny), Math.round(nw), Math.round(barHeight));
    });

    // Draw sweeping 1px Signal Blue Playhead
    const px = Math.round(MIDI_PAD_LEFT + (playStep / state.steps) * plotW) + 0.5;
    midiCtx.beginPath();
    midiCtx.moveTo(px, MIDI_PAD_TOP - 6);
    midiCtx.lineTo(px, midiH - MIDI_PAD_BOTTOM + 6);
    midiCtx.strokeStyle = "#1E88E5";
    midiCtx.lineWidth = 1;
    midiCtx.stroke();

    // Top playhead 4px square cap
    midiCtx.fillStyle = "#1E88E5";
    midiCtx.fillRect(Math.round(px - 2), MIDI_PAD_TOP - 8, 4, 4);
  }

  /* =======================================================================
     07. LIVE OSCILLOSCOPE STRIP (SECTION 05)
     ======================================================================= */
  const oscCanvas = element<HTMLCanvasElement>("oscCanvas");
  const oscCtx = oscCanvas.getContext("2d");
  const oscAmpReadout = element("oscAmpReadout");
  let oscW = 0;
  let oscH = 48;
  let oscPhase = 0;

  function resizeOscCanvas() {
    try {
      const rect = oscCanvas.parentElement!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      oscW = Math.max(240, rect.width);
      oscH = rect.height || 48;
      oscCanvas.width = Math.round(oscW * dpr);
      oscCanvas.height = Math.round(oscH * dpr);
      oscCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    } catch {
      // Ignore resize failure
    }
  }

  function drawOscilloscope(dt: number) {
    if (!oscCtx || !oscW) return;
    oscCtx.clearRect(0, 0, oscW, oscH);

    // Center zero-axis hairline
    const midY = Math.round(oscH / 2) + 0.5;
    oscCtx.beginPath();
    oscCtx.moveTo(0, midY);
    oscCtx.lineTo(oscW, midY);
    oscCtx.strokeStyle = "#E4E4E0";
    oscCtx.lineWidth = 1;
    oscCtx.stroke();

    // Compute amplitude from mouse velocity + beat/note energy
    const beatBoost = state.beatEnergy.kick * 5 + state.beatEnergy.note * 7;
    const velBoost = Math.min(10, state.cursorVel * 0.35);
    const amp = state.reducedMotion ? 2 : Math.min(16, 2.2 + beatBoost + velBoost);
    oscAmpReadout.textContent = `AMP ${(amp / 16).toFixed(2)}`;

    oscPhase += dt * (state.bpm / 28);

    oscCtx.beginPath();
    const samples = Math.min(260, Math.floor(oscW / 3));
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const x = t * oscW;
      // Smooth window taper at left & right edges
      const env = Math.sin(t * Math.PI);
      const y =
        midY +
        Math.sin(t * Math.PI * 10 + oscPhase) * amp * env * 0.72 +
        Math.sin(t * Math.PI * 23 - oscPhase * 1.4) * amp * env * 0.28;
      if (i === 0) oscCtx.moveTo(x, y);
      else oscCtx.lineTo(x, y);
    }
    oscCtx.strokeStyle = state.beatEnergy.note > 0.45 ? "#1E88E5" : "#222222";
    oscCtx.lineWidth = 1;
    oscCtx.stroke();
  }

  /* =======================================================================
     08. MAIN 60FPS PRECISION ANIMATION LOOP
     ======================================================================= */
  const meterKick = element("meterKick");
  const meterSnare = element("meterSnare");
  const meterHihat = element("meterHihat");
  const valKick = element("valKick");
  const valSnare = element("valSnare");
  const valHihat = element("valHihat");
  const arcBeat = element<SVGElement>("arcBeat");

  let prevTime = performance.now();

  function tickLoop(now: number) {
    const dt = Math.min(0.08, (now - prevTime) / 1000);
    prevTime = now;

    // 1. Live System Clock & Jitter Monitor Clock
    const d = new Date();
    const hh = pad(d.getHours(), 2);
    const mm = pad(d.getMinutes(), 2);
    const ss = pad(d.getSeconds(), 2);
    const ms1 = Math.floor(d.getMilliseconds() / 100);
    const ms3 = pad(d.getMilliseconds(), 3);
    liveClock.textContent = `${hh}:${mm}:${ss}.${ms1}`;
    jitterClock.textContent = `${hh}:${mm}:${ss}.${ms3}`;

    // 2. Advance MIDI Playhead synced to BPM (2 eighth-note steps per beat)
    if (!state.reducedMotion) {
      const stepsPerSecond = (state.bpm / 60) * 2;
      state.playheadPos = (state.playheadPos + dt * stepsPerSecond) % state.steps;
    }

    const currentStep = Math.floor(state.playheadPos);
    if (currentStep !== state.lastStepIndex) {
      state.lastStepIndex = currentStep;
      const barIdx = Math.floor(currentStep / 8);

      // Update bar/step readout & chord progression
      beatStepReadout.textContent = `BAR ${pad(barIdx + 1, 2)} · ${pad(currentStep + 1, 2)}/32`;
      activeChordReadout.textContent = CHORD_NAMES[barIdx];
      chordCells.forEach((el, i) => {
        el.style.color = i === barIdx ? "#1E88E5" : "#9E9E9A";
        el.style.fontWeight = i === barIdx ? "500" : "400";
      });

      // Trigger beat percussion pulses
      if (currentStep % 4 === 0) {
        state.beatEnergy.kick = 1;
        playMicroPerc("kick");
      }
      if (currentStep % 8 === 4) {
        state.beatEnergy.snare = 0.92;
        playMicroPerc("snare");
      }
      if (currentStep % 2 === 1 || currentStep % 8 === 6) {
        state.beatEnergy.hihat = 0.78;
        playMicroPerc("hihat");
      }

      // Trigger active notes at this step
      for (let r = 0; r < state.rows; r++) {
        if (state.notes.has(`${r},${currentStep}`)) {
          state.beatEnergy.note = 1;
          playTone(PITCH_FREQS[r], 0.32, 0.22);
        }
      }
    }

    // 3. Smooth energy decay for meters & oscilloscope
    const decay = Math.exp(-dt * 9.5);
    state.beatEnergy.kick *= decay;
    state.beatEnergy.snare *= decay;
    state.beatEnergy.hihat *= Math.exp(-dt * 14);
    state.beatEnergy.note *= Math.exp(-dt * 7);
    state.cursorVel *= Math.exp(-dt * 6);

    // Update 3 horizontal signal meters
    const kPct = Math.round(10 + state.beatEnergy.kick * 86);
    const sPct = Math.round(6 + state.beatEnergy.snare * 84);
    const hPct = Math.round(12 + state.beatEnergy.hihat * 76);
    meterKick.style.width = `${kPct}%`;
    meterSnare.style.width = `${sPct}%`;
    meterHihat.style.width = `${hPct}%`;

    valKick.textContent = `${Math.round(-36 + (kPct / 100) * 34)}dB`;
    valSnare.textContent = `${Math.round(-38 + (sPct / 100) * 35)}dB`;
    valHihat.textContent = `${Math.round(-34 + (hPct / 100) * 30)}dB`;

    // Update inner beat-phase SVG arc
    const beatFrac = (state.playheadPos % 8) / 8;
    const innerCirc = 289.03;
    arcBeat.style.strokeDashoffset = (innerCirc * (1 - beatFrac)).toFixed(2);

    // 4. Draw Canvases
    drawMidiStage();
    drawOscilloscope(dt);

    animate(tickLoop);
  }

  /* =======================================================================
     09. SECTION 03 LAB: TYPOGRAPHY TESTER, PALETTE SWATCHES, MOTION PULSE
     ======================================================================= */
  const typeInput = element<HTMLInputElement>("typeInput");
  const specimenWrap = element("specimenWrap");
  const specimenText = element("specimenText");
  const opticalGuides = element("opticalGuides");
  const toggleGuides = element("toggleGuides");
  const toggleTnum = element("toggleTnum");
  const togglePalt = element("togglePalt");
  const jitterStatus = element("jitterStatus");
  const paltSample = element("paltSample");

  const PRESET_TEXTS = {
    mix: "50秒碧落飛行 — 여백과 1px 그리드의 계측 0123456789",
    telemetry: "BPM 162 // 01:42:08.409 — PHASE 03 [37.5665°N]",
    spec: "SPEC.00 / EDITORIAL TECHNICAL MINIMALISM / 12-COL"
  };

  // Wrap CJK Japanese kana/kanji sequences with <span lang="ja"> cleanly for authentic palt verification
  function renderSpecimen() {
    const raw = typeInput.value || " ";
    specimenText.textContent = "";

    // Segment Japanese/Kanji runs vs other characters safely without innerHTML injection
    const jaRegex = /([\u3000-\u303F\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]+)/g;
    const parts = raw.split(jaRegex);
    parts.forEach((part) => {
      if (!part) return;
      if (jaRegex.test(part)) {
        const span = document.createElement("span");
        span.setAttribute("lang", "ja");
        span.textContent = part;
        span.style.fontFeatureSettings = state.paltOn ? '"palt" 1' : '"palt" 0';
        specimenText.appendChild(span);
      } else {
        specimenText.appendChild(document.createTextNode(part));
      }
      jaRegex.lastIndex = 0;
    });

    // Apply font role
    if (state.fontRole === "display") {
      specimenWrap.style.fontFamily = "var(--font-sans)";
      specimenWrap.style.fontWeight = "300";
      specimenWrap.style.letterSpacing = "0.04em";
      specimenWrap.style.textTransform = "none";
    } else if (state.fontRole === "mono") {
      specimenWrap.style.fontFamily = "var(--font-mono)";
      specimenWrap.style.fontWeight = "400";
      specimenWrap.style.letterSpacing = "-0.02em";
      specimenWrap.style.textTransform = "none";
    } else {
      specimenWrap.style.fontFamily = "var(--font-spec)";
      specimenWrap.style.fontWeight = "500";
      specimenWrap.style.letterSpacing = "0.12em";
      specimenWrap.style.textTransform = "uppercase";
    }

    // Apply Tabular Nums state to specimen & live jitter monitor
    const tnumCss = state.tnumOn ? '"tnum" 1, "zero" 1' : '"tnum" 0, "pnum" 1';
    specimenWrap.style.fontVariantNumeric = state.tnumOn ? "tabular-nums slashed-zero" : "proportional-nums";
    specimenWrap.style.fontFeatureSettings = tnumCss;

    jitterClock.style.fontVariantNumeric = state.tnumOn ? "tabular-nums" : "proportional-nums";
    jitterClock.style.fontFeatureSettings = state.tnumOn ? '"tnum" 1' : '"tnum" 0, "pnum" 1';
    jitterStatus.textContent = state.tnumOn ? "TNUM=1 · STABLE" : "TNUM=0 · PROPORTIONAL";
    jitterStatus.style.color = state.tnumOn ? "#1E88E5" : "#9E9E9A";

    // Apply PALT to dedicated Japanese sample
    paltSample.style.fontFeatureSettings = state.paltOn ? '"palt" 1' : '"palt" 0';
  }

  typeInput.addEventListener("input", renderSpecimen);

  all(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      all(".preset-btn").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const key = (btn.getAttribute("data-preset") ?? "");
      typeInput.value = PRESET_TEXTS[key as keyof typeof PRESET_TEXTS];
      renderSpecimen();
    });
  });

  toggleGuides.addEventListener("click", () => {
    state.guidesOn = !state.guidesOn;
    toggleGuides.textContent = `[GUIDES: ${state.guidesOn ? "ON" : "OFF"}]`;
    toggleGuides.classList.toggle("is-active", state.guidesOn);
    toggleGuides.setAttribute("aria-pressed", String(state.guidesOn));
    opticalGuides.classList.toggle("is-visible", state.guidesOn);
  });

  toggleTnum.addEventListener("click", () => {
    state.tnumOn = !state.tnumOn;
    toggleTnum.textContent = `[TABULAR-NUMS: ${state.tnumOn ? "ON" : "OFF"}]`;
    toggleTnum.classList.toggle("is-active", state.tnumOn);
    toggleTnum.setAttribute("aria-pressed", String(state.tnumOn));
    renderSpecimen();
  });

  togglePalt.addEventListener("click", () => {
    state.paltOn = !state.paltOn;
    togglePalt.textContent = `[JA PALT: ${state.paltOn ? "ON" : "OFF"}]`;
    togglePalt.classList.toggle("is-active", state.paltOn);
    togglePalt.setAttribute("aria-pressed", String(state.paltOn));
    renderSpecimen();
  });

  all(".role-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const role = (btn.getAttribute("data-role") ?? "");
      state.fontRole = role;
      all(".role-btn").forEach((b) => {
        const r = (b.getAttribute("data-role") ?? "");
        const active = r === role;
        b.classList.toggle("is-active", active);
        const rawLabel =
          r === "display" ? "DISPLAY 300" : r === "mono" ? "MONO TELEMETRY" : "CONDENSED SPEC";
        b.textContent = active ? `[${rawLabel}]` : rawLabel;
      });
      renderSpecimen();
    });
  });

  renderSpecimen();

  // Render Design Token Swatches (Click to Copy)
  const swatchList = element("swatchList");
  PALETTE_TOKENS.forEach((tok) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "swatch-row";
    btn.setAttribute("title", `Copy ${tok.name}: ${tok.hex}`);

    const chip = document.createElement("span");
    chip.className = "swatch-chip";
    chip.style.backgroundColor = tok.hex;

    const nameWrap = document.createElement("span");
    nameWrap.className = "telemetry text-[11px] text-[#222222] truncate";
    nameWrap.textContent = tok.name;

    const hexEl = document.createElement("span");
    hexEl.className = "telemetry text-[11px] text-[#6E6E6B]";
    hexEl.textContent = tok.hex;

    btn.appendChild(chip);
    btn.appendChild(nameWrap);
    btn.appendChild(hexEl);

    let copyTimer: number | undefined;
    btn.addEventListener("click", () => {
      copyTextSafely(`${tok.name}: ${tok.hex};`);
      hexEl.textContent = "[COPIED]";
      hexEl.style.color = "#1E88E5";
      if (copyTimer) cancelTimer(copyTimer);
      copyTimer = later(() => {
        hexEl.textContent = tok.hex;
        hexEl.style.color = "#6E6E6B";
      }, 1100);
    });

    swatchList.appendChild(btn);
  });

  // Motion Grammar Comparator Trigger
  const btnTriggerPulse = element("btnTriggerPulse");
  const dotPrecision = element("dotPrecision");
  const dotStep = element("dotStep");
  const dotBounce = element("dotBounce");

  function triggerMotionPulse() {
    dotPrecision.classList.remove("anim-precision");
    dotStep.classList.remove("anim-step");
    dotBounce.classList.remove("anim-bounce");
    // Force reflow for synchronized launch
    void dotPrecision.offsetWidth;
    dotPrecision.classList.add("anim-precision");
    dotStep.classList.add("anim-step");
    dotBounce.classList.add("anim-bounce");
    if (state.audioEnabled) {
      playTone(659.25, 0.12, 0.14);
    }
  }

  btnTriggerPulse.addEventListener("click", triggerMotionPulse);

  /* =======================================================================
     10. SECTION 04: SPEC SHEET ARCHIVE TABLE, FILTER & INLINE DRAWER
     ======================================================================= */
  const archiveRowsEl = element("archiveRows");
  const archiveCountEl = element("archiveCount");

  function renderArchiveRows() {
    const filtered =
      state.activeFilter === "ALL"
        ? ARCHIVE_ENTRIES
        : ARCHIVE_ENTRIES.filter((e) => e.category === state.activeFilter);

    archiveCountEl.textContent = `${pad(filtered.length, 2)} / ${pad(ARCHIVE_ENTRIES.length, 2)}`;
    archiveRowsEl.textContent = "";

    const dict = I18N[state.lang].archive;

    filtered.forEach((item) => {
      const isOpen = state.expandedRowId === item.id;
      const wrapper = document.createElement("div");
      wrapper.className = "bg-[#F4F4F2]";

      // Row button
      const rowBtn = document.createElement("button");
      rowBtn.type = "button";
      rowBtn.className = "archive-row-btn";
      rowBtn.setAttribute("aria-expanded", String(isOpen));

      // Col 1: ID + 4px active square dot
      const colId = document.createElement("span");
      colId.className = "flex items-center gap-2 telemetry text-[12px] text-[#6E6E6B]";
      const dot = document.createElement("span");
      dot.className = "row-active-dot";
      const idTxt = document.createElement("span");
      idTxt.textContent = item.id;
      colId.appendChild(dot);
      colId.appendChild(idTxt);

      // Col 2: Localized Title
      const colTitle = document.createElement("span");
      colTitle.className = "text-[13.5px] text-[#222222] font-normal pr-2";
      colTitle.textContent = item.title[state.lang];

      // Col 3: Category
      const colCat = document.createElement("span");
      colCat.className = "archive-col-cat spec-label text-[11.5px] text-[#6E6E6B]";
      colCat.textContent = item.category;

      // Col 4: Metric / Spec
      const colMetric = document.createElement("span");
      colMetric.className = "archive-col-metric telemetry text-[11.5px] text-[#6E6E6B]";
      colMetric.textContent = item.metric;

      // Col 5: 7-Segment Signal Level Meter
      const colLevel = document.createElement("span");
      colLevel.className = "archive-col-level flex items-center justify-end gap-2";
      const meter = document.createElement("span");
      meter.className = "level-meter";
      meter.setAttribute("aria-label", `Signal level ${item.level} of 7`);
      for (let seg = 1; seg <= 7; seg++) {
        const bar = document.createElement("span");
        bar.className = "level-seg" + (seg <= item.level ? " is-filled" : "");
        meter.appendChild(bar);
      }
      const expandMark = document.createElement("span");
      expandMark.className = "telemetry text-[11px] text-[#9E9E9A] w-3 text-right";
      expandMark.textContent = isOpen ? "−" : "+";
      colLevel.appendChild(meter);
      colLevel.appendChild(expandMark);

      rowBtn.appendChild(colId);
      rowBtn.appendChild(colTitle);
      rowBtn.appendChild(colCat);
      rowBtn.appendChild(colMetric);
      rowBtn.appendChild(colLevel);

      // Inline Spec Drawer
      const drawer = document.createElement("div");
      drawer.className = "archive-drawer" + (isOpen ? " is-open" : "");

      // Left drawer column: Rationale
      const leftCol = document.createElement("div");
      const ratLabel = document.createElement("div");
      ratLabel.className = "spec-label text-[10px] mb-2";
      ratLabel.textContent = `${item.id} // ${dict.rationaleLabel}`;
      const ratBody = document.createElement("p");
      ratBody.className = "text-[13px] text-[#222222] leading-relaxed m-0";
      ratBody.textContent = item.rationale[state.lang];
      leftCol.appendChild(ratLabel);
      leftCol.appendChild(ratBody);

      // Right drawer column: Exact CSS Snippet + Copy Button
      const rightCol = document.createElement("div");
      const snipHead = document.createElement("div");
      snipHead.className = "flex items-center justify-between mb-1.5";
      const snipLabel = document.createElement("span");
      snipLabel.className = "spec-label text-[10px]";
      snipLabel.textContent = dict.snippetLabel;

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "inst-btn text-[10px]";
      copyBtn.textContent = dict.copyCss;
      copyBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        copyTextSafely(item.css);
        copyBtn.textContent = dict.copied;
        copyBtn.classList.add("is-active");
        later(() => {
          copyBtn.textContent = dict.copyCss;
          copyBtn.classList.remove("is-active");
        }, 1100);
      });

      snipHead.appendChild(snipLabel);
      snipHead.appendChild(copyBtn);

      const pre = document.createElement("pre");
      pre.className = "code-spec-block";
      pre.textContent = item.css;

      rightCol.appendChild(snipHead);
      rightCol.appendChild(pre);

      drawer.appendChild(leftCol);
      drawer.appendChild(rightCol);

      rowBtn.addEventListener("click", () => {
        state.expandedRowId = state.expandedRowId === item.id ? null : item.id;
        renderArchiveRows();
      });

      wrapper.appendChild(rowBtn);
      wrapper.appendChild(drawer);
      archiveRowsEl.appendChild(wrapper);
    });
  }

  // Filter Strip Buttons
  all(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = (btn.getAttribute("data-cat") ?? "");
      state.activeFilter = cat;
      all(".filter-btn").forEach((b) => {
        const c = (b.getAttribute("data-cat") ?? "");
        const active = c === cat;
        b.classList.toggle("is-active", active);
        b.textContent = active ? `[ ${c} ]` : c;
      });
      renderArchiveRows();
    });
  });

  if (state.lang === "ko") renderArchiveRows();
  else applyLanguage(state.lang);

  function handleAllResizes() {
    resizeMidiCanvas();
    resizeOscCanvas();
    updateViewportTelemetry();
    updateScrollPhase();
  }

  listenWindow("resize", handleAllResizes);
  let resizeObserver: ResizeObserver | undefined;
  if (window.ResizeObserver) {
    try {
      resizeObserver = new ResizeObserver(handleAllResizes);
      resizeObserver.observe(midiWrap);
    } catch {
      // Fallback to window resize
    }
  }

  handleAllResizes();
  updateNotesTelemetry();
  animate(tickLoop);

  const phaseId = window.location.hash.slice(1);
  if (phaseSections.some((phase) => phase.id === phaseId)) root.querySelector(`#${phaseId}`)?.scrollIntoView();
  const unsubscribe = useTelemetryStore.subscribe((next, previous) => {
    if (next.lang !== previous.lang) applyLanguage(next.lang);
  });
  return () => {
    unsubscribe();
    runtime.dispose();
    resizeObserver?.disconnect();
    disposeAudio();
  };
}
