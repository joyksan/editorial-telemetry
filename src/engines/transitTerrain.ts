import { LINES } from "../data/routes/railGeometry.ts";

type Point = { x: number; y: number };
export type HakoneTerrain = { contours: { lvl: number; isIndex: boolean; d: string; labels: Point[] }[] };
export type EnodenTerrain = {
  bathy: { lvl: number; isMaj: boolean; d: string; label: Point | null }[];
  land: { lvl: number; isMaj: boolean; d: string; labels: Point[] }[];
  shore: string;
};

const MS_TABLE = [
  [], [[3, 2]], [[2, 1]], [[3, 1]], [[0, 1]], [[3, 0], [2, 1]], [[0, 2]], [[3, 0]],
  [[0, 3]], [[0, 2]], [[0, 1], [3, 2]], [[0, 1]], [[1, 3]], [[1, 2]], [[2, 3]], []
];

function extractContours(field: Float32Array, cols: number, rows: number, dx: number, dy: number, level: number) {
  let d = "";
  const pts = [];
  let segsFound = 0;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const v0 = field[j * (cols + 1) + i];
      const v1 = field[j * (cols + 1) + (i + 1)];
      const v2 = field[(j + 1) * (cols + 1) + (i + 1)];
      const v3 = field[(j + 1) * (cols + 1) + i];
      let mask = 0;
      if (v0 >= level) mask |= 8;
      if (v1 >= level) mask |= 4;
      if (v2 >= level) mask |= 2;
      if (v3 >= level) mask |= 1;
      const segs = MS_TABLE[mask];
      if (!segs.length) continue;

      const x0 = i * dx, y0 = j * dy;
      const interp = (e: number) => {
        if (e === 0) return [x0 + ((level - v0) / (v1 - v0 || 1e-6)) * dx, y0];
        if (e === 1) return [x0 + dx, y0 + ((level - v1) / (v2 - v1 || 1e-6)) * dy];
        if (e === 2) return [x0 + ((level - v3) / (v2 - v3 || 1e-6)) * dx, y0 + dy];
        return [x0, y0 + ((level - v0) / (v3 - v0 || 1e-6)) * dy];
      };

      for (let s = 0; s < segs.length; s++) {
        const pA = interp(segs[s][0]);
        const pB = interp(segs[s][1]);
        d += `M${pA[0].toFixed(1)},${pA[1].toFixed(1)}L${pB[0].toFixed(1)},${pB[1].toFixed(1)}`;
        segsFound++;
        if (segsFound % 30 === 15) {
          const mx = (pA[0] + pB[0]) * 0.5;
          const my = (pA[1] + pB[1]) * 0.5;
          if (mx > 44 && mx < 916 && my > 28 && my < 512) pts.push({ x: mx, y: my });
        }
      }
    }
  }
  return { d, pts };
}

// --- Hakone 2D Mountain Elevation Field ---
function hakoneBaseElev(x: number, y: number) {
  const nx = x / 960, ny = y / 540;
  let elev = 605 - nx * 365 - ny * 190;
  const gorgeY = 0.44 * x + 104;
  const distG = Math.abs(y - gorgeY) / 1.1;
  elev -= 152 * Math.exp(-(distG * distG) / (2 * 60 * 60)) * (0.45 + 0.55 * nx);
  const dMyojo = Math.hypot((x - 775) * 0.9, (y - 88) * 1.15);
  elev += 350 * Math.exp(-(dMyojo * dMyojo) / (2 * 182 * 182));
  const dSengen = Math.hypot((x - 255) * 0.95, (y - 472) * 1.1);
  elev += 270 * Math.exp(-(dSengen * dSengen) / (2 * 160 * 160));
  elev += 13 * Math.sin(x * 0.017 + y * 0.011) + 8 * Math.cos(x * 0.024 - y * 0.019);
  return elev;
}

const hakoneResiduals = LINES.hakone.stations.map((s) => ({
  x: s.x, y: s.y, delta: s.alt - hakoneBaseElev(s.x, s.y)
}));

export function getHakoneDatum(x: number, y: number) {
  let elev = hakoneBaseElev(x, y);
  let ws = 0, cs = 0;
  for (let i = 0; i < hakoneResiduals.length; i++) {
    const r = hakoneResiduals[i];
    const d2 = (x - r.x) * (x - r.x) + (y - r.y) * (y - r.y);
    const w = Math.exp(-d2 / (2 * 66 * 66));
    ws += w;
    cs += w * r.delta;
  }
  if (ws > 0.0001) elev += cs / Math.max(1, ws);
  return Math.max(55, Math.min(720, elev));
}

// --- Enoden Shoreline & Bathymetry + Coastal Topography Field ---
export function enodenShoreY(x: number) {
  if (x < 240) return 324 + 12 * Math.sin((x / 240) * Math.PI * 0.5);
  if (x < 400) {
    const t = (x - 240) / 160;
    return 336 - 8 * Math.sin(t * Math.PI) + 6 * t;
  }
  if (x < 630) {
    const t = (x - 400) / 230;
    return 342 + 8 * Math.sin(t * Math.PI) - 4 * t;
  }
  if (x < 710) {
    const t = (x - 630) / 80;
    const cape = 16 * Math.exp(-Math.pow((x - 664) / 26, 2));
    return 338 * (1 - t) + 290 * t + cape;
  }
  const t = (x - 710) / 250;
  return 290 - 28 * Math.sin(t * Math.PI * 0.85) + 14 * t;
}

export function getEnodenDatum(x: number, y: number) {
  const sy = enodenShoreY(x);
  const dy = sy - y;
  let val;
  if (dy >= 0) {
    val = 0.22 * dy + 0.00052 * dy * dy;
    val += 34 * Math.exp(-((x - 295) * (x - 295) / (2 * 74 * 74) + (y - 178) * (y - 178) / (2 * 56 * 56)));
    val += 48 * Math.exp(-((x - 515) * (x - 515) / (2 * 105 * 105) + (y - 215) * (y - 215) / (2 * 64 * 64)));
    val += 52 * Math.exp(-((x - 678) * (x - 678) / (2 * 56 * 56) + (y - 242) * (y - 242) / (2 * 50 * 50)));
    val += 54 * Math.exp(-((x - 815) * (x - 815) / (2 * 115 * 115) + (y - 45) * (y - 45) / (2 * 62 * 62)));
    val -= 24 * Math.exp(-((x - 825) * (x - 825) / (2 * 66 * 66) + (y - 190) * (y - 190) / (2 * 52 * 52)));
    val -= 14 * Math.exp(-((x - 130) * (x - 130) / (2 * 70 * 70) + (y - 220) * (y - 220) / (2 * 75 * 75)));
    const riverX = 204 + 22 * (y / 336);
    val -= 15 * Math.exp(-Math.pow(x - riverX, 2) / (2 * 14 * 14));
    val += 3 * Math.sin(x * 0.022 + y * 0.017) + 2.2 * Math.cos(x * 0.018 - y * 0.025);
    val = dy < 10 ? Math.max(0.4, val * (dy / 10)) : Math.max(1.2, val);
  } else {
    const off = -dy;
    val = -(0.24 * off + 0.00045 * off * off);
    val -= 8 * Math.exp(-((x - 780) * (x - 780) / (2 * 170 * 170) + (y - 490) * (y - 490) / (2 * 90 * 90)));
    val += 2 * Math.sin(x * 0.019 - y * 0.021);
  }
  // Enoshima Island (+60m)
  const ex = (x - 244) * 0.94 + (y - 432) * 0.34;
  const ey = -(x - 244) * 0.34 + (y - 432) * 0.94;
  val += 86 * Math.exp(-((ex * ex) / (36 * 36) + (ey * ey) / (22 * 22)) * 0.78);
  val += 32 * Math.exp(-(((x - 204) * (x - 204)) / (22 * 22) + ((y - 438) * (y - 438)) / (15 * 15)));
  return val;
}

export function enodenShoreDistM(x: number, y: number) {
  return Math.round(Math.max(0, enodenShoreY(x) - y) * 11.1);
}

/* =======================================================================
   PROCEDURAL TERRAIN COMPILED BY VITE
   ======================================================================= */
export function buildHakoneTerrain(): HakoneTerrain {
  const cols = 96, rows = 54, dx = 960 / cols, dy = 540 / rows;
  const field = new Float32Array((cols + 1) * (rows + 1));
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= cols; i++) {
      field[j * (cols + 1) + i] = getHakoneDatum(i * dx, j * dy);
    }
  }
  const contours = [];
  for (let lvl = 80; lvl <= 680; lvl += 20) {
    const isIndex = lvl % 100 === 0;
    const res = extractContours(field, cols, rows, dx, dy, lvl);
    if (res.d) {
      contours.push({
        lvl, isIndex, d: res.d,
        labels: isIndex ? res.pts.filter((_, idx) => idx % 2 === 0).slice(0, 2) : []
      });
    }
  }
  return { contours };
}

export function buildEnodenTerrain(): EnodenTerrain {
  const cols = 108, rows = 60, dx = 960 / cols, dy = 540 / rows;
  const field = new Float32Array((cols + 1) * (rows + 1));
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= cols; i++) {
      field[j * (cols + 1) + i] = getEnodenDatum(i * dx, j * dy);
    }
  }
  const bathy = [-5, -10, -20, -30, -40, -45].map((lvl) => {
    const res = extractContours(field, cols, rows, dx, dy, lvl);
    const valid = res.pts.filter((p) => p.x > 330 && p.x < 890 && p.y > 350 && p.y < 515);
    return {
      lvl, isMaj: lvl === -10 || lvl === -30 || lvl === -45, d: res.d,
      label: (lvl === -10 || lvl === -30) && valid.length ? valid[Math.floor(valid.length * 0.45)] : null
    };
  });
  const land = [10, 20, 30, 40, 50, 60].map((lvl) => {
    const res = extractContours(field, cols, rows, dx, dy, lvl);
    const valid = res.pts.filter((p) => p.y < 235 && p.x > 240 && p.x < 840);
    return {
      lvl, isMaj: lvl === 20 || lvl === 50, d: res.d,
      labels: (lvl === 20 || lvl === 50) ? valid.filter((_, i) => i % 3 === 1).slice(0, 2) : []
    };
  });
  const shore = extractContours(field, cols, rows, dx, dy, 0).d;
  return { bathy, land, shore };
}

