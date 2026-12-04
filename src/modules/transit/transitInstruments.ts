import { createInstrumentRuntime, translatedText } from "../../engines/prototypeRuntime";
import { useTelemetryStore, type LangCode } from "../../stores/useTelemetryStore";
import { I18N } from "./railDictionary";
import { LINES, ENODEN_TRACK_PTS, YURI_ELEV_PTS, YURI_SEGMENTS, type RouteId, type Station } from "../../data/routes/railGeometry";
import { createRailSimulation, getStationTiming, type Direction, type Train } from "../../engines/railSimulation";
import { getEnodenDatum, getHakoneDatum, enodenShoreDistM, enodenShoreY } from "../../engines/transitTerrain";
import { svgEl } from "../../engines/svgElement";
import { hakoneTerrain, enodenTerrain } from "virtual:transit-terrain";

interface Camera { x: number; y: number; w: number; h: number }

export function startTransitInstruments(root: HTMLDivElement) {
  const runtime = createInstrumentRuntime(root);
  const { element, all, animate, listenWindow } = runtime;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const { getActiveTrains, sampleLineAtKm } = createRailSimulation();

  /* =======================================================================
     03. GLOBAL STATE & CAMERA (SMOOTH ZOOM & PAN)
     ======================================================================= */
  const state = {
    activeLine: "hakone" as RouteId,
    lang: useTelemetryStore.getState().lang,
    simMinutes: LINES.hakone.defaultSimMin,
    speed: 10,
    isPaused: false,
    scheduleTab: "diagram" as "diagram" | "timetable", // 'diagram' | 'timetable'
    selectedStationId: null as string | null,
    lockedTrainId: null as string | null,
    isScrubbing: false,
    // Layer visibility flags
    layers: {
      terrain: true,
      zones: true,
      grid: true,
      labels: true
    },
    // Smooth SVG ViewBox Camera (Base: 0, 0, 960, 540)
    cam: { x: 0, y: 0, w: 960, h: 540 },
    camTarget: { x: 0, y: 0, w: 960, h: 540 },
    isPanning: false,
    panDragged: false,
    panStartClient: { x: 0, y: 0 },
    panStartCam: { x: 0, y: 0 },
    // Enoden street zone active tracker
    enodenStreetActive: null as boolean | null,
    wavePhase: 0
  };

  function pad(n: number, len = 2) {
    return String(Math.floor(Math.abs(n))).padStart(len, "0");
  }

  function formatSimTime(totalMin: number, withSec = true) {
    const m = ((totalMin % 1440) + 1440) % 1440;
    const hh = Math.floor(m / 60);
    const mm = Math.floor(m % 60);
    const ss = Math.floor((m - Math.floor(m)) * 60);
    return withSec ? `${pad(hh)}:${pad(mm)}:${pad(ss)}` : `${pad(hh)}:${pad(mm)}`;
  }

  function stationName(st: Station) {
    return st[state.lang] || st.en;
  }

  /* =======================================================================
     07. STATIC MAP RENDERING PER LINE
     ======================================================================= */
  function buildSurveyGridLayer(lineId: RouteId) {
    const gGrid = element<SVGElement>("layerGrid");
    gGrid.textContent = "";
    for (let x = 80; x < 960; x += 80) {
      for (let y = 80; y < 540; y += 80) {
        gGrid.appendChild(svgEl("line", { x1: x - 3.5, y1: y, x2: x + 3.5, y2: y, stroke: "var(--line-hairline)", "stroke-width": "0.75" }));
        gGrid.appendChild(svgEl("line", { x1: x, y1: y - 3.5, x2: x, y2: y + 3.5, stroke: "var(--line-hairline)", "stroke-width": "0.75" }));
      }
    }
    const line = LINES[lineId];
    for (let i = 0; i < 4; i++) {
      const x = 140 + i * 210;
      const lon = line.lonBounds[0] + (x / 960) * (line.lonBounds[1] - line.lonBounds[0]);
      gGrid.appendChild(svgEl("line", { x1: x, y1: 0, x2: x, y2: 7, stroke: "var(--ink-muted)", "stroke-width": "0.8" }));
      const t = svgEl("text", { x: x + 4, y: 12, "font-family": "var(--font-mono)", "font-size": "8.2", fill: "var(--ink-muted)" });
      t.textContent = `E ${lon.toFixed(3)}°`;
      gGrid.appendChild(t);
    }
    for (let j = 0; j < 3; j++) {
      const y = 95 + j * 175;
      const lat = line.latBounds[0] - (y / 540) * (line.latBounds[0] - line.latBounds[1]);
      gGrid.appendChild(svgEl("line", { x1: 0, y1: y, x2: 7, y2: y, stroke: "var(--ink-muted)", "stroke-width": "0.8" }));
      const t = svgEl("text", { x: 10, y: y + 3, "font-family": "var(--font-mono)", "font-size": "8.2", fill: "var(--ink-muted)" });
      t.textContent = `N ${lat.toFixed(3)}°`;
      gGrid.appendChild(t);
    }
  }

  function buildEnodenStreetZone(isActive: boolean) {
    const gZ = element<SVGElement>("layerZones");
    if (state.activeLine !== "enoden") return;
    gZ.textContent = "";

    const sPts = [{ x: 269, y: 277 }, { x: 284, y: 276 }, { x: 310, y: 290 }, { x: 336, y: 304 }];
    const upper = [], lower = [];
    for (let i = 0; i < sPts.length; i++) {
      const p0 = sPts[Math.max(0, i - 1)], p1 = sPts[Math.min(sPts.length - 1, i + 1)];
      const dx = p1.x - p0.x, dy = p1.y - p0.y, l = Math.hypot(dx, dy) || 1;
      const nx = -dy / l, ny = dx / l;
      upper.push(`${(sPts[i].x + nx * 6.5).toFixed(1)},${(sPts[i].y + ny * 6.5).toFixed(1)}`);
      lower.push(`${(sPts[i].x - nx * 6.5).toFixed(1)},${(sPts[i].y - ny * 6.5).toFixed(1)}`);
    }

    const c = isActive ? "var(--signal-accent)" : "var(--ink-secondary)";
    gZ.appendChild(svgEl("polygon", {
      points: [...upper, ...lower.slice().reverse()].join(" "),
      fill: isActive ? "url(#patStreetActive)" : "url(#patStreetIdle)"
    }));
    gZ.appendChild(svgEl("polyline", { points: upper.join(" "), fill: "none", stroke: c, "stroke-width": isActive ? "1.15" : "0.85" }));
    gZ.appendChild(svgEl("polyline", { points: lower.join(" "), fill: "none", stroke: c, "stroke-width": isActive ? "1.15" : "0.85" }));

    // Route 134 Coastal Highway
    gZ.appendChild(svgEl("path", {
      d: "M 344,314 L 438,334 L 498,340 L 556,332 L 656,315",
      fill: "none", stroke: "var(--transit-rule-strong)", "stroke-width": "0.85", "stroke-dasharray": "5 2.5"
    }));

    // Street-running engineering callout
    gZ.appendChild(svgEl("line", { x1: 284, y1: 269, x2: 300, y2: 228, stroke: c, "stroke-width": "0.8", "stroke-dasharray": "2 2" }));
    gZ.appendChild(svgEl("rect", { x: 298, y: 202, width: 170, height: 24, fill: "var(--bg-canvas)", stroke: isActive ? "var(--signal-accent)" : "var(--line-hairline)", "stroke-width": "0.85" }));
    const t1 = svgEl("text", { x: 304, y: 212.5, lang: "ja", "font-family": "var(--font-sans)", "font-size": "8.5", "font-weight": "500", fill: isActive ? "var(--signal-accent)" : "var(--ink-primary)" });
    t1.textContent = "併用軌道 // STREET-RUNNING";
    const t2 = svgEl("text", { x: 304, y: 222, "font-family": "var(--font-mono)", "font-size": "7.5", fill: isActive ? "var(--signal-accent)" : "var(--ink-secondary)" });
    t2.textContent = "R467 · 450M · MIN RADIUS R=28M";
    gZ.appendChild(t1);
    gZ.appendChild(t2);
  }

  function buildActiveLineMap() {
    const lineId = state.activeLine;
    const gBase = element<SVGElement>("layerBase");
    const gTerrain = element<SVGElement>("layerTerrain");
    const gZones = element<SVGElement>("layerZones");
    const gTrack = element<SVGElement>("layerTrack");
    gBase.textContent = "";
    gTerrain.textContent = "";
    gZones.textContent = "";
    gTrack.textContent = "";

    buildSurveyGridLayer(lineId);

    if (lineId === "hakone") {
      const { contours } = hakoneTerrain;
      contours.forEach((c) => {
        gTerrain.appendChild(svgEl("path", {
          d: c.d, fill: "none",
          stroke: c.isIndex ? "var(--transit-rule-strong)" : "var(--line-faint)",
          "stroke-width": c.isIndex ? "1.05" : "0.7"
        }));
        c.labels.forEach((pt) => {
          const g = svgEl("g", { transform: `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)})` });
          g.appendChild(svgEl("rect", { x: -11, y: -5, width: 22, height: 10, fill: "var(--bg-canvas)" }));
          const t = svgEl("text", { x: 0, y: 2.8, "text-anchor": "middle", "font-family": "var(--font-mono)", "font-size": "8", fill: "var(--ink-muted)" });
          t.textContent = String(c.lvl);
          g.appendChild(t);
          gTerrain.appendChild(g);
        });
      });

      // Hayakawa River
      const riverD = "M 385,155 C 445,222 505,294 568,348 C 626,396 670,446 742,468 C 808,490 878,512 960,528";
      gBase.appendChild(svgEl("path", { d: riverD, fill: "none", stroke: "var(--bg-surface)", "stroke-width": "7" }));
      gBase.appendChild(svgEl("path", { d: riverD, fill: "none", stroke: "var(--transit-rule-strong)", "stroke-width": "0.9", "stroke-dasharray": "6 3" }));

      // 3 Z-Switchback overrun spurs
      const sts = LINES.hakone.stations;
      [{ idx: 2, prev: 1, tag: "SB-1" }, { idx: 3, prev: 2, tag: "SB-2" }, { idx: 4, prev: 3, tag: "SB-3" }].forEach((sb) => {
        const cur = sts[sb.idx], prv = sts[sb.prev];
        const dx = cur.x - prv.x, dy = cur.y - prv.y, l = Math.hypot(dx, dy) || 1;
        const ux = dx / l, uy = dy / l;
        const ex = cur.x + ux * 24, ey = cur.y + uy * 24;
        gZones.appendChild(svgEl("line", { x1: cur.x, y1: cur.y, x2: ex, y2: ey, stroke: "var(--ink-secondary)", "stroke-width": "1.1" }));
        gZones.appendChild(svgEl("line", { x1: ex - uy * 4, y1: ey + ux * 4, x2: ex + uy * 4, y2: ey - ux * 4, stroke: "var(--ink-primary)", "stroke-width": "1.4" }));
        const t = svgEl("text", { x: ex + ux * 11, y: ey + uy * 11 + 3, "text-anchor": "middle", "font-family": "var(--font-mono)", "font-size": "7.8", fill: "var(--ink-secondary)" });
        t.textContent = sb.tag;
        gZones.appendChild(t);
      });

      // Main Hakone Track
      gTrack.appendChild(svgEl("polyline", {
        points: sts.map((s) => `${s.x},${s.y}`).join(" "),
        fill: "none", stroke: "var(--ink-primary)", "stroke-width": "1.55", "stroke-linejoin": "miter"
      }));

      // Hayakawa Bridge Truss (between OH52 & SIG1)
      const s1 = sts[1], s2 = sts[2];
      const bx1 = s1.x + (s2.x - s1.x) * 0.36, by1 = s1.y + (s2.y - s1.y) * 0.36;
      const bx2 = s1.x + (s2.x - s1.x) * 0.56, by2 = s1.y + (s2.y - s1.y) * 0.56;
      const bdx = bx2 - bx1, bdy = by2 - by1, bl = Math.hypot(bdx, bdy) || 1;
      const bnx = -bdy / bl, bny = bdx / bl;
      gZones.appendChild(svgEl("line", { x1: bx1 + bnx * 4, y1: by1 + bny * 4, x2: bx2 + bnx * 4, y2: by2 + bny * 4, stroke: "var(--ink-primary)", "stroke-width": "0.9" }));
      gZones.appendChild(svgEl("line", { x1: bx1 - bnx * 4, y1: by1 - bny * 4, x2: bx2 - bnx * 4, y2: by2 - bny * 4, stroke: "var(--ink-primary)", "stroke-width": "0.9" }));
      const bLbl = svgEl("text", { x: (bx1 + bx2) / 2, y: (by1 + by2) / 2 - 10, "text-anchor": "middle", "font-family": "var(--font-mono)", "font-size": "7.8", fill: "var(--ink-secondary)" });
      bLbl.textContent = "早川橋梁 TRUSS";
      gZones.appendChild(bLbl);

      // Tunnel dashed overlays
      [{ a: 0, b: 1, t0: 0.45, t1: 0.78 }, { a: 3, b: 4, t0: 0.28, t1: 0.65 }, { a: 5, b: 6, t0: 0.35, t1: 0.70 }].forEach((tun) => {
        const pA = sts[tun.a], pB = sts[tun.b];
        const x1 = pA.x + (pB.x - pA.x) * tun.t0, y1 = pA.y + (pB.y - pA.y) * tun.t0;
        const x2 = pA.x + (pB.x - pA.x) * tun.t1, y2 = pA.y + (pB.y - pA.y) * tun.t1;
        gZones.appendChild(svgEl("line", { x1, y1, x2, y2, stroke: "var(--bg-canvas)", "stroke-width": "2.4", "stroke-dasharray": "4 3" }));
      });
    }

    if (lineId === "enoden") {
      const { bathy, land, shore } = enodenTerrain;

      // Sea area hatch polygon
      let seaD = `M 0,540 L 0,${enodenShoreY(0).toFixed(1)}`;
      for (let x = 16; x <= 960; x += 16) seaD += ` L ${x},${enodenShoreY(x).toFixed(1)}`;
      seaD += " L 960,540 Z";
      gBase.appendChild(svgEl("path", { d: seaD, fill: "var(--bg-surface)" }));
      gBase.appendChild(svgEl("path", { d: seaD, fill: "url(#patWaterHatch)" }));

      // Bathymetry (-5m..-45m) & Land contours (+10m..+60m)
      bathy.forEach((b) => {
        if (!b.d) return;
        gTerrain.appendChild(svgEl("path", {
          d: b.d, fill: "none",
          stroke: b.isMaj ? "var(--transit-rule-strong)" : "var(--line-hairline)",
          "stroke-width": b.isMaj ? "0.8" : "0.6",
          "stroke-dasharray": b.isMaj ? "4 2.5" : "2 2.5"
        }));
        if (b.label) {
          const g = svgEl("g", { transform: `translate(${b.label.x.toFixed(1)},${b.label.y.toFixed(1)})` });
          g.appendChild(svgEl("rect", { x: -15, y: -5, width: 30, height: 10, fill: "var(--bg-canvas)" }));
          const t = svgEl("text", { x: 0, y: 2.8, "text-anchor": "middle", "font-family": "var(--font-mono)", "font-size": "8", fill: "var(--ink-muted)" });
          t.textContent = `${b.lvl}m`;
          g.appendChild(t);
          gTerrain.appendChild(g);
        }
      });
      land.forEach((c) => {
        if (!c.d) return;
        gTerrain.appendChild(svgEl("path", {
          d: c.d, fill: "none",
          stroke: c.isMaj ? "var(--transit-rule-strong)" : "var(--line-hairline)",
          "stroke-width": c.isMaj ? "0.85" : "0.65"
        }));
      });

      // 0m Shoreline + Enoshima Island + Benten Bridge + Katase River
      if (shore) gBase.appendChild(svgEl("path", { d: shore, fill: "none", stroke: "var(--ink-secondary)", "stroke-width": "1.15" }));
      gBase.appendChild(svgEl("path", { d: "M 204,0 C 208,95 212,175 216,248 C 219,288 221,316 225,335", fill: "none", stroke: "var(--transit-rule-strong)", "stroke-width": "1", "stroke-dasharray": "5 2.5" }));
      gBase.appendChild(svgEl("line", { x1: 234, y1: 334, x2: 243, y2: 400, stroke: "var(--ink-secondary)", "stroke-width": "0.85" }));
      gBase.appendChild(svgEl("line", { x1: 237, y1: 334, x2: 246, y2: 400, stroke: "var(--ink-secondary)", "stroke-width": "0.85" }));
      const enoLbl = svgEl("text", { x: 242, y: 478, "text-anchor": "middle", lang: "ja", "font-family": "var(--font-sans)", "font-size": "10", "font-weight": "500", fill: "var(--ink-primary)" });
      enoLbl.textContent = "江の島 ENOSHIMA";
      gBase.appendChild(enoLbl);

      // Main Enoden Track + Gokurakuji Tunnel
      gTrack.appendChild(svgEl("polyline", {
        points: ENODEN_TRACK_PTS.map((p) => `${p.x},${p.y}`).join(" "),
        fill: "none", stroke: "var(--ink-primary)", "stroke-width": "1.55"
      }));
      gTrack.appendChild(svgEl("line", { x1: 672, y1: 286, x2: 694, y2: 256, stroke: "var(--bg-canvas)", "stroke-width": "2.4", "stroke-dasharray": "3 3" }));

      state.enodenStreetActive = null;
      buildEnodenStreetZone(false);
    }

    if (lineId === "yurikamome") {
      // Tokyo Bay Water Hatch & Fairway
      gBase.appendChild(svgEl("rect", { x: 0, y: 0, width: 960, height: 540, fill: "var(--bg-surface)" }));
      gBase.appendChild(svgEl("rect", { x: 0, y: 0, width: 960, height: 540, fill: "url(#patWaterHatch)" }));
      gBase.appendChild(svgEl("line", { x1: 315, y1: 0, x2: 372, y2: 540, stroke: "var(--transit-rule-strong)", "stroke-width": "0.9", "stroke-dasharray": "6 4" }));

      // Reclaimed Land Polygons & Straight Concrete Seawalls
      [
        "0,0 245,0 245,74 228,118 220,164 218,236 226,272 224,332 198,370 198,425 0,425",
        "444,336 536,336 588,368 638,414 686,436 686,512 536,512 486,464 474,394",
        "698,256 802,256 802,386 764,454 698,454 698,368",
        "736,192 818,108 928,108 928,214 840,242 736,242"
      ].forEach((pts) => {
        gBase.appendChild(svgEl("polygon", { points: pts, fill: "var(--bg-canvas)", stroke: "var(--ink-muted)", "stroke-width": "1.05" }));
      });

      // Hexagonal Daiba Battery No. 6
      gBase.appendChild(svgEl("polygon", { points: "448,284 466,284 475,296 466,308 448,308 439,296", fill: "var(--bg-canvas)", stroke: "var(--ink-secondary)", "stroke-width": "1" }));

      // Clipped Orthogonal Urban Grids ([URBAN] -> layerTerrain)
      ["yuriClipMain", "yuriClipOdaiba", "yuriClipAriake", "yuriClipToyosu"].forEach((clipId) => {
        gTerrain.appendChild(svgEl("rect", { x: 0, y: 0, width: 960, height: 540, fill: "url(#patUrbanGrid)", "clip-path": `url(#${clipId})` }));
      });

      // Master Guideway Track with Overpass White Halo Crossing at (192, 320)
      for (let i = 0; i <= 4; i++) {
        gTrack.appendChild(svgEl("path", { d: YURI_SEGMENTS[i].d, fill: "none", stroke: "var(--ink-primary)", "stroke-width": "1.55" }));
      }
      gTrack.appendChild(svgEl("line", { x1: 184, y1: 319.8, x2: 202, y2: 320.9, stroke: "var(--bg-canvas)", "stroke-width": "6" }));
      for (let i = 5; i < YURI_SEGMENTS.length; i++) {
        gTrack.appendChild(svgEl("path", { d: YURI_SEGMENTS[i].d, fill: "none", stroke: "var(--ink-primary)", "stroke-width": "1.55" }));
      }

      // Rainbow Bridge Truss & Twin Towers + Loop Spec Callouts ([ZONES])
      const bx1 = 252, by1 = 324, bx2 = 442, by2 = 346;
      const bdx = bx2 - bx1, bdy = by2 - by1, bl = Math.hypot(bdx, bdy);
      const bnx = -bdy / bl, bny = bdx / bl;
      gZones.appendChild(svgEl("line", { x1: bx1 + bnx * 4.5, y1: by1 + bny * 4.5, x2: bx2 + bnx * 4.5, y2: by2 + bny * 4.5, stroke: "var(--ink-secondary)", "stroke-width": "0.8" }));
      gZones.appendChild(svgEl("line", { x1: bx1 - bnx * 4.5, y1: by1 - bny * 4.5, x2: bx2 - bnx * 4.5, y2: by2 - bny * 4.5, stroke: "var(--ink-secondary)", "stroke-width": "0.8" }));
      [0.3, 0.7].forEach((f) => {
        const tx = bx1 + bdx * f, ty = by1 + bdy * f;
        gZones.appendChild(svgEl("line", { x1: tx - bnx * 9, y1: ty - bny * 9, x2: tx + bnx * 9, y2: ty + bny * 9, stroke: "var(--ink-primary)", "stroke-width": "1.5" }));
      });
      gZones.appendChild(svgEl("circle", { cx: 154, cy: 356, r: 38, fill: "none", stroke: "var(--transit-rule-strong)", "stroke-width": "0.75", "stroke-dasharray": "2 2" }));
      gZones.appendChild(svgEl("line", { x1: 122, y1: 378, x2: 74, y2: 432, stroke: "var(--ink-secondary)", "stroke-width": "0.8" }));
      gZones.appendChild(svgEl("rect", { x: 24, y: 432, width: 156, height: 24, fill: "var(--bg-canvas)", stroke: "var(--line-hairline)", "stroke-width": "0.85" }));
      const c1 = svgEl("text", { x: 30, y: 443, "font-family": "var(--font-mono)", "font-size": "8", "font-weight": "500", fill: "var(--ink-primary)" });
      c1.textContent = "270° SPIRAL LOOP // 芝浦";
      const c2 = svgEl("text", { x: 30, y: 452.5, "font-family": "var(--font-mono)", "font-size": "7.2", fill: "var(--ink-secondary)" });
      c2.textContent = "R=100M · +52M RAINBOW BRIDGE";
      gZones.appendChild(c1);
      gZones.appendChild(c2);
    }

    renderStationsAndLabels();
    applyLayerVisibility();
  }

  const overviewStations: Record<RouteId, readonly string[]> = {
    hakone: ["OH51", "OH53", "OH57"],
    enoden: ["EN01", "EN06", "EN07", "EN15"],
    yurikamome: ["U01", "U05", "U06", "U16"],
  };

  function mapLabelScale() {
    const zoom = 960 / state.cam.w;
    const normal = Math.pow(1 / zoom, 0.72);
    if (mapSvg.clientWidth >= 640) return normal;
    const pixelsPerUnit = Math.min(mapSvg.clientWidth / state.cam.w, mapSvg.clientHeight / state.cam.h);
    return pixelsPerUnit > 0 ? Math.min(2.8, Math.max(normal, 0.83 / pixelsPerUnit)) : normal;
  }

  function renderStationsAndLabels() {
    const gSt = element<SVGElement>("layerStations");
    const gLbl = element<SVGElement>("layerLabels");
    gSt.textContent = "";
    gLbl.textContent = "";

    const line = LINES[state.activeLine];
    const zoom = 960 / state.cam.w;
    const invScale = mapLabelScale();
    const narrow = mapSvg.clientWidth < 640;

    line.stations.forEach((st) => {
      const isSel = state.selectedStationId === st.id;
      const sz = st.signalOnly ? 5.5 : (st.pass ? 7.5 : 6.5);

      const stG = svgEl("g", {
        class: "svg-station", "data-transit-station": st.id,
        transform: `translate(${st.x},${st.y}) scale(${invScale.toFixed(3)})`
      });
      stG.appendChild(svgEl("rect", {
        class: "st-node",
        x: -sz / 2, y: -sz / 2, width: sz, height: sz,
        fill: isSel ? "var(--signal-accent)" : (st.pass ? "var(--ink-primary)" : "var(--bg-canvas)"),
        stroke: isSel ? "var(--signal-accent)" : "var(--ink-primary)",
        "stroke-width": isSel ? "1.5" : "1.15"
      }));
      if (st.pass && !isSel) {
        stG.appendChild(svgEl("rect", { x: -1.5, y: -1.5, width: 3, height: 3, fill: "var(--bg-canvas)" }));
      }
      gSt.appendChild(stG);
      if (narrow && zoom < 1.9 && !isSel && !overviewStations[state.activeLine].includes(st.id)) return;

      const lbG = svgEl("g", {
        class: "svg-station", "data-transit-station": st.id,
        transform: `translate(${st.x},${st.y}) scale(${invScale.toFixed(3)})`
      });
      const t = svgEl("text", {
        x: st.lx, y: st.ly, "text-anchor": st.anchor,
        "font-family": "var(--font-sans)", class: "transit-station-label",
        "font-size": st.signalOnly ? "9" : "11",
        "font-weight": isSel ? "600" : (st.signalOnly ? "400" : "500"),
        fill: isSel ? "var(--signal-accent)" : (st.signalOnly ? "var(--ink-secondary)" : "var(--ink-primary)")
      });
      if (state.lang === "ja") t.setAttribute("lang", "ja");
      t.textContent = stationName(st);
      lbG.appendChild(t);

      const sub = svgEl("text", {
        x: st.lx, y: st.ly + 9.2, "text-anchor": st.anchor,
        "font-family": "var(--font-mono)", "font-size": "7.6",
        fill: isSel ? "var(--signal-accent)" : "var(--ink-muted)"
      });
      sub.textContent = `${st.id} · ${st.alt}M`;
      if (!narrow || isSel || zoom >= 1.9) lbG.appendChild(sub);
      gLbl.appendChild(lbG);
    });
  }

  /* =======================================================================
     09. LIVE MAP TRAINS, ELEVATION PROFILE, DIAGRAM & TIMETABLE RENDERERS
     ======================================================================= */
  let guidewayLengths: number[] | undefined;

  function renderTrackedPath(group: SVGElement, train: Train) {
    const start = Math.min(train.km, train.nextStation.km);
    const end = Math.max(train.km, train.nextStation.km);
    if (end - start < 0.001) return;
    const stroke = { fill: "none", stroke: "var(--signal-accent)", "stroke-width": "2.2", "pointer-events": "none" };
    if (state.activeLine === "yurikamome") {
      guidewayLengths ??= YURI_SEGMENTS.map(({ d }) => svgEl("path", { d }).getTotalLength());
      for (const [index, segment] of YURI_SEGMENTS.entries()) {
        const from = Math.max(start, segment.kmA), to = Math.min(end, segment.kmB);
        if (from >= to) continue;
        const length = guidewayLengths[index];
        const scale = length / (segment.kmB - segment.kmA);
        group.appendChild(svgEl("path", {
          ...stroke, d: segment.d, pathLength: length,
          "stroke-dasharray": `0 ${(from - segment.kmA) * scale} ${(to - from) * scale} ${length}`,
        }));
      }
      return;
    }

    const vertices = state.activeLine === "hakone" ? LINES.hakone.stations : ENODEN_TRACK_PTS;
    const points = [start, ...vertices.map(({ km }) => km).filter((km) => km > start && km < end), end]
      .map((km) => {
        const point = sampleLineAtKm(state.activeLine, km);
        return `${point.x},${point.y}`;
      });
    group.appendChild(svgEl("polyline", { ...stroke, points: points.join(" ") }));
  }

  function renderLiveMapTrains(trains: Train[]) {
    const gTrains = element<SVGElement>("layerTrains");
    const gLocked = element<SVGElement>("layerLockedPath");
    gTrains.textContent = "";
    gLocked.textContent = "";

    const dict = I18N[state.lang];
    element("mapActiveCount").textContent = `${dict.controls.active}: ${pad(trains.length)}`;

    // Enoden Street-Running Dynamic Zone Illumination
    if (state.activeLine === "enoden") {
      const active = trains.some((t) => t.statusKey === "streetRun");
      if (active !== state.enodenStreetActive) {
        state.enodenStreetActive = active;
        buildEnodenStreetZone(active);
      }
    }

    const invScale = mapLabelScale();
    const locked = trains.find((train) => train.id === state.lockedTrainId);
    if (locked) renderTrackedPath(gLocked, locked);

    trains.forEach((tr) => {
      const isLocked = tr.id === state.lockedTrainId;
      const g = svgEl("g", {
        class: "svg-train", "data-transit-unit": tr.id,
        transform: `translate(${tr.x.toFixed(1)},${tr.y.toFixed(1)}) scale(${invScale.toFixed(3)})`
      });

      const rot = svgEl("g", { transform: `rotate(${tr.svgAngle.toFixed(1)})` });
      if (isLocked) {
        rot.appendChild(svgEl("rect", { x: -8.5, y: -6, width: 17, height: 12, fill: "none", stroke: "var(--signal-accent)", "stroke-width": "1" }));
      }
      rot.appendChild(svgEl("rect", {
        x: -5.5, y: -3, width: 11, height: 6,
        fill: isLocked ? "var(--signal-accent)" : "var(--ink-primary)",
        stroke: "var(--bg-canvas)", "stroke-width": "0.85"
      }));
      g.appendChild(rot);

      // Unit tag (always shown for locked; shown on non-crowded lines for others)
      if (isLocked || (state.activeLine !== "yurikamome" && mapSvg.clientWidth >= 640)) {
        const tagY = tr.dir === "FWD" ? -12 : 17;
        g.appendChild(svgEl("rect", {
          x: -18, y: tagY - 7.5, width: 36, height: 10,
          fill: isLocked ? "var(--signal-accent)" : "var(--bg-canvas)",
          stroke: isLocked ? "var(--signal-accent)" : "var(--line-hairline)", "stroke-width": "0.75"
        }));
        const txt = svgEl("text", {
          x: 0, y: tagY, "text-anchor": "middle",
          "font-family": "var(--font-mono)", "font-size": "7.5",
          fill: isLocked ? "var(--bg-canvas)" : "var(--ink-primary)"
        });
        txt.textContent = tr.id;
        g.appendChild(txt);
      }

      gTrains.appendChild(g);
    });
  }

  /* --- Elevation Profile Static & Live --- */
  const EP_L = 44, EP_R = 22, EP_T = 18, EP_B = 28, EP_W = 960, EP_H = 205;
  function elevKmToX(km: number) {
    return EP_L + (km / LINES[state.activeLine].lengthKm) * (EP_W - EP_L - EP_R);
  }
  function elevAltToY(alt: number) {
    const line = LINES[state.activeLine];
    return EP_T + (1 - (alt - line.minAltChart) / (line.maxAltChart - line.minAltChart)) * (EP_H - EP_T - EP_B);
  }

  function buildElevationStatic() {
    const lineId = state.activeLine;
    const line = LINES[lineId];
    const gGrid = element<SVGElement>("elevGrid");
    const gExt = element<SVGElement>("elevExtras");
    const gCurve = element<SVGElement>("elevCurve");
    const gSt = element<SVGElement>("elevStations");
    gGrid.textContent = "";
    gExt.textContent = "";
    gCurve.textContent = "";
    gSt.textContent = "";

    const ticks = lineId === "hakone" ? [0, 150, 300, 450, 600]
      : lineId === "enoden" ? [-10, 0, 10, 20, 30]
      : [0, 15, 30, 45, 60];

    ticks.forEach((alt) => {
      const y = elevAltToY(alt);
      const isZero = alt === 0;
      gGrid.appendChild(svgEl("line", {
        x1: EP_L, y1: y, x2: EP_W - EP_R, y2: y,
        stroke: isZero ? "var(--ink-secondary)" : "var(--line-faint)", "stroke-width": isZero ? "0.95" : "0.75",
        "stroke-dasharray": isZero && lineId === "enoden" ? "4 2" : "none"
      }));
      const t = svgEl("text", { x: EP_L - 6, y: y + 3, "text-anchor": "end", "font-family": "var(--font-mono)", "font-size": "8", fill: isZero ? "var(--ink-primary)" : "var(--ink-muted)" });
      t.textContent = isZero ? "0M" : `${alt > 0 ? "+" : ""}${alt}M`;
      gGrid.appendChild(t);
    });

    // Line-specific infrastructure spans
    const yZero = elevAltToY(0);
    if (lineId === "enoden") {
      const xS1 = elevKmToX(3.42), xS2 = elevKmToX(3.92);
      gExt.appendChild(svgEl("rect", { x: xS1, y: EP_T, width: xS2 - xS1, height: yZero - EP_T, fill: "url(#patZoneDiag)", opacity: "0.45" }));
      const t = svgEl("text", { x: (xS1 + xS2) / 2, y: EP_T + 10, "text-anchor": "middle", "font-family": "var(--font-mono)", "font-size": "7.5", fill: "var(--ink-primary)" });
      t.textContent = "併用軌道";
      gExt.appendChild(t);
    } else if (lineId === "yurikamome") {
      const xW = elevKmToX(4.9), xE = elevKmToX(6.2);
      const xT1 = elevKmToX(5.22), xT2 = elevKmToX(5.88);
      const yDeck = elevAltToY(52), yTop = elevAltToY(64);
      gExt.appendChild(svgEl("line", { x1: xT1, y1: yTop, x2: xT1, y2: yZero, stroke: "var(--ink-muted)", "stroke-width": "1.1" }));
      gExt.appendChild(svgEl("line", { x1: xT2, y1: yTop, x2: xT2, y2: yZero, stroke: "var(--ink-muted)", "stroke-width": "1.1" }));
      gExt.appendChild(svgEl("path", {
        d: `M ${xW},${yDeck} Q ${(xW + xT1) / 2},${yDeck - 2} ${xT1},${yTop} Q ${(xT1 + xT2) / 2},${yDeck + 2} ${xT2},${yTop} Q ${(xT2 + xE) / 2},${yDeck - 2} ${xE},${yDeck}`,
        fill: "none", stroke: "var(--transit-rule-strong)", "stroke-width": "0.85"
      }));
      const t = svgEl("text", { x: (xT1 + xT2) / 2, y: yTop - 3, "text-anchor": "middle", "font-family": "var(--font-mono)", "font-size": "7.5", fill: "var(--ink-secondary)" });
      t.textContent = "RAINBOW BRIDGE (+52M)";
      gExt.appendChild(t);
    }

    // Sample elevation curve cleanly
    const srcPts = lineId === "hakone" ? line.stations : (lineId === "enoden" ? ENODEN_TRACK_PTS : YURI_ELEV_PTS);
    const pts = srcPts.map((p) => `${elevKmToX(p.km).toFixed(1)},${elevAltToY(p.alt).toFixed(1)}`);
    const areaD = `M ${elevKmToX(0).toFixed(1)},${yZero.toFixed(1)} L ${pts.join(" L ")} L ${elevKmToX(line.lengthKm).toFixed(1)},${yZero.toFixed(1)} Z`;
    gCurve.appendChild(svgEl("path", { d: areaD, fill: "url(#patElevHatch)" }));
    gCurve.appendChild(svgEl("polyline", { points: pts.join(" "), fill: "none", stroke: "var(--ink-primary)", "stroke-width": "1.45" }));

    // Station ticks
    line.stations.forEach((st, idx) => {
      const x = elevKmToX(st.km), y = elevAltToY(st.alt);
      const isSel = state.selectedStationId === st.id;
      gSt.appendChild(svgEl("line", {
        x1: x, y1: y, x2: x, y2: EP_H - EP_B,
        stroke: isSel ? "var(--signal-accent)" : "var(--line-faint)", "stroke-width": isSel ? "1.1" : "0.7",
        "stroke-dasharray": st.sb ? "2 2" : "none"
      }));
      const dot = svgEl("rect", {
        x: x - 2.2, y: y - 2.2, width: 4.4, height: 4.4,
        fill: isSel ? "var(--signal-accent)" : "var(--bg-canvas)", stroke: isSel ? "var(--signal-accent)" : "var(--ink-primary)", "stroke-width": "0.9",
        style: "cursor:pointer;"
      });
      dot.addEventListener("click", () => selectStation(state.selectedStationId === st.id ? null : st.id));
      gSt.appendChild(dot);

      const skipTight = (lineId === "enoden" && st.id === "EN14") || (lineId === "yurikamome" && idx % 2 === 1 && st.id !== "U05" && st.id !== "U16");
      if (!skipTight) {
        const lbl = svgEl("text", {
          x, y: EP_H - EP_B + 12, "text-anchor": "middle",
          "font-family": "var(--font-mono)", "font-size": "7.6",
          fill: isSel ? "var(--signal-accent)" : "var(--ink-secondary)", style: "cursor:pointer;"
        });
        lbl.textContent = st.id;
        lbl.addEventListener("click", () => selectStation(state.selectedStationId === st.id ? null : st.id));
        gSt.appendChild(lbl);
      }
      if (st.sb) {
        const rev = svgEl("text", { x, y: y - 7, "text-anchor": "middle", "font-family": "var(--font-mono)", "font-size": "7.2", fill: "var(--ink-secondary)" });
        rev.textContent = st.sb;
        gSt.appendChild(rev);
      }
    });
  }

  function renderElevationTrains(trains: Train[]) {
    const g = element<SVGElement>("elevTrains");
    g.textContent = "";
    const yBase = EP_H - EP_B;

    trains.forEach((tr) => {
      const x = elevKmToX(tr.km), y = elevAltToY(tr.alt);
      const isLocked = tr.id === state.lockedTrainId;
      if (isLocked) {
        g.appendChild(svgEl("line", { x1: x, y1: y, x2: x, y2: yBase, stroke: "var(--signal-accent)", "stroke-width": "1" }));
        const tag = svgEl("text", {
          x: Math.min(EP_W - 55, Math.max(EP_L + 34, x)), y: Math.max(12, y - 7),
          "text-anchor": "middle", "font-family": "var(--font-mono)", "font-size": "8.5", "font-weight": "500", fill: "var(--signal-accent)"
        });
        tag.textContent = `${tr.id} +${tr.alt.toFixed(0)}M`;
        g.appendChild(tag);
      }
      const sq = svgEl("rect", {
        x: x - (isLocked ? 3.2 : 2.3), y: y - (isLocked ? 3.2 : 2.3),
        width: isLocked ? 6.4 : 4.6, height: isLocked ? 6.4 : 4.6,
        fill: isLocked ? "var(--signal-accent)" : "var(--ink-primary)", stroke: "var(--bg-canvas)", "stroke-width": "0.8",
        style: "cursor:pointer;"
      });
      sq.addEventListener("click", () => { state.lockedTrainId = tr.id; });
      g.appendChild(sq);
    });
  }

  /* --- Train Diagram (ダイヤグラム) --- */
  function renderDiagram(trains: Train[]) {
    if (state.scheduleTab !== "diagram") return;
    const svg = element<SVGSVGElement>("diagramSvg");
    svg.textContent = "";

    const line = LINES[state.activeLine];
    const W = 440, H = 430;
    const padL = 46, padR = 12, padT = 22, padB = 22;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const defs = svgEl("defs");
    const clip = svgEl("clipPath", { id: "transit-diagram-plot" });
    clip.appendChild(svgEl("rect", { x: padL, y: padT, width: plotW, height: plotH }));
    defs.appendChild(clip);
    svg.appendChild(defs);
    svg.appendChild(svgEl("rect", { x: padL, y: padT, width: plotW, height: plotH, class: "transit-plot-boundary" }));

    const winSpan = state.activeLine === "yurikamome" ? 40 : (state.activeLine === "enoden" ? 44 : 56);
    const tMin = state.simMinutes - winSpan * 0.42;
    const tMax = state.simMinutes + winSpan * 0.58;
    const tToX = (t: number) => padL + ((t - tMin) / (tMax - tMin)) * plotW;
    const kmToY = (km: number) => state.activeLine === "hakone"
      ? padT + plotH - (km / line.lengthKm) * plotH
      : padT + (km / line.lengthKm) * plotH;

    const tickStep = state.activeLine === "enoden" ? 7 : 5;
    const majorMod = state.activeLine === "enoden" ? 14 : 15;
    const firstT = Math.ceil(tMin / tickStep) * tickStep;
    for (let t = firstT; t <= tMax; t += tickStep) {
      const x = tToX(t);
      const isMaj = Math.round(t) % majorMod === 0;
      svg.appendChild(svgEl("line", {
        x1: x, y1: padT, x2: x, y2: padT + plotH,
        stroke: isMaj ? "var(--line-hairline)" : "var(--line-faint)", "stroke-width": "0.8"
      }));
      if (isMaj) {
        const lbl = svgEl("text", { x, y: padT - 6, "text-anchor": "middle", "font-family": "var(--font-mono)", "font-size": "8", fill: "var(--ink-muted)" });
        lbl.textContent = formatSimTime(t, false);
        svg.appendChild(lbl);
      }
    }

    // Station horizontal hairlines
    line.stations.forEach((st) => {
      const y = kmToY(st.km);
      const isSel = state.selectedStationId === st.id;
      svg.appendChild(svgEl("line", {
        x1: padL, y1: y, x2: padL + plotW, y2: y,
        stroke: isSel ? "var(--signal-accent)" : (st.pass ? "var(--line-hairline)" : "var(--line-faint)"), "stroke-width": isSel ? "1" : "0.75"
      }));
      const lbl = svgEl("text", {
        x: padL - 5, y: y + 2.8, "text-anchor": "end",
        "font-family": "var(--font-mono)", "font-size": "7.8",
        fill: isSel ? "var(--signal-accent)" : (st.pass ? "var(--ink-primary)" : "var(--ink-secondary)"), style: "cursor:pointer;"
      });
      lbl.textContent = st.id;
      lbl.addEventListener("click", (ev) => {
        ev.stopPropagation();
        selectStation(state.selectedStationId === st.id ? null : st.id);
      });
      svg.appendChild(lbl);
    });

    // Diagonal train trajectories
    const kStart = Math.floor((tMin - 50) / line.headway);
    const kEnd = Math.ceil((tMax + 10) / line.headway);

    const trajectories = svgEl("g", { "clip-path": "url(#transit-diagram-plot)" });
    const drawTraj = (dir: Direction, k: number) => {
      const modK = ((k % 45) + 45) % 45;
      const baseNum = state.activeLine === "hakone" ? 400 : (state.activeLine === "enoden" ? 300 : 100);
      const num = baseNum + modK * 2 + (dir === "FWD" ? 2 : 1);
      const trId = state.activeLine === "enoden" ? `#${num}` : `TR-${num}`;
      const isLocked = trId === state.lockedTrainId;

      const count = line.stations.length;
      const order = dir === "FWD" ? Array.from({ length: count }, (_, i) => i) : Array.from({ length: count }, (_, i) => count - 1 - i);
      if (getStationTiming(line, dir, k, order[0]).dep > tMax ||
          getStationTiming(line, dir, k, order[count - 1]).arr < tMin) return;
      const pts: string[] = [];
      order.forEach((stIdx, pos) => {
        const win = getStationTiming(line, dir, k, stIdx);
        const y = kmToY(line.stations[stIdx].km);
        if (pos > 0) pts.push(`${tToX(win.arr).toFixed(1)},${y.toFixed(1)}`);
        if (pos < count - 1 || pos === 0) pts.push(`${tToX(win.dep).toFixed(1)},${y.toFixed(1)}`);
      });

      const poly = svgEl("polyline", {
        points: pts.join(" "), fill: "none",
        stroke: isLocked ? "var(--signal-accent)" : (dir === "FWD" ? "var(--ink-secondary)" : "var(--ink-muted)"),
        "stroke-width": isLocked ? "1.7" : "0.75",
        opacity: isLocked ? "1" : dir === "FWD" ? ".68" : ".58",
        style: "cursor:pointer;"
      });
      poly.addEventListener("click", (ev) => {
        ev.stopPropagation();
        state.lockedTrainId = trId;
      });
      trajectories.appendChild(poly);
    };

    for (let k = kStart; k <= kEnd; k++) {
      drawTraj("FWD", k);
      drawTraj("REV", k);
    }

    svg.appendChild(trajectories);

    // Vertical Signal Blue Playhead + 4px Square Intersections
    const playX = tToX(state.simMinutes);
    svg.appendChild(svgEl("line", { x1: playX, y1: padT - 4, x2: playX, y2: padT + plotH + 4, stroke: "var(--signal-accent)", "stroke-width": "1.1" }));
    svg.appendChild(svgEl("rect", { x: playX - 2, y: padT - 6, width: 4, height: 4, fill: "var(--signal-accent)" }));

    trains.forEach((tr) => {
      const y = kmToY(tr.km);
      const isLocked = tr.id === state.lockedTrainId;
      const sz = isLocked ? 6 : 4;
      const sq = svgEl("rect", {
        x: playX - sz / 2, y: y - sz / 2, width: sz, height: sz,
        fill: "var(--signal-accent)", stroke: "var(--bg-canvas)", "stroke-width": "0.75", style: "cursor:pointer;"
      });
      sq.addEventListener("click", (ev) => {
        ev.stopPropagation();
        state.lockedTrainId = tr.id;
      });
      svg.appendChild(sq);
    });

    const tLbl = svgEl("text", { x: playX, y: padT + plotH + 15, "text-anchor": "middle", "font-family": "var(--font-mono)", "font-size": "8.2", fill: "var(--signal-accent)" });
    tLbl.textContent = formatSimTime(state.simMinutes, true);
    svg.appendChild(tLbl);
  }

  /* --- Dense Spec-Sheet Timetable --- */
  function renderTimetableFilterStrip() {
    const strip = element("ttFilterStrip");
    strip.textContent = "";
    const line = LINES[state.activeLine];
    const dict = I18N[state.lang];

    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = "inst-btn" + (state.selectedStationId === null ? " is-active" : "");
    allBtn.style.fontSize = "10px";
    allBtn.textContent = state.selectedStationId === null ? `[${dict.controls.allStations}]` : dict.controls.allStations;
    allBtn.addEventListener("click", () => selectStation(null));
    strip.appendChild(allBtn);

    line.stations.filter((s) => !s.signalOnly).forEach((st) => {
      const b = document.createElement("button");
      b.type = "button";
      const act = state.selectedStationId === st.id;
      b.className = "inst-btn" + (act ? " is-active" : "");
      b.style.fontSize = "10px";
      b.textContent = act ? `[${st.id}]` : st.id;
      b.title = stationName(st);
      b.addEventListener("click", () => selectStation(st.id));
      strip.appendChild(b);
    });
  }

  function renderTimetable(trains: Train[]) {
    if (state.scheduleTab !== "timetable") return;
    const container = element("timetableRows");
    container.textContent = "";
    const line = LINES[state.activeLine];
    const dict = I18N[state.lang];

    function appendRow(time: number, id: string, dir: Direction, label: string, isSignal: boolean, truncate: boolean) {
      const isLocked = id === state.lockedTrainId;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "tt-row" + (isLocked ? " is-locked" : "");

      const timeCell = document.createElement("span");
      timeCell.className = "telemetry";
      timeCell.style.fontSize = "10.5px";
      const dot = document.createElement("span");
      dot.className = "tt-dot";
      timeCell.append(dot, formatSimTime(time, false));

      const unit = document.createElement("span");
      unit.className = "telemetry";
      unit.style.fontSize = "10.5px";
      unit.style.color = isLocked ? "var(--signal-accent)" : "var(--ink-primary)";
      unit.textContent = id;

      const direction = document.createElement("span");
      direction.className = "spec-label";
      direction.style.fontSize = "10px";
      direction.textContent = line.dirShort[dir];

      const status = document.createElement("span");
      status.className = "telemetry";
      status.style.fontSize = "10px";
      status.style.color = isSignal ? "var(--signal-accent)" : "var(--ink-secondary)";
      if (truncate) Object.assign(status.style, { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" });
      status.textContent = label;

      button.append(timeCell, unit, direction, status);
      button.addEventListener("click", () => { state.lockedTrainId = id; });
      container.appendChild(button);
    }

    if (state.selectedStationId === null) {
      trains.forEach((train) => appendRow(
        train.nextArrMin, train.id, train.dir, dict.status[train.statusKey], train.isSignalStatus, true,
      ));
    } else {
      const stIdx = line.stations.findIndex((s) => s.id === state.selectedStationId);
      if (stIdx < 0) return;
      const rows: { dep: number; id: string; dir: Direction; diff: number }[] = [];
      const kCenter = Math.floor(state.simMinutes / line.headway);
      for (let k = kCenter - 4; k <= kCenter + 5; k++) {
        (["FWD", "REV"] as const).forEach((dir) => {
          if (dir === "FWD" && stIdx === line.stations.length - 1) return;
          if (dir === "REV" && stIdx === 0) return;
          const win = getStationTiming(line, dir, k, stIdx);
          const diff = win.dep - state.simMinutes;
          if (diff >= -0.5 && diff <= 50) {
            const modK = ((k % 45) + 45) % 45;
            const baseNum = state.activeLine === "hakone" ? 400 : (state.activeLine === "enoden" ? 300 : 100);
            const num = baseNum + modK * 2 + (dir === "FWD" ? 2 : 1);
            const id = state.activeLine === "enoden" ? `#${num}` : `TR-${num}`;
            rows.push({ dep: win.dep, id, dir, diff });
          }
        });
      }
      rows.sort((a, b) => a.dep - b.dep);
      rows.forEach((row) => {
        const isDue = row.diff <= 0.3;
        const label = isDue ? "DUE / DWELL" : `IN ${pad(Math.ceil(row.diff))} MIN`;
        appendRow(row.dep, row.id, row.dir, label, isDue, false);
      });
    }
  }

  /* =======================================================================
     10. PANEL 04: LOCKED UNIT TELEMETRY & LINE-SPECIFIC 1PX INSTRUMENTS
     ======================================================================= */
  function renderInstrument(tr: Train) {
    const svg = element<SVGSVGElement>("instrumentSvg");
    const hLeft = element("instHeaderLeft");
    const hRight = element("instHeaderRight");
    const sbWrap = element("sbProgressWrap");
    const sbFill = element("sbProgressFill");
    svg.textContent = "";
    const dict = I18N[state.lang];

    if (state.activeLine === "hakone") {
      // HAKONE: Live ±80‰ Clinometer + Switchback Reversal Progress Bar
      const trueDeg = (Math.atan(tr.grade / 1000) * 180) / Math.PI;
      const visualDeg = -trueDeg * 3.1;
      hLeft.textContent = dict.inst.hakoneTitle;
      hRight.textContent = tr.isSwitchback
        ? `SWITCHBACK // REV (${tr.sbTag})`
        : `PITCH ${trueDeg >= 0 ? "+" : ""}${trueDeg.toFixed(2)}°`;
      hRight.style.color = tr.isSwitchback || Math.abs(tr.grade) > 55 ? "var(--signal-accent)" : "var(--ink-secondary)";

      sbWrap.style.display = tr.isSwitchback ? "block" : "none";
      if (tr.isSwitchback) sbFill.style.width = `${Math.round(tr.dwellFrac * 100)}%`;

      // Horizon reference & degree scale ticks
      svg.appendChild(svgEl("line", { x1: 24, y1: 44, x2: 336, y2: 44, stroke: "var(--line-hairline)", "stroke-width": "1", "stroke-dasharray": "3 3" }));
      svg.appendChild(svgEl("line", { x1: 180, y1: 12, x2: 180, y2: 76, stroke: "var(--line-faint)", "stroke-width": "0.8" }));
      [24, 336].forEach((x) => {
        svg.appendChild(svgEl("line", { x1: x, y1: 20, x2: x, y2: 68, stroke: "var(--ink-muted)", "stroke-width": "1" }));
        svg.appendChild(svgEl("line", { x1: x - 4, y1: 24, x2: x + 4, y2: 24, stroke: "var(--ink-muted)", "stroke-width": "0.8" }));
        svg.appendChild(svgEl("line", { x1: x - 4, y1: 64, x2: x + 4, y2: 64, stroke: "var(--ink-muted)", "stroke-width": "0.8" }));
      });

      // Tilting Railcar Body & Grade Beam
      const beam = svgEl("g", { transform: `rotate(${visualDeg.toFixed(2)} 180 44)` });
      beam.appendChild(svgEl("line", { x1: 58, y1: 44, x2: 302, y2: 44, stroke: "var(--ink-primary)", "stroke-width": "1.4" }));
      beam.appendChild(svgEl("rect", {
        x: 118, y: 26, width: 124, height: 18,
        fill: "var(--bg-surface)", stroke: tr.isSwitchback ? "var(--signal-accent)" : "var(--ink-primary)", "stroke-width": "1.2"
      }));
      beam.appendChild(svgEl("line", { x1: 118, y1: 35, x2: 242, y2: 35, stroke: "var(--ink-muted)", "stroke-width": "0.8" }));
      beam.appendChild(svgEl("rect", { x: 177, y: 41, width: 6, height: 6, fill: "var(--signal-accent)" }));
      svg.appendChild(beam);

      const lbl = svgEl("text", { x: 180, y: 83, "text-anchor": "middle", "font-family": "var(--font-mono)", "font-size": "8.2", fill: "var(--ink-secondary)" });
      lbl.textContent = `GRADE ${tr.grade >= 0 ? "+" : ""}${tr.grade.toFixed(1)}‰ · MAX ±80.0‰`;
      svg.appendChild(lbl);
    } else if (state.activeLine === "enoden") {
      // ENODEN: Live Track Alignment Cross-Section (Street-Running / Coastal Seawall / Tunnel)
      sbWrap.style.display = "none";
      const shoreM = enodenShoreDistM(tr.x, tr.y);

      if (tr.statusKey === "streetRun") {
        hLeft.textContent = dict.inst.enodenStreet;
        hRight.textContent = "R467 SHARED · MAX 15KM/H";
        hRight.style.color = "var(--signal-accent)";

        svg.appendChild(svgEl("line", { x1: 16, y1: 68, x2: 344, y2: 68, stroke: "var(--ink-primary)", "stroke-width": "1.1" }));
        svg.appendChild(svgEl("rect", { x: 146, y: 24, width: 68, height: 40, fill: "var(--bg-surface)", stroke: "var(--signal-accent)", "stroke-width": "1.3" }));
        svg.appendChild(svgEl("line", { x1: 146, y1: 42, x2: 214, y2: 42, stroke: "var(--signal-accent)", "stroke-width": "0.8" }));
        svg.appendChild(svgEl("rect", { x: 162, y: 64, width: 4, height: 4, fill: "var(--ink-primary)" }));
        svg.appendChild(svgEl("rect", { x: 194, y: 64, width: 4, height: 4, fill: "var(--ink-primary)" }));
        // Adjacent vehicle lanes & clearance arrows
        svg.appendChild(svgEl("rect", { x: 46, y: 38, width: 38, height: 28, fill: "none", stroke: "var(--ink-muted)", "stroke-width": "0.9", "stroke-dasharray": "3 2" }));
        svg.appendChild(svgEl("rect", { x: 276, y: 38, width: 38, height: 28, fill: "none", stroke: "var(--ink-muted)", "stroke-width": "0.9", "stroke-dasharray": "3 2" }));
        svg.appendChild(svgEl("line", { x1: 88, y1: 50, x2: 142, y2: 50, stroke: "var(--signal-accent)", "stroke-width": "0.9", "stroke-dasharray": "2 2" }));
        svg.appendChild(svgEl("line", { x1: 218, y1: 50, x2: 272, y2: 50, stroke: "var(--signal-accent)", "stroke-width": "0.9", "stroke-dasharray": "2 2" }));
        const lbl = svgEl("text", { x: 180, y: 82, "text-anchor": "middle", "font-family": "var(--font-mono)", "font-size": "8", fill: "var(--signal-accent)" });
        lbl.textContent = "1067MM NARROW GAUGE · CLEARANCE 1.1M";
        svg.appendChild(lbl);
      } else if (tr.statusKey === "tunnel") {
        hLeft.textContent = dict.inst.enodenTunnel;
        hRight.textContent = "BRICK BORE · 200M";
        hRight.style.color = "var(--ink-secondary)";

        svg.appendChild(svgEl("line", { x1: 30, y1: 68, x2: 330, y2: 68, stroke: "var(--ink-primary)", "stroke-width": "1" }));
        svg.appendChild(svgEl("path", { d: "M 118,68 L 118,38 A 62,28 0 0 1 242,38 L 242,68", fill: "none", stroke: "var(--ink-secondary)", "stroke-width": "1.2", "stroke-dasharray": "3 2" }));
        svg.appendChild(svgEl("rect", { x: 148, y: 28, width: 64, height: 36, fill: "var(--bg-surface)", stroke: "var(--ink-primary)", "stroke-width": "1.2" }));
        const lbl = svgEl("text", { x: 180, y: 82, "text-anchor": "middle", "font-family": "var(--font-mono)", "font-size": "8", fill: "var(--ink-secondary)" });
        lbl.textContent = "GOKURAKUJI TUNNEL · 1067MM";
        svg.appendChild(lbl);
      } else {
        hLeft.textContent = dict.inst.enodenCoast;
        hRight.textContent = `SHORE ${shoreM}M · SWELL 0.6M`;
        hRight.style.color = tr.statusKey === "coastal" ? "var(--signal-accent)" : "var(--ink-secondary)";

        // Seawall embankment + Track + Live Sagami Bay Wave
        svg.appendChild(svgEl("polyline", { points: "16,50 185,50 205,70 344,70", fill: "none", stroke: "var(--ink-primary)", "stroke-width": "1.1" }));
        svg.appendChild(svgEl("rect", { x: 74, y: 18, width: 56, height: 30, fill: "var(--bg-surface)", stroke: tr.statusKey === "coastal" ? "var(--signal-accent)" : "var(--ink-primary)", "stroke-width": "1.2" }));
        // R134 lane marker beside track
        svg.appendChild(svgEl("line", { x1: 142, y1: 47, x2: 176, y2: 47, stroke: "var(--ink-muted)", "stroke-width": "1", "stroke-dasharray": "4 2" }));
        // Live Sagami Bay Swell Wave on right side
        let waveD = "";
        for (let i = 0; i <= 28; i++) {
          const t = i / 28;
          const x = 208 + t * 134;
          const y = 60 + Math.sin(t * Math.PI * 5 + state.wavePhase) * 3.5;
          waveD += (i === 0 ? "M" : "L") + `${x.toFixed(1)},${y.toFixed(1)}`;
        }
        svg.appendChild(svgEl("path", { d: waveD, fill: "none", stroke: tr.statusKey === "coastal" ? "var(--signal-accent)" : "var(--ink-secondary)", "stroke-width": "1.1" }));
        const lbl = svgEl("text", { x: 180, y: 83, "text-anchor": "middle", "font-family": "var(--font-mono)", "font-size": "8", fill: "var(--ink-secondary)" });
        lbl.textContent = "1067MM TRACK | R134 | SAGAMI BAY SEAWALL";
        svg.appendChild(lbl);
      }
    } else {
      // YURIKAMOME: Dual 1px Instrument (A: 360° Yaw Compass Ring | B: AGT Guideway + PSD)
      sbWrap.style.display = "none";
      const inLoop = tr.statusKey === "loopClimb" || tr.statusKey === "loopDesc";
      hLeft.textContent = dict.inst.yuriTitle;
      hRight.textContent = `HDG ${pad(Math.round(tr.headingDeg), 3)}° · ${tr.psdOpen > 0.05 ? "PSD OPEN" : "PSD CLOSED"}`;
      hRight.style.color = inLoop || tr.psdOpen > 0.05 ? "var(--signal-accent)" : "var(--ink-secondary)";

      // Vertical divider between A and B
      svg.appendChild(svgEl("line", { x1: 174, y1: 4, x2: 174, y2: 84, stroke: "var(--line-hairline)", "stroke-width": "1" }));

      // (A) 360° Yaw Compass Ring (left side, center 86, 44)
      const cx = 86, cy = 44, r = 32;
      svg.appendChild(svgEl("circle", { cx, cy, r, fill: "none", stroke: "var(--line-hairline)", "stroke-width": "1" }));
      [0, 90, 180, 270].forEach((deg) => {
        const rad = ((deg - 90) * Math.PI) / 180;
        svg.appendChild(svgEl("line", {
          x1: cx + Math.cos(rad) * (r - 4), y1: cy + Math.sin(rad) * (r - 4),
          x2: cx + Math.cos(rad) * r, y2: cy + Math.sin(rad) * r,
          stroke: "var(--ink-secondary)", "stroke-width": "1"
        }));
      });
      const nTxt = svgEl("text", { x: cx, y: cy - r - 3, "text-anchor": "middle", "font-family": "var(--font-mono)", "font-size": "7.2", fill: "var(--ink-muted)" });
      nTxt.textContent = "N";
      svg.appendChild(nTxt);

      if (inLoop) {
        const frac = Math.max(0, Math.min(1, (tr.km - 3.4) / 1.5));
        const circ = 2 * Math.PI * (r - 6);
        svg.appendChild(svgEl("circle", {
          cx, cy, r: r - 6, fill: "none", stroke: "var(--signal-accent)", "stroke-width": "1.2",
          "stroke-dasharray": circ.toFixed(1), "stroke-dashoffset": (circ * (1 - frac * 0.75)).toFixed(1),
          transform: `rotate(90 ${cx} ${cy})`
        }));
      }

      const hRad = ((tr.headingDeg - 90) * Math.PI) / 180;
      svg.appendChild(svgEl("line", {
        x1: cx, y1: cy, x2: cx + Math.cos(hRad) * (r - 3), y2: cy + Math.sin(hRad) * (r - 3),
        stroke: inLoop ? "var(--signal-accent)" : "var(--ink-primary)", "stroke-width": "1.5"
      }));
      svg.appendChild(svgEl("rect", { x: cx - 2, y: cy - 2, width: 4, height: 4, fill: inLoop ? "var(--signal-accent)" : "var(--ink-primary)" }));

      // (B) AGT Rubber-Tire Guideway & PSD (right side, center 268)
      const gx = 268;
      svg.appendChild(svgEl("polyline", { points: `${gx - 48},42 ${gx - 48},74 ${gx + 48},74 ${gx + 48},42`, fill: "none", stroke: "var(--ink-secondary)", "stroke-width": "1.2" }));
      svg.appendChild(svgEl("line", { x1: gx - 48, y1: 56, x2: gx - 41, y2: 56, stroke: inLoop ? "var(--signal-accent)" : "var(--ink-primary)", "stroke-width": "1.4" }));
      svg.appendChild(svgEl("line", { x1: gx + 41, y1: 56, x2: gx + 48, y2: 56, stroke: inLoop ? "var(--signal-accent)" : "var(--ink-primary)", "stroke-width": "1.4" }));
      svg.appendChild(svgEl("rect", { x: gx - 32, y: 24, width: 64, height: 38, fill: "var(--bg-surface)", stroke: tr.psdOpen > 0.05 || inLoop ? "var(--signal-accent)" : "var(--ink-primary)", "stroke-width": "1.2" }));
      svg.appendChild(svgEl("rect", { x: gx - 24, y: 62, width: 8, height: 11, fill: "var(--ink-primary)" }));
      svg.appendChild(svgEl("rect", { x: gx + 16, y: 62, width: 8, height: 11, fill: "var(--ink-primary)" }));
      // Platform Screen Doors [ ||  || ]
      const gap = tr.psdOpen * 16;
      const psdCol = tr.psdOpen > 0.05 ? "var(--signal-accent)" : "var(--ink-secondary)";
      svg.appendChild(svgEl("line", { x1: gx - 38, y1: 12, x2: gx - 2 - gap, y2: 12, stroke: psdCol, "stroke-width": "2" }));
      svg.appendChild(svgEl("line", { x1: gx + 2 + gap, y1: 12, x2: gx + 38, y2: 12, stroke: psdCol, "stroke-width": "2" }));
      const bLbl = svgEl("text", { x: gx, y: 85, "text-anchor": "middle", "font-family": "var(--font-mono)", "font-size": "7.2", fill: "var(--ink-muted)" });
      bLbl.textContent = "AGT RUBBER-TIRE · PSD";
      svg.appendChild(bLbl);
    }
  }

  function renderLockedTelemetry(trains: Train[]) {
    if (!trains.length) return;
    let tr = trains.find((t) => t.id === state.lockedTrainId);
    if (!tr) {
      // Smart initial auto-lock per line so signature mechanics shine immediately
      if (state.activeLine === "yurikamome") {
        tr = trains.find((t) => t.statusKey === "loopClimb" || t.statusKey === "loopDesc") || trains[0];
      } else if (state.activeLine === "enoden") {
        tr = trains.find((t) => t.statusKey === "streetRun" || t.statusKey === "coastal") || trains[0];
      } else {
        tr = trains.find((t) => t.isSwitchback) || trains[0];
      }
      state.lockedTrainId = tr.id;
    }

    const line = LINES[state.activeLine];
    const dict = I18N[state.lang];

    element("lockUnitId").textContent = `${tr.id} // ${tr.stock}`;
    element("lockUnitDir").textContent = line.dirLabels[tr.dir][state.lang];

    const remSec = Math.max(0, Math.round((tr.nextArrMin - state.simMinutes) * 60));
    element("lockNextStop").textContent = `${tr.nextStation.id} · T-${pad(Math.floor(remSec / 60))}:${pad(remSec % 60)}`;

    const strip = element("statusStrip");
    strip.classList.toggle("is-signal", tr.isSignalStatus);
    const badge = element("lockStatusBadge");
    badge.textContent = dict.status[tr.statusKey];
    badge.style.color = tr.isSignalStatus ? "var(--signal-accent)" : "var(--ink-primary)";
    element("lockKpReadout").textContent = `KP ${tr.km.toFixed(2)} KM`;

    element("kvSpeed").textContent = `${tr.speed.toFixed(1)} km/h`;
    element("kvAlt").textContent = `+${tr.alt.toFixed(1)} m`;
    element("kvGrad").textContent = `${tr.grade >= 0 ? "+" : ""}${tr.grade.toFixed(1)} ‰`;

    if (state.activeLine === "enoden") {
      element("kvFourthLabel").textContent = dict.kv.shore;
      element("kvFourthVal").textContent = `${enodenShoreDistM(tr.x, tr.y)} m`;
    } else if (state.activeLine === "yurikamome") {
      element("kvFourthLabel").textContent = dict.kv.curve;
      element("kvFourthVal").textContent = tr.zoneTag;
    } else {
      element("kvFourthLabel").textContent = dict.kv.zone;
      element("kvFourthVal").textContent = tr.zoneTag;
    }

    renderInstrument(tr);
  }

  /* =======================================================================
     11. INTERACTIVE SVG ZOOM & PAN (WHEEL + DRAG + SMOOTH CAMERA)
     ======================================================================= */
  const mapStage = element("mapStage");
  const mapSvg = element<SVGSVGElement>("mapSvg");

  function clampCamera(box: Camera) {
    const minW = 960 / 4.5, maxW = 960 / 0.85;
    const w = Math.max(minW, Math.min(maxW, box.w));
    const h = w * (540 / 960);
    const padX = w * 0.2, padY = h * 0.2;
    const x = Math.max(-padX, Math.min(960 - w + padX, box.x));
    const y = Math.max(-padY, Math.min(540 - h + padY, box.y));
    return { x, y, w, h };
  }

  function setCameraTarget(x: number, y: number, w: number, h: number) {
    state.camTarget = clampCamera({ x, y, w, h });
  }

  function zoomAtCenter(factor: number) {
    const cx = state.camTarget.x + state.camTarget.w * 0.5;
    const cy = state.camTarget.y + state.camTarget.h * 0.5;
    const nw = state.camTarget.w / factor;
    const nh = nw * (540 / 960);
    setCameraTarget(cx - nw * 0.5, cy - nh * 0.5, nw, nh);
  }

  // Mouse wheel zooms smoothly toward cursor world position
  mapStage.addEventListener("wheel", (e) => {
    e.preventDefault();
    const pt = mapSvg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const ctm = mapSvg.getScreenCTM();
    if (!ctm) return;
    const world = pt.matrixTransform(ctm.inverse());
    const factor = e.deltaY < 0 ? 1.22 : 1 / 1.22;
    const nw = state.camTarget.w / factor;
    const nh = nw * (540 / 960);
    const rx = (world.x - state.camTarget.x) / state.camTarget.w;
    const ry = (world.y - state.camTarget.y) / state.camTarget.h;
    setCameraTarget(world.x - rx * nw, world.y - ry * nh, nw, nh);
  }, { passive: false });

  function updateMapReadout(x: number, y: number) {
    const line = LINES[state.activeLine];
    const lat = line.latBounds[0] - (y / 540) * (line.latBounds[0] - line.latBounds[1]);
    const lon = line.lonBounds[0] + (x / 960) * (line.lonBounds[1] - line.lonBounds[0]);
    element("mapCoordReadout").textContent = `N ${lat.toFixed(4)} / E ${lon.toFixed(4)}`;
    const datum = element("mapDatumReadout");
    if (state.activeLine === "hakone") datum.textContent = `ALT +${Math.round(getHakoneDatum(x, y))}M`;
    else if (state.activeLine === "enoden") {
      const depth = getEnodenDatum(x, y);
      datum.textContent = depth >= 0 ? `LAND +${depth.toFixed(1)}M` : `DEPTH ${depth.toFixed(1)}M`;
    } else datum.textContent = "TOKYO BAY T.P. 0.0M";
  }

  let tappedUnit: string | null = null;
  let tappedStation: string | null = null;
  // Retain station and train selection even while their SVG marks are repainted.
  mapStage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    const target = e.target instanceof Element ? e.target : null;
    tappedUnit = target?.closest("[data-transit-unit]")?.getAttribute("data-transit-unit") ?? null;
    tappedStation = target?.closest("[data-transit-station]")?.getAttribute("data-transit-station") ?? null;
    state.isPanning = true;
    state.panDragged = false;
    state.panStartClient = { x: e.clientX, y: e.clientY };
    state.panStartCam = { x: state.camTarget.x, y: state.camTarget.y };
    mapStage.classList.add("is-dragging");
    mapStage.setPointerCapture(e.pointerId);
  });

  mapStage.addEventListener("pointermove", (e) => {
    // Update crosshair & cursor lat/lon readout
    const pt = mapSvg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const ctm = mapSvg.getScreenCTM();
    if (ctm) {
      const loc = pt.matrixTransform(ctm.inverse());
      const wx = Math.max(0, Math.min(960, loc.x));
      const wy = Math.max(0, Math.min(540, loc.y));
      element<SVGElement>("layerCrosshair").style.display = "block";
      element<SVGElement>("crossH").setAttribute("y1", wy.toFixed(1));
      element<SVGElement>("crossH").setAttribute("y2", wy.toFixed(1));
      element<SVGElement>("crossV").setAttribute("x1", wx.toFixed(1));
      element<SVGElement>("crossV").setAttribute("x2", wx.toFixed(1));
      element<SVGElement>("crossBox").setAttribute("x", (wx - 3).toFixed(1));
      element<SVGElement>("crossBox").setAttribute("y", (wy - 3).toFixed(1));

      updateMapReadout(wx, wy);
    }

    if (!state.isPanning) return;
    const dx = e.clientX - state.panStartClient.x;
    const dy = e.clientY - state.panStartClient.y;
    if (Math.hypot(dx, dy) > 4) state.panDragged = true;
    if (!state.panDragged) return;

    if (!ctm) return;
    const scaleX = 1 / ctm.a;
    const scaleY = 1 / ctm.d;
    const clamped = clampCamera({
      x: state.panStartCam.x - dx * scaleX,
      y: state.panStartCam.y - dy * scaleY,
      w: state.camTarget.w,
      h: state.camTarget.h
    });
    state.camTarget = clamped;
    state.cam = { ...clamped };
    mapSvg.setAttribute("viewBox", `${state.cam.x.toFixed(1)} ${state.cam.y.toFixed(1)} ${state.cam.w.toFixed(1)} ${state.cam.h.toFixed(1)}`);
  });

  function endMapDrag() {
    state.isPanning = false;
    mapStage.classList.remove("is-dragging");
  }
  mapStage.addEventListener("pointerup", () => {
    if (state.isPanning && !state.panDragged) {
      if (tappedUnit) state.lockedTrainId = tappedUnit;
      else if (tappedStation) selectStation(state.selectedStationId === tappedStation ? null : tappedStation);
    }
    endMapDrag();
  });
  mapStage.addEventListener("pointercancel", endMapDrag);
  listenWindow("resize", renderStationsAndLabels);

  mapStage.addEventListener("mouseleave", () => {
    element<SVGElement>("layerCrosshair").style.display = "none";
  });

  element("btnZoomIn").addEventListener("click", () => zoomAtCenter(1.35));
  element("btnZoomOut").addEventListener("click", () => zoomAtCenter(1 / 1.35));
  element("btnZoomReset").addEventListener("click", () => setCameraTarget(0, 0, 960, 540));
  element("btnFocusFeature").addEventListener("click", () => {
    const fb = LINES[state.activeLine].focusBox;
    setCameraTarget(fb[0], fb[1], fb[2], fb[3]);
  });

  /* =======================================================================
     12. 3-WAY PROFILE CROSS-LINK & DIAGRAM SCRUBBING
     ======================================================================= */
  const elevationSvg = element<SVGSVGElement>("elevationSvg");
  elevationSvg.addEventListener("mousemove", (e) => {
    const rect = elevationSvg.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * EP_W;
    const line = LINES[state.activeLine];
    const km = Math.max(0, Math.min(line.lengthKm, ((relX - EP_L) / (EP_W - EP_L - EP_R)) * line.lengthKm));
    const geo = sampleLineAtKm(state.activeLine, km, "FWD");
    const cx = elevKmToX(km), cy = elevAltToY(geo.alt);

    element<SVGElement>("elevCursor").style.display = "block";
    element<SVGElement>("elevCurLine").setAttribute("x1", cx.toFixed(1));
    element<SVGElement>("elevCurLine").setAttribute("x2", cx.toFixed(1));
    element<SVGElement>("elevCurDot").setAttribute("x", (cx - 2.5).toFixed(1));
    element<SVGElement>("elevCurDot").setAttribute("y", (cy - 2.5).toFixed(1));

    const tagX = cx > EP_W - 245 ? cx - 234 : cx + 6;
    element<SVGElement>("elevCurTagBg").setAttribute("x", tagX.toFixed(1));
    element<SVGElement>("elevCurTagTxt").setAttribute("x", (tagX + 5).toFixed(1));
    const readout = `KP ${km.toFixed(2)}KM · +${geo.alt.toFixed(1)}M · ${geo.grade >= 0 ? "+" : ""}${geo.grade.toFixed(1)}‰`;
    element<SVGElement>("elevCurTagTxt").textContent = readout;
    element("elevHoverReadout").textContent = readout;

    // Project synchronized crosshair reticle onto SVG map above
    const syncG = element<SVGElement>("layerProfileSync");
    syncG.style.display = "block";
    element<SVGElement>("syncBox").setAttribute("x", (geo.x - 6).toFixed(1));
    element<SVGElement>("syncBox").setAttribute("y", (geo.y - 6).toFixed(1));
    element<SVGElement>("syncDot").setAttribute("x", (geo.x - 2).toFixed(1));
    element<SVGElement>("syncDot").setAttribute("y", (geo.y - 2).toFixed(1));
  });

  elevationSvg.addEventListener("mouseleave", () => {
    element<SVGElement>("elevCursor").style.display = "none";
    element<SVGElement>("layerProfileSync").style.display = "none";
    element("elevHoverReadout").textContent = I18N[state.lang].controls.hoverElev;
  });

  // Diagram Horizontal Scrubbing
  const diagramWrap = element("diagramWrap");
  let scrubX0 = 0, scrubMin0 = 0;
  diagramWrap.addEventListener("pointerdown", (e) => {
    if (e.target instanceof Element && ["polyline", "rect", "text"].includes(e.target.tagName)) return;
    state.isScrubbing = true;
    scrubX0 = e.clientX;
    scrubMin0 = state.simMinutes;
    diagramWrap.setPointerCapture(e.pointerId);
  });
  diagramWrap.addEventListener("pointermove", (e) => {
    if (!state.isScrubbing) return;
    const dx = e.clientX - scrubX0;
    const w = Math.max(120, diagramWrap.getBoundingClientRect().width);
    const span = state.activeLine === "yurikamome" ? 40 : 50;
    state.simMinutes = ((scrubMin0 - (dx / w) * span) % 1440 + 1440) % 1440;
  });
  diagramWrap.addEventListener("pointerup", () => { state.isScrubbing = false; });

  /* =======================================================================
     13. UI CONTROLLERS: LINE SWITCHER, DYNAMIC LAYERS, LANG, TABS & TOAST
     ======================================================================= */
  function applyLayerVisibility() {
    element<SVGElement>("layerTerrain").style.display = state.layers.terrain ? "block" : "none";
    element<SVGElement>("layerZones").style.display = state.layers.zones ? "block" : "none";
    element<SVGElement>("layerGrid").style.display = state.layers.grid ? "block" : "none";
    element<SVGElement>("layerLabels").style.display = state.layers.labels ? "block" : "none";
  }

  function buildDynamicLayerButtons() {
    const bar = element("dynamicLayerBar");
    bar.textContent = "";
    const line = LINES[state.activeLine];
    const dict = I18N[state.lang].layers;
    const defs: { key: keyof typeof state.layers; lbl: string }[] = [
      { key: "terrain", lbl: dict[line.terrainKey] },
      { key: "zones", lbl: dict.zones },
      { key: "grid", lbl: dict.grid },
      { key: "labels", lbl: dict.labels }
    ];
    defs.forEach((d) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const on = state.layers[d.key];
      btn.className = "inst-btn" + (on ? " is-active" : "");
      btn.style.fontSize = "10px";
      btn.textContent = on ? `[${d.lbl}]` : d.lbl;
      btn.setAttribute("aria-pressed", String(on));
      btn.addEventListener("click", () => {
        state.layers[d.key] = !state.layers[d.key];
        applyLayerVisibility();
        buildDynamicLayerButtons();
      });
      bar.appendChild(btn);
    });
  }

  function selectStation(stId: string | null) {
    state.selectedStationId = stId;
    renderStationsAndLabels();
    buildElevationStatic();
    renderTimetableFilterStrip();
  }

  function switchLine(lineId: RouteId) {
    state.activeLine = lineId;
    const line = LINES[lineId];
    state.simMinutes = line.defaultSimMin;
    state.selectedStationId = null;
    state.lockedTrainId = null;
    setCameraTarget(0, 0, 960, 540);
    state.cam = { x: 0, y: 0, w: 960, h: 540 };
    mapSvg.setAttribute("viewBox", "0 0 960 540");
    root.dataset.route = lineId;
    updateMapReadout(480, 270);
    element("mapZoomReadout").textContent = "ZOOM 1.00X";
    element<SVGElement>("layerCrosshair").style.display = "none";
    element<SVGElement>("layerProfileSync").style.display = "none";

    buildActiveLineMap();
    buildElevationStatic();
    renderTimetableFilterStrip();
    applyLanguage(state.lang);
  }

  function applyLanguage(lang: LangCode) {
    state.lang = lang;
    const dict = I18N[lang];
    const line = LINES[state.activeLine];

    all(".line-btn").forEach((button) => {
      const route = button.dataset.line as RouteId;
      const active = route === state.activeLine;
      button.title = dict.lines[route];
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    element("mapPanelTitle").textContent = dict.panels.map;
    element("elevPanelTitle").textContent = dict.panels.elev;
    element("schedPanelTitle").textContent = dict.panels.sched;
    element("telPanelTitle").textContent = dict.panels.tel;
    element("elevSpecMeta").textContent = line.specMeta[lang];
    element("elevHoverReadout").textContent = dict.controls.hoverElev;
    element("schedFooterRight").textContent = line.schedMeta[lang];
    element("schedFooterLeft").textContent =
      state.scheduleTab === "diagram" ? dict.controls.dragScrub : dict.controls.clickRow;
    element("lblNextStop").textContent = dict.controls.nextStop;
    element("btnFocusFeature").textContent = `[${dict.focus[state.activeLine]}]`;
    element("btnZoomReset").textContent = `[${dict.controls.reset}]`;
    element("btnPause").textContent = `[${state.isPaused ? dict.controls.run : dict.controls.pause}]`;
    element("tabDiagram").textContent = state.scheduleTab === "diagram" ? `[${dict.controls.diagram}]` : dict.controls.diagram;
    element("tabTimetable").textContent = state.scheduleTab === "timetable" ? `[${dict.controls.timetable}]` : dict.controls.timetable;
    element("footerLeft").textContent = line.footerLeft;
    element("footerCenter").textContent = line.footerCenter;

    all("[data-i18n]").forEach((el) => {
      const label = translatedText(dict, el.dataset.i18n ?? "");
      if (label !== undefined) el.textContent = label;
    });

    buildDynamicLayerButtons();
    renderStationsAndLabels();
    renderTimetableFilterStrip();
  }

  // Wire route and simulation controls.
  all(".line-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const line = button.dataset.line as RouteId;
      if (line === state.activeLine) switchLine(line);
      else useTelemetryStore.getState().setTransitRoute(line);
    });
  });

  const btnPause = element("btnPause");
  btnPause.addEventListener("click", () => {
    state.isPaused = !state.isPaused;
    btnPause.classList.toggle("is-active", state.isPaused);
    btnPause.setAttribute("aria-pressed", String(state.isPaused));
    btnPause.textContent = `[${state.isPaused ? I18N[state.lang].controls.run : I18N[state.lang].controls.pause}]`;
  });

  all(".speed-btn").forEach((b) => {
    b.addEventListener("click", () => {
      const sp = parseInt((b.getAttribute("data-speed") ?? ""), 10);
      state.speed = sp;
      state.isPaused = false;
      btnPause.classList.remove("is-active");
      btnPause.setAttribute("aria-pressed", "false");
      btnPause.textContent = `[${I18N[state.lang].controls.pause}]`;
      all(".speed-btn").forEach((x) => {
        const v = parseInt((x.getAttribute("data-speed") ?? ""), 10);
        const act = v === sp;
        x.classList.toggle("is-active", act);
        x.textContent = act ? `[${v}X]` : `${v}X`;
      });
    });
  });

  // Schedule Tabs
  function setScheduleTab(tab: "diagram" | "timetable") {
    state.scheduleTab = tab;
    const isD = tab === "diagram";
    const dict = I18N[state.lang].controls;
    element("tabDiagram").classList.toggle("is-active", isD);
    element("tabDiagram").setAttribute("aria-selected", String(isD));
    element("tabDiagram").tabIndex = isD ? 0 : -1;
    element("tabDiagram").textContent = isD ? `[${dict.diagram}]` : dict.diagram;
    element("tabTimetable").classList.toggle("is-active", !isD);
    element("tabTimetable").setAttribute("aria-selected", String(!isD));
    element("tabTimetable").tabIndex = isD ? -1 : 0;
    element("tabTimetable").textContent = !isD ? `[${dict.timetable}]` : dict.timetable;
    element("diagramWrap").classList.toggle("is-hidden", !isD);
    element("timetableWrap").classList.toggle("is-visible", !isD);
    element("schedFooterLeft").textContent = isD ? dict.dragScrub : dict.clickRow;
  }
  element("tabDiagram").addEventListener("click", () => setScheduleTab("diagram"));
  element("tabTimetable").addEventListener("click", () => setScheduleTab("timetable"));
  for (const id of ["tabDiagram", "tabTimetable"]) {
    element(id).addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const diagram = event.key === "Home" || (event.key !== "End" && id === "tabTimetable");
      setScheduleTab(diagram ? "diagram" : "timetable");
      element(diagram ? "tabDiagram" : "tabTimetable").focus();
    });
  }

  // Prev / Next Unit Cycle
  let latestTrains: Train[] = [];
  element("btnPrevUnit").addEventListener("click", () => {
    if (!latestTrains.length) return;
    const i = latestTrains.findIndex((t) => t.id === state.lockedTrainId);
    state.lockedTrainId = latestTrains[(i - 1 + latestTrains.length) % latestTrains.length].id;
  });
  element("btnNextUnit").addEventListener("click", () => {
    if (!latestTrains.length) return;
    const i = latestTrains.findIndex((t) => t.id === state.lockedTrainId);
    state.lockedTrainId = latestTrains[(i + 1) % latestTrains.length].id;
  });

  /* =======================================================================
     14. MAIN 60FPS ANIMATION & CAMERA INTERPOLATION LOOP
     ======================================================================= */
  let lastTs = performance.now();
  let lastTtMs = 0;
  let lastZoomScale = 1;
  let lastDiagramMs = -Infinity;

  function tick(now: number) {
    const dt = Math.min(0.1, (now - lastTs) / 1000);
    lastTs = now;

    if (!state.isScrubbing && !state.isPaused) {
      state.simMinutes = (state.simMinutes + (dt * state.speed) / 60) % 1440;
    }
    if (!reducedMotion.matches && !state.isPaused) state.wavePhase += dt * 2.2;

    // Smooth camera viewBox transition (precision deceleration)
    const lerp = reducedMotion.matches ? 1 : 1 - Math.exp(-dt * 11);
    let camMoved = false;
    (["x", "y", "w", "h"] as const).forEach((k) => {
      const diff = state.camTarget[k] - state.cam[k];
      if (Math.abs(diff) > 0.15) {
        state.cam[k] += diff * lerp;
        camMoved = true;
      } else {
        state.cam[k] = state.camTarget[k];
      }
    });
    if (camMoved) {
      mapSvg.setAttribute("viewBox", `${state.cam.x.toFixed(1)} ${state.cam.y.toFixed(1)} ${state.cam.w.toFixed(1)} ${state.cam.h.toFixed(1)}`);
      const z = 960 / state.cam.w;
      element("mapZoomReadout").textContent = `ZOOM ${z.toFixed(2)}X`;
      if (Math.abs(z - lastZoomScale) > 0.04) {
        lastZoomScale = z;
        renderStationsAndLabels();
      }
    }

    element("simClockDisplay").textContent = formatSimTime(state.simMinutes, true);

    const trains = getActiveTrains(state.activeLine, state.simMinutes);
    latestTrains = trains;

    renderLiveMapTrains(trains);
    renderElevationTrains(trains);
    renderLockedTelemetry(trains);
    if (state.scheduleTab === "diagram" && now - lastDiagramMs >= 32) {
      renderDiagram(trains);
      lastDiagramMs = now;
    }

    if (now - lastTtMs > 240) {
      renderTimetable(trains);
      lastTtMs = now;
    }

    animate(tick);
  }

  switchLine(useTelemetryStore.getState().transitRoute);
  animate(tick);

  const unsubscribe = useTelemetryStore.subscribe((next, previous) => {
    if (next.lang !== previous.lang) applyLanguage(next.lang);
    if (next.transitRoute !== previous.transitRoute) switchLine(next.transitRoute);
  });
  return () => {
    unsubscribe();
    runtime.dispose();
  };
}
