import { ENODEN_TRACK_PTS, LINES, YURI_ELEV_PTS, YURI_SEGMENTS, type Line, type RouteId } from "../data/routes/railGeometry";
import { svgEl } from "./svgElement";
import type { I18N } from "../modules/transit/railDictionary";

export type Direction = "FWD" | "REV";
type StatusKey = keyof typeof I18N.ko.status;
export type Train = ReturnType<ReturnType<typeof createRailSimulation>["getActiveTrains"]>[number];

function smoothstep(t: number) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export function getStationTiming(line: Line, dir: Direction, cycleK: number, stIdx: number) {
  const st = line.stations[stIdx];
  const base = cycleK * line.headway;
  let nom;
  if (line.mode === "single") {
    nom = dir === "FWD" ? base + st.tFwd : base + (line.revMirrorConst - st.tFwd);
  } else {
    // Double-track Yurikamome
    nom = dir === "FWD" ? base + st.tFwd : base + 2.5 + (line.tripTime - st.tFwd);
  }
  const halfD = st.dwell * 0.5;
  return { arr: nom - halfD, dep: nom + halfD, nom };
}

export function createRailSimulation() {
  const yuriSegEls = YURI_SEGMENTS.map((seg) => {
    const el = svgEl("path", { d: seg.d });
    return { ...seg, el, len: el.getTotalLength() };
  });

  // Unified Route Sampler: returns { x, y, alt, grade, svgAngle, headingDeg } for any line & km
  function sampleLineAtKm(lineId: RouteId, km: number, dir: Direction = "FWD") {
    const line = LINES[lineId];
    const c = Math.max(0, Math.min(line.lengthKm, km));

    if (lineId === "hakone") {
      const sts = line.stations;
      for (let i = 0; i < sts.length - 1; i++) {
        const a = sts[i], b = sts[i + 1];
        if (c >= a.km && c <= b.km) {
          const t = (c - a.km) / (b.km - a.km || 1);
          const x = a.x + (b.x - a.x) * t;
          const y = a.y + (b.y - a.y) * t;
          const alt = a.alt + (b.alt - a.alt) * t;
          let grade = ((b.alt - a.alt) / ((b.km - a.km) * 1000)) * 1000;
          grade = Math.max(-80, Math.min(80, dir === "FWD" ? grade : -grade));
          let svgAngle = Math.atan2(b.y - a.y, b.x - a.x) * (180 / Math.PI);
          if (dir === "REV") svgAngle += 180;
          return { x, y, alt, grade, svgAngle, headingDeg: ((svgAngle + 90) % 360 + 360) % 360 };
        }
      }
    }

    if (lineId === "enoden") {
      const pts = ENODEN_TRACK_PTS;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        if (c >= a.km && c <= b.km) {
          const t = (c - a.km) / (b.km - a.km || 1);
          const x = a.x + (b.x - a.x) * t;
          const y = a.y + (b.y - a.y) * t;
          const alt = a.alt + (b.alt - a.alt) * t;
          let grade = ((b.alt - a.alt) / ((b.km - a.km) * 1000)) * 1000;
          grade = dir === "FWD" ? grade : -grade;
          let svgAngle = Math.atan2(b.y - a.y, b.x - a.x) * (180 / Math.PI);
          if (dir === "REV") svgAngle += 180;
          return { x, y, alt, grade, svgAngle, headingDeg: ((svgAngle + 90) % 360 + 360) % 360 };
        }
      }
    }

    if (lineId === "yurikamome") {
      let x = 132, y = 66, svgAngle = 0;
      for (let i = 0; i < yuriSegEls.length; i++) {
        const s = yuriSegEls[i];
        if (c >= s.kmA && c <= s.kmB) {
          const frac = (c - s.kmA) / (s.kmB - s.kmA || 1);
          const d = frac * s.len;
          const pt = s.el.getPointAtLength(d);
          const p1 = s.el.getPointAtLength(Math.max(0, d - 1.5));
          const p2 = s.el.getPointAtLength(Math.min(s.len, d + 1.5));
          x = pt.x; y = pt.y;
          svgAngle = Math.atan2(p2.y - p1.y, p2.x - p1.x) * (180 / Math.PI);
          if (dir === "REV") svgAngle += 180;
          break;
        }
      }
      let alt = 14, grade = 0;
      for (let i = 0; i < YURI_ELEV_PTS.length - 1; i++) {
        const a = YURI_ELEV_PTS[i], b = YURI_ELEV_PTS[i + 1];
        if (c >= a.km && c <= b.km) {
          const t = (c - a.km) / (b.km - a.km || 1);
          alt = a.alt + (b.alt - a.alt) * t;
          grade = ((b.alt - a.alt) / ((b.km - a.km) * 1000)) * 1000;
          if (dir === "REV") grade = -grade;
          break;
        }
      }
      return { x, y, alt, grade, svgAngle, headingDeg: ((svgAngle + 90) % 360 + 360) % 360 };
    }

    return { x: 480, y: 270, alt: 0, grade: 0, svgAngle: 0, headingDeg: 0 };
  }

  function evaluateTrain(lineId: RouteId, dir: Direction, cycleK: number, simMin: number) {
    const line = LINES[lineId];
    const count = line.stations.length;
    const order = dir === "FWD"
      ? Array.from({ length: count }, (_, i) => i)
      : Array.from({ length: count }, (_, i) => count - 1 - i);

    const firstWin = getStationTiming(line, dir, cycleK, order[0]);
    const lastWin = getStationTiming(line, dir, cycleK, order[count - 1]);
    if (simMin < firstWin.dep || simMin > lastWin.arr) return null;

    const modK = ((cycleK % 45) + 45) % 45;
    const baseNum = lineId === "hakone" ? 400 : (lineId === "enoden" ? 300 : 100);
    const num = baseNum + modK * 2 + (dir === "FWD" ? 2 : 1);
    const id = lineId === "enoden" ? `#${num}` : `TR-${num}`;
    const stock = line.stocks[Math.abs(num) % line.stocks.length];

    for (let step = 0; step < count; step++) {
      const stIdx = order[step];
      const st = line.stations[stIdx];
      const win = getStationTiming(line, dir, cycleK, stIdx);

      // Dwell at station / switchback / PSD
      if (simMin >= win.arr && simMin <= win.dep && step < count - 1) {
        const nxtSt = line.stations[order[step + 1]];
        const nxtWin = getStationTiming(line, dir, cycleK, order[step + 1]);
        const geo = sampleLineAtKm(lineId, st.km, dir);
        const dwellFrac = (simMin - win.arr) / Math.max(0.001, win.dep - win.arr);
        const isSb = lineId === "hakone" && Boolean(st.sb);
        const statusKey: StatusKey = isSb ? "switchback" : (lineId === "yurikamome" ? "psdOpen" : (st.pass ? "passing" : "dwell"));
        return {
          id, num, dir, stock, km: st.km,
          x: geo.x, y: geo.y, alt: st.alt, grade: 0, speed: 0,
          svgAngle: geo.svgAngle, headingDeg: geo.headingDeg,
          dwellFrac, psdOpen: lineId === "yurikamome" ? Math.sin(dwellFrac * Math.PI) : 0,
          isSwitchback: isSb, sbTag: st.sb,
          statusKey,
          isSignalStatus: isSb || lineId === "yurikamome",
          nextStation: nxtSt,
          nextArrMin: nxtWin.arr,
          zoneTag: st.sb || st.id
        };
      }

      // Running between stop `step` and `step + 1`
      if (step < count - 1) {
        const nxtIdx = order[step + 1];
        const nxtSt = line.stations[nxtIdx];
        const nxtWin = getStationTiming(line, dir, cycleK, nxtIdx);
        if (simMin > win.dep && simMin < nxtWin.arr) {
          const dur = nxtWin.arr - win.dep;
          const rawT = (simMin - win.dep) / dur;
          const easedT = smoothstep(rawT);
          const km = st.km + (nxtSt.km - st.km) * easedT;
          const geo = sampleLineAtKm(lineId, km, dir);
          const distKm = Math.abs(nxtSt.km - st.km);
          const avgKmh = distKm / (dur / 60);
          let speed = avgKmh * (6 * rawT * (1 - rawT)) * 0.92;

          let statusKey: StatusKey = dir === "FWD" ? "climbing" : "descending";
          let isSignalStatus = false;
          let zoneTag = "MAIN";

          if (lineId === "hakone") {
            speed = Math.min(35, speed);
            zoneTag = Math.abs(geo.grade) > 65 ? "80‰ MAX" : "MOUNTAIN";
          } else if (lineId === "enoden") {
            if (km >= 3.42 && km <= 3.92) {
              speed = Math.min(15, speed);
              statusKey = "streetRun";
              isSignalStatus = true;
              zoneTag = "R467 · R28M";
            } else if (km >= 4.08 && km <= 6.84) {
              speed = Math.min(42, speed);
              statusKey = "coastal";
              isSignalStatus = true;
              zoneTag = "COASTAL R134";
            } else if (km >= 7.04 && km <= 7.40) {
              speed = Math.min(36, speed);
              statusKey = "tunnel";
              zoneTag = "GOKURAKUJI";
            } else {
              speed = Math.min(42, speed);
              statusKey = "dedicated";
              zoneTag = "DEDICATED";
            }
          } else if (lineId === "yurikamome") {
            if (km >= 3.4 && km <= 4.9) {
              speed = Math.min(38, Math.max(24, speed));
              statusKey = geo.grade >= 0 ? "loopClimb" : "loopDesc";
              isSignalStatus = true;
              zoneTag = "R=100m";
            } else if (km > 4.9 && km <= 6.2) {
              speed = Math.min(58, speed);
              statusKey = "bridge";
              isSignalStatus = true;
              zoneTag = "+52M SPAN";
            } else {
              speed = Math.min(60, speed);
              statusKey = "atoCruise";
              zoneTag = "VIADUCT";
            }
          }

          return {
            id, num, dir, stock, km,
            x: geo.x, y: geo.y, alt: geo.alt, grade: geo.grade, speed,
            svgAngle: geo.svgAngle, headingDeg: geo.headingDeg,
            dwellFrac: rawT, psdOpen: 0,
            isSwitchback: false, sbTag: null,
            statusKey, isSignalStatus,
            nextStation: nxtSt,
            nextArrMin: nxtWin.arr,
            zoneTag
          };
        }
      }
    }
    return null;
  }

  function getActiveTrains(lineId: RouteId, simMin: number) {
    const line = LINES[lineId];
    const list = [];
    const kCenter = Math.floor(simMin / line.headway);
    const spanBack = lineId === "yurikamome" ? 8 : 4;
    for (let k = kCenter - spanBack; k <= kCenter + 1; k++) {
      const f = evaluateTrain(lineId, "FWD", k, simMin);
      if (f) list.push(f);
      const r = evaluateTrain(lineId, "REV", k, simMin);
      if (r) list.push(r);
    }
    return list.sort((a, b) => a.num - b.num);
  }

  return { getActiveTrains, sampleLineAtKm };
}
