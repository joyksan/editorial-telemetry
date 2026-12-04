import { MAP_SIZE, ROUTES, type RouteId } from "./transitData";
import type { ContourLevelSpec, ContourWorkerRequest } from "./workers/contourTypes";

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

const hakoneResiduals = ROUTES.hakone.stations.map((s) => ({
  x: s.x, y: s.y, delta: s.alt - hakoneBaseElev(s.x, s.y)
}));

function getHakoneDatum(x: number, y: number) {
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

function getEnodenDatum(x: number, y: number) {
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


function level(value: number, kind: ContourLevelSpec["kind"], isMajor: boolean): ContourLevelSpec {
  return { value, kind, isMajor, label: isMajor && value !== 0 ? `${value} m` : undefined };
}

const HAKONE_LEVELS = Array.from({ length: 31 }, (_, i) => {
  const value = 80 + i * 20;
  return level(value, "land", value % 100 === 0);
});
const ENODEN_LEVELS = [
  ...[-5, -10, -20, -30, -40, -45].map((value) => level(value, "sea", value % 10 === 0)),
  ...[0, 10, 20, 30, 40, 50, 60].map((value) => level(value, "land", value === 0 || value === 20 || value === 50)),
];

export function makeContourRequest(id: Exclude<RouteId, "yurikamome">, requestId: number): ContourWorkerRequest {
  const cols = 120;
  const rows = 72;
  const { width, height } = MAP_SIZE;
  const field = new Float32Array(cols * rows);
  const sample = id === "hakone" ? getHakoneDatum : getEnodenDatum;
  for (let row = 0; row < rows; row++) {
    const y = row * height / (rows - 1);
    for (let col = 0; col < cols; col++) {
      field[row * cols + col] = sample(col * width / (cols - 1), y);
    }
  }
  return { requestId, cols, rows, viewWidth: width, viewHeight: height, field,
    levels: id === "hakone" ? HAKONE_LEVELS : ENODEN_LEVELS };
}
