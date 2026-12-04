import hakone from "./hakone.json" with { type: "json" };
import enoden from "./enoden.json" with { type: "json" };
import yurikamome from "./yurikamome.json" with { type: "json" };

export type RouteId = "hakone" | "enoden" | "yurikamome";
type LocalizedLabel = Record<"ko" | "ja" | "en", string>;
type Direction = "FWD" | "REV";

export interface Station extends LocalizedLabel {
  id: string;
  km: number;
  alt: number;
  tFwd: number;
  dwell: number;
  pass?: boolean;
  sb?: string | null;
  x: number;
  y: number;
  lx: number;
  ly: number;
  anchor: string;
  signalOnly?: boolean;
}

interface RouteDefinition {
  id: string;
  lengthKm: number;
  headway: number;
  defaultSimMin: number;
  maxAltChart: number;
  minAltChart: number;
  focusBox: number[];
  latBounds: number[];
  lonBounds: number[];
  specMeta: LocalizedLabel;
  schedMeta: LocalizedLabel;
  footerLeft: string;
  footerCenter: string;
  dirLabels: Record<Direction, LocalizedLabel>;
  dirShort: Record<Direction, string>;
  stocks: string[];
  stations: Station[];
}
export type Line = RouteDefinition & (
  | { mode: "single"; revMirrorConst: number; terrainKey: "contour" | "bathy" }
  | { mode: "double"; tripTime: number; terrainKey: "urban" }
);

export const LINES: Record<RouteId, Line> = {
  hakone: { ...hakone, mode: "single", terrainKey: "contour" },
  enoden: { ...enoden, mode: "single", terrainKey: "bathy" },
  yurikamome: { ...yurikamome, mode: "double", terrainKey: "urban" },
};

export const ENODEN_TRACK_PTS = [
  { km: 0.0,  x: 118, y: 72,  alt: 14 },
  { km: 0.6,  x: 114, y: 126, alt: 11 },
  { km: 1.2,  x: 118, y: 178, alt: 9  },
  { km: 1.9,  x: 138, y: 232, alt: 6  },
  { km: 2.35, x: 160, y: 260, alt: 5.5 },
  { km: 2.7,  x: 186, y: 276, alt: 5  },
  { km: 3.05, x: 218, y: 284, alt: 5.5 },
  { km: 3.3,  x: 248, y: 286, alt: 6  },
  { km: 3.45, x: 269, y: 277, alt: 5.8 },
  { km: 3.55, x: 284, y: 276, alt: 5.6 }, // R=28m Ryukoji corner
  { km: 3.72, x: 310, y: 290, alt: 5.3 },
  { km: 3.9,  x: 336, y: 304, alt: 5  },
  { km: 4.15, x: 368, y: 318, alt: 5.2 },
  { km: 4.7,  x: 438, y: 326, alt: 6  },
  { km: 5.2,  x: 498, y: 332, alt: 5  },
  { km: 5.6,  x: 554, y: 324, alt: 4  },
  { km: 6.2,  x: 608, y: 316, alt: 5.5 },
  { km: 6.8,  x: 654, y: 306, alt: 7  },
  { km: 7.05, x: 672, y: 286, alt: 12 },
  { km: 7.38, x: 694, y: 256, alt: 19 },
  { km: 7.6,  x: 708, y: 236, alt: 21 },
  { km: 8.3,  x: 762, y: 212, alt: 9  },
  { km: 8.9,  x: 814, y: 214, alt: 6  },
  { km: 9.2,  x: 846, y: 186, alt: 7  },
  { km: 10.0, x: 876, y: 128, alt: 11 }
];

export const YURI_ELEV_PTS = [
  { km: 0.0, alt: 14 }, { km: 0.4, alt: 14 }, { km: 1.6, alt: 15 }, { km: 2.2, alt: 15 },
  { km: 3.1, alt: 18 }, { km: 3.4, alt: 18 }, { km: 4.15, alt: 35 }, { km: 4.9, alt: 52 },
  { km: 6.2, alt: 52 }, { km: 7.0, alt: 16 }, { km: 7.8, alt: 16 }, { km: 8.4, alt: 15 },
  { km: 9.2, alt: 15 }, { km: 10.2, alt: 16 }, { km: 11.3, alt: 16 }, { km: 12.0, alt: 17 },
  { km: 12.7, alt: 16 }, { km: 13.5, alt: 15 }, { km: 14.0, alt: 15 }, { km: 14.7, alt: 14 }
];

export const YURI_SEGMENTS = [
  { kmA: 0.0,  kmB: 0.4,  d: "M 132,66 L 168,98" },
  { kmA: 0.4,  kmB: 1.6,  d: "M 168,98 L 186,166" },
  { kmA: 1.6,  kmB: 2.2,  d: "M 186,166 L 192,222" },
  { kmA: 2.2,  kmB: 3.1,  d: "M 192,222 L 192,274" },
  { kmA: 3.1,  kmB: 3.4,  d: "M 192,274 L 192,356" },
  { kmA: 3.4,  kmB: 4.9,  d: "M 192,356 A 38,38 0 1 1 154,318 L 252,324" }, // Exact 270° Spiral Loop
  { kmA: 4.9,  kmB: 6.2,  d: "M 252,324 L 442,346" }, // Rainbow Bridge
  { kmA: 6.2,  kmB: 7.0,  d: "M 442,346 L 486,356" },
  { kmA: 7.0,  kmB: 7.8,  d: "M 486,356 L 544,382" },
  { kmA: 7.8,  kmB: 8.4,  d: "M 544,382 L 528,432" },
  { kmA: 8.4,  kmB: 9.2,  d: "M 528,432 L 582,472" },
  { kmA: 9.2,  kmB: 10.2, d: "M 582,472 L 654,468" },
  { kmA: 10.2, kmB: 11.3, d: "M 654,468 L 720,414" },
  { kmA: 11.3, kmB: 12.0, d: "M 720,414 L 754,348" },
  { kmA: 12.0, kmB: 12.7, d: "M 754,348 L 768,286" },
  { kmA: 12.7, kmB: 13.5, d: "M 768,286 L 774,218" },
  { kmA: 13.5, kmB: 14.0, d: "M 774,218 L 822,176" },
  { kmA: 14.0, kmB: 14.7, d: "M 822,176 L 878,134" }
];
