import type { TrackPoint, TrackZone } from "../../engines/trainSim";
import type { LangCode } from "../../stores/useTelemetryStore";

export const MAP_SIZE = { width: 960, height: 540 };
export const ROUTE_IDS = ["hakone", "enoden", "yurikamome"] as const;
export type RouteId = typeof ROUTE_IDS[number];
export type Localized = Record<LangCode, string>;

export interface Station {
  id: string;
  name: Localized;
  x: number;
  y: number;
  dx: number;
  dy: number;
  anchor: "start" | "middle" | "end";
  km: number;
  alt: number;
  minute: number;
  dwell: number;
  switchback?: string;
}

type Coordinate = readonly [x: number, y: number];

interface TrackSection {
  kmA: number;
  kmB: number;
  points: readonly Coordinate[];
}

export interface RouteDefinition {
  id: RouteId;
  name: Localized;
  meta: Localized;
  landmark: Localized;
  focus: { x: number; y: number; zoom: number };
  lengthKm: number;
  headway: number;
  startMinute: number;
  reverseOffset: number;
  altitude: readonly [number, number];
  coordinates: string;
  stations: Station[];
  instrumentKind: "clinometer" | "streetGauge" | "agtCompass";
  isDoubleTrack: boolean;
  doubleTrackOffsetPx?: number;
  hasPsd?: boolean;
  zones: readonly { fromKm: number; toKm: number; kind: TrackZone }[];
  trackPoints: readonly TrackPoint[];
  trackPathD: string;
  elevation?: readonly { km: number; alt: number }[];
}

type RouteSource = Omit<RouteDefinition, "trackPathD" | "trackPoints"> & { track: TrackSection[] };

function elevationAt(distKm: number, profile: readonly { km: number; alt: number }[]) {
  const index = profile.findIndex(({ km }) => km >= distKm);
  if (index <= 0) return profile[index === 0 ? 0 : profile.length - 1].alt;
  const a = profile[index - 1];
  const b = profile[index];
  return a.alt + (b.alt - a.alt) * (distKm - a.km) / (b.km - a.km);
}

function defineRoute({ track, ...route }: RouteSource): RouteDefinition {
  const profile = route.elevation ?? route.stations;
  const trackPoints: TrackPoint[] = [];
  for (const { kmA, kmB, points } of track) {
    const lengths = [0];
    for (let index = 1; index < points.length; index++) {
      const [x, y] = points[index];
      const [previousX, previousY] = points[index - 1];
      lengths.push(lengths[index - 1] + Math.hypot(x - previousX, y - previousY));
    }
    // The junction of adjacent sections is already represented by the previous section.
    const last = points.length - 1;
    for (let index = trackPoints.length ? 1 : 0; index <= last; index++) {
      const [x, y] = points[index];
      const distKm = index === last ? kmB : kmA + (kmB - kmA) * lengths[index] / lengths[last];
      trackPoints.push({ x, y, distKm, elevM: elevationAt(distKm, profile) });
    }
  }
  return {
    ...route,
    trackPoints,
    trackPathD: "M" + trackPoints.map(({ x, y }) => `${x.toFixed(2)},${y.toFixed(2)}`).join("L"),
  };
}

function shibauraLoop(): Coordinate[] {
  // Same long-sweep arc and approach to the bridge as the SVG prototype.
  const points: Coordinate[] = [[192, 356]];
  for (let step = 1; step < 48; step++) {
    const angle = Math.PI * 1.5 * step / 48;
    points.push([154 + 38 * Math.cos(angle), 356 + 38 * Math.sin(angle)]);
  }
  points.push([154, 318], [252, 324]);
  return points;
}

// Schematic geometry and stops adapted from the standalone TRANSIT.SYS prototype.
const YURI_ELEVATION = [
  { km: 0, alt: 14 },
  { km: 0.4, alt: 14 },
  { km: 1.6, alt: 15 },
  { km: 2.2, alt: 15 },
  { km: 3.1, alt: 18 },
  { km: 3.4, alt: 18 },
  { km: 4.15, alt: 35 },
  { km: 4.9, alt: 52 },
  { km: 6.2, alt: 52 },
  { km: 7, alt: 16 },
  { km: 7.8, alt: 16 },
  { km: 8.4, alt: 15 },
  { km: 9.2, alt: 15 },
  { km: 10.2, alt: 16 },
  { km: 11.3, alt: 16 },
  { km: 12, alt: 17 },
  { km: 12.7, alt: 16 },
  { km: 13.5, alt: 15 },
  { km: 14, alt: 15 },
  { km: 14.7, alt: 14 },
];

export const ROUTES: Record<RouteId, RouteDefinition> = {
  hakone: defineRoute({
    id: "hakone",
    instrumentKind: "clinometer", isDoubleTrack: false,
    zones: [{ fromKm: 0, toKm: 8.9, kind: "mountain" }],
    name: {"ko":"하코네 등산전차","ja":"箱根登山電車","en":"Hakone Tozan Railway"},
    meta: {"ko":"8.9 KM · 96M → 541M · 최대 구배 80‰ · Z자 스위치백 3곳","ja":"8.9 KM · 96M → 541M · 最急勾配 80‰ · スイッチバック3箇所","en":"8.9 KM · 96M → 541M · MAX 80‰ · 3 Z-SWITCHBACKS"},
    landmark: {"ko":"스위치백","ja":"スイッチバック","en":"Switchbacks"},
    focus: { x: 565, y: 355, zoom: 1.86 },
    lengthKm: 8.9, headway: 15, startMinute: 854.20,
    reverseOffset: 45,
    altitude: [0, 600],
    coordinates: "35.2333° N, 139.1039° E",
    stations: [
      {"id":"OH51","name":{"ko":"하코네유모토","ja":"箱根湯本","en":"Hakone-Yumoto"},"x":846,"y":478,"dx":8,"dy":18,"anchor":"end","km":0,"alt":96,"minute":0,"dwell":0},
      {"id":"OH52","name":{"ko":"도노사와","ja":"塔ノ沢","en":"Tonosawa"},"x":730,"y":426,"dx":8,"dy":-10,"anchor":"start","km":1,"alt":153,"minute":3.1,"dwell":0.45},
      {"id":"SIG1","name":{"ko":"데야마 신호장","ja":"出山信号場","en":"Deyama SB"},"x":562,"y":444,"dx":-8,"dy":17,"anchor":"end","km":2.5,"alt":222,"minute":7.5,"dwell":1.5,"switchback":"SB-1"},
      {"id":"OH53","name":{"ko":"오히라다이","ja":"大平台","en":"Ohiradai"},"x":632,"y":336,"dx":11,"dy":4,"anchor":"start","km":3.8,"alt":337,"minute":15,"dwell":1.8,"switchback":"SB-2"},
      {"id":"SIG3","name":{"ko":"가미오히라다이","ja":"上大平台信号場","en":"Kami-Ohiradai SB"},"x":504,"y":306,"dx":-10,"dy":14,"anchor":"end","km":4.5,"alt":359,"minute":22.5,"dwell":1.5,"switchback":"SB-3"},
      {"id":"OH54","name":{"ko":"미야노시타","ja":"宮ノ下","en":"Miyanoshita"},"x":448,"y":210,"dx":0,"dy":-12,"anchor":"middle","km":6.1,"alt":436,"minute":26.5,"dwell":0.5},
      {"id":"OH55","name":{"ko":"고와키다니","ja":"小涌谷","en":"Kowakidani"},"x":318,"y":262,"dx":-4,"dy":17,"anchor":"middle","km":7.4,"alt":523,"minute":30,"dwell":1.1},
      {"id":"OH56","name":{"ko":"조각의 숲","ja":"彫刻の森","en":"Chokoku-no-Mori"},"x":236,"y":184,"dx":10,"dy":-8,"anchor":"start","km":8.2,"alt":539,"minute":33.4,"dwell":0.45},
      {"id":"OH57","name":{"ko":"고라","ja":"強羅","en":"Gora"},"x":168,"y":116,"dx":-10,"dy":-8,"anchor":"end","km":8.9,"alt":541,"minute":36.5,"dwell":0},
    ],
    track: [
      { kmA: 0, kmB: 1, points: [[846, 478], [730, 426]] },
      { kmA: 1, kmB: 2.5, points: [[730, 426], [562, 444]] },
      { kmA: 2.5, kmB: 3.8, points: [[562, 444], [632, 336]] },
      { kmA: 3.8, kmB: 4.5, points: [[632, 336], [504, 306]] },
      { kmA: 4.5, kmB: 6.1, points: [[504, 306], [448, 210]] },
      { kmA: 6.1, kmB: 7.4, points: [[448, 210], [318, 262]] },
      { kmA: 7.4, kmB: 8.2, points: [[318, 262], [236, 184]] },
      { kmA: 8.2, kmB: 8.9, points: [[236, 184], [168, 116]] },
    ],
    elevation: undefined,
  }),
  enoden: defineRoute({
    id: "enoden",
    instrumentKind: "streetGauge", isDoubleTrack: false,
    zones: [
      { fromKm: 3.42, toKm: 3.92, kind: "street" },
      { fromKm: 4.08, toKm: 6.84, kind: "coastal" },
      { fromKm: 7.04, toKm: 7.4, kind: "tunnel" },
    ],
    name: {"ko":"에노시마 전철","ja":"江ノ島電鉄","en":"Enoshima Electric Railway"},
    meta: {"ko":"10.0 KM · 1067MM 협궤 · EN06–07 노면 병용궤도 (R28M)","ja":"10.0 KM · 1067MM軌間 · 江ノ島–腰越 併用軌道 (R28M)","en":"10.0 KM · 1067MM GAUGE · EN06–07 STREET-RUNNING (R28M)"},
    landmark: {"ko":"병용궤도","ja":"併用軌道","en":"Street-running track"},
    focus: { x: 325, y: 287.5, zoom: 3.72 },
    lengthKm: 10, headway: 14, startMinute: 1003.20,
    reverseOffset: 42,
    altitude: [-10, 30],
    coordinates: "35.3067° N, 139.4962° E",
    stations: [
      {"id":"EN01","name":{"ko":"후지사와","ja":"藤沢","en":"Fujisawa"},"x":118,"y":72,"dx":11,"dy":4,"anchor":"start","km":0,"alt":14,"minute":0,"dwell":0},
      {"id":"EN02","name":{"ko":"이시가미","ja":"石上","en":"Ishigami"},"x":114,"y":126,"dx":-11,"dy":4,"anchor":"end","km":0.6,"alt":11,"minute":2.3,"dwell":0.35},
      {"id":"EN03","name":{"ko":"야나기코지","ja":"柳小路","en":"Yanagikoji"},"x":118,"y":178,"dx":11,"dy":4,"anchor":"start","km":1.2,"alt":9,"minute":4.6,"dwell":0.35},
      {"id":"EN04","name":{"ko":"구게누마","ja":"鵠沼","en":"Kugenuma"},"x":138,"y":232,"dx":-11,"dy":4,"anchor":"end","km":1.9,"alt":6,"minute":7,"dwell":0.7},
      {"id":"EN05","name":{"ko":"쇼난해안공원","ja":"湘南海岸公園","en":"Shonan-Kaigan"},"x":186,"y":276,"dx":-10,"dy":17,"anchor":"end","km":2.7,"alt":5,"minute":10.5,"dwell":0.35},
      {"id":"EN06","name":{"ko":"에노시마","ja":"江ノ島","en":"Enoshima"},"x":248,"y":286,"dx":-6,"dy":-13,"anchor":"middle","km":3.3,"alt":6,"minute":14,"dwell":0.8},
      {"id":"EN07","name":{"ko":"고시고에","ja":"腰越","en":"Koshigoe"},"x":336,"y":304,"dx":6,"dy":-13,"anchor":"start","km":3.9,"alt":5,"minute":17.5,"dwell":0.35},
      {"id":"EN08","name":{"ko":"가마쿠라고교앞","ja":"鎌倉高校前","en":"Kamakurakokomae"},"x":438,"y":326,"dx":0,"dy":-13,"anchor":"middle","km":4.7,"alt":6,"minute":19.5,"dwell":0.35},
      {"id":"SIG","name":{"ko":"미네가하라 신호장","ja":"峰ヶ原信号場","en":"Minegahara Sig."},"x":498,"y":332,"dx":0,"dy":20,"anchor":"middle","km":5.2,"alt":5,"minute":21,"dwell":0.65},
      {"id":"EN09","name":{"ko":"시치리가하마","ja":"七里ヶ浜","en":"Shichirigahama"},"x":554,"y":324,"dx":0,"dy":-13,"anchor":"middle","km":5.6,"alt":4,"minute":22.5,"dwell":0.35},
      {"id":"EN10","name":{"ko":"이나무라가사키","ja":"稲村ヶ崎","en":"Inamuragasaki"},"x":654,"y":306,"dx":11,"dy":16,"anchor":"start","km":6.8,"alt":7,"minute":24.8,"dwell":0.35},
      {"id":"EN11","name":{"ko":"고쿠라쿠지","ja":"極楽寺","en":"Gokurakuji"},"x":708,"y":236,"dx":-11,"dy":-7,"anchor":"end","km":7.6,"alt":21,"minute":26.5,"dwell":0.35},
      {"id":"EN12","name":{"ko":"하세","ja":"長谷","en":"Hase"},"x":762,"y":212,"dx":-4,"dy":-13,"anchor":"middle","km":8.3,"alt":9,"minute":28,"dwell":0.7},
      {"id":"EN13","name":{"ko":"유이가하마","ja":"由比ヶ浜","en":"Yuigahama"},"x":814,"y":214,"dx":10,"dy":15,"anchor":"start","km":8.9,"alt":6,"minute":30,"dwell":0.35},
      {"id":"EN14","name":{"ko":"와다즈카","ja":"和田塚","en":"Wadazuka"},"x":846,"y":186,"dx":-10,"dy":-8,"anchor":"end","km":9.2,"alt":7,"minute":31.5,"dwell":0.35},
      {"id":"EN15","name":{"ko":"가마쿠라","ja":"鎌倉","en":"Kamakura"},"x":876,"y":128,"dx":-10,"dy":-10,"anchor":"end","km":10,"alt":11,"minute":34,"dwell":0},
    ],
    track: [
      { kmA: 0, kmB: 0.6, points: [[118, 72], [114, 126]] },
      { kmA: 0.6, kmB: 1.2, points: [[114, 126], [118, 178]] },
      { kmA: 1.2, kmB: 1.9, points: [[118, 178], [138, 232]] },
      { kmA: 1.9, kmB: 2.35, points: [[138, 232], [160, 260]] },
      { kmA: 2.35, kmB: 2.7, points: [[160, 260], [186, 276]] },
      { kmA: 2.7, kmB: 3.05, points: [[186, 276], [218, 284]] },
      { kmA: 3.05, kmB: 3.3, points: [[218, 284], [248, 286]] },
      { kmA: 3.3, kmB: 3.45, points: [[248, 286], [269, 277]] },
      { kmA: 3.45, kmB: 3.55, points: [[269, 277], [284, 276]] },
      { kmA: 3.55, kmB: 3.72, points: [[284, 276], [310, 290]] },
      { kmA: 3.72, kmB: 3.9, points: [[310, 290], [336, 304]] },
      { kmA: 3.9, kmB: 4.15, points: [[336, 304], [368, 318]] },
      { kmA: 4.15, kmB: 4.7, points: [[368, 318], [438, 326]] },
      { kmA: 4.7, kmB: 5.2, points: [[438, 326], [498, 332]] },
      { kmA: 5.2, kmB: 5.6, points: [[498, 332], [554, 324]] },
      { kmA: 5.6, kmB: 6.2, points: [[554, 324], [608, 316]] },
      { kmA: 6.2, kmB: 6.8, points: [[608, 316], [654, 306]] },
      { kmA: 6.8, kmB: 7.05, points: [[654, 306], [672, 286]] },
      { kmA: 7.05, kmB: 7.38, points: [[672, 286], [694, 256]] },
      { kmA: 7.38, kmB: 7.6, points: [[694, 256], [708, 236]] },
      { kmA: 7.6, kmB: 8.3, points: [[708, 236], [762, 212]] },
      { kmA: 8.3, kmB: 8.9, points: [[762, 212], [814, 214]] },
      { kmA: 8.9, kmB: 9.2, points: [[814, 214], [846, 186]] },
      { kmA: 9.2, kmB: 10, points: [[846, 186], [876, 128]] },
    ],
    elevation: undefined,
  }),
  yurikamome: defineRoute({
    id: "yurikamome",
    instrumentKind: "agtCompass", isDoubleTrack: true, doubleTrackOffsetPx: 2.4, hasPsd: true,
    zones: [
      { fromKm: 3.4, toKm: 4.9, kind: "loop270" },
      { fromKm: 4.9, toKm: 6.2, kind: "bridge" },
    ],
    name: {"ko":"유리카모메","ja":"ゆりかもめ","en":"Yurikamome"},
    meta: {"ko":"14.7 KM · GoA4 무인 AGT · 270° 시바우라 루프 · 레인보우 브리지 (+52M)","ja":"14.7 KM · GoA4 無人AGT · 270° 芝浦ループ · レインボーブリッジ (+52M)","en":"14.7 KM · GoA4 AGT · 270° SHIBAURA LOOP · RAINBOW BRIDGE (+52M)"},
    landmark: {"ko":"270° 시바우라 루프","ja":"芝浦ループ 270°","en":"270° Shibaura loop"},
    focus: { x: 275, y: 347, zoom: 2.34 },
    lengthKm: 14.7, headway: 5, startMinute: 908.35,
    reverseOffset: 33.5,
    altitude: [0, 65],
    coordinates: "35.6365° N, 139.7632° E",
    stations: [
      {"id":"U01","name":{"ko":"신바시","ja":"新橋","en":"Shimbashi"},"x":132,"y":66,"dx":-9,"dy":4,"anchor":"end","km":0,"alt":14,"minute":0,"dwell":0},
      {"id":"U02","name":{"ko":"시오도메","ja":"汐留","en":"Shiodome"},"x":168,"y":98,"dx":9,"dy":4,"anchor":"start","km":0.4,"alt":14,"minute":1.5,"dwell":0.4},
      {"id":"U03","name":{"ko":"다케시바","ja":"竹芝","en":"Takeshiba"},"x":186,"y":166,"dx":9,"dy":4,"anchor":"start","km":1.6,"alt":15,"minute":3.5,"dwell":0.4},
      {"id":"U04","name":{"ko":"히노데","ja":"日の出","en":"Hinode"},"x":192,"y":222,"dx":-9,"dy":4,"anchor":"end","km":2.2,"alt":15,"minute":5,"dwell":0.4},
      {"id":"U05","name":{"ko":"시바우라후토","ja":"芝浦ふ頭","en":"Shibaura-futō"},"x":192,"y":274,"dx":-9,"dy":3,"anchor":"end","km":3.1,"alt":18,"minute":7,"dwell":0.4},
      {"id":"U06","name":{"ko":"오다이바해변공원","ja":"お台場海浜公園","en":"Odaiba-kaihin"},"x":486,"y":356,"dx":9,"dy":-9,"anchor":"start","km":7,"alt":16,"minute":13.5,"dwell":0.4},
      {"id":"U07","name":{"ko":"다이바","ja":"台場","en":"Daiba"},"x":544,"y":382,"dx":9,"dy":-5,"anchor":"start","km":7.8,"alt":16,"minute":15.5,"dwell":0.4},
      {"id":"U08","name":{"ko":"도쿄국제크루즈터미널","ja":"東京国際クルーズターミナル","en":"Cruise Terminal"},"x":528,"y":432,"dx":-9,"dy":4,"anchor":"end","km":8.4,"alt":15,"minute":17,"dwell":0.4},
      {"id":"U09","name":{"ko":"텔레콤센터","ja":"テレコムセンター","en":"Telecom Center"},"x":582,"y":472,"dx":0,"dy":16,"anchor":"middle","km":9.2,"alt":15,"minute":19,"dwell":0.4},
      {"id":"U10","name":{"ko":"아오미","ja":"青海","en":"Aomi"},"x":654,"y":468,"dx":9,"dy":12,"anchor":"start","km":10.2,"alt":16,"minute":21,"dwell":0.4},
      {"id":"U11","name":{"ko":"도쿄빅사이트","ja":"東京ビッグサイト","en":"Tokyo Big Sight"},"x":720,"y":414,"dx":9,"dy":4,"anchor":"start","km":11.3,"alt":16,"minute":23,"dwell":0.4},
      {"id":"U12","name":{"ko":"아리아케","ja":"有明","en":"Ariake"},"x":754,"y":348,"dx":9,"dy":4,"anchor":"start","km":12,"alt":17,"minute":24.5,"dwell":0.4},
      {"id":"U13","name":{"ko":"아리아케테니스노모리","ja":"有明テニスの森","en":"Ariake Tennis"},"x":768,"y":286,"dx":9,"dy":4,"anchor":"start","km":12.7,"alt":16,"minute":26,"dwell":0.4},
      {"id":"U14","name":{"ko":"시조마에","ja":"市場前","en":"Shijō-mae"},"x":774,"y":218,"dx":-9,"dy":-6,"anchor":"end","km":13.5,"alt":15,"minute":27.5,"dwell":0.4},
      {"id":"U15","name":{"ko":"신토요스","ja":"新豊洲","en":"Shin-Toyosu"},"x":822,"y":176,"dx":9,"dy":11,"anchor":"start","km":14,"alt":15,"minute":29,"dwell":0.4},
      {"id":"U16","name":{"ko":"도요스","ja":"豊洲","en":"Toyosu"},"x":878,"y":134,"dx":-9,"dy":-9,"anchor":"end","km":14.7,"alt":14,"minute":31,"dwell":0},
    ],
    track: [
      { kmA: 0, kmB: 0.4, points: [[132, 66], [168, 98]] },
      { kmA: 0.4, kmB: 1.6, points: [[168, 98], [186, 166]] },
      { kmA: 1.6, kmB: 2.2, points: [[186, 166], [192, 222]] },
      { kmA: 2.2, kmB: 3.1, points: [[192, 222], [192, 274]] },
      { kmA: 3.1, kmB: 3.4, points: [[192, 274], [192, 356]] },
      { kmA: 3.4, kmB: 4.9, points: shibauraLoop() },
      { kmA: 4.9, kmB: 6.2, points: [[252, 324], [442, 346]] },
      { kmA: 6.2, kmB: 7, points: [[442, 346], [486, 356]] },
      { kmA: 7, kmB: 7.8, points: [[486, 356], [544, 382]] },
      { kmA: 7.8, kmB: 8.4, points: [[544, 382], [528, 432]] },
      { kmA: 8.4, kmB: 9.2, points: [[528, 432], [582, 472]] },
      { kmA: 9.2, kmB: 10.2, points: [[582, 472], [654, 468]] },
      { kmA: 10.2, kmB: 11.3, points: [[654, 468], [720, 414]] },
      { kmA: 11.3, kmB: 12, points: [[720, 414], [754, 348]] },
      { kmA: 12, kmB: 12.7, points: [[754, 348], [768, 286]] },
      { kmA: 12.7, kmB: 13.5, points: [[768, 286], [774, 218]] },
      { kmA: 13.5, kmB: 14, points: [[774, 218], [822, 176]] },
      { kmA: 14, kmB: 14.7, points: [[822, 176], [878, 134]] },
    ],
    elevation: YURI_ELEVATION,
  }),
};
