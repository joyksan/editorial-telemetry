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

const MOON_CENTER: Point = [331, 184];
const MOON_RADIUS = 112;
const LIGHT_ANGLE = -2.56;
const LIGHT_DEPTH = 0.31;

function moonProjection(x: number, y: number): Point {
  return [MOON_CENTER[0] + x * MOON_RADIUS, MOON_CENTER[1] + y * MOON_RADIUS];
}

function lunarSection(t: number, limb: boolean): Point {
  const y = t * 2 - 1;
  const width = Math.sqrt(1 - y * y) * (limb ? 1 : -LIGHT_DEPTH);
  return moonProjection(
    width * Math.cos(LIGHT_ANGLE) - y * Math.sin(LIGHT_ANGLE),
    width * Math.sin(LIGHT_ANGLE) + y * Math.cos(LIGHT_ANGLE),
  );
}

function litAt(x: number, y: number) {
  const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
  return (x * Math.cos(LIGHT_ANGLE) + y * Math.sin(LIGHT_ANGLE)) * Math.sqrt(1 - LIGHT_DEPTH ** 2) + z * LIGHT_DEPTH;
}

function seededRandom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const random = seededRandom(58);
const stipple: [string[], string[], string[]] = [[], [], []];
for (let index = 0; index < 4600; index++) {
  const angle = random() * TAU;
  const radius = Math.sqrt(random()) * 0.993;
  const x = Math.cos(angle) * radius;
  const y = Math.sin(angle) * radius;
  const light = litAt(x, y);
  const mare = Math.sin(x * 11 + y * 4) + Math.sin(x * 18 - y * 16) * 0.5 + Math.cos(y * 16) * 0.6;
  if (light <= 0 || random() > 0.42 + 0.18 * mare - light * 0.23) continue;
  const [px, py] = moonProjection(x, y);
  stipple[light < 0.17 ? 0 : mare > 0.16 ? 1 : 2].push(`M${px.toFixed(1)} ${py.toFixed(1)}h.3`);
}

const craters = Array.from({ length: 58 }, (_, index) => {
  const angle = random() * TAU;
  const distance = Math.sqrt(random()) * 0.91;
  const x = Math.cos(angle) * distance;
  const y = Math.sin(angle) * distance;
  const radius = 2.1 + random() ** 2 * (index % 7 === 0 ? 21 : 10);
  const [cx, cy] = moonProjection(x, y);
  return {
    cx, cy, radius, depth: radius * Math.sqrt(1 - distance ** 2),
    slope: angle * 180 / Math.PI + 90, light: litAt(x, y),
  };
});

const maria = [
  [-0.42, -0.25, 0.28, 0.24], [-0.18, -0.45, 0.28, 0.23], [-0.48, 0.16, 0.24, 0.29],
  [0.14, -0.14, 0.23, 0.18], [0.31, 0.17, 0.21, 0.17],
].map(([x, y, rx, ry], index) => path(sample(48, (t) => {
  const angle = t * TAU;
  const irregularity = 0.9 + Math.sin(angle * 3 + index) * 0.11 + Math.cos(angle * 7 + index) * 0.06;
  return moonProjection(x + rx * Math.cos(angle) * irregularity, y + ry * Math.sin(angle) * irregularity);
}), true));

const stars = Array.from({ length: 108 }, () => ({
  x: 24 + random() * 552,
  y: 17 + random() * 361,
  intensity: random(),
})).filter(({ x, y }) => Math.hypot(x - MOON_CENTER[0], y - MOON_CENTER[1]) > 119);

export const lunarArt = {
  center: MOON_CENTER,
  radius: MOON_RADIUS,
  illuminated: path([
    ...sample(70, (t) => lunarSection(t, false)),
    ...sample(70, (t) => lunarSection(1 - t, true)),
  ], true),
  terminator: path(sample(70, (t) => lunarSection(t, false))),
  maria,
  stipple: stipple.map((points) => points.join("")),
  craters,
  stars,
};
