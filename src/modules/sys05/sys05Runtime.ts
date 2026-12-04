import { createInstrumentRuntime } from "../../engines/prototypeRuntime";
import { bindSys05StaticCopy, readSys05Locale, saveSys05Locale, translateSys05 } from "./sys05Copy";
import { useTelemetryStore } from "../../stores/useTelemetryStore";
import {
  ARCH_NODES, GEO_BOUNDS, GEO_CABLES, GEO_CONTOURS, GEO_H, GEO_W,
  GEO_WAYPOINTS, I18N, OWNER, PROJECTS, RESEARCH_REFS, SVG_NS, SYNTH_PITCHES,
  SYNTH_PRESETS, THEMES, TIMELINE_ITEMS,
} from "./sys05Data";
import { useLabSignal } from "./sys05LabSignal";
import { hashForWorkspace, WORKSPACES, workspaceFromHash, workspaceLabel, workspaceNumber, type Sys05View, type Sys05Workspace } from "./sys05Navigation";

interface Sys05Elements {
  archBusSvg: SVGSVGElement;
  cEmail: HTMLInputElement;
  cMailtoBtn: HTMLAnchorElement;
  cMsg: HTMLTextAreaElement;
  cName: HTMLInputElement;
  cmdInput: HTMLInputElement;
  covCodeIn: HTMLInputElement;
  covDensIn: HTMLInputElement;
  covStampIn: HTMLInputElement;
  covSubIn: HTMLInputElement;
  covTitleIn: HTMLInputElement;
  elevScrubG: SVGGElement;
  geoElevSvg: SVGSVGElement;
  geoMainSvg: SVGSVGElement;
  heroMidiSvg: SVGSVGElement;
  heroWaveCanvas: HTMLCanvasElement;
  idxSearchInput: HTMLInputElement;
  idxSortSelect: HTMLSelectElement;
  labBpmSlider: HTMLInputElement;
  labDlySlider: HTMLInputElement;
  labLpfSlider: HTMLInputElement;
  labPresetSelect: HTMLSelectElement;
  labScopeCanvas: HTMLCanvasElement;
  labWaveSelect: HTMLSelectElement;
  scrollArcSvg: SVGSVGElement;
  tlHistSvg: SVGSVGElement;
  tlScrubSlider: HTMLInputElement;
  tsSampleInput: HTMLTextAreaElement;
  tsTrk: HTMLInputElement;
  tsWt: HTMLInputElement;
  uiDrawSlider: HTMLInputElement;
  uiFaderIn: HTMLInputElement;
  uiRegexInput: HTMLInputElement;
  uiRotarySvg: SVGSVGElement;
  uiScrambleIn: HTMLInputElement;
}

type InstrumentElement<Id extends string> = Id extends keyof Sys05Elements ? Sys05Elements[Id] : HTMLElement;
type Language = keyof typeof I18N;
type GeoSample = { lat: number; lon: number; alt: number; km: number };
type GeoPoint = Pick<GeoSample, 'lat' | 'lon'>;
const GEO_PROFILE = { height: 148, left: 47, right: 17, top: 14, bottom: 25 };
type CommandItem = { g: string; l: string; search: string; fn: () => void };

export function startSys05(root: HTMLDivElement, setTransitActive: (active: boolean) => void) {
  const runtime = createInstrumentRuntime(root);
  const { animate, later, listenWindow } = runtime;
  const events = new AbortController();
  const downloads = new Set<string>();
  const localizeStaticCopy = bindSys05StaticCopy(root);

  /* =======================================================================
     3. UNIFIED APPLICATION STATE
     ======================================================================= */
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state = {
    theme: 'paper',
    ws: 'home' as Sys05View,
    lang: 'ko' as Language,
    gridOverlay: false,
    sfxOn: false,
    xhairOn: false,
    logOpen: false,
    logs: [] as string[],
    cmdOpen: false,
    cmdSelected: 0,
    cmdFiltered: [] as CommandItem[],
    cursorX: 0,
    cursorY: 0,
    mouseVel: 0,

    // 01 INDEX
    heroRunning: true,
    heroAudioSync: false,
    heroStep: 0,
    heroGrid: [
      [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0],
      [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1],
      [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,1],
      [1,0,0,1, 0,0,1,0, 0,1,0,0, 1,0,1,0]
    ],
    meterLevels: [0, 0, 0, 0],
    idxCat: 'ALL',
    idxQuery: '',
    idxSort: 'date_desc',
    idxExpanded: '001' as string | null,
    idxFocusIdx: 0,

    // 02 GEO_MAP
    geoZoom: 1,
    geoPanX: 0,
    geoPanY: 0,
    geoSelectedId: 'ICN',
    geoMeasureOn: false,
    geoMeasurePts: [{ lat: 37.5665, lon: 126.9780, label: 'ICN' }, { lat: 35.6762, lon: 139.6503, label: 'TYO' }],
    geoProfileSamples: [] as GeoSample[],
    geoLayers: { contours: true, graticule: true, cables: true, radar: true, labels: true },

    // 04 MATRIX
    archNodeId: 'CLIENT_UI',
    simWidth: 1440,

    // 05 LAB_SIG
    audioPlaying: false,
    audioStep: 0,
    audioBpm: 162,
    audioWave: 'triangle' as OscillatorType,
    audioLpf: 5800,
    audioDelay: 0.25,
    scopeMode: 'osc',
    audioPattern: SYNTH_PRESETS.flight.map(function (r) { return r.slice(); }),
    commsTopic: 'PROJECT',

    // 06 TIMELINE
    tlCat: 'ALL',
    tlScrubQ: 14,

    // 07 TYPE_SPEC
    tsPalt: true,
    tsTnum: true,
    tsZero: true,
    tsGrid: true,
    covAccent: true,

    // 08 RESEARCH
    resTab: 'jp',
    resNodeId: 'tha',
    swissCols: 12,
    swissGutter: 8,
    swissBase: 8,
    swissRatio: 1.25,
    etmMode: 'etm',

    // 09 UI_KIT
    knobVal: 64,
    faderVal: 72,
    tog2: true,
    tog3: 'AUTO',
    stepVal: 16,
    splitPct: 50,
    matrixStates: Array.from({ length: 32 }, function (_, i): string {
      return i % 7 === 0 ? 'SYNC' : (i % 5 === 0 ? 'ACTIVE' : 'IDLE');
    }),
    raceToggle: false
  };

  /* =======================================================================
     4. DEFENSIVE DOM, SVG, CLIPBOARD, TOAST & AUDIO UTILITIES
     ======================================================================= */
  function $<Id extends string>(id: Id): InstrumentElement<Id> | null {
    return root.querySelector<InstrumentElement<Id>>(`#${CSS.escape(id)}`);
  }

  function closestTarget(event: Event, selector: string) {
    return event.target instanceof Element ? event.target.closest(selector) : null;
  }

  function valueOf(event: Event) {
    const target = event.target;
    return target instanceof HTMLInputElement || target instanceof HTMLSelectElement ? target.value : '';
  }

  const t = (source: string) => translateSys05(state.lang, source);
  const localizedHtml = (source: string) => esc(t(source));

  function esc(str: unknown) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (m) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m] ?? m;
    });
  }

  /** Create an SVG element cleanly via createElementNS */
  function svgEl(tag: keyof SVGElementTagNameMap, attrs?: Record<string, string | number | null>, text?: string | number) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] !== undefined && attrs[k] !== null) el.setAttribute(k, String(attrs[k]));
      });
    }
    if (text !== undefined && text !== null) el.textContent = String(text);
    return el;
  }

  function clearNode(node: Node | null) {
    if (!node) return;
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  /** Safe iFrame-compatible clipboard copy using execCommand */
  function copyText(text: string, label?: string) {
    try {
      const ta = document.createElement('textarea');
      ta.value = String(text);
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      pushToast((label && t(label)) || (I18N[state.lang].copied + ' // ' + text), 'SIGNAL');
    } catch {
      pushToast(t('COPY FAILED'), 'WARN');
    }
  }

  function logEvent(msg: string) {
    const d = new Date();
    const ts = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0');
    state.logs.unshift('[' + ts + '] ' + msg);
    if (state.logs.length > 40) state.logs.pop();
    const list = $('eventLogList');
    if (list) {
      list.innerHTML = state.logs.map(function (l) { return '<div>' + esc(l) + '</div>'; }).join('');
    }
  }

  function pushToast(text: string, kind?: string | null) {
    logEvent((kind ? '[' + t(kind) + '] ' : '') + text);
    const stack = $('toastStack');
    if (!stack) return;
    const item = document.createElement('div');
    item.className = 'toast-item';
    const dotColor = kind === 'WARN' ? '#D9381E' : 'var(--signal-accent)';
    item.innerHTML =
      '<div class="flex items-center gap-2"><span class="signal-dot" style="background:' + dotColor + ';"></span><span class="telemetry text-[11px]">' + esc(text) + '</span></div>' +
      '<div class="toast-bar" style="background:' + dotColor + ';"></div>';
    stack.appendChild(item);
    while (stack.children.length > 3) stack.firstElementChild?.remove();
    later(function () { item.remove(); }, 2400);
  }

  /* Shared Safe Web Audio Engine (Lazy User-Gesture Init + Clamped Values) */
  let aCtx: AudioContext | null = null;
  let aGain: GainNode | null = null;
  let aLpf: BiquadFilterNode | null = null;
  let aDelay: DelayNode | null = null;
  let aFb: GainNode | null = null;
  let aAnalyser: AnalyserNode | null = null;

  function ensureAudio() {
    try {
      if (!aCtx) {
        const AC = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return null;
        aCtx = new AC();
        aGain = aCtx.createGain();
        aGain.gain.value = 0.34;
        aLpf = aCtx.createBiquadFilter();
        aLpf.type = 'lowpass';
        aLpf.frequency.value = Math.max(200, Math.min(18000, Number(state.audioLpf) || 5800));
        aLpf.Q.value = 1.2;
        aDelay = aCtx.createDelay(1.0);
        aDelay.delayTime.value = 0.22;
        aFb = aCtx.createGain();
        aFb.gain.value = Math.max(0.0001, Math.min(0.75, Number(state.audioDelay) || 0.25));
        aAnalyser = aCtx.createAnalyser();
        aAnalyser.fftSize = 512;

        aLpf.connect(aGain);
        aLpf.connect(aDelay);
        aDelay.connect(aFb);
        aFb.connect(aDelay);
        aDelay.connect(aGain);
        aGain.connect(aAnalyser);
        aAnalyser.connect(aCtx.destination);
      }
      if (aCtx.state === 'suspended') {
        aCtx.resume().catch(function () {});
      }
      return aCtx;
    } catch {
      return null;
    }
  }

  function playSynthVoice(freq: number, dur: number, waveType: OscillatorType, peakGain: number) {
    try {
      const ctx = ensureAudio();
      if (!ctx || !aLpf) return;
      const safeFreq = Number.isFinite(freq) ? Math.max(40, Math.min(8000, freq)) : 440;
      const safeDur = Number.isFinite(dur) ? Math.max(0.03, Math.min(1.5, dur)) : 0.2;
      const safeGain = Number.isFinite(peakGain) ? Math.max(0.001, Math.min(0.4, peakGain)) : 0.14;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = waveType || state.audioWave || 'triangle';
      osc.frequency.setValueAtTime(safeFreq, now);
      g.gain.setValueAtTime(safeGain, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + safeDur);
      osc.connect(g);
      g.connect(aLpf);
      osc.start(now);
      osc.stop(now + safeDur + 0.02);
    } catch { /* silent audio fallback */ }
  }

  function playFoley(type: string) {
    if (!state.sfxOn) return;
    try {
      const ctx = ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type === 'detent' ? 'triangle' : 'square';
      const startF = type === 'detent' ? 1420 : (type === 'switch' ? 920 : 1180);
      osc.frequency.setValueAtTime(startF, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.018);
      g.gain.setValueAtTime(0.03, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.024);
    } catch { /* ignore */ }
  }

  /* Kinetic Text Scramble & Scanline Wipe */
  const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_[]#';
  const scrambleTimers = new Map<HTMLElement, number>();

  function scrambleText(el: HTMLElement | null, target: string) {
    if (!el) return;
    if (reducedMotion) { el.textContent = target; return; }
    let frame = 0;
    const total = 14;
    const previous = scrambleTimers.get(el);
    if (previous !== undefined) window.clearInterval(previous);
    const timer = window.setInterval(function () {
      frame++;
      const revealed = Math.floor((frame / total) * target.length);
      let out = '';
      for (let i = 0; i < target.length; i++) {
        out += (i < revealed || target[i] === ' ') ? target[i] : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
      }
      el.textContent = out;
      if (frame >= total) {
        window.clearInterval(timer);
        scrambleTimers.delete(el);
        el.textContent = target;
      }
    }, 20);
    scrambleTimers.set(el, timer);
  }

  function triggerScanWipe() {
    if (reducedMotion) return;
    const w = $('scanWipeOverlay');
    if (!w) return;
    w.classList.remove('is-wiping');
    void w.offsetWidth;
    w.classList.add('is-wiping');
  }

  /* =======================================================================
     5. GLOBAL NAVIGATION, THEME, LANGUAGE & HUD SWITCHERS
     ======================================================================= */
  function setTheme(theme: string, silent = false) {
    state.theme = THEMES.indexOf(theme) >= 0 ? theme : 'paper';
    root.setAttribute('data-theme', state.theme);
    root.removeAttribute('style');
    const lbl = $('themeLabel');
    if (lbl) lbl.textContent = state.theme.toUpperCase();
    if (state.ws === 'matrix') renderTokens();
    if (state.ws === 'typespec') renderCoverPreview();
    if (!silent) { playFoley('switch'); pushToast(t('THEME') + ' -> ' + state.theme.toUpperCase(), 'INFO'); }
  }

  const workspaceHeadings = {
    index: ['idxScoreLabel', '162 BPM MIDI SIGNAL SCORE'],
    geomap: ['geoHeading', 'GEO_MAP'],
    transit: ['transitHeading', 'TRANSIT'],
    matrix: ['matrixHeading', 'ARCHITECTURE MATRIX & LIVE TOKEN STUDIO'],
    labsig: ['labsigHeading', '16×6 WEBAUDIO SYNTH SEQUENCER'],
    timeline: ['timelineHeading', '2023–2026 GANTT & PHASE RELEASE LEDGER'],
    typespec: ['typespecHeading', 'KO · JA · EN TYPOGRAPHY WORKBENCH & COVER COMPOSER'],
    research: ['resHeading', 'DEEP RESEARCH ARCHIVE'],
    uikit: ['uikitHeading', 'PRECISION UI_KIT & KINETIC MOTION LAB'],
  } as const;

  function animateWorkspaceHeading(workspace: Sys05Workspace) {
    const [id, label] = workspaceHeadings[workspace];
    scrambleText($(id), `[ ${workspaceNumber(workspace)} / ${label} ]`);
  }

  function localizeWorkspaceTooltips() {
    for (const button of root.querySelectorAll<HTMLElement>('#workspaceNav [data-ws]')) {
      button.title = workspaceLabel(button.dataset.ws as Sys05Workspace, state.lang);
    }
  }

  function renderWorkspaceNav() {
    const brand = $('brandHomeBtn');
    if (state.ws === 'home') brand?.setAttribute('aria-current', 'page');
    else brand?.removeAttribute('aria-current');
    const nav = $('workspaceNav');
    for (const btn of nav?.querySelectorAll<HTMLElement>('[data-ws]') ?? []) {
      const id = btn.dataset.ws as Sys05Workspace;
      const active = id === state.ws;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
      const label = btn.querySelector('.spec-label');
      if (label) setBracketedLabel(label, workspaceLabel(id), active);
      if (active && nav) {
        const tab = btn.getBoundingClientRect(), bar = nav.getBoundingClientRect();
        if (tab.left < bar.left) nav.scrollBy({ left: tab.left - bar.left, behavior: 'instant' });
        else if (tab.right > bar.right) nav.scrollBy({ left: tab.right - bar.right, behavior: 'instant' });
      }
    }
    const phase = $('phaseIndicator');
    if (phase) phase.textContent = state.ws === 'home' ? 'INTRO' : 'PHASE ' + workspaceNumber(state.ws);
  }

  function setBracketedLabel(element: Element, label: string, active: boolean) {
    if (active) element.innerHTML = '<span class="brk">[</span>' + esc(label) + '<span class="brk">]</span>';
    else element.textContent = label;
  }

  function renderChoiceLabels(attribute: string, selected: string, getLabel = (value: string) => value) {
    for (const element of root.querySelectorAll(`[${attribute}]`)) {
      const value = element.getAttribute(attribute) ?? '';
      const active = value === selected;
      element.classList.toggle('is-active', active);
      setBracketedLabel(element, getLabel(value), active);
    }
  }

  const scopeLabel = (mode: string) => mode === 'osc' ? 'OSCILLOSCOPE' : 'FFT_SPECTRUM';
  const researchTabLabel = (tab: string) =>
    tab === 'jp' ? 'A: JP WEB ARCHIVE' : tab === 'swiss' ? 'B: SWISS TYPOGRAPHY' : 'C: ETM MANIFESTO';
  const checkedLabel = (checked: boolean, label: string) => (checked ? '[x] ' : '[ ] ') + label;

  const controlLabels = {
    toggleLogBtn: () => t(state.logOpen ? '[LOG ▼]' : '[LOG ▲]'),
    idxRunBtn: () => t(state.heroRunning ? '[ PAUSE ]' : '[ RUN ]'),
    idxAudioSyncBtn: () => t(state.heroAudioSync ? '[ AUDIO SYNC: ON ]' : '[ AUDIO SYNC: OFF ]'),
    geoMeasureBtn: () => t(state.geoMeasureOn ? '[ MEASURE: ON ]' : '[ MEASURE: OFF ]'),
    labPlayBtn: () => t(state.audioPlaying ? '[ ■ STOP ]' : '[ ▶ PLAY ]'),
    tsPaltBtn: () => checkedLabel(state.tsPalt, 'PALT_JA'),
    tsTnumBtn: () => checkedLabel(state.tsTnum, 'TABULAR'),
    tsZeroBtn: () => checkedLabel(state.tsZero, 'SLASHED_0'),
    tsGridBtn: () => checkedLabel(state.tsGrid, 'BASELINE'),
    covAccentBtn: () => checkedLabel(state.covAccent, t('ACCENT')),
    uiTog2Btn: () => t(state.tog2 ? '[ ● ENGAGED ]' : '[ ○ STANDBY ]'),
  };

  function renderControlCopy(id: keyof typeof controlLabels) {
    const control = $(id);
    if (control) control.textContent = controlLabels[id]();
  }

  function renderInputValidation() {
    const value = $('uiRegexInput')?.value ?? '';
    const ok = /^[A-Z]{2,4}-[0-9]{3}$/.test(value);
    const status = $('uiInputStatus');
    if (status) {
      status.textContent = t(ok ? 'VALID' : 'INVALID');
      status.style.color = ok ? 'var(--signal-accent)' : '#D9381E';
    }
    const bytes = new TextEncoder().encode(value).length;
    const counts = $('uiInputBytes');
    if (counts) counts.textContent = String(bytes).padStart(3, '0') + ' BYTES // ' + String(value.length).padStart(3, '0') + ' CHARS';
  }

  function renderFaderReadout() {
    const readout = $('uiFaderReadout');
    if (readout) readout.textContent = 'GAIN ' + String(state.faderVal).padStart(3, '0') + '%';
  }

  function setLanguage(code: string | null, silent = false) {
    state.lang = code && Object.hasOwn(I18N, code) ? code as Language : 'ko';
    root.lang = state.lang;
    useTelemetryStore.getState().setLang(state.lang);
    localizeStaticCopy(state.lang);
    const dict = I18N[state.lang];
    root.querySelectorAll('#langSwitcher [data-lang]').forEach(function (btn) {
      const c = btn.getAttribute('data-lang') ?? '';
      const active = c === state.lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
      setBracketedLabel(btn, c.toUpperCase(), active);
    });
    const hh = $('heroHeadline'); if (hh) hh.innerHTML = dict.heroHtml;
    const hs = $('heroSubtitle'); if (hs) hs.textContent = dict.heroSub;
    root.querySelectorAll('#ws-index [data-i18n]').forEach(function (el) {
      const k = el.getAttribute('data-i18n');
      if (k && Object.hasOwn(dict, k)) el.textContent = dict[k as keyof typeof dict];
    });

    localizeWorkspaceTooltips();
    for (const id of Object.keys(controlLabels) as (keyof typeof controlLabels)[]) renderControlCopy(id);
    renderInputValidation();
    syncCommsMailto();
    renderIndexArchive();
    if (state.ws === 'geomap') renderGeoInspector();
    if (state.ws === 'matrix') renderMatrix();
    if (state.ws === 'timeline') renderTimeline();
    if (state.ws === 'research') renderResearch();
    if (state.ws === 'uikit') renderUIKit();
    if (state.cmdOpen) renderCmdList($('cmdInput')?.value ?? '');
    if (!silent) {
      saveSys05Locale(state.lang);
      playFoley('switch');
      pushToast(t('LOCALE') + ' -> ' + state.lang.toUpperCase(), 'INFO');
    }
  }

  function setWorkspace(request: string | null, silent = false, fromLocation = false) {
    const ws = request === 'home' ? request : WORKSPACES.find((workspace) => workspace === request) ?? 'index';
    state.ws = ws;
    const hash = hashForWorkspace(ws);
    if (!fromLocation && window.location.hash !== hash) window.history.pushState(null, '', hash);
    if (!silent) { playFoley('switch'); triggerScanWipe(); }
    root.querySelectorAll('.workspace-view').forEach(function (el) {
      el.classList.toggle('is-active', el.id === 'ws-' + ws);
    });
    setTransitActive(ws === 'transit');
    renderWorkspaceNav();

    // Defer canvas/layout re-measurement by one frame after display:grid becomes visible.
    animate(function () {
      if (state.ws !== ws) return;
      if (ws === 'home') {
        publishLabSignal();
        return;
      }
      animateWorkspaceHeading(ws);
      if (ws === 'index') { resizeHeroWave(); renderHeroMidiSvg(); renderIndexArchive(); }
      else if (ws === 'geomap') renderGeoMap();
      else if (ws === 'matrix') renderMatrix();
      else if (ws === 'labsig') { renderLabSeq(); resizeLabScope(); syncCommsMailto(); }
      else if (ws === 'timeline') renderTimeline();
      else if (ws === 'typespec') renderCoverPreview();
      else if (ws === 'research') renderResearch();
      else if (ws === 'uikit') renderUIKit();
    });

    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    if (!silent) pushToast(t('WORKSPACE') + ' -> ' + (ws === 'home' ? 'INTRO' : workspaceLabel(ws)), 'SYNC');
  }

  function syncWorkspaceFromLocation(silent = false) {
    const current = window.location.hash;
    const ws = workspaceFromHash(current);
    const canonical = hashForWorkspace(ws);
    if (current && current !== canonical) window.history.replaceState(null, '', canonical);
    if (silent || ws !== state.ws) setWorkspace(ws, silent, true);
  }

  function toggleGridOverlay() {
    state.gridOverlay = !state.gridOverlay;
    const ov = $('gridOverlay'); if (ov) ov.classList.toggle('is-on', state.gridOverlay);
    const btn = $('gridOverlayBtn');
    if (btn) {
      btn.classList.toggle('is-active', state.gridOverlay);
      btn.innerHTML = state.gridOverlay ? '<span class="brk">[</span>GRID:ON<span class="brk">]</span>' : '[GRID]';
    }
    playFoley('switch');
  }

  /* =======================================================================
     6. WORKSPACE 01: INDEX (MIDI SCORE, METERS, WAVEFORM & 8-PROJECT ARCHIVE)
     ======================================================================= */
  function renderHeroMidiSvg() {
    const svg = $('heroMidiSvg');
    if (!svg) return;
    clearNode(svg);
    const labels = ['KICK', 'SNARE', 'HIHAT', 'SYNTH'];
    const cellW = (640 - 58) / 16;
    const rowH = 26;
    // Playhead highlight bar
    svg.appendChild(svgEl('rect', {
      x: (56 + state.heroStep * cellW).toFixed(1), y: 8, width: cellW.toFixed(1), height: rowH * 4 + 4,
      fill: 'var(--signal-soft)'
    }));
    for (let r = 0; r < 4; r++) {
      const y = 14 + r * rowH;
      svg.appendChild(svgEl('text', { x: 8, y: y + 14, class: 'telemetry', 'font-size': 9, fill: 'var(--ink-muted)' }, labels[r]));
      svg.appendChild(svgEl('line', { x1: 56, y1: y + 10, x2: 634, y2: y + 10, stroke: 'var(--line-faint)', 'stroke-width': 1 }));
      for (let s = 0; s < 16; s++) {
        const x = 56 + s * cellW;
        const on = state.heroGrid[r][s] === 1;
        const isPh = s === state.heroStep;
        const g = svgEl('g', { 'data-hrow': r, 'data-hstep': s });
        g.appendChild(svgEl('rect', { x: x.toFixed(1), y: y, width: cellW.toFixed(1), height: 20, fill: 'transparent' }));
        if (on) {
          g.appendChild(svgEl('rect', {
            x: (x + 3).toFixed(1), y: y + 6, width: (cellW - 6).toFixed(1), height: 8,
            fill: isPh ? 'var(--signal-accent)' : 'var(--ink-primary)'
          }));
        } else {
          g.appendChild(svgEl('rect', {
            x: (x + cellW / 2 - 1).toFixed(1), y: y + 9, width: 2, height: 2,
            fill: 'var(--line-hairline)'
          }));
        }
        svg.appendChild(g);
      }
    }
    const sr = $('idxStepReadout');
    if (sr) sr.textContent = 'STEP ' + String(state.heroStep + 1).padStart(2, '0') + '/16';
  }

  function renderLevelMeters() {
    for (let ch = 0; ch < 4; ch++) {
      const box = $('meterCh' + ch);
      if (!box) continue;
      if (box.children.length !== 12) {
        let html = '';
        for (let i = 0; i < 12; i++) html += '<span></span>';
        box.innerHTML = html;
      }
      const lit = Math.round(state.meterLevels[ch] * 12);
      const spans = box.children;
      for (let i = 0; i < 12; i++) {
        const cls = i < lit ? (i >= 9 ? 'is-peak' : 'is-on') : '';
        if (spans[i].className !== cls) spans[i].className = cls;
      }
    }
  }

  function getProjectBlueprintSvg(id: string) {
    const idx = parseInt(id, 10) || 1;
    let inner = '';
    if (idx % 3 === 1) {
      inner = '<ellipse class="bp-stroke" cx="180" cy="88" rx="112" ry="44" fill="none" stroke="var(--line-faint)"/>' +
        '<ellipse class="bp-stroke" cx="180" cy="88" rx="68" ry="26" fill="none" stroke="var(--line-hairline)" stroke-dasharray="3 3"/>' +
        '<path class="bp-stroke" d="M68 106 Q180 28 292 84" fill="none" stroke="var(--signal-accent)" stroke-width="1.2"/>' +
        '<rect x="65" y="103" width="6" height="6" fill="var(--ink-primary)"/><rect x="289" y="81" width="6" height="6" fill="var(--signal-accent)"/>';
    } else if (idx % 3 === 2) {
      inner = '<g stroke="var(--line-faint)"><line x1="12" y1="52" x2="348" y2="52"/><line x1="12" y1="84" x2="348" y2="84"/><line x1="12" y1="116" x2="348" y2="116"/></g>' +
        '<rect x="26" y="49" width="54" height="6" fill="var(--ink-primary)"/><rect x="114" y="81" width="66" height="6" fill="var(--signal-accent)"/>' +
        '<rect x="208" y="49" width="48" height="6" fill="var(--ink-primary)"/><rect x="274" y="113" width="56" height="6" fill="var(--signal-accent)"/>' +
        '<line class="bp-stroke" x1="146" y1="24" x2="146" y2="152" stroke="var(--signal-accent)"/>';
    } else {
      inner = '<path class="bp-stroke" d="M36 144 C86 34, 130 34, 324 34" fill="none" stroke="var(--ink-primary)" stroke-width="1.2"/>' +
        '<line class="bp-stroke" x1="36" y1="144" x2="86" y2="34" stroke="var(--signal-accent)" stroke-dasharray="2 2"/>' +
        '<rect x="83" y="31" width="6" height="6" fill="var(--signal-accent)"/>' +
        '<line x1="36" y1="144" x2="324" y2="144" stroke="var(--line-hairline)"/>';
    }
    return '<svg viewBox="0 0 360 176" class="w-full h-auto block"><rect x="4" y="4" width="352" height="168" fill="none" stroke="var(--line-hairline)"/>' + inner + '<text x="14" y="18" class="telemetry" font-size="8.5" fill="var(--ink-secondary)">FIG.' + id + ' // BMUKNA SPEC</text></svg>';
  }

  function getFilteredProjects() {
    const q = state.idxQuery.trim().normalize('NFKC').toLowerCase();
    const arr = PROJECTS.filter(function (p) {
      if (state.idxCat !== 'ALL' && p.cat !== state.idxCat) return false;
      if (!q) return true;
      return [p.id, p.title, p.stack, p.cat, t(p.cat), ...Object.values(p.desc)].some((text) => text.normalize('NFKC').toLowerCase().includes(q));
    });
    arr.sort(function (a, b) {
      if (state.idxSort === 'date_asc') return a.date.localeCompare(b.date);
      if (state.idxSort === 'level_desc') return b.level - a.level;
      return b.date.localeCompare(a.date);
    });
    return arr;
  }

  function renderIndexArchive() {
    const mount = $('idxArchiveMount');
    if (!mount) return;
    const list = getFilteredProjects();
    const entEl = $('telEntries');
    if (entEl) entEl.textContent = String(list.length).padStart(2, '0') + ' SHOWN';

    const rows = list.map(function (p, i) {
      const open = state.idxExpanded === p.id;
      const foc = state.idxFocusIdx === i;
      let lvBars = '';
      for (let k = 0; k < 12; k++) lvBars += '<span class="' + (k < p.level ? (k >= 10 ? 'is-peak' : 'is-on') : '') + '"></span>';
      return '<div class="bg-[var(--bg-canvas)]">' +
        '<button type="button" class="work-row works-grid-cols' + (foc ? ' is-focused' : '') + '" data-pid="' + p.id + '" data-pidx="' + i + '" aria-expanded="' + open + '">' +
          '<span class="col-id flex items-center gap-2 telemetry text-[11px] text-[var(--ink-secondary)]"><span class="row-dot"></span><span>' + p.id + '</span></span>' +
          '<span class="col-title text-[14px] pr-2">' + esc(p.title) + '</span>' +
          '<span class="col-cat spec-label" lang="en">' + esc(p.cat) + '</span>' +
          '<span class="col-stack telemetry text-[11px] text-[var(--ink-secondary)] truncate">' + esc(p.stack) + '</span>' +
          '<span class="col-date telemetry text-[11px] text-[var(--ink-secondary)]">' + p.date + '</span>' +
          '<span class="col-level meter-12">' + lvBars + '</span>' +
        '</button>' +
        '<div class="project-drawer' + (open ? ' is-open' : '') + '"><div class="project-drawer-inner"><div class="swiss-grid border-t border-[var(--line-hairline)]">' +
          '<div class="grid-cell span-5 p-5">' + getProjectBlueprintSvg(p.id) + '</div>' +
          '<div class="grid-cell span-7 p-5 flex flex-col justify-between gap-4">' +
            '<div class="space-y-3">' +
              '<div class="telemetry text-[10.5px] text-[var(--signal-accent)]">SPEC // ' + p.id + ' · ' + esc(p.stack) + '</div>' +
              '<p class="text-[13px] text-[var(--ink-primary)] m-0">' + esc(p.desc[state.lang]) + '</p>' +
              '<div class="grid grid-cols-3 gap-[1px] bg-[var(--line-hairline)] border border-[var(--line-hairline)]" lang="en">' +
                p.metrics.map(function (m) {
                  return '<div class="bg-[var(--bg-canvas)] p-2.5"><div class="spec-label text-[9px] text-[var(--ink-muted)]">' + esc(m[0]) + '</div><div class="telemetry text-[11px] mt-0.5">' + esc(m[1]) + '</div></div>';
                }).join('') +
              '</div>' +
            '</div>' +
            '<div class="flex flex-wrap gap-2 telemetry text-[10.5px]">' +
              '<a href="' + OWNER.github + '" target="_blank" rel="noopener noreferrer" class="wire-btn is-signal">[ GITHUB ↗ ]</a>' +
              '<button type="button" class="wire-btn" data-jump-ws="matrix">' + localizedHtml("[ ARCHITECTURE → ]") + '</button>' +
            '</div>' +
          '</div>' +
        '</div></div></div>' +
      '</div>';
    }).join('') || '<div class="bg-[var(--bg-canvas)] p-6 telemetry text-[11px] text-[var(--ink-muted)] text-center">' + localizedHtml("NO MATCHING SPEC ENTRIES") + '</div>';

    mount.innerHTML =
      '<div class="flex flex-col gap-[1px] bg-[var(--line-hairline)]">' +
        '<div class="works-header works-grid-cols bg-[var(--bg-canvas)] h-[34px]" lang="en">' +
          '<span class="spec-label text-[var(--ink-muted)]">ID</span>' +
          '<span class="spec-label text-[var(--ink-muted)]">TITLE</span>' +
          '<span class="spec-label text-[var(--ink-muted)]">CATEGORY</span>' +
          '<span class="spec-label text-[var(--ink-muted)] col-stack">STACK</span>' +
          '<span class="spec-label text-[var(--ink-muted)]">DATE</span>' +
          '<span class="spec-label text-[var(--ink-muted)]">LEVEL</span>' +
        '</div>' + rows +
      '</div>';
  }

  /* =======================================================================
     7. WORKSPACE 02: GEO_MAP CARTOGRAPHY, MEASURE & ELEVATION SCRUBBING
     ======================================================================= */
  function geoProj(lat: number, lon: number) {
    return {
      x: ((lon - GEO_BOUNDS.minLon) / (GEO_BOUNDS.maxLon - GEO_BOUNDS.minLon)) * GEO_W,
      y: ((GEO_BOUNDS.maxLat - lat) / (GEO_BOUNDS.maxLat - GEO_BOUNDS.minLat)) * GEO_H
    };
  }
  function geoUnproj(x: number, y: number) {
    return {
      lon: GEO_BOUNDS.minLon + (x / GEO_W) * (GEO_BOUNDS.maxLon - GEO_BOUNDS.minLon),
      lat: GEO_BOUNDS.maxLat - (y / GEO_H) * (GEO_BOUNDS.maxLat - GEO_BOUNDS.minLat)
    };
  }
  function haversineKm(aLat: number, aLon: number, bLat: number, bLon: number) {
    const R = 6371, r = Math.PI / 180;
    const dLat = (bLat - aLat) * r, dLon = (bLon - aLon) * r;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * r) * Math.cos(bLat * r) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
  function bearingInfo(aLat: number, aLon: number, bLat: number, bLon: number) {
    const r = Math.PI / 180;
    const y = Math.sin((bLon - aLon) * r) * Math.cos(bLat * r);
    const x = Math.cos(aLat * r) * Math.sin(bLat * r) - Math.sin(aLat * r) * Math.cos(bLat * r) * Math.cos((bLon - aLon) * r);
    const deg = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
    const dirs = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
    return deg.toFixed(1) + '° ' + dirs[Math.round(deg / 22.5) % 16];
  }
  function sampleAlt(lat: number, lon: number) {
    const nearKR = lon > 125.8 && lon < 129.5 && lat > 34.4 && lat < 39.8;
    const nearJP = (lon > 130.0 && lon < 141.8 && lat > 31.2 && lat < 41.2 && Math.abs((lat - 34.2) - (lon - 131.0) * 0.45) < 1.8) || (lon > 140.0 && lon < 145.2 && lat > 41.5 && lat < 45.0);
    if (nearKR) return Math.round(40 + Math.exp(-Math.pow((lon - 128.4) / 0.7, 2)) * 1240 + Math.sin(lat * 9 + lon * 7) * 90);
    if (nearJP) return Math.round(55 + Math.exp(-Math.pow((lon - 138.2) / 1.1, 2) - Math.pow((lat - 35.8) / 1.1, 2)) * 2600 + Math.cos(lat * 8 - lon * 6) * 140);
    const sea = Math.exp(-Math.pow((lon - 133.5) / 2.8, 2) - Math.pow((lat - 38.5) / 2.5, 2)) * 2500 + (lon > 136 && lat < 34 ? 2900 : 0);
    return -Math.round(130 + sea + Math.sin(lon * 4 + lat * 3) * 60);
  }

  function svgPointer(svg: SVGSVGElement, cx: number, cy: number) {
    const matrix = svg.getScreenCTM();
    return matrix ? new DOMPoint(cx, cy).matrixTransform(matrix.inverse()) : null;
  }

  function updateGeoTransform() {
    const vp = $('geoViewport'), svg = $('geoMainSvg');
    if (!vp || !svg) return;
    vp.setAttribute('transform', `translate(${state.geoPanX} ${state.geoPanY}) scale(${state.geoZoom})`);
    const matrix = svg.getScreenCTM();
    if (!matrix || !matrix.a) return;
    const bounds = svg.getBoundingClientRect();
    const scale = matrix.a * state.geoZoom;
    vp.style.setProperty('--geo-symbol-scale', String(1 / scale));
    const zoom = $('geoZoomVal');
    if (zoom) zoom.textContent = state.geoZoom.toFixed(2) + '×';
    const parallelKm = 6371 * Math.cos(37.5 * Math.PI / 180) * (GEO_BOUNDS.maxLon - GEO_BOUNDS.minLon) * Math.PI / 180;
    const km = parallelKm * 54 / (GEO_W * scale);
    const scaleLabel = $('geoScaleMax');
    if (scaleLabel) scaleLabel.textContent = Math.round(km) + ' KM';

    let hT = '', vT = '';
    const longitudeStep = bounds.width < 550 ? 4 : 2;
    for (let lon = 124; lon <= 144; lon += longitudeStep) {
      const pos = new DOMPoint(geoProj(37, lon).x * state.geoZoom + state.geoPanX, 0).matrixTransform(matrix);
      const x = pos.x - bounds.left;
      if (x >= 16 && x <= bounds.width - 16) hT += `<span class="geo-ruler-x" style="left:${x}px">${lon}°E</span>`;
    }
    for (let lat = 26; lat <= 44; lat += 2) {
      if (bounds.height < 255 && lat % 4 !== 0) continue;
      const pos = new DOMPoint(0, geoProj(lat, 130).y * state.geoZoom + state.geoPanY).matrixTransform(matrix);
      const y = pos.y - bounds.top;
      if (y >= 9 && y <= bounds.height - 9) vT += `<span class="geo-ruler-y" style="top:${y}px">${lat}°</span>`;
    }
    for (const id of ['geoRulerTop', 'geoRulerBottom']) {
      const ruler = $(id);
      if (ruler) ruler.innerHTML = hT;
    }
    for (const id of ['geoRulerLeft', 'geoRulerRight']) {
      const ruler = $(id);
      if (ruler) ruler.innerHTML = vT;
    }
  }

  let geoLandRequested = false;
  function loadGeoLand() {
    if (geoLandRequested) return;
    geoLandRequested = true;
    void import('../../data/geo/eastAsiaLand.json').then(({ default: land }) => {
      $('geoCoastShape')?.setAttribute('d', land.path);
      $('geoLandClipShape')?.setAttribute('d', land.path);
    }).catch(() => { geoLandRequested = false; });
  }

  function renderGeoMap() {
    loadGeoLand();
    const gGrat = $('gLayerGraticule'), gCont = $('gLayerContours');
    const gCab = $('gLayerCables'), gRad = $('gLayerRadar'), gNod = $('gLayerNodes'), gLbl = $('gLayerLabels');
    if (!gGrat || !gCont || !gCab || !gRad || !gNod || !gLbl) return;
    clearNode(gGrat);
    if (state.geoLayers.graticule) {
      for (let lon = 124; lon <= 144; lon += 2) {
        const x = geoProj(45, lon).x;
        gGrat.appendChild(svgEl('line', { x1: x, y1: 0, x2: x, y2: GEO_H, stroke: 'var(--line-faint)', 'stroke-width': 0.9 }));
      }
      for (let lat = 26; lat <= 44; lat += 2) {
        const y = geoProj(lat, 123).y;
        gGrat.appendChild(svgEl('line', { x1: 0, y1: y, x2: GEO_W, y2: y, stroke: 'var(--line-faint)', 'stroke-width': 0.9 }));
      }
    }

    clearNode(gCont);
    if (state.geoLayers.contours) {
      GEO_CONTOURS.forEach(function (c) {
        const p = geoProj(c.lat, c.lon);
        gCont.appendChild(svgEl('ellipse', {
          cx: p.x.toFixed(1), cy: p.y.toFixed(1), rx: c.rx, ry: c.ry,
          transform: 'rotate(' + c.rot + ' ' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')',
          fill: 'none', stroke: c.t === 'sea' ? 'var(--map-trench)' : 'var(--map-contour)',
          'stroke-width': 0.85, 'vector-effect': 'non-scaling-stroke', 'stroke-dasharray': c.t === 'sea' ? '3 4' : null, 'clip-path': c.t === 'land' ? 'url(#geoLandClip)' : null
        }));
      });
    }

    clearNode(gCab);
    if (state.geoLayers.cables) {
      GEO_CABLES.forEach(function (pair) {
        const a = GEO_WAYPOINTS.find(function (w) { return w.id === pair[0]; });
        const b = GEO_WAYPOINTS.find(function (w) { return w.id === pair[1]; });
        if (!a || !b) return;
        const pa = geoProj(a.lat, a.lon), pb = geoProj(b.lat, b.lon);
        const mx = (pa.x + pb.x) / 2, my = (pa.y + pb.y) / 2 - Math.hypot(pb.x - pa.x, pb.y - pa.y) * 0.14;
        const d = 'M' + pa.x.toFixed(1) + ' ' + pa.y.toFixed(1) + ' Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + pb.x.toFixed(1) + ' ' + pb.y.toFixed(1);
        const act = a.id === state.geoSelectedId || b.id === state.geoSelectedId;
        gCab.appendChild(svgEl('path', { d: d, fill: 'none', stroke: act ? 'var(--signal-accent)' : 'var(--map-contour)', 'stroke-width': act ? 1 : 0.8, 'vector-effect': 'non-scaling-stroke' }));
        if (act) gCab.appendChild(svgEl('path', { d: d, fill: 'none', stroke: 'var(--signal-accent)', 'stroke-width': 1.2, class: 'cable-pulse', 'vector-effect': 'non-scaling-stroke' }));
      });
    }

    const sel = GEO_WAYPOINTS.find(function (w) { return w.id === state.geoSelectedId; }) || GEO_WAYPOINTS[0];
    const sp = geoProj(sel.lat, sel.lon);
    clearNode(gRad);
    if (state.geoLayers.radar) {
      const rg = svgEl('g', { transform: 'translate(' + sp.x.toFixed(1) + ' ' + sp.y.toFixed(1) + ')' });
      rg.appendChild(svgEl('circle', { r: 44, fill: 'none', stroke: 'var(--signal-accent)', 'stroke-width': 0.8, opacity: 0.5 }));
      rg.appendChild(svgEl('circle', { r: 112, fill: 'none', stroke: 'var(--line-hairline)', 'stroke-width': 0.7, 'stroke-dasharray': '3 4' }));
      rg.appendChild(svgEl('line', { x1: 0, y1: 0, x2: 112, y2: 0, stroke: 'var(--signal-accent)', 'stroke-width': 0.9, opacity: 0.55, class: 'radar-sweep' }));
      gRad.appendChild(rg);
    }

    clearNode(gNod);
    clearNode(gLbl);
    for (const w of GEO_WAYPOINTS) {
      const p = geoProj(w.lat, w.lon);
      const active = w.id === state.geoSelectedId;
      const placement = { transform: `translate(${p.x},${p.y})` };
      const node = svgEl('g', { ...placement, 'data-geo-node': w.id });
      const mark = svgEl('g', { class: 'geo-map-symbol' });
      mark.appendChild(svgEl('circle', { r: 13, fill: 'transparent' }));
      if (active) mark.appendChild(svgEl('path', { d: 'M-10-5v-5h5m10 0h5v5m0 10v5h-5m-10 0h-5v-5', fill: 'none', stroke: 'var(--signal-accent)' }));
      mark.appendChild(svgEl('rect', {
        x: -3, y: -3, width: 6, height: 6,
        fill: active ? 'var(--signal-accent)' : 'var(--bg-canvas)',
        stroke: active ? 'var(--signal-accent)' : 'var(--ink-secondary)',
      }));
      node.appendChild(mark);
      gNod.appendChild(node);

      if (state.geoLayers.labels) {
        const label = svgEl('g', placement);
        label.appendChild(svgEl('text', {
          x: 12, y: 3.3, class: 'geo-map-symbol geo-point-label',
          fill: active ? 'var(--signal-accent)' : 'var(--ink-primary)',
        }, w.id));
        gLbl.appendChild(label);
      }
    }

    renderGeoMeasure();
    renderGeoInspector();
    updateGeoTransform();
  }

  function interpolateGeoArc(first: GeoPoint, last: GeoPoint, distance: number, fraction: number) {
    const radians = Math.PI / 180;
    const angle = distance / 6371;
    if (angle < 1e-8) return first;
    const a = Math.sin((1 - fraction) * angle) / Math.sin(angle);
    const b = Math.sin(fraction * angle) / Math.sin(angle);
    const firstLat = first.lat * radians, lastLat = last.lat * radians;
    const firstLon = first.lon * radians, lastLon = last.lon * radians;
    const x = a * Math.cos(firstLat) * Math.cos(firstLon) + b * Math.cos(lastLat) * Math.cos(lastLon);
    const y = a * Math.cos(firstLat) * Math.sin(firstLon) + b * Math.cos(lastLat) * Math.sin(lastLon);
    const z = a * Math.sin(firstLat) + b * Math.sin(lastLat);
    return { lat: Math.atan2(z, Math.hypot(x, y)) / radians, lon: Math.atan2(y, x) / radians };
  }

  function renderGeoMeasure() {
    const marks = $('gLayerMeasure'), svg = $('geoElevSvg');
    if (!marks || !svg) return;
    const pts = state.geoMeasurePts;
    const samples: GeoSample[] = [];
    let distance = 0;
    clearNode(marks);
    clearNode($('gLayerScrubDot'));
    clearNode(svg);
    state.geoProfileSamples = samples;
    const route = $('geoProfileRoute');
    if (route) route.textContent = pts.map((point, i) => point.label || `P${i + 1}`).join(' → ');

    pts.forEach((point, i) => {
      if (!i) return;
      const previous = pts[i - 1];
      const segmentKm = haversineKm(previous.lat, previous.lon, point.lat, point.lon);
      if (segmentKm < 0.001) return;
      const segments = 24;
      for (let step = samples.length ? 1 : 0; step <= segments; step++) {
        const f = step / segments;
        const location = interpolateGeoArc(previous, point, segmentKm, f);
        samples.push({ ...location, km: distance + segmentKm * f, alt: sampleAlt(location.lat, location.lon) });
      }
      distance += segmentKm;
    });
    if (samples.length) {
      const points = samples.map(({ lat, lon }) => {
        const { x, y } = geoProj(lat, lon);
        return `${x.toFixed(2)},${y.toFixed(2)}`;
      }).join(' ');
      marks.appendChild(svgEl('polyline', { points, class: 'geo-transect' }));
    }
    pts.forEach((point, i) => {
      const { x, y } = geoProj(point.lat, point.lon);
      const g = svgEl('g', { transform: `translate(${x},${y})` });
      if (!point.label || !state.geoLayers.labels) {
        g.appendChild(svgEl('rect', { x: -3, y: -3, width: 6, height: 6, class: 'geo-map-symbol', fill: 'var(--signal-accent)' }));
        g.appendChild(svgEl('text', { x: 8, y: -6, class: 'geo-map-symbol geo-point-label', fill: 'var(--signal-accent)' }, point.label || `P${i + 1}`));
      }
      marks.appendChild(g);
    });

    const empty = $('geoProfileEmpty');
    const set = (id: string, value = '—') => {
      const el = $(id);
      if (el) el.textContent = value;
    };
    if (distance <= 0) {
      if (empty) empty.hidden = false;
      for (const id of ['geoStatDist', 'geoStatBear', 'geoStatRtt', 'geoStatFlt']) set(id);
      set('geoStatNm', '');
      return;
    }
    if (empty) empty.hidden = true;

    const start = pts[0], end = pts.at(-1)!;
    const flightMinutes = Math.round(distance / 840 * 60);
    set('geoStatDist', distance.toFixed(1) + ' KM');
    set('geoStatNm', (distance / 1.852).toFixed(1) + ' NM');
    set('geoStatBear', bearingInfo(start.lat, start.lon, end.lat, end.lon));
    set('geoStatRtt', (2 * distance / 204.218).toFixed(1) + ' MS');
    set('geoStatFlt', Math.floor(flightMinutes / 60) + 'H ' + String(flightMinutes % 60).padStart(2, '0') + 'M');

    const { left, right, top, bottom, height } = GEO_PROFILE;
    const width = Math.max(240, Math.round(svg.getBoundingClientRect().width));
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    const plotWidth = width - left - right, plotHeight = height - top - bottom;
    const max = Math.max(100, ...samples.map((sample) => sample.alt));
    const min = Math.min(-100, ...samples.map((sample) => sample.alt));
    const tick = Math.max(250, Math.ceil((max - min) / 2500) * 500);
    const upper = Math.ceil(max / tick) * tick;
    const lower = Math.floor(min / tick) * tick;
    const xFor = (km: number) => left + km / distance * plotWidth;
    const yFor = (alt: number) => top + (upper - alt) / (upper - lower) * plotHeight;
    const datumY = yFor(0);
    for (let level = lower; level <= upper; level += tick) {
      const y = yFor(level);
      svg.appendChild(svgEl('line', { x1: left, y1: y, x2: left + plotWidth, y2: y, class: level === 0 ? 'geo-profile-datum' : 'geo-profile-grid' }));
      svg.appendChild(svgEl('text', { x: left - 6, y: y + 3, 'text-anchor': 'end', class: 'geo-plot-label' }, `${level} m`));
    }
    const divisions = width < 445 ? 2 : 4;
    for (let index = 0; index <= divisions; index++) {
      const km = distance * index / divisions, x = xFor(km);
      svg.appendChild(svgEl('line', { x1: x, y1: top, x2: x, y2: top + plotHeight, class: 'geo-profile-grid' }));
      svg.appendChild(svgEl('text', { x, y: height - 6, 'text-anchor': index === divisions ? 'end' : 'middle', class: 'geo-plot-label' }, `${km.toFixed(0)} km`));
    }
    const path = samples.map((sample, i) => `${i ? 'L' : 'M'}${xFor(sample.km).toFixed(2)},${yFor(sample.alt).toFixed(2)}`).join('');
    svg.appendChild(svgEl('path', { d: path + `L${xFor(distance)},${datumY}L${left},${datumY}Z`, fill: 'var(--bg-surface)' }));
    svg.appendChild(svgEl('path', { d: path, class: 'geo-profile-trace' }));
    const scrub = svgEl('g', { id: 'elevScrubG', visibility: 'hidden' });
    scrub.appendChild(svgEl('line', { id: 'elevScrubL', x1: 0, y1: top, x2: 0, y2: top + plotHeight, class: 'geo-profile-scrub' }));
    scrub.appendChild(svgEl('text', { id: 'elevScrubT', x: left, y: 9, class: 'geo-plot-label' }));
    svg.appendChild(scrub);
  }

  function renderGeoInspector() {
    const w = GEO_WAYPOINTS.find(function (x) { return x.id === state.geoSelectedId; }) || GEO_WAYPOINTS[0];
    const setT = function (id: string, txt: string) { const el = $(id); if (el) el.textContent = txt; };
    setT('geoInspStatus', w.status);
    $('geoInspStatus')?.setAttribute('title', t(w.status));
    setT('geoInspCode', w.id + ' // ' + w.sector);
    setT('geoInspName', w.name[state.lang]);
    setT('geoInspCoords', w.lat.toFixed(3) + '°N ' + w.lon.toFixed(3) + '°E');
    setT('geoInspElev', '+' + String(w.elev).padStart(4, '0') + ' M');
    setT('geoInspNote', w.note[state.lang]);
    const ql = $('geoQuickList');
    if (ql) {
      const focused = ql.contains(document.activeElement) ? document.activeElement?.getAttribute('data-qnode') : null;
      ql.innerHTML = GEO_WAYPOINTS.map((waypoint) => {
        const selected = waypoint.id === w.id;
        return `<button type="button" class="geo-waypoint telemetry" data-qnode="${waypoint.id}" aria-pressed="${selected}"><span lang="en">${waypoint.id}</span><span class="geo-waypoint-name">${esc(waypoint.name[state.lang])}</span></button>`;
      }).join('');
      if (focused) ql.querySelector<HTMLElement>(`[data-qnode="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
    }
  }

  /* =======================================================================
     8. WORKSPACE 04: MATRIX (BUS DIAGRAM, GRID SIMULATOR & LIVE TOKENS)
     ======================================================================= */
  function renderMatrix() {
    const svg = $('archBusSvg');
    if (svg) {
      clearNode(svg);
      // Central horizontal bus spine + vertical drops
      svg.appendChild(svgEl('line', { x1: 105, y1: 118, x2: 535, y2: 118, stroke: 'var(--signal-accent)', 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }));
      ARCH_NODES.forEach(function (n) {
        const cx = n.x + n.w / 2;
        const cy = n.y < 118 ? n.y + n.h : n.y;
        svg.appendChild(svgEl('line', { x1: cx, y1: cy, x2: cx, y2: 118, stroke: n.id === state.archNodeId ? 'var(--signal-accent)' : 'var(--line-hairline)', 'stroke-width': 1 }));
        const act = n.id === state.archNodeId;
        const g = svgEl('g', { 'data-arch': n.id, style: 'cursor:pointer;' });
        g.appendChild(svgEl('rect', {
          x: n.x, y: n.y, width: n.w, height: n.h,
          fill: act ? 'var(--signal-soft)' : 'var(--bg-surface)',
          stroke: act ? 'var(--signal-accent)' : 'var(--ink-primary)', 'stroke-width': 1
        }));
        g.appendChild(svgEl('text', { x: n.x + 10, y: n.y + 22, class: 'telemetry', 'font-size': 10.5, fill: act ? 'var(--signal-accent)' : 'var(--ink-primary)' }, n.id));
        g.appendChild(svgEl('text', { x: n.x + 10, y: n.y + 39, class: 'telemetry', 'font-size': 8.5, fill: 'var(--ink-muted)' }, t('CLICK TO INSPECT')));
        svg.appendChild(g);
      });
    }
    const cur = ARCH_NODES.find(function (x) { return x.id === state.archNodeId; }) || ARCH_NODES[0];
    const nb = $('archNodeBadge'); if (nb) nb.textContent = 'NODE: ' + cur.id;
    const nd = $('archNodeDetail');
    if (nd) nd.innerHTML = '<div class="telemetry text-[11px] text-[var(--ink-primary)] mb-1">' + localizedHtml(cur.role) + '</div><div>' + localizedHtml(cur.detail) + '</div>';
    renderTokens();
    renderGridSim();
  }

  function renderTokens() {
    const mount = $('tokenTableMount');
    if (!mount) return;
    const cs = getComputedStyle(root);
    const toks = ['--bg-canvas', '--bg-surface', '--ink-primary', '--ink-secondary', '--line-hairline', '--signal-accent'];
    mount.innerHTML = toks.map(function (t) {
      const val = cs.getPropertyValue(t).trim();
      return '<button type="button" class="w-full py-2 px-1 flex items-center justify-between text-left bg-transparent border-none cursor-pointer hover:bg-[var(--bg-surface)] telemetry text-[11px]" data-copy-tok="' + esc(t + ': ' + val + ';') + '">' +
        '<span class="flex items-center gap-2"><span class="inline-block w-3.5 h-3.5 border border-[var(--line-hairline)]" style="background:' + esc(val) + ';"></span><span>' + t + '</span></span>' +
        '<span class="text-[var(--ink-secondary)]">' + esc(val) + '</span>' +
      '</button>';
    }).join('');
  }

  function renderGridSim() {
    const stage = $('gridSimStage');
    if (!stage) return;
    const cols = state.simWidth === 1440 ? 12 : (state.simWidth === 768 ? 6 : 4);
    const maxW = state.simWidth === 1440 ? '100%' : (state.simWidth + 'px');
    let cells = '';
    for (let i = 1; i <= cols; i++) {
      cells += '<div class="bg-[var(--bg-canvas)] h-[72px] p-2 flex flex-col justify-between telemetry text-[9.5px]"><span class="text-[var(--signal-accent)]">' + String(i).padStart(2, '0') + '</span><span class="text-[var(--ink-muted)]">1FR</span></div>';
    }
    stage.innerHTML =
      '<div class="mx-auto border border-[var(--ink-primary)] bg-[var(--line-hairline)]" style="max-width:' + maxW + ';display:grid;grid-template-columns:repeat(' + cols + ',minmax(0,1fr));gap:1px;">' + cells + '</div>';
  }

  /* =======================================================================
     9. WORKSPACE 05: LAB_SIG (16x6 SEQUENCER, DUAL CANVAS & DIRECT COMMS)
     ======================================================================= */
  function publishLabSignal() {
    const notes = state.audioPattern.reduce((sum, lane) => sum + lane[state.audioStep], 0);
    useLabSignal.setState({
      activeStep: state.audioStep,
      isPlaying: state.audioPlaying,
      energy: state.audioPlaying ? notes / state.audioPattern.length : 0,
    });
  }

  function renderLabSeq() {
    publishLabSignal();
    const mount = $('labSeqMount');
    if (!mount) return;
    let h = '<div class="seq-hdr telemetry" lang="en">NOTE</div>';
    for (let s = 0; s < 16; s++) h += '<div class="seq-hdr telemetry' + (s === state.audioStep ? ' is-ph' : '') + '">' + String(s + 1).padStart(2, '0') + '</div>';
    for (let r = 0; r < 6; r++) {
      h += '<div class="seq-lbl telemetry">' + SYNTH_PITCHES[r].name + '</div>';
      for (let s = 0; s < 16; s++) {
        const on = state.audioPattern[r][s] === 1, ph = s === state.audioStep;
        h += '<button type="button" class="seq-cell' + (on ? ' is-on' : '') + (ph ? ' is-ph' : '') + '" data-lrow="' + r + '" data-lstep="' + s + '"><i></i></button>';
      }
    }
    mount.innerHTML = h;
  }

  function syncCommsMailto() {
    const btn = $('cMailtoBtn');
    if (!btn) return;
    const n = $('cName')?.value || '';
    const m = $('cMsg')?.value || '';
    const subj = encodeURIComponent('[BMUKNA // ' + t(state.commsTopic) + '] ' + (n || t('Inquiry')));
    const body = encodeURIComponent(m);
    btn.href = 'mailto:' + OWNER.email + '?subject=' + subj + '&body=' + body;
  }

  /* Canvas Resize Helpers (Guarded against 0 width/height when tab hidden) */
  let heroWaveCtx: CanvasRenderingContext2D | null = null, heroWaveW = 0, heroWaveH = 0;
  function resizeHeroWave() {
    const c = $('heroWaveCanvas');
    if (!c || !c.parentElement) return;
    const r = c.parentElement.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    heroWaveW = r.width; heroWaveH = r.height;
    c.width = Math.round(heroWaveW * dpr); c.height = Math.round(heroWaveH * dpr);
    heroWaveCtx = c.getContext('2d');
    if (heroWaveCtx) heroWaveCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  let scopeCtx: CanvasRenderingContext2D | null = null, scopeW = 0, scopeH = 0;
  function resizeLabScope() {
    const c = $('labScopeCanvas');
    if (!c || !c.parentElement) return;
    const r = c.parentElement.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    scopeW = r.width; scopeH = r.height;
    c.width = Math.round(scopeW * dpr); c.height = Math.round(scopeH * dpr);
    scopeCtx = c.getContext('2d');
    if (scopeCtx) scopeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /* =======================================================================
     10. WORKSPACE 06: TIMELINE (GANTT, SCRUBBER & DENSITY HISTOGRAM)
     ======================================================================= */
  function qLabel(qIdx: number) {
    return (2023 + Math.floor(qIdx / 4)) + ' Q' + ((qIdx % 4) + 1);
  }

  function renderTimeline() {
    const mount = $('tlGanttMount');
    const hist = $('tlHistSvg');
    if (!mount || !hist) return;

    const list = TIMELINE_ITEMS.filter(function (it) { return state.tlCat === 'ALL' || it.cat === state.tlCat; });
    const activeCount = list.filter(function (it) { return state.tlScrubQ >= it.start && state.tlScrubQ < it.start + it.span; }).length;
    const sr = $('tlScrubReadout');
    if (sr) sr.textContent = 'CURSOR: ' + qLabel(state.tlScrubQ) + ' // ACTIVE: ' + String(activeCount).padStart(2, '0');

    let hdr = '<div class="grid bg-[var(--bg-surface)] border-b border-[var(--line-hairline)] telemetry text-[9.5px] text-[var(--ink-muted)]" style="grid-template-columns:220px repeat(16,minmax(36px,1fr));">' +
      '<div class="p-2 border-r border-[var(--line-hairline)]" lang="en">MILESTONE / PHASE</div>';
    for (let q = 0; q < 16; q++) {
      const isCur = q === state.tlScrubQ;
      hdr += '<div class="py-2 text-center border-r border-[var(--line-faint)]' + (isCur ? ' bg-[var(--signal-accent)] text-[var(--bg-canvas)]' : '') + '">' + (q % 4 === 0 ? String(2023 + q / 4).slice(2) : '') + 'Q' + ((q % 4) + 1) + '</div>';
    }
    hdr += '</div>';

    const body = list.map(function (it) {
      const isHit = state.tlScrubQ >= it.start && state.tlScrubQ < it.start + it.span;
      let cells = '';
      for (let q = 0; q < 16; q++) {
        const inBar = q >= it.start && q < it.start + it.span;
        const isCur = q === state.tlScrubQ;
        cells += '<div class="border-r border-[var(--line-faint)] flex items-center px-0.5' + (isCur ? ' bg-[var(--signal-soft)]' : '') + '">' +
          (inBar ? '<div class="w-full h-[8px]" style="background:' + (isHit ? 'var(--signal-accent)' : 'var(--ink-primary)') + ';"></div>' : '') +
        '</div>';
      }
      return '<div class="grid border-b border-[var(--line-faint)] bg-[var(--bg-canvas)]" style="grid-template-columns:220px repeat(16,minmax(36px,1fr));">' +
        '<div class="p-2.5 border-r border-[var(--line-hairline)]"><div lang="en" class="text-[12px]' + (isHit ? ' text-[var(--signal-accent)]' : '') + '">' + esc(it.title) + '</div><div class="telemetry text-[9.5px] text-[var(--ink-muted)]" lang="en">' + esc(it.cat) + ' · ' + esc(it.status) + '</div></div>' +
        cells +
      '</div>';
    }).join('');
    mount.innerHTML = hdr + body;

    // Quarterly Density Histogram SVG
    clearNode(hist);
    const counts = Array(16).fill(0);
    list.forEach(function (it) {
      for (let q = it.start; q < Math.min(16, it.start + it.span); q++) counts[q]++;
    });
    const maxC = Math.max(1, Math.max.apply(null, counts));
    const bw = 920 / 16;
    for (let q = 0; q < 16; q++) {
      const h = (counts[q] / maxC) * 76;
      const x = 20 + q * bw + 6;
      const isCur = q === state.tlScrubQ;
      hist.appendChild(svgEl('rect', {
        x: x.toFixed(1), y: (96 - h).toFixed(1), width: (bw - 12).toFixed(1), height: Math.max(2, h).toFixed(1),
        fill: isCur ? 'var(--signal-accent)' : 'var(--ink-primary)'
      }));
      hist.appendChild(svgEl('text', { x: (x + (bw - 12) / 2).toFixed(1), y: 112, 'text-anchor': 'middle', class: 'telemetry', 'font-size': 8.5, fill: isCur ? 'var(--signal-accent)' : 'var(--ink-muted)' }, String(counts[q]).padStart(2, '0')));
    }
  }

  /* =======================================================================
     11. WORKSPACE 07: TYPE_SPEC & 16:9 EDITORIAL SVG COVER COMPOSER
     ======================================================================= */
  function buildCoverSVG(standalone: boolean) {
    const cs = getComputedStyle(root);
    const bg = standalone ? cs.getPropertyValue('--bg-canvas').trim() : 'var(--bg-canvas)';
    const ink = standalone ? cs.getPropertyValue('--ink-primary').trim() : 'var(--ink-primary)';
    const line = standalone ? cs.getPropertyValue('--line-hairline').trim() : 'var(--line-hairline)';
    const sig = standalone ? cs.getPropertyValue('--signal-accent').trim() : 'var(--signal-accent)';
    const title = esc($('covTitleIn')?.value || '50秒碧落飛行');
    const sub = esc($('covSubIn')?.value || 'BMUKNA // EDITORIAL SCORE');
    const code = esc($('covCodeIn')?.value || 'CAT // SYS-05');
    const stamp = esc($('covStampIn')?.value || '162 BPM · 37.56°N');
    const dens = Math.max(6, Math.min(24, Number($('covDensIn')?.value || 12)));

    let bars = '';
    for (let i = 0; i < dens; i++) {
      const y = 44 + (i / dens) * 140;
      bars += '<line x1="20" y1="' + y.toFixed(1) + '" x2="460" y2="' + y.toFixed(1) + '" stroke="' + line + '" stroke-width="0.6"/>';
      const x = 32 + ((Math.sin(i * 1.7 + 0.5) * 0.5 + 0.5) * 330);
      const col = (state.covAccent && i % 4 === 0) ? sig : ink;
      bars += '<rect x="' + x.toFixed(1) + '" y="' + (y - 2).toFixed(1) + '" width="' + (18 + (i * 17) % 54) + '" height="4" fill="' + col + '"/>';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 270" class="w-full h-auto block">' +
      '<rect width="480" height="270" fill="' + bg + '"/>' +
      '<rect x="10" y="10" width="460" height="250" fill="none" stroke="' + line + '" stroke-width="1"/>' +
      bars +
      '<text x="20" y="28" font-family="monospace" font-size="9" fill="' + (state.covAccent ? sig : ink) + '">' + code + ' // ' + stamp + '</text>' +
      '<text x="20" y="226" font-family="sans-serif" font-size="25" font-weight="300" fill="' + ink + '">' + title + '</text>' +
      '<text x="20" y="246" font-family="monospace" font-size="9.5" fill="' + ink + '" opacity="0.72">' + sub + '</text>' +
    '</svg>';
  }
  function renderCoverPreview() {
    const m = $('covPreviewMount');
    if (m) m.innerHTML = buildCoverSVG(false);
  }

  /* =======================================================================
     12. WORKSPACE 08: RESEARCH (JP WEB ARCHIVE · SWISS · ETM MANIFESTO)
     ======================================================================= */
  function renderResearch() {
    const mount = $('resContentMount');
    if (!mount) return;
    renderChoiceLabels('data-rtab', state.resTab, researchTabLabel);

    if (state.resTab === 'jp') {
      const cur = RESEARCH_REFS.find(function (r) { return r.id === state.resNodeId; }) || RESEARCH_REFS[0];
      const dots = RESEARCH_REFS.map(function (r) {
        const px = 50 + (r.x / 100) * 520, py = 36 + (r.y / 100) * 248;
        const act = r.id === cur.id;
        const leftLabel = r.x >= 76;
        const labelX = px + (leftLabel ? -16 : 16);
        return '<g data-rnode="' + r.id + '" style="cursor:pointer;">' +
          '<title>' + esc(r.name) + '</title>' +
          (act ? '<circle cx="' + px + '" cy="' + py + '" r="14" fill="var(--signal-soft)" stroke="var(--signal-accent)" stroke-width="1"/>' : '') +
          '<rect x="' + (px - 4) + '" y="' + (py - 4) + '" width="8" height="8" fill="' + (act ? 'var(--signal-accent)' : 'var(--bg-canvas)') + '" stroke="' + (act ? 'var(--signal-accent)' : 'var(--ink-primary)') + '" stroke-width="1.2"/>' +
          '<text x="' + labelX + '" y="' + (py + 3) + '" text-anchor="' + (leftLabel ? 'end' : 'start') + '" class="telemetry" font-size="9.5" fill="' + (act ? 'var(--signal-accent)' : 'var(--ink-primary)') + '">' + esc(r.name.split(' (')[0]) + '</text></g>';
      }).join('');
      mount.innerHTML =
        '<section class="grid-cell span-7 p-5 space-y-3">' +
          '<div class="flex justify-between border-b border-[var(--line-faint)] pb-2"><span class="spec-label">' + localizedHtml("AESTHETIC AXIS SCATTER PLOT (CLICK NODE)") + '</span><span class="telemetry text-[10px] text-[var(--ink-muted)]">' + localizedHtml("07 PIONEERS") + '</span></div>' +
          '<svg viewBox="0 0 620 320" class="w-full h-auto border border-[var(--line-hairline)] bg-[var(--bg-canvas)] block">' +
            '<line x1="310" y1="16" x2="310" y2="304" stroke="var(--line-hairline)" stroke-dasharray="3 3"/>' +
            '<line x1="20" y1="160" x2="600" y2="160" stroke="var(--line-hairline)" stroke-dasharray="3 3"/>' +
            '<text x="24" y="154" class="telemetry" font-size="8.5" fill="var(--ink-muted)">' + localizedHtml("← LYRICAL / ANALOG") + '</text>' +
            '<text x="596" y="154" text-anchor="end" class="telemetry" font-size="8.5" fill="var(--ink-muted)">' + localizedHtml("COLD / ALGORITHMIC →") + '</text>' +
            '<text x="316" y="26" class="telemetry" font-size="8.5" fill="var(--ink-muted)">' + localizedHtml("↑ LIGHT / PAPER") + '</text>' +
            '<text x="316" y="300" class="telemetry" font-size="8.5" fill="var(--ink-muted)">' + localizedHtml("↓ DARK / TERMINAL") + '</text>' +
            dots +
          '</svg>' +
        '</section>' +
        '<aside class="grid-cell span-5 p-5 space-y-3">' +
          '<div class="flex justify-between border-b border-[var(--line-faint)] pb-2"><span class="telemetry text-[10.5px] text-[var(--signal-accent)]">' + localizedHtml("ARCHIVE") + ' // ' + cur.id.toUpperCase() + '</span><span class="telemetry text-[10px] text-[var(--ink-muted)]">' + esc(cur.era.replace('PRESENT', t('PRESENT'))) + '</span></div>' +
          '<h2 class="editorial-title text-[20px] m-0">' + esc(cur.name) + '</h2>' +
          '<div class="space-y-2.5 text-[12px] text-[var(--ink-secondary)]">' +
            '<div><span class="spec-label text-[9.5px] text-[var(--ink-primary)] block">' + localizedHtml("CORE THESIS") + '</span>' + localizedHtml(cur.thesis) + '</div>' +
            '<div><span class="spec-label text-[9.5px] text-[var(--ink-primary)] block">' + localizedHtml("GRID & LAYOUT") + '</span>' + localizedHtml(cur.grid) + '</div>' +
            '<div><span class="spec-label text-[9.5px] text-[var(--ink-primary)] block">' + localizedHtml("TYPOGRAPHY") + '</span>' + localizedHtml(cur.typo) + '</div>' +
            '<div><span class="spec-label text-[9.5px] text-[var(--ink-primary)] block">' + localizedHtml("MOTION SIGNATURE") + '</span>' + localizedHtml(cur.motion) + '</div>' +
            '<div class="p-2.5 border border-[var(--line-hairline)] bg-[var(--bg-surface)]"><span class="spec-label text-[9.5px] text-[var(--signal-accent)] block">' + localizedHtml("FRONTEND TAKEAWAY") + '</span>' + localizedHtml(cur.takeaway) + '</div>' +
          '</div>' +
        '</aside>';
    } else if (state.resTab === 'swiss') {
      const r = state.swissRatio, base = 14;
      const steps = ['MICRO', 'BODY', 'H3', 'H2', 'H1', 'DISPLAY'].map(function (lbl, i) {
        const px = (base * Math.pow(r, i - 1)).toFixed(1);
        return '<div class="flex justify-between py-1.5 border-b border-[var(--line-faint)] telemetry text-[11px]"><span>' + localizedHtml(lbl) + '</span><span class="text-[var(--signal-accent)]">' + px + 'px / ' + (Number(px) / 16).toFixed(3) + 'rem</span></div>';
      }).join('');
      let colsHtml = '';
      for (let i = 0; i < state.swissCols; i++) {
        colsHtml += '<div class="bg-[var(--signal-soft)] border border-[var(--line-hairline)] h-[160px] flex items-end justify-center pb-1 telemetry text-[8.5px] text-[var(--ink-muted)]">' + (i + 1) + '</div>';
      }
      mount.innerHTML =
        '<section class="grid-cell span-7 p-5 space-y-4">' +
          '<div class="spec-label border-b border-[var(--line-faint)] pb-2">' + localizedHtml("JOSEF MÜLLER-BROCKMANN MODULAR GRID CALCULATOR") + '</div>' +
          '<div class="grid grid-cols-2 sm:grid-cols-4 gap-3 telemetry text-[10px]">' +
            '<label>' + localizedHtml("COLS") + ': <span id="swColsLbl">' + state.swissCols + '</span><input type="range" id="swCols" class="swiss-slider w-full mt-1" min="4" max="12" value="' + state.swissCols + '"/></label>' +
            '<label>' + localizedHtml("GUTTER") + ': <span id="swGutLbl">' + state.swissGutter + '</span>px<input type="range" id="swGut" class="swiss-slider w-full mt-1" min="0" max="24" step="2" value="' + state.swissGutter + '"/></label>' +
            '<label>' + localizedHtml("BASE") + ': ' + state.swissBase + 'px<select id="swBase" class="hairline-input telemetry text-[10px] mt-1 py-0.5"><option value="4"' + (state.swissBase === 4 ? ' selected' : '') + '>4px</option><option value="8"' + (state.swissBase === 8 ? ' selected' : '') + '>8px</option></select></label>' +
            '<label>' + localizedHtml("RATIO") + ': ' + state.swissRatio + '<select id="swRat" class="hairline-input telemetry text-[10px] mt-1 py-0.5"><option value="1.125"' + (r === 1.125 ? ' selected' : '') + '>' + localizedHtml("1.125 Maj 2nd") + '</option><option value="1.25"' + (r === 1.25 ? ' selected' : '') + '>' + localizedHtml("1.250 Maj 3rd") + '</option><option value="1.414"' + (r === 1.414 ? ' selected' : '') + '>' + localizedHtml("1.414 Aug 4th") + '</option><option value="1.618"' + (r === 1.618 ? ' selected' : '') + '>' + localizedHtml("1.618 Golden") + '</option></select></label>' +
          '</div>' +
          '<div id="swGridPreview" class="border border-[var(--ink-primary)] p-3 bg-[var(--bg-canvas)]" style="display:grid;grid-template-columns:repeat(' + state.swissCols + ',1fr);gap:' + state.swissGutter + 'px;background-image:repeating-linear-gradient(to bottom,transparent 0,transparent ' + (state.swissBase - 1) + 'px,var(--line-faint) ' + (state.swissBase - 1) + 'px,var(--line-faint) ' + state.swissBase + 'px);">' + colsHtml + '</div>' +
        '</section>' +
        '<aside class="grid-cell span-5 p-5 space-y-4">' +
          '<div class="spec-label border-b border-[var(--line-faint)] pb-2">' + localizedHtml("COMPUTED TYPE SCALE & JAPANESE PALT ANATOMY") + '</div>' +
          '<div>' + steps + '</div>' +
          '<div class="border border-[var(--line-hairline)] p-3 space-y-2">' +
            '<div class="telemetry text-[9.5px] text-[var(--ink-muted)]">' + localizedHtml("JA PALT: OFF (FULL-WIDTH KANA)") + '</div>' +
            '<div lang="ja" style="font-feature-settings:\'palt\' 0;font-size:16px;">「50秒碧落飛行」・余白と構造</div>' +
            '<div class="telemetry text-[9.5px] text-[var(--signal-accent)]">' + localizedHtml("JA PALT: ON (OPTICAL PROPORTIONAL)") + '</div>' +
            '<div lang="ja" style="font-feature-settings:\'palt\' 1;font-size:16px;">「50秒碧落飛行」・余白と構造</div>' +
          '</div>' +
        '</aside>';
    } else {
      const isEtm = state.etmMode === 'etm';
      mount.innerHTML =
        '<section class="grid-cell span-12 p-5 space-y-4">' +
          '<div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line-faint)] pb-2">' +
            '<span class="spec-label">' + localizedHtml("LIVE PATTERN COMPARISON // STANDARD WEB UI VS EDITORIAL TECHNICAL MINIMALISM") + '</span>' +
            '<div class="flex gap-1 telemetry text-[10.5px]">' +
              '<button type="button" class="wire-btn' + (!isEtm ? ' is-signal' : '') + '" data-etm="conv">' + localizedHtml("[ STANDARD WEB UI ]") + '</button>' +
              '<button type="button" class="wire-btn' + (isEtm ? ' is-signal' : '') + '" data-etm="etm">' + localizedHtml("[ EDITORIAL TECHNICAL MINIMALISM ]") + '</button>' +
            '</div>' +
          '</div>' +
          (isEtm
            ? '<div class="swiss-grid border border-[var(--line-hairline)]">' +
                '<div class="grid-cell span-4 p-4 space-y-2"><div class="flex items-center gap-2 telemetry text-[10px]"><span class="signal-dot"></span><span>' + localizedHtml("01 // ZERO RADIUS CARD") + '</span></div><div class="editorial-title text-[18px]">' + localizedHtml("Hairline Surface") + '</div><p class="text-[12px] text-[var(--ink-secondary)] m-0">' + localizedHtml("1px divider, 0px radius, zero drop shadow. Hierarchy via whitespace.") + '</p><button type="button" class="wire-btn is-signal telemetry text-[10px]">' + localizedHtml("[ EXECUTE ]") + '</button></div>' +
                '<div class="grid-cell span-4 p-4 space-y-2"><div class="spec-label">' + localizedHtml("02 // TABULAR TELEMETRY") + '</div><div class="telemetry text-[24px]">01,154.0 KM</div><div class="telemetry text-[10px] text-[var(--ink-muted)]">' + localizedHtml("FIXED-WIDTH NUMERALS PREVENT LAYOUT JITTER") + '</div></div>' +
                '<div class="grid-cell span-4 p-4 space-y-2"><div class="spec-label">' + localizedHtml("03 // SINGLE SIGNAL HUE") + '</div><div class="flex items-center gap-2 telemetry text-[11px]"><span class="signal-dot signal-pulse"></span><span>' + localizedHtml("ACTIVE STREAM // 162 BPM") + '</span></div><div class="text-[12px] text-[var(--ink-secondary)]">' + localizedHtml("Color is reserved strictly for live state, never decoration.") + '</div></div>' +
              '</div>'
            : '<div class="conv-ui-demo grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-[#F9FAFB] border border-[#E5E7EB]">' +
                '<div class="conv-card space-y-2"><span class="conv-badge">' + localizedHtml("Featured") + '</span><h3 class="text-[17px] font-semibold m-0">' + localizedHtml("Rounded Drop-Shadow Card") + '</h3><p class="text-[12px] text-[#6B7280] m-0">' + localizedHtml("Heavy elevation shadows, 10px border-radius, bouncy hover scale.") + '</p><button type="button" class="conv-btn">' + localizedHtml("Get Started →") + '</button></div>' +
                '<div class="conv-card space-y-2"><span class="conv-badge" style="background:#FEF3C7;color:#B45309;">' + localizedHtml("Metric") + '</span><div class="text-[24px] font-bold">1,154 km</div><div class="text-[12px] text-[#6B7280]">' + localizedHtml("Proportional digits shift horizontally on live updates.") + '</div></div>' +
                '<div class="conv-card space-y-2"><span class="conv-badge" style="background:#DCFCE7;color:#15803D;">' + localizedHtml("Online") + '</span><div class="text-[14px] font-medium">' + localizedHtml("Multi-color Status Badges") + '</div><p class="text-[12px] text-[#6B7280] m-0">' + localizedHtml("Multiple competing accent hues dilute visual hierarchy.") + '</p></div>' +
              '</div>') +
          '<div class="pt-2 space-y-1.5">' +
            '<div class="flex justify-between telemetry text-[10px] text-[var(--ink-muted)]"><span>' + localizedHtml("SPEC-SHEET VIEWPORT DENSITY RATIO") + '</span><span>' + localizedHtml("45% WHITESPACE · 40% INK · 12% TELEMETRY · 3% SIGNAL") + '</span></div>' +
            '<div class="flex h-[18px] border border-[var(--line-hairline)] telemetry text-[9px]">' +
              '<div style="width:45%;background:var(--bg-canvas);" class="flex items-center justify-center border-r border-[var(--line-hairline)]">' + localizedHtml("45% VOID") + '</div>' +
              '<div style="width:40%;background:var(--bg-surface);" class="flex items-center justify-center border-r border-[var(--line-hairline)]">' + localizedHtml("40% STRUCTURAL INK") + '</div>' +
              '<div style="width:12%;background:var(--line-faint);" class="flex items-center justify-center border-r border-[var(--line-hairline)]">12%</div>' +
              '<div style="width:3%;background:var(--signal-accent);color:var(--bg-canvas);" class="flex items-center justify-center">3</div>' +
            '</div>' +
          '</div>' +
        '</section>';
    }
  }

  /* =======================================================================
     13. WORKSPACE 09: UI_KIT RENDERERS
     ======================================================================= */
  function renderRotaryKnob() {
    const svg = $('uiRotarySvg');
    if (!svg) return;
    clearNode(svg);
    const val = state.knobVal, deg = -135 + (val / 100) * 270;
    for (let i = 0; i < 24; i++) {
      const a = ((-135 + (i / 23) * 270) * Math.PI) / 180;
      const x1 = 60 + 44 * Math.cos(a), y1 = 60 + 44 * Math.sin(a);
      const x2 = 60 + 50 * Math.cos(a), y2 = 60 + 50 * Math.sin(a);
      const lit = (i / 23) * 100 <= val;
      svg.appendChild(svgEl('line', {
        x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1),
        stroke: lit ? 'var(--signal-accent)' : 'var(--line-hairline)', 'stroke-width': 1.2
      }));
    }
    const rad = (deg * Math.PI) / 180;
    const px = 60 + 30 * Math.cos(rad), py = 60 + 30 * Math.sin(rad);
    svg.appendChild(svgEl('circle', { cx: 60, cy: 60, r: 36, fill: 'var(--bg-surface)', stroke: 'var(--ink-primary)', 'stroke-width': 1 }));
    svg.appendChild(svgEl('line', { x1: 60, y1: 60, x2: px.toFixed(1), y2: py.toFixed(1), stroke: 'var(--signal-accent)', 'stroke-width': 1.6 }));
    svg.appendChild(svgEl('rect', { x: 58, y: 58, width: 4, height: 4, fill: 'var(--ink-primary)' }));
    svg.setAttribute('aria-valuenow', String(val));
    const rr = $('uiRotaryReadout');
    if (rr) rr.textContent = 'VAL ' + String(val).padStart(3, '0') + ' // ' + (deg >= 0 ? '+' : '') + Math.round(deg) + '°';
  }

  function renderStatusMatrix() {
    const m = $('uiStatusMatrix');
    if (!m) return;
    m.innerHTML = state.matrixStates.map(function (st, i) {
      const number = String(i + 1).padStart(2, '0');
      return '<button type="button" class="status-node telemetry" data-midx="' + i + '" data-st="' + st + '" aria-label="' + number + ' // ' + localizedHtml(st) + '">' + number + '</button>';
    }).join('');
  }

  function updateSplitReadout() {
    const box = $('uiSplitBox');
    if (!box) return;
    const w = Math.max(1, box.getBoundingClientRect().width - 9);
    const pA = Math.round(state.splitPct), pB = 100 - pA;
    const l = $('uiSplitLeft'); if (l) l.style.width = pA + '%';
    const r = $('uiSplitReadout'); if (r) r.textContent = pA + '% / ' + pB + '%';
    const a = $('uiSplitPxA'); if (a) a.textContent = Math.round((w * pA) / 100) + ' PX';
    const b = $('uiSplitPxB'); if (b) b.textContent = Math.round((w * pB) / 100) + ' PX';
    const vu = $('uiSplitVu');
    if (vu) {
      let s = '';
      const lit = Math.round((pB / 100) * 12);
      for (let i = 0; i < 12; i++) s += '<span class="' + (i < lit ? (i >= 9 ? 'is-peak' : 'is-on') : '') + '"></span>';
      vu.innerHTML = s;
    }
  }

  function renderUIKit() {
    renderRotaryKnob();
    renderStatusMatrix();
    updateSplitReadout();
  }

  /* =======================================================================
     14. COMMAND PALETTE (⌘K)
     ======================================================================= */
  function getCmdItems(): CommandItem[] {
    const descriptions: Record<Sys05Workspace, string> = {
      index: '162 BPM Score & 8-Project Spec Sheet',
      geomap: 'Korea–Japan Vector Cartography',
      transit: 'Railway Simulation & Line Specifications',
      matrix: 'Architecture Bus & Token Studio',
      labsig: '16×6 WebAudio Synth & Comms',
      timeline: '2023–2026 Gantt Release Ledger',
      typespec: 'Multilingual Type & SVG Cover',
      research: 'JP Web · Swiss Grid · ETM Manifesto',
      uikit: 'Precision Controls & Kinetic Motion Lab',
    };
    const workspaceItems = WORKSPACES.map((ws) => ({
      g: 'WS',
      l: workspaceLabel(ws) + ' — ' + t(descriptions[ws]),
      search: (['en', 'ko', 'ja'] as const).map((lang) =>
        workspaceLabel(ws, lang) + ' ' + translateSys05(lang, descriptions[ws]),
      ).join(' '),
      fn: () => setWorkspace(ws),
    }));
    const actions = [
      { g: 'HUD', l: 'Toggle Mechanical Foley SFX (M)', fn: function () { const b = $('sfxToggleBtn'); if (b) b.click(); } },
      { g: 'HUD', l: 'Toggle 1px Cursor Crosshair (C)', fn: function () { const b = $('xhairToggleBtn'); if (b) b.click(); } },
      { g: 'HUD', l: 'Toggle 12-Col Swiss Grid Overlay (G)', fn: toggleGridOverlay },
      { g: 'THEME', l: 'Theme: PAPER (Off-White + Signal Blue)', fn: function () { setTheme('paper'); } },
      { g: 'THEME', l: 'Theme: VERMILION (Warm Paper + Vermilion)', fn: function () { setTheme('vermilion'); } },
      { g: 'THEME', l: 'Theme: OBSIDIAN (Dark Oscilloscope)', fn: function () { setTheme('obsidian'); } },
      { g: 'THEME', l: 'Theme: BLUEPRINT (Cyanotype Schematic)', fn: function () { setTheme('blueprint'); } },
      { g: 'LANG', l: 'Language: KO / 한국어', fn: function () { setLanguage('ko'); } },
      { g: 'LANG', l: 'Language: JA / 日本語', fn: function () { setLanguage('ja'); } },
      { g: 'LANG', l: 'Language: EN / English', fn: function () { setLanguage('en'); } },
      { g: 'LINK', l: 'Copy Email: joyksan@gmail.com', fn: function () { copyText(OWNER.email); } },
      { g: 'LINK', l: 'Open GitHub: github.com/joyksan ↗', fn: function () { window.open(OWNER.github, '_blank', 'noopener,noreferrer'); } },
      { g: 'LINK', l: 'Open X: @bmukna ↗', fn: function () { window.open(OWNER.x, '_blank', 'noopener,noreferrer'); } }
    ];
    const intro = 'Open the optical viewfinder and design introduction';
    return [
      { g: 'WS', l: 'INTRO — ' + t(intro), search: intro, fn: () => setWorkspace('home') },
      ...workspaceItems,
      ...actions.map((action) => ({ ...action, l: t(action.l), search: action.l })),
    ];
  }

  function openCmd() {
    state.cmdOpen = true;
    state.cmdSelected = 0;
    const bd = $('cmdBackdrop'); if (bd) bd.classList.add('is-open');
    const inp = $('cmdInput');
    if (inp) { inp.value = ''; later(function () { inp.focus(); }, 15); }
    renderCmdList('');
  }
  function closeCmd() {
    state.cmdOpen = false;
    const bd = $('cmdBackdrop'); if (bd) bd.classList.remove('is-open');
  }
  function renderCmdList(q: string) {
    const qq = q.trim().normalize('NFKC').toLowerCase();
    state.cmdFiltered = getCmdItems().filter(function (x) { return !qq || [x.l, x.g, t(x.g), x.search].some((label) => label.normalize('NFKC').toLowerCase().includes(qq)); });
    state.cmdSelected = Math.min(state.cmdSelected, Math.max(0, state.cmdFiltered.length - 1));
    const cl = $('cmdList');
    if (!cl) return;
    cl.innerHTML = state.cmdFiltered.map(function (it, i) {
      return '<button type="button" class="cmd-item' + (i === state.cmdSelected ? ' is-selected' : '') + '" data-cidx="' + i + '">' +
        '<span class="flex items-center gap-3 min-w-0"><span class="spec-label text-[10px] text-[var(--ink-muted)] w-[48px] shrink-0" lang="en">' + esc(it.g) + '</span><span class="text-[12px] truncate">' + esc(it.l) + '</span></span>' +
        '<span class="cmd-ret telemetry text-[11px]">↵</span></button>';
    }).join('') || '<div class="p-4 telemetry text-[11px] text-[var(--ink-muted)] text-center">' + localizedHtml("NO MATCH") + '</div>';
  }

  /* =======================================================================
     15. SINGLE SHARED MASTER ANIMATION & CLOCK LOOP (ZERO OVERLAPPING TIMERS)
     ======================================================================= */
  let lastMs = performance.now(), heroAcc = 0, labAcc = 0, lastClockSec = -1;

  function masterLoop(now: number) {
    const dt = Math.min(80, Math.max(0, now - lastMs));
    lastMs = now;

    // 1. Live KST Clock (updated ~10Hz)
    const d = new Date();
    const tenths = Math.floor(d.getMilliseconds() / 100);
    if (tenths !== lastClockSec) {
      lastClockSec = tenths;
      const clk = $('kstClock');
      if (clk) {
        clk.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0') + '.' + tenths;
      }
    }

    // 2. 01 INDEX 162 BPM MIDI Score & Meters
    if (state.heroRunning && state.ws === 'index') {
      const heroStepMs = (60 / 162 / 4) * 1000;
      heroAcc += dt;
      if (heroAcc >= heroStepMs) {
        heroAcc %= heroStepMs;
        state.heroStep = (state.heroStep + 1) % 16;
        const freqs = [110, 220, 660, 440];
        for (let ch = 0; ch < 4; ch++) {
          if (state.heroGrid[ch][state.heroStep] === 1) {
            state.meterLevels[ch] = 0.85 + Math.random() * 0.15;
            if (state.heroAudioSync) playSynthVoice(freqs[ch], ch === 2 ? 0.06 : 0.16, ch === 0 ? 'sine' : 'triangle', 0.1);
          }
        }
        renderHeroMidiSvg();
      }
      for (let ch = 0; ch < 4; ch++) state.meterLevels[ch] = Math.max(0.06, state.meterLevels[ch] * 0.91);
      renderLevelMeters();
    }

    // 3. 05 LAB_SIG 16x6 Sequencer
    if (state.audioPlaying) {
      const labStepMs = (60 / Math.max(60, state.audioBpm) / 4) * 1000;
      labAcc += dt;
      if (labAcc >= labStepMs) {
        labAcc %= labStepMs;
        state.audioStep = (state.audioStep + 1) % 16;
        for (let r = 0; r < 6; r++) {
          if (state.audioPattern[r][state.audioStep] === 1) {
            playSynthVoice(SYNTH_PITCHES[r].freq, 0.22, state.audioWave, 0.14);
          }
        }
        if (state.ws === 'labsig') renderLabSeq();
        else if (state.ws === 'home') publishLabSignal();
      }
    }

    // 4. Cursor Velocity Decay & Hero 1px Waveform Canvas
    state.mouseVel *= 0.92;
    if (state.ws === 'index') {
      if (heroWaveW <= 0 || heroWaveH <= 0) resizeHeroWave();
      if (heroWaveCtx && heroWaveW > 0 && heroWaveH > 0) {
        const cs = getComputedStyle(root);
        heroWaveCtx.fillStyle = cs.getPropertyValue('--bg-canvas').trim();
        heroWaveCtx.fillRect(0, 0, heroWaveW, heroWaveH);
        const mid = Math.floor(heroWaveH / 2) + 0.5;
        heroWaveCtx.strokeStyle = cs.getPropertyValue('--line-faint').trim();
        heroWaveCtx.lineWidth = 1;
        heroWaveCtx.beginPath(); heroWaveCtx.moveTo(0, mid); heroWaveCtx.lineTo(heroWaveW, mid); heroWaveCtx.stroke();

        heroWaveCtx.strokeStyle = state.heroAudioSync ? cs.getPropertyValue('--signal-accent').trim() : cs.getPropertyValue('--ink-primary').trim();
        heroWaveCtx.beginPath();
        const amp = Math.min(12, 2.2 + state.mouseVel * 0.35 + state.meterLevels[3] * 6);
        for (let i = 0; i <= 72; i++) {
          const t = i / 72, x = t * heroWaveW;
          const y = mid + Math.sin(t * 22 + now * 0.006) * amp * Math.sin(t * Math.PI);
          if (i === 0) heroWaveCtx.moveTo(x, y); else heroWaveCtx.lineTo(x, y);
        }
        heroWaveCtx.stroke();
      }
    }

    // 5. 05 LAB_SIG Dual 1px Canvas Scope / FFT
    if (state.ws === 'labsig') {
      if (scopeW <= 0 || scopeH <= 0) resizeLabScope();
      if (scopeCtx && scopeW > 0 && scopeH > 0) {
        const cs = getComputedStyle(root);
        scopeCtx.fillStyle = cs.getPropertyValue('--bg-canvas').trim();
        scopeCtx.fillRect(0, 0, scopeW, scopeH);
        scopeCtx.strokeStyle = cs.getPropertyValue('--line-faint').trim();
        scopeCtx.lineWidth = 1;
        scopeCtx.beginPath(); scopeCtx.moveTo(0, scopeH / 2); scopeCtx.lineTo(scopeW, scopeH / 2); scopeCtx.stroke();
        const ink = cs.getPropertyValue('--ink-primary').trim();
        const sig = cs.getPropertyValue('--signal-accent').trim();

        if (state.scopeMode === 'fft') {
          const bins = 48;
          const data = new Uint8Array(aAnalyser ? aAnalyser.frequencyBinCount : 256);
          if (aAnalyser && state.audioPlaying) aAnalyser.getByteFrequencyData(data);
          for (let i = 0; i < bins; i++) {
            const v = (aAnalyser && state.audioPlaying) ? data[i * 2] / 255 : (Math.sin(now * 0.004 + i * 0.35) * 0.08 + 0.1);
            const x = (i / bins) * scopeW + 4, h = Math.max(2, v * (scopeH - 24));
            scopeCtx.strokeStyle = v > 0.45 ? sig : ink;
            scopeCtx.beginPath(); scopeCtx.moveTo(x, scopeH - 10); scopeCtx.lineTo(x, scopeH - 10 - h); scopeCtx.stroke();
          }
        } else {
          const data = new Uint8Array(aAnalyser ? aAnalyser.fftSize : 256);
          if (aAnalyser && state.audioPlaying) aAnalyser.getByteTimeDomainData(data);
          scopeCtx.strokeStyle = state.audioPlaying ? sig : ink;
          scopeCtx.beginPath();
          for (let i = 0; i < data.length; i++) {
            const norm = (aAnalyser && state.audioPlaying) ? (data[i] - 128) / 128 : Math.sin(i * 0.08 + now * 0.005) * 0.1;
            const x = (i / (data.length - 1)) * scopeW, y = norm * (scopeH * 0.42) + scopeH / 2;
            if (i === 0) scopeCtx.moveTo(x, y); else scopeCtx.lineTo(x, y);
          }
          scopeCtx.stroke();
        }
      }
    }

    animate(masterLoop);
  }

  /* =======================================================================
     16. DELEGATED EVENT BINDINGS & KEYBOARD SHORTCUT GUARDS
     ======================================================================= */
  function bindEvents() {
    function on<Id extends string, K extends keyof HTMLElementEventMap>(
      id: Id,
      evt: K,
      handler: (this: InstrumentElement<Id>, event: HTMLElementEventMap[K]) => void,
      options?: AddEventListenerOptions,
    ) {
      const el = $(id);
      if (el) el.addEventListener(evt, (event) => handler.call(el, event as HTMLElementEventMap[K]), {
        ...options,
        signal: events.signal,
      });
    }

    // Top HUD
    on('brandHomeBtn', 'click', function () { setWorkspace('home'); });
    on('workspaceNav', 'click', function (e) { const b = closestTarget(e, '[data-ws]'); if (b) setWorkspace(b.getAttribute('data-ws')); });
    on('themeCycleBtn', 'click', function () { setTheme(THEMES[(THEMES.indexOf(state.theme) + 1) % THEMES.length]); });
    on('langSwitcher', 'click', function (e) { const b = closestTarget(e, '[data-lang]'); if (b) setLanguage(b.getAttribute('data-lang')); });
    on('gridOverlayBtn', 'click', toggleGridOverlay);
    on('cmdOpenBtn', 'click', openCmd);
    on('footerCmdBtn', 'click', openCmd);

    on('sfxToggleBtn', 'click', function () {
      state.sfxOn = !state.sfxOn;
      this.classList.toggle('is-active', state.sfxOn);
      this.innerHTML = state.sfxOn ? '<span class="brk">[</span>SFX:ON<span class="brk">]</span>' : '[SFX]';
      if (state.sfxOn) { ensureAudio(); playFoley('switch'); }
      pushToast(t('MECHANICAL SFX') + ' -> ' + t(state.sfxOn ? 'ON' : 'OFF'), 'INFO');
    });

    on('xhairToggleBtn', 'click', function () {
      state.xhairOn = !state.xhairOn;
      const ov = $('xhairOverlay'); if (ov) ov.classList.toggle('is-on', state.xhairOn);
      this.classList.toggle('is-active', state.xhairOn);
      this.innerHTML = state.xhairOn ? '<span class="brk">[</span>XHAIR:ON<span class="brk">]</span>' : '[XHAIR]';
      playFoley('switch');
      pushToast(t('1PX CROSSHAIR') + ' -> ' + t(state.xhairOn ? 'ON' : 'OFF'), 'INFO');
    });

    on('toggleLogBtn', 'click', function () {
      state.logOpen = !state.logOpen;
      const dr = $('telemetryLogDrawer'); if (dr) dr.classList.toggle('hidden', !state.logOpen);
      renderControlCopy('toggleLogBtn');
      playFoley('switch');
    });
    on('clearLogBtn', 'click', function () { state.logs = []; const l = $('eventLogList'); if (l) l.innerHTML = ''; });

    // Global delegated buttons (copy email, jump workspace)
    root.addEventListener('click', function (e) {
      if (closestTarget(e, '[data-copy-email]')) { playFoley('detent'); copyText(OWNER.email); }
      const jw = closestTarget(e, '[data-jump-ws]');
      if (jw) setWorkspace(jw.getAttribute('data-jump-ws'));
      if (closestTarget(e, '#ws-transit [data-line], #ws-transit [data-route-spec]')) playFoley('detent');
    }, { signal: events.signal });

    // Pointer telemetry & crosshair
    let lastMX = 0, lastMY = 0;
    listenWindow('pointermove', function (e) {
      state.mouseVel = Math.min(36, state.mouseVel + Math.hypot(e.clientX - lastMX, e.clientY - lastMY) * 0.25);
      lastMX = e.clientX; lastMY = e.clientY;
      state.cursorX = Math.round(e.clientX); state.cursorY = Math.round(e.clientY);
      const tc = $('telCursor');
      if (tc && state.ws === 'index') tc.textContent = 'X:' + String(state.cursorX).padStart(3, '0') + ' Y:' + String(state.cursorY).padStart(3, '0');
      if (state.xhairOn) {
        const h = $('xhairH'), v = $('xhairV'), t = $('xhairTag');
        if (h) h.style.top = state.cursorY + 'px';
        if (v) v.style.left = state.cursorX + 'px';
        if (t) {
          t.style.left = Math.min(window.innerWidth - 110, state.cursorX) + 'px';
          t.style.top = Math.min(window.innerHeight - 36, state.cursorY) + 'px';
          t.textContent = 'X:' + String(state.cursorX).padStart(4, '0') + ' Y:' + String(state.cursorY).padStart(4, '0');
        }
      }
    });

    // Scroll ArcGauge & Telemetry
    listenWindow('scroll', function () {
      const sy = Math.round(window.scrollY || 0);
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, Math.round((sy / maxS) * 100)));
      const ts = $('telScroll'); if (ts) ts.textContent = String(sy).padStart(5, '0') + ' PX';
      const ap = $('scrollArcPath'); if (ap) ap.setAttribute('stroke-dashoffset', (213.63 * (1 - pct / 100)).toFixed(2));
      const at = $('scrollArcText'); if (at) at.textContent = String(pct).padStart(2, '0') + '%';
    }, { passive: true });

    // 01 INDEX
    on('idxRunBtn', 'click', function () {
      state.heroRunning = !state.heroRunning;
      renderControlCopy('idxRunBtn');
      playFoley('switch');
    });
    on('idxAudioSyncBtn', 'click', function () {
      state.heroAudioSync = !state.heroAudioSync;
      if (state.heroAudioSync) ensureAudio();
      this.classList.toggle('is-signal', state.heroAudioSync);
      renderControlCopy('idxAudioSyncBtn');
    });
    on('heroMidiSvg', 'click', function (e) {
      const cell = closestTarget(e, '[data-hrow]');
      if (!cell) return;
      const r = Number(cell.getAttribute('data-hrow')), s = Number(cell.getAttribute('data-hstep'));
      state.heroGrid[r][s] = state.heroGrid[r][s] ? 0 : 1;
      playFoley('detent');
      renderHeroMidiSvg();
    });
    on('idxCatBar', 'click', function (e) {
      const b = closestTarget(e, '[data-icat]'); if (!b) return;
      state.idxCat = b.getAttribute('data-icat') ?? state.idxCat;
      renderChoiceLabels('data-icat', state.idxCat);
      playFoley('switch'); renderIndexArchive();
    });
    on('idxSearchInput', 'input', function (e) { state.idxQuery = valueOf(e); renderIndexArchive(); });
    on('idxSortSelect', 'change', function (e) { state.idxSort = valueOf(e); renderIndexArchive(); });
    on('idxArchiveMount', 'click', function (e) {
      const row = closestTarget(e, '[data-pid]');
      if (!row) return;
      const id = row.getAttribute('data-pid');
      state.idxFocusIdx = Number(row.getAttribute('data-pidx')) || 0;
      state.idxExpanded = state.idxExpanded === id ? null : id;
      playFoley('detent'); renderIndexArchive();
    });

    // 02 GEO_MAP
    on('geoLayerBar', 'click', function (e) {
      const b = closestTarget(e, '[data-glayer]'); if (!b) return;
      const k = b.getAttribute('data-glayer') as keyof typeof state.geoLayers;
      state.geoLayers[k] = !state.geoLayers[k];
      b.classList.toggle('is-active', state.geoLayers[k]);
      b.setAttribute('aria-pressed', String(state.geoLayers[k]));
      b.textContent = checkedLabel(state.geoLayers[k], k.toUpperCase());
      playFoley('detent'); renderGeoMap();
    });
    on('geoMeasureBtn', 'click', function () {
      state.geoMeasureOn = !state.geoMeasureOn;
      this.classList.toggle('is-signal', state.geoMeasureOn);
      this.setAttribute('aria-pressed', String(state.geoMeasureOn));
      renderControlCopy('geoMeasureBtn');
      const st = $('geoStage'); if (st) st.classList.toggle('is-measuring', state.geoMeasureOn);
      if (state.geoMeasureOn) { state.geoMeasurePts = []; renderGeoMeasure(); }
      playFoley('switch');
    });
    on('geoClearMeasBtn', 'click', function () { state.geoMeasurePts = []; renderGeoMeasure(); });
    function zoomGeo(f: number, cx?: number, cy?: number) {
      const prev = state.geoZoom, next = Math.min(4.5, Math.max(0.75, prev * f));
      const px = cx !== undefined ? cx : GEO_W / 2, py = cy !== undefined ? cy : GEO_H / 2;
      state.geoPanX = px - (px - state.geoPanX) * (next / prev);
      state.geoPanY = py - (py - state.geoPanY) * (next / prev);
      state.geoZoom = next; updateGeoTransform();
    }
    on('geoZoomIn', 'click', function () { zoomGeo(1.25); });
    on('geoZoomOut', 'click', function () { zoomGeo(0.8); });
    on('geoResetBtn', 'click', function () {
      state.geoZoom = 1; state.geoPanX = 0; state.geoPanY = 0; state.geoSelectedId = 'ICN';
      state.geoMeasurePts = [{ lat: 37.5665, lon: 126.9780, label: 'ICN' }, { lat: 35.6762, lon: 139.6503, label: 'TYO' }];
      renderGeoMap();
    });
    on('geoMeasFromHereBtn', 'click', function () {
      const w = GEO_WAYPOINTS.find(function (x) { return x.id === state.geoSelectedId; }) || GEO_WAYPOINTS[0];
      state.geoMeasureOn = true;
      const mb = $('geoMeasureBtn');
      mb?.classList.add('is-signal');
      mb?.setAttribute('aria-pressed', 'true');
      renderControlCopy('geoMeasureBtn');
      const st = $('geoStage'); if (st) st.classList.add('is-measuring');
      state.geoMeasurePts = [{ lat: w.lat, lon: w.lon, label: w.id }];
      renderGeoMeasure();
    });
    on('geoQuickList', 'click', function (e) {
      const b = closestTarget(e, '[data-qnode]'); if (!b) return;
      state.geoSelectedId = b.getAttribute('data-qnode') ?? state.geoSelectedId;
      const sel = GEO_WAYPOINTS.find(function (x) { return x.id === state.geoSelectedId; });
      if (sel) state.geoMeasurePts = [{ lat: 37.5665, lon: 126.9780, label: 'ICN' }, { lat: sel.lat, lon: sel.lon, label: sel.id }];
      playFoley('detent'); renderGeoMap();
    });

    const geoStage = $('geoStage'), geoSvg = $('geoMainSvg');
    let gDrag = false, gSX = 0, gSY = 0, gPX = 0, gPY = 0, gMoved = 0;
    function clientToGeo(cx: number, cy: number) {
      const point = geoSvg && svgPointer(geoSvg, cx, cy);
      if (!point) return null;
      return {
        sx: point.x, sy: point.y,
        x: (point.x - state.geoPanX) / state.geoZoom,
        y: (point.y - state.geoPanY) / state.geoZoom,
      };
    }
    if (geoStage && geoSvg) {
      geoStage.addEventListener('pointerdown', function (event) {
        if (event.button !== 0) return;
        gDrag = true; gMoved = 0; gSX = event.clientX; gSY = event.clientY; gPX = state.geoPanX; gPY = state.geoPanY;
      });
      geoStage.addEventListener('pointermove', function (event) {
        const cursor = clientToGeo(event.clientX, event.clientY);
        if (!cursor) return;
        const { lat, lon } = geoUnproj(cursor.x, cursor.y);
        const readout = $('geoHoverCoord');
        if (readout) readout.textContent = `LAT ${lat.toFixed(3)}°N // LON ${lon.toFixed(3)}°E`;
        const altitude = $('geoHoverAltitude'), estimate = sampleAlt(lat, lon);
        if (altitude) altitude.textContent = `EST. ${estimate >= 0 ? '+' : ''}${estimate} M`;
        $('gLayerCrosshair')?.setAttribute('visibility', 'visible');
        $('geoCrossHorizontal')?.setAttribute('d', `M0 ${cursor.sy}H${GEO_W}`);
        $('geoCrossVertical')?.setAttribute('d', `M${cursor.sx} 0V${GEO_H}`);
      });
      geoStage.addEventListener('pointerleave', () => $('gLayerCrosshair')?.setAttribute('visibility', 'hidden'));
      geoStage.addEventListener('wheel', function (event) {
        event.preventDefault();
        const cursor = clientToGeo(event.clientX, event.clientY);
        if (cursor) zoomGeo(event.deltaY < 0 ? 1.15 : 0.87, cursor.sx, cursor.sy);
      }, { passive: false });
    }
    listenWindow('pointercancel', () => { gDrag = false; });
    listenWindow('pointermove', function (event) {
      if (!gDrag || !geoSvg) return;
      const matrix = geoSvg.getScreenCTM();
      if (!matrix) return;
      gMoved = Math.hypot(event.clientX - gSX, event.clientY - gSY);
      if (gMoved > 4) {
        state.geoPanX = gPX + (event.clientX - gSX) / matrix.a;
        state.geoPanY = gPY + (event.clientY - gSY) / matrix.d;
        updateGeoTransform();
      }
    });
    listenWindow('pointerup', function (e) {
      if (!gDrag) return;
      gDrag = false;
      if (gMoved <= 4 && geoStage?.contains(e.target as Node) && geoSvg) {
        const nodeEl = closestTarget(e, '[data-geo-node]');
        if (state.geoMeasureOn) {
          let pt;
          if (nodeEl) {
            const w = GEO_WAYPOINTS.find(function (x) { return x.id === nodeEl.getAttribute('data-geo-node'); });
            if (w) pt = { lat: w.lat, lon: w.lon, label: w.id };
          } else {
            const c = clientToGeo(e.clientX, e.clientY);
            if (!c) return;
            const ll = geoUnproj(c.x, c.y);
            pt = { lat: ll.lat, lon: ll.lon, label: '' };
          }
          if (pt) {
            if (state.geoMeasurePts.length >= 4) state.geoMeasurePts = [];
            state.geoMeasurePts.push(pt);
            playFoley('detent'); renderGeoMeasure();
          }
        } else if (nodeEl) {
          state.geoSelectedId = nodeEl.getAttribute('data-geo-node') ?? state.geoSelectedId;
          const sel = GEO_WAYPOINTS.find(function (x) { return x.id === state.geoSelectedId; });
          if (sel) state.geoMeasurePts = [{ lat: 37.5665, lon: 126.9780, label: 'ICN' }, { lat: sel.lat, lon: sel.lon, label: sel.id }];
          playFoley('detent'); renderGeoMap();
        }
      }
    });

    on('geoElevSvg', 'pointermove', function (event) {
      const samples = state.geoProfileSamples;
      const last = samples.at(-1);
      const cursor = svgPointer(this, event.clientX, event.clientY);
      if (!last || !cursor) return;
      const { left, right } = GEO_PROFILE;
      const plotWidth = this.viewBox.baseVal.width - left - right;
      const target = Math.max(0, Math.min(1, (cursor.x - left) / plotWidth)) * last.km;
      const sample = samples.reduce((closest, candidate) => (
        Math.abs(candidate.km - target) < Math.abs(closest.km - target) ? candidate : closest
      ));
      const x = left + sample.km / last.km * plotWidth;
      const line = $('elevScrubL');
      line?.setAttribute('x1', String(x));
      line?.setAttribute('x2', String(x));
      const label = $('elevScrubT');
      if (label) {
        label.setAttribute('x', String(Math.min(x + 6, left + plotWidth - 94)));
        label.textContent = `${sample.km.toFixed(1)} km · ${sample.alt} m`;
      }
      $('elevScrubG')?.setAttribute('visibility', 'visible');
      const point = geoProj(sample.lat, sample.lon);
      const mark = $('gLayerScrubDot');
      if (mark) {
        clearNode(mark);
        const node = svgEl('g', { transform: `translate(${point.x},${point.y})` });
        node.appendChild(svgEl('circle', { r: 5, class: 'geo-map-symbol', fill: 'var(--bg-canvas)', stroke: 'var(--signal-accent)', 'stroke-width': 1.5 }));
        mark.appendChild(node);
      }
    });
    on('geoElevSvg', 'pointerleave', function () {
      $('elevScrubG')?.setAttribute('visibility', 'hidden');
      clearNode($('gLayerScrubDot'));
    });

    // 04 MATRIX
    on('archBusSvg', 'click', function (e) {
      const n = closestTarget(e, '[data-arch]');
      if (!n) return;
      state.archNodeId = n.getAttribute('data-arch') ?? state.archNodeId;
      playFoley('detent'); renderMatrix();
    });
    on('tokenTableMount', 'click', function (e) {
      const b = closestTarget(e, '[data-copy-tok]');
      if (b) { playFoley('detent'); copyText(b.getAttribute('data-copy-tok') ?? ''); }
    });
    on('accentSwatchBar', 'click', function (e) {
      const b = closestTarget(e, '[data-accent]'); if (!b) return;
      const v = b.getAttribute('data-accent') ?? '';
      if (v === 'reset') {
        root.style.removeProperty('--signal-accent');
        root.style.removeProperty('--signal-soft');
        pushToast(t('ACCENT -> THEME DEFAULT'), 'INFO');
      } else if (v && /^#[0-9A-Fa-f]{6}$/.test(v)) {
        const rr = parseInt(v.slice(1, 3), 16);
        const gg = parseInt(v.slice(3, 5), 16);
        const bb = parseInt(v.slice(5, 7), 16);
        root.style.setProperty('--signal-accent', v);
        root.style.setProperty('--signal-soft', 'rgba(' + rr + ', ' + gg + ', ' + bb + ', 0.14)');
        pushToast(t('ACCENT OVERRIDE') + ' -> ' + v, 'SIGNAL');
      }
      playFoley('switch');
      renderTokens();
    });
    on('gridSimBar', 'click', function (e) {
      const b = closestTarget(e, '[data-gsim]'); if (!b) return;
      state.simWidth = Number(b.getAttribute('data-gsim')) || 1440;
      root.querySelectorAll('#gridSimBar [data-gsim]').forEach(function (x) {
        const w = Number(x.getAttribute('data-gsim'));
        const act = w === state.simWidth;
        x.classList.toggle('is-active', act);
        x.innerHTML = act ? '<span class="brk">[</span>' + w + 'px<span class="brk">]</span>' : (w + 'px');
      });
      playFoley('switch');
      renderGridSim();
    });

    // 05 LAB_SIG
    on('labPlayBtn', 'click', function () {
      state.audioPlaying = !state.audioPlaying;
      publishLabSignal();
      if (state.audioPlaying) ensureAudio();
      renderControlCopy('labPlayBtn');
      this.classList.toggle('is-signal', !state.audioPlaying);
      playFoley('switch');
      pushToast(t('SYNTH SEQUENCER') + ' -> ' + t(state.audioPlaying ? 'RUNNING' : 'STOPPED'), state.audioPlaying ? 'SIGNAL' : 'INFO');
    });
    on('labBpmSlider', 'input', function () {
      state.audioBpm = Number(this.value) || 162;
      const bv = $('labBpmVal'); if (bv) bv.textContent = String(state.audioBpm);
    });
    on('labWaveSelect', 'change', function () {
      state.audioWave = (this.value || 'triangle') as OscillatorType;
      playFoley('detent');
    });
    on('labLpfSlider', 'input', function () {
      state.audioLpf = Number(this.value) || 5800;
      const lv = $('labLpfVal');
      if (lv) lv.textContent = state.audioLpf >= 1000 ? (state.audioLpf / 1000).toFixed(1) + 'k' : String(state.audioLpf);
      if (aLpf && aCtx) aLpf.frequency.setTargetAtTime(state.audioLpf, aCtx.currentTime, 0.02);
    });
    on('labDlySlider', 'input', function () {
      const pct = Number(this.value) || 0;
      state.audioDelay = pct / 100;
      const dv = $('labDlyVal'); if (dv) dv.textContent = pct + '%';
      if (aFb && aCtx) aFb.gain.setTargetAtTime(Math.max(0.0001, Math.min(0.75, state.audioDelay)), aCtx.currentTime, 0.02);
    });
    on('labPresetSelect', 'change', function () {
      const preset = SYNTH_PRESETS[this.value as keyof typeof SYNTH_PRESETS];
      if (!preset) return;
      state.audioPattern = preset.map(function (r) { return r.slice(); });
      playFoley('switch');
      renderLabSeq();
      pushToast(t('SYNTH PRESET') + ' -> ' + this.value.toUpperCase(), 'INFO');
    });
    on('labClearBtn', 'click', function () {
      state.audioPattern = state.audioPattern.map(function (r) { return r.map(function () { return 0; }); });
      playFoley('switch');
      renderLabSeq();
    });
    on('labSeqMount', 'click', function (e) {
      const cell = closestTarget(e, '[data-lrow]'); if (!cell) return;
      const r = Number(cell.getAttribute('data-lrow'));
      const s = Number(cell.getAttribute('data-lstep'));
      state.audioPattern[r][s] = state.audioPattern[r][s] ? 0 : 1;
      if (state.audioPattern[r][s]) playSynthVoice(SYNTH_PITCHES[r].freq, 0.18, state.audioWave, 0.12);
      else playFoley('detent');
      renderLabSeq();
    });
    on('scopeModeBar', 'click', function (e) {
      const b = closestTarget(e, '[data-scope]'); if (!b) return;
      state.scopeMode = b.getAttribute('data-scope') ?? state.scopeMode;
      renderChoiceLabels('data-scope', state.scopeMode, scopeLabel);
      playFoley('switch');
    });
    on('commsTopicBar', 'click', function (e) {
      const b = closestTarget(e, '[data-ctopic]'); if (!b) return;
      state.commsTopic = b.getAttribute('data-ctopic') ?? state.commsTopic;
      root.querySelectorAll('#commsTopicBar [data-ctopic]').forEach(function (x) {
        x.classList.toggle('is-signal', x.getAttribute('data-ctopic') === state.commsTopic);
      });
      playFoley('detent');
      syncCommsMailto();
    });
    on('cName', 'input', syncCommsMailto);
    on('cEmail', 'input', syncCommsMailto);
    on('cMsg', 'input', syncCommsMailto);
    on('cCopyBriefBtn', 'click', function () {
      const name = $('cName')?.value.trim() || t('(unspecified)');
      const email = $('cEmail')?.value.trim() || t('(unspecified)');
      const msg = $('cMsg')?.value.trim() || t('(no message)');
      const brief = '[BMUKNA // ' + t(state.commsTopic) + ']\n' + t('FROM') + ': ' + name + '\n' + t('REPLY') + ': ' + email + '\n---\n' + msg;
      playFoley('detent');
      copyText(brief, 'COMMS BRIEF COPIED');
    });

    // 06 TIMELINE
    on('tlCatBar', 'click', function (e) {
      const b = closestTarget(e, '[data-tlcat]'); if (!b) return;
      state.tlCat = b.getAttribute('data-tlcat') ?? state.tlCat;
      renderChoiceLabels('data-tlcat', state.tlCat);
      playFoley('switch');
      renderTimeline();
    });
    on('tlScrubSlider', 'input', function () {
      state.tlScrubQ = Number(this.value) || 0;
      renderTimeline();
    });

    // 07 TYPE_SPEC
    function applyTypeSpec() {
      const inp = $('tsSampleInput');
      const wrap = $('tsEditableWrap');
      const wt = Number($('tsWt')?.value ?? 300);
      const trk = (Number($('tsTrk')?.value ?? 1) * 0.01).toFixed(2) + 'em';
      const weight = $('tsWtV'), tracking = $('tsTrkV');
      if (weight) weight.textContent = String(wt);
      if (tracking) tracking.textContent = trk;
      if (inp) {
        inp.style.fontWeight = String(wt);
        inp.style.letterSpacing = trk;
        inp.style.fontFeatureSettings = '"palt" ' + (state.tsPalt ? 1 : 0) + ', "tnum" ' + (state.tsTnum ? 1 : 0) + ', "zero" ' + (state.tsZero ? 1 : 0);
        inp.style.fontVariantNumeric = (state.tsTnum ? 'tabular-nums ' : 'proportional-nums ') + (state.tsZero ? 'slashed-zero' : 'normal');
      }
      if (wrap) wrap.classList.toggle('baseline-bg', state.tsGrid);
    }
    on('tsPaltBtn', 'click', function () {
      state.tsPalt = !state.tsPalt;
      this.classList.toggle('is-active', state.tsPalt);
      renderControlCopy('tsPaltBtn');
      playFoley('detent'); applyTypeSpec();
    });
    on('tsTnumBtn', 'click', function () {
      state.tsTnum = !state.tsTnum;
      this.classList.toggle('is-active', state.tsTnum);
      renderControlCopy('tsTnumBtn');
      playFoley('detent'); applyTypeSpec();
    });
    on('tsZeroBtn', 'click', function () {
      state.tsZero = !state.tsZero;
      this.classList.toggle('is-active', state.tsZero);
      renderControlCopy('tsZeroBtn');
      playFoley('detent'); applyTypeSpec();
    });
    on('tsGridBtn', 'click', function () {
      state.tsGrid = !state.tsGrid;
      this.classList.toggle('is-active', state.tsGrid);
      renderControlCopy('tsGridBtn');
      playFoley('detent'); applyTypeSpec();
    });
    on('tsWt', 'input', applyTypeSpec);
    on('tsTrk', 'input', applyTypeSpec);
    ['covTitleIn', 'covSubIn', 'covCodeIn', 'covStampIn', 'covDensIn'].forEach(function (id) {
      on(id, 'input', renderCoverPreview);
    });
    on('covAccentBtn', 'click', function () {
      state.covAccent = !state.covAccent;
      this.classList.toggle('is-active', state.covAccent);
      renderControlCopy('covAccentBtn');
      playFoley('detent'); renderCoverPreview();
    });
    on('covDownloadBtn', 'click', function () {
      try {
        const svgStr = buildCoverSVG(true);
        const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'bmukna-cover-sys05.svg';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        downloads.add(url);
        later(function () { URL.revokeObjectURL(url); downloads.delete(url); }, 1000);
        playFoley('switch');
        pushToast(t('EXPORTED') + ' -> bmukna-cover-sys05.svg', 'SIGNAL');
      } catch {
        pushToast(t('SVG EXPORT FAILED'), 'WARN');
      }
    });

    // 08 RESEARCH (Delegated for dynamically rendered sub-views)
    on('resSubTabBar', 'click', function (e) {
      const b = closestTarget(e, '[data-rtab]'); if (!b) return;
      state.resTab = b.getAttribute('data-rtab') ?? state.resTab;
      playFoley('switch');
      renderResearch();
    });
    on('resContentMount', 'click', function (e) {
      const rn = closestTarget(e, '[data-rnode]');
      if (rn) {
        state.resNodeId = rn.getAttribute('data-rnode') ?? state.resNodeId;
        playFoley('detent');
        renderResearch();
        return;
      }
      const eb = closestTarget(e, '[data-etm]');
      if (eb) {
        state.etmMode = eb.getAttribute('data-etm') ?? state.etmMode;
        playFoley('switch');
        renderResearch();
      }
    });
    on('resContentMount', 'input', function (e) {
      const t = e.target;
      if (!(t instanceof HTMLInputElement)) return;
      if (t.id === 'swCols' || t.id === 'swGut') {
        if (t.id === 'swCols') state.swissCols = Number(t.value) || 12;
        if (t.id === 'swGut') state.swissGutter = Number(t.value) || 0;
        const cl = $('swColsLbl'); if (cl) cl.textContent = String(state.swissCols);
        const gl = $('swGutLbl'); if (gl) gl.textContent = String(state.swissGutter);
        const gp = $('swGridPreview');
        if (gp) {
          gp.style.gridTemplateColumns = 'repeat(' + state.swissCols + ',1fr)';
          gp.style.gap = state.swissGutter + 'px';
          let colsHtml = '';
          for (let i = 0; i < state.swissCols; i++) {
            colsHtml += '<div class="bg-[var(--signal-soft)] border border-[var(--line-hairline)] h-[160px] flex items-end justify-center pb-1 telemetry text-[8.5px] text-[var(--ink-muted)]">' + (i + 1) + '</div>';
          }
          gp.innerHTML = colsHtml;
        }
      }
    });
    on('resContentMount', 'change', function (e) {
      const t = e.target;
      if (!(t instanceof HTMLSelectElement)) return;
      if (t.id === 'swBase') {
        state.swissBase = Number(t.value) || 8;
        playFoley('detent');
        renderResearch();
      } else if (t.id === 'swRat') {
        state.swissRatio = Number(t.value) || 1.25;
        playFoley('detent');
        renderResearch();
      }
    });

    // 09 UI_KIT
    let rDrag = false, rStartY = 0, rStartVal = 64;
    const rotSvg = $('uiRotarySvg');
    if (rotSvg) {
      rotSvg.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        rDrag = true;
        rStartY = e.clientY;
        rStartVal = state.knobVal;
      });
      rotSvg.addEventListener('wheel', function (e) {
        e.preventDefault();
        const next = Math.max(0, Math.min(100, state.knobVal + (e.deltaY < 0 ? 2 : -2)));
        if (next !== state.knobVal) {
          state.knobVal = next;
          playFoley('detent');
          renderRotaryKnob();
        }
      }, { passive: false });
    }
    listenWindow('pointermove', function (e) {
      if (!rDrag) return;
      const next = Math.max(0, Math.min(100, Math.round(rStartVal + (rStartY - e.clientY) * 0.6)));
      if (next !== state.knobVal) {
        state.knobVal = next;
        renderRotaryKnob();
      }
    });
    listenWindow('pointerup', function () { rDrag = false; });

    on('uiFaderIn', 'input', function () {
      state.faderVal = Number(this.value) || 0;
      renderFaderReadout();
    });
    on('uiTog2Btn', 'click', function () {
      state.tog2 = !state.tog2;
      this.classList.toggle('is-signal', state.tog2);
      renderControlCopy('uiTog2Btn');
      playFoley('switch');
    });
    on('uiTog3Bar', 'click', function (e) {
      const b = closestTarget(e, '[data-t3]'); if (!b) return;
      state.tog3 = b.getAttribute('data-t3') ?? state.tog3;
      renderChoiceLabels('data-t3', state.tog3);
      playFoley('switch');
    });
    on('uiStepDec', 'click', function () {
      state.stepVal = Math.max(0, state.stepVal - 1);
      const sv = $('uiStepVal'); if (sv) sv.textContent = String(state.stepVal).padStart(3, '0');
      playFoley('detent');
    });
    on('uiStepInc', 'click', function () {
      state.stepVal = Math.min(999, state.stepVal + 1);
      const sv = $('uiStepVal'); if (sv) sv.textContent = String(state.stepVal).padStart(3, '0');
      playFoley('detent');
    });
    on('uiChipBar', 'click', function (e) {
      const b = closestTarget(e, '[data-chip]'); if (!b) return;
      b.classList.toggle('is-signal');
      playFoley('detent');
    });
    on('uiRegexInput', 'input', renderInputValidation);
    on('uiToastBar', 'click', function (e) {
      const b = closestTarget(e, '[data-tkind]'); if (!b) return;
      const kind = b.getAttribute('data-tkind');
      playFoley('detent');
      pushToast(t('UI_KIT DISPATCH') + ' // ' + t(kind ?? ''), kind);
    });

    let splitDrag = false;
    const splitHandle = $('uiSplitHandle');
    if (splitHandle) {
      splitHandle.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        splitDrag = true;
        splitHandle.classList.add('is-drag');
      });
    }
    listenWindow('pointermove', function (e) {
      if (!splitDrag) return;
      const box = $('uiSplitBox'); if (!box) return;
      const r = box.getBoundingClientRect();
      const pct = ((e.clientX - r.left) / Math.max(1, r.width)) * 100;
      state.splitPct = Math.max(20, Math.min(80, pct));
      updateSplitReadout();
    });
    listenWindow('pointerup', function () {
      if (!splitDrag) return;
      splitDrag = false;
      if (splitHandle) splitHandle.classList.remove('is-drag');
    });

    on('uiStatusMatrix', 'click', function (e) {
      const b = closestTarget(e, '[data-midx]'); if (!b) return;
      const idx = Number(b.getAttribute('data-midx'));
      const cycle = ['IDLE', 'ACTIVE', 'SYNC', 'FAULT'];
      const next = cycle[(cycle.indexOf(state.matrixStates[idx]) + 1) % cycle.length];
      state.matrixStates[idx] = next;
      playFoley('detent');
      renderStatusMatrix();
    });
    on('uiRaceBtn', 'click', function () {
      state.raceToggle = !state.raceToggle;
      const targetLeft = state.raceToggle ? 'calc(100% - 18px)' : '4px';
      const transitions = [
        'left 680ms cubic-bezier(0.16, 1, 0.3, 1)',
        'left 680ms steps(6, end)',
        'left 680ms linear',
        'left 140ms cubic-bezier(0.16, 1, 0.3, 1)'
      ];
      for (let i = 0; i < 4; i++) {
        const p = $('racePuck' + i);
        if (p) {
          p.style.transition = transitions[i];
          p.style.left = targetLeft;
        }
      }
      playFoley('switch');
    });
    on('uiScrambleBtn', 'click', function () {
      const txt = $('uiScrambleIn')?.value || 'BMUKNA // EDITORIAL SIGNAL 05';
      playFoley('detent');
      scrambleText($('uiScrambleOut'), txt);
    });
    on('uiDrawSlider', 'input', function () {
      const pct = Math.max(0, Math.min(100, Number(this.value) || 0));
      const dv = $('uiDrawVal'); if (dv) dv.textContent = pct + '%';
      const dp = $('uiDrawPath'); if (dp) dp.setAttribute('stroke-dashoffset', String(Math.round(480 * (1 - pct / 100))));
    });
    on('uiShutterBtn', 'click', function () {
      const cells = root.querySelectorAll<HTMLElement>('#uiShutterGrid .shutter-cell');
      cells.forEach(function (c, i) {
        c.classList.remove('is-flash');
        c.style.animationDelay = (i * 42) + 'ms';
        void c.offsetWidth;
        c.classList.add('is-flash');
      });
      playFoley('switch');
    });

    // COMMAND PALETTE & GLOBAL KEYBOARD SHORTCUTS
    on('cmdBackdrop', 'click', function (e) { if (e.target === this) closeCmd(); });
    on('cmdInput', 'input', function () { state.cmdSelected = 0; renderCmdList(this.value); });
    on('cmdList', 'click', function (e) {
      const b = closestTarget(e, '[data-cidx]'); if (!b) return;
      const item = state.cmdFiltered[Number(b.getAttribute('data-cidx'))];
      closeCmd();
      if (item && item.fn) item.fn();
    });

    listenWindow('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (state.cmdOpen) closeCmd(); else openCmd();
        return;
      }
      if (state.cmdOpen) {
        if (e.key === 'Escape') { e.preventDefault(); closeCmd(); return; }
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          state.cmdSelected = (state.cmdSelected + 1) % Math.max(1, state.cmdFiltered.length);
          renderCmdList($('cmdInput')?.value || '');
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          const len = Math.max(1, state.cmdFiltered.length);
          state.cmdSelected = (state.cmdSelected - 1 + len) % len;
          renderCmdList($('cmdInput')?.value || '');
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          const item = state.cmdFiltered[state.cmdSelected];
          closeCmd();
          if (item && item.fn) item.fn();
          return;
        }
        return;
      }

      // Guard single-key shortcuts while typing inside form inputs
      const target = e.target;
      if (target instanceof HTMLElement && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const shortcut = WORKSPACES[Number(e.key) - 1];
      if (e.key.length === 1 && shortcut) {
        setWorkspace(shortcut);
        return;
      }
      const k = e.key.toLowerCase();
      if (k === 't') { setTheme(THEMES[(THEMES.indexOf(state.theme) + 1) % THEMES.length]); return; }
      if (k === 'g') { toggleGridOverlay(); return; }
      if (k === 'm') { const b = $('sfxToggleBtn'); if (b) b.click(); return; }
      if (k === 'c') { const b = $('xhairToggleBtn'); if (b) b.click(); return; }

      // Keyboard row navigation in 01 INDEX
      if (state.ws === 'index') {
        const list = getFilteredProjects();
        if (!list.length) return;
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          state.idxFocusIdx = (state.idxFocusIdx + 1) % list.length;
          renderIndexArchive();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          state.idxFocusIdx = (state.idxFocusIdx - 1 + list.length) % list.length;
          renderIndexArchive();
        } else if (e.key === 'Enter') {
          const target = list[state.idxFocusIdx];
          if (target) {
            e.preventDefault();
            state.idxExpanded = state.idxExpanded === target.id ? null : target.id;
            playFoley('detent');
            renderIndexArchive();
          }
        }
      }
    });

    listenWindow('resize', function () {
      if (state.ws === 'index') resizeHeroWave();
      if (state.ws === 'geomap') { updateGeoTransform(); renderGeoMeasure(); }
      if (state.ws === 'labsig') resizeLabScope();
      if (state.ws === 'uikit') updateSplitReadout();
    });

    applyTypeSpec();
  }

  /* =======================================================================
     17. BOOTSTRAP & INITIALIZATION
     ======================================================================= */
  function init() {
    const goi = $('gridOverlayInner');
    if (goi && !goi.children.length) {
      let cols = '';
      for (let i = 1; i <= 12; i++) {
        cols += '<div class="grid-overlay-col"><span class="telemetry">' + String(i).padStart(2, '0') + '</span></div>';
      }
      goi.innerHTML = cols;
    }
    bindEvents();
    setTheme('paper', true);
    setLanguage(readSys05Locale(), true);
    syncWorkspaceFromLocation(true);
    publishLabSignal();
    renderLevelMeters();
    renderHeroMidiSvg();
    renderIndexArchive();
    logEvent('BMUKNA // SYS.05 ' + t('BOOT COMPLETE') + ' — ' + String(WORKSPACES.length).padStart(2, '0') + ' ' + t('WORKSPACES ONLINE'));
    animate(masterLoop);
  }

  init();
  listenWindow('hashchange', () => syncWorkspaceFromLocation());
  return () => {
    runtime.dispose();
    events.abort();
    scrambleTimers.forEach((timer) => window.clearInterval(timer));
    scrambleTimers.clear();
    downloads.forEach((url) => URL.revokeObjectURL(url));
    if (aCtx) void aCtx.close().catch(() => {});
  };
}
