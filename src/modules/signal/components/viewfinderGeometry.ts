type Point = readonly [x: number, y: number];
type SpatialPoint = readonly [x: number, y: number, z: number];

const TAU = 2 * Math.PI;

function path(points: readonly Point[], close = false) {
  return points.map(([x, y], index) => `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("") + (close ? "Z" : "");
}

function sample<T>(count: number, at: (t: number) => T) {
  return Array.from({ length: count + 1 }, (_, index) => at(index / count));
}

// Orthographic projection keeps the optical sections aligned along one axis.
const YAW = 0.78;
const ELEVATION = 0.41;

function opticalProjection([x, y, z]: SpatialPoint): Point {
  const depth = z * Math.cos(YAW) - x * Math.sin(YAW);
  return [
    304 + x * Math.cos(YAW) + z * Math.sin(YAW),
    206 - y * Math.cos(ELEVATION) + depth * Math.sin(ELEVATION),
  ];
}

const sections = [
  { x: -172, radius: 68 }, { x: -157, radius: 82 }, { x: -137, radius: 82 },
  { x: -104, radius: 73 }, { x: -86, radius: 87 }, { x: -62, radius: 87 },
  { x: -34, radius: 92 }, { x: 0, radius: 102 }, { x: 35, radius: 102 },
  { x: 77, radius: 115 }, { x: 98, radius: 118 }, { x: 118, radius: 118 },
  { x: 132, radius: 110 },
];

function ring([x, radius]: readonly [number, number], angle: number): Point {
  return opticalProjection([x, radius * Math.cos(angle), radius * Math.sin(angle)]);
}

const ringPath = (x: number, radius: number) => path(sample(72, (t) => ring([x, radius], t * TAU)), true);

const opticalRibs = Array.from({ length: 8 }, (_, index) =>
  path(sections.map(({ x, radius }) => ring([x, radius], index * TAU / 8))),
).join("");

export const opticalArt = {
  sections: sections.map(({ x, radius }) => ringPath(x, radius)),
  ribs: opticalRibs,
  lens: [110, 104, 98, 86, 71, 54].map((radius) => ringPath(132, radius)),
  engraving: Array.from({ length: 64 }, (_, index) => {
    const angle = index * TAU / 64;
    return path([ring([132, 106], angle), ring([132, index % 4 === 0 ? 94 : 99], angle)]);
  }).join(""),
  rays: [-42, -19, 19, 42].map((offset) => path([
    opticalProjection([-232, offset * 1.65, 0]),
    opticalProjection([-86, offset, 0]),
    opticalProjection([35, offset * 0.58, 0]),
    opticalProjection([132, offset * 0.16, 0]),
    opticalProjection([264, -offset, 0]),
  ])).join(""),
  axis: path([opticalProjection([-280, 0, 0]), opticalProjection([302, 0, 0])]),
  focalPoint: opticalProjection([132, 0, 0]),
};

// Looking down a corridor narrows distant spacing and reduces pole height.
function duskProjection([x, y, z]: SpatialPoint): Point {
  const scale = 174 / (z + 48);
  return [293 + x * scale, 211 + (48 - y) * scale];
}

const landscape = [
  { level: 195, phase: 0.8, amplitude: 14 },
  { level: 213, phase: 2.9, amplitude: 17 },
  { level: 233, phase: 4.5, amplitude: 16 },
].map(({ level, phase, amplitude }) => {
  const ridge = sample<Point>(58, (t) => [
    t * 600,
    level + (Math.sin(t * 9 + phase) + 0.29 * Math.sin(t * 32 + phase) + 0.12 * Math.cos(t * 74)) * amplitude,
  ]);
  return { silhouette: path([...ridge, [600, 400], [0, 400]], true), rim: path(ridge) };
});

const poles = [
  { x: 22, z: 219, height: 80 },
  { x: 32, z: 134, height: 86 },
  { x: 42, z: 68, height: 90 },
  { x: 55, z: 5, height: 94 },
  { x: 94, z: -12, height: 102 },
];

const lineHeights = [0, 5, 12, 17];
const armOffsets = [-9, 9, -6, 6];

export const duskArt = {
  landscape,
  field: [
    ...sample(15, (t) => path([duskProjection([t * 294 - 147, 0, 1]), duskProjection([t * 294 - 147, 0, 300])])),
    ...[2, 6, 12, 21, 32, 46, 63, 84, 110, 145, 192, 256].map((depth) =>
      path([duskProjection([-170, 0, depth]), duskProjection([170, 0, depth])])),
  ].join(""),
  corridor: [-14, -10, 10, 14].map((x) => path(sample(32, (t) => {
    const depth = t * 260 + 1;
    return duskProjection([x - 28 * Math.sin(t * 3.2), 0, depth]);
  }))).join(""),
  conductors: lineHeights.map((offset, cable) => poles.slice(1).map((end, index) => {
    const start = poles[index];
    const arm = armOffsets[cable];
    // A normalized catenary joins both insulators with zero displacement at the ends.
    return path(sample(25, (t) => {
      const sag = (Math.cosh(1.65 * (2 * t - 1)) - Math.cosh(1.65)) / (Math.cosh(1.65) - 1);
      return duskProjection([
        start.x + (end.x - start.x) * t + arm,
        start.height + (end.height - start.height) * t - offset + sag * (index === 3 ? 8 : 13),
        start.z + (end.z - start.z) * t,
      ]);
    }));
  }).join("")).join(""),
  poles: poles.slice(0, -1).map(({ x, z, height }) => ({
    shaft: path([
      duskProjection([x - 1.4, 0, z]), duskProjection([x - 0.7, height + 3, z]),
      duskProjection([x + 0.7, height + 3, z]), duskProjection([x + 1.4, 0, z]),
    ], true),
    hardware: [0, 12].map((offset, tier) => {
      const width = tier ? 7.5 : 11;
      const h = height - offset;
      return path([duskProjection([x - width, h - 4, z]), duskProjection([x + width, h - 4, z])]) +
        path([duskProjection([x - width + 1, h - 4, z]), duskProjection([x, h - 11, z]), duskProjection([x + width - 1, h - 4, z])]);
    }).join("") + lineHeights.map((offset, cable) => {
      const xArm = x + armOffsets[cable];
      const y = height - offset;
      return path([duskProjection([xArm, y - 4.5, z]), duskProjection([xArm, y, z])]) +
        path([duskProjection([xArm - 1.3, y - 1.4, z]), duskProjection([xArm + 1.3, y - 1.4, z])]);
    }).join(""),
  })),
};

const MOON_CENTER: Point = [331, 190];
const MOON_RADIUS = 112;
const DEG = Math.PI / 180;
const AXIAL_TILT = -22;
const PHASE_ANGLE = 116;

function spherePoint(latitude: number, longitude: number): SpatialPoint {
  const lat = latitude * DEG;
  const lon = longitude * DEG;
  return [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
}

function moonProjection([x, y, z]: SpatialPoint): SpatialPoint {
  const pitch = 11 * DEG;
  const yaw = 8 * DEG;
  const across = x * Math.cos(yaw) + z * Math.sin(yaw);
  const depth = z * Math.cos(yaw) - x * Math.sin(yaw);
  const up = y * Math.cos(pitch) + depth * Math.sin(pitch);
  return [
    MOON_CENTER[0] + across * MOON_RADIUS,
    MOON_CENTER[1] - up * MOON_RADIUS,
    depth * Math.cos(pitch) - y * Math.sin(pitch),
  ];
}

function visibleLunarPath(points: SpatialPoint[]) {
  let previousVisible = false;
  return points.map((point) => {
    const [x, y, z] = moonProjection(point);
    const visible = z >= 0;
    const command = visible ? `${previousVisible ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}` : "";
    previousVisible = visible;
    return command;
  }).join("");
}

const gridAngles = [-75, -60, -45, -30, -15, 0, 15, 30, 45, 60, 75];

const lunarGrid = [
  ...gridAngles.map((lon) => visibleLunarPath(sample(48, (t) => spherePoint(-90 + t * 180, lon)))),
  ...gridAngles.map((lat) => visibleLunarPath(sample(96, (t) => spherePoint(lat, -180 + t * 360)))),
].join("");

// Illustrative fields traced on the sphere with local east and north vectors.
function lunarContour(lat: number, lon: number, span: number, aspect: number, seed: number) {
  const center = spherePoint(lat, lon);
  const east = [Math.cos(lon * DEG), 0, -Math.sin(lon * DEG)];
  const north = [-Math.sin(lat * DEG) * Math.sin(lon * DEG), Math.cos(lat * DEG), -Math.sin(lat * DEG) * Math.cos(lon * DEG)];
  return visibleLunarPath(sample(56, (t) => {
    const angle = t * TAU;
    const x = Math.cos(angle) * span * (1 + 0.11 * Math.sin(angle * 3 + seed));
    const y = Math.sin(angle) * span * aspect * (1 + 0.09 * Math.cos(angle * 5 + seed));
    const [sx, sy, sz] = center;
    const length = Math.hypot(1, x, y);
    return [
      (sx + x * east[0] + y * north[0]) / length,
      (sy + y * north[1]) / length,
      (sz + x * east[2] + y * north[2]) / length,
    ];
  }));
}

const lunarContours = [
  [25, -30, .29, .74, .3],
  [8, 29, .20, 1.2, 2.6],
  [-21, -19, .17, .91, 4.9],
  [-32, 37, .18, .73, 6.1],
].map(([lat, lon, span, aspect, seed]) => [1, .76, .51]
  .map((level) => lunarContour(lat, lon, span * level, aspect, seed)).join("")).join("");

const [moonX, moonY] = MOON_CENTER;
const northLimb = `${moonX} ${moonY - MOON_RADIUS}`;
const southLimb = `${moonX} ${moonY + MOON_RADIUS}`;
const phaseWidth = Math.abs(Math.cos(PHASE_ANGLE * DEG)) * MOON_RADIUS;

function limbTick(index: number) {
  const angle = index * 5 * DEG;
  const major = index % 6 === 0;
  const vector = (r: number): Point => [moonX + r * Math.cos(angle), moonY + r * Math.sin(angle)];
  return path([vector(MOON_RADIUS + 5), vector(MOON_RADIUS + (major ? 12 : 8))]);
}

export const lunarArt = {
  center: MOON_CENTER,
  radius: MOON_RADIUS,
  tilt: AXIAL_TILT,
  grid: lunarGrid,
  contours: lunarContours,
  shade: `M${northLimb}A${MOON_RADIUS} ${MOON_RADIUS} 0 0 1 ${southLimb}A${phaseWidth} ${MOON_RADIUS} 0 0 0 ${northLimb}Z`,
  terminator: `M${southLimb}A${phaseWidth} ${MOON_RADIUS} 0 0 0 ${northLimb}`,
  hatching: Array.from({ length: 75 }, (_, index) => {
    const x = moonX - MOON_RADIUS * 3 + index * 6.2;
    return path([[x, moonY + MOON_RADIUS], [x + MOON_RADIUS * 2, moonY - MOON_RADIUS]]);
  }).join(""),
  ticks: Array.from({ length: 72 }, (_, index) => limbTick(index)).join(""),
};
