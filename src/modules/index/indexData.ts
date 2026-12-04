import type { LangCode, ModuleId } from "../../stores/useTelemetryStore";
import type { RouteId } from "../transit/transitData";

export type LineageCategory =
  | "all"
  | "fui"
  | "grid"
  | "telemetry"
  | "vectorheart"
  | "mv";

export type SortKey = "code" | "year" | "density";
export type GlyphVariant = "cross" | "orbit" | "grid" | "slash" | "bracket" | "pulse";

export interface LocalizedText {
  ko: string;
  ja: string;
  en: string;
}

export interface ArchiveEntry {
  code: string;
  serial: string;
  category: Exclude<LineageCategory, "all">;
  lineageTag: string;
  year: number;
  density: number; // 1..7 (7-segment meter)
  glyph: GlyphVariant;
  title: LocalizedText;
  summary: LocalizedText;
  specs: { label: string; value: string }[];
  snippet: string;
  targetModule?: Exclude<ModuleId, "index">;
  targetRoute?: RouteId;
}

export const INDEX_CATEGORIES: { id: LineageCategory; label: string }[] = [
  { id: "all", label: "ALL" },
  { id: "fui", label: "FUI" },
  { id: "grid", label: "GRID" },
  { id: "telemetry", label: "TELEMETRY" },
  { id: "vectorheart", label: "VECTORHEART" },
  { id: "mv", label: "MV / SIGNAL" },
];

export const INDEX_I18N: Record<
  LangCode,
  {
    headerLabel: string;
    searchPlaceholder: string;
    matched: string;
    empty: string;
    copy: string;
    copied: string;
    copyFailed: string;
    sort: string;
    jumpPrefix: string;
    cols: { code: string; glyph: string; title: string; lineage: string; year: string; density: string };
  }
> = {
  ko: {
    headerLabel: "벡터하트 스펙 아카이브",
    searchPlaceholder: "코드, 키워드, 계보 필터...",
    matched: "일치 항목",
    empty: "조건과 일치하는 아카이브 엔트리가 없습니다.",
    copy: "스니펫 복사",
    copied: "복사됨",
    copyFailed: "복사에 실패했습니다. 아래 코드를 선택해 복사할 수 있습니다.",
    sort: "정렬",
    jumpPrefix: "모듈 열기",
    cols: { code: "CODE", glyph: "SYM", title: "ENTRY / SPEC", lineage: "LINEAGE", year: "YEAR", density: "DENSITY" },
  },
  ja: {
    headerLabel: "ベクターハート仕様アーカイブ",
    searchPlaceholder: "コード・キーワード・系譜で絞り込み...",
    matched: "該当件数",
    empty: "条件に一致するアーカイブ項目がありません。",
    copy: "スニペットをコピー",
    copied: "コピー済み",
    copyFailed: "コピーできませんでした。下のコードを選択してコピーできます。",
    sort: "並び順",
    jumpPrefix: "モジュールを開く",
    cols: { code: "CODE", glyph: "SYM", title: "ENTRY / SPEC", lineage: "LINEAGE", year: "YEAR", density: "DENSITY" },
  },
  en: {
    headerLabel: "Vectorheart Spec Archive",
    searchPlaceholder: "Filter by code, keyword, lineage...",
    matched: "MATCHED",
    empty: "No archive entries match the active filter.",
    copy: "Copy snippet",
    copied: "COPIED",
    copyFailed: "Clipboard unavailable. Select the code below to copy it.",
    sort: "Sort",
    jumpPrefix: "OPEN MODULE",
    cols: { code: "CODE", glyph: "SYM", title: "ENTRY / SPEC", lineage: "LINEAGE", year: "YEAR", density: "DENSITY" },
  },
};

export const ARCHIVE_ENTRIES: ArchiveEntry[] = [
  {
    code: "IDX-001",
    serial: "SYM-162-50S",
    category: "mv",
    lineageTag: "MV / PAPER SCORE",
    year: 2024,
    density: 6,
    glyph: "pulse",
    title: {
      ko: "新目鳥 「50秒碧落飛行」 — 종이 악보형 시그널 문법",
      ja: "新目鳥「50秒碧落飛行」— 紙面スコア型シグナル文法",
      en: "Symmetori '50s Azure Flight' — Paper Score Signal Grammar",
    },
    summary: {
      ko: "오프화이트 여백 위에 1px 계측선과 MIDI 노트 데이터를 배치하고, 실시간 활성 신호에만 단일 시그널 블루를 허용하는 핵심 레퍼런스.",
      ja: "オフホワイトの余白に1px計測線とMIDIノートを配置し、リアルタイム活性信号のみに単一シグナルブルーを許す中核リファレンス。",
      en: "Core reference pairing off-white paper negative space with 1px telemetry hairlines, reserving signal blue strictly for live MIDI triggers.",
    },
    specs: [
      { label: "CANVAS", value: "#F4F4F2" },
      { label: "SIGNAL", value: "#1E88E5" },
      { label: "TEMPO", value: "162 BPM" },
      { label: "RADIUS", value: "0PX" },
    ],
    snippet: `:root {\n  --color-canvas: #F4F4F2;\n  --color-signal: #1E88E5;\n  --ease-precision: cubic-bezier(0.16, 1, 0.3, 1);\n}`,
    targetModule: "signal",
  },
  {
    code: "IDX-002",
    serial: "TDR-1995-WP",
    category: "vectorheart",
    lineageTag: "TDR / VECTORHEART",
    year: 1995,
    density: 7,
    glyph: "slash",
    title: {
      ko: "The Designers Republic — WipEout 마이크로 타이포 & 기하학 코드",
      ja: "The Designers Republic — WipEout マイクロタイポ・幾何学コード",
      en: "The Designers Republic — WipEout Micro-Typography & Glyph System",
    },
    summary: {
      ko: "바코드, 시리얼 번호, 기하학적 아이콘, 카타카나 라벨을 정보이자 시각적 텍스처로 통합한 벡터하트 계보의 원형.",
      ja: "バーコード・シリアル番号・幾何学アイコン・カタカナ表記を情報かつ視覚テクスチャとして統合したベクターハートの原型。",
      en: "Foundational Vectorheart grammar treating barcodes, serial codes, geometric glyphs, and katakana labels as both metadata and visual texture.",
    },
    specs: [
      { label: "LINEAGE", value: "SHEFFIELD / TDR" },
      { label: "TRACKING", value: "+0.14EM" },
      { label: "GLYPH", value: "1PX GEOMETRIC" },
      { label: "CASE", value: "UPPERCASE" },
    ],
    snippet: `.spec-label {\n  font-family: var(--font-spec);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n}`,
  },
  {
    code: "IDX-003",
    serial: "SWI-12C-1PX",
    category: "grid",
    lineageTag: "SWISS / NEO-GRID",
    year: 2026,
    density: 5,
    glyph: "grid",
    title: {
      ko: "이중선 없는 12컬럼 1px 헤어라인 스위스 셸",
      ja: "二重線ゼロの12カラム・1pxヘアライン スイスシェル",
      en: "Zero-Overlap 12-Column 1px Hairline Swiss Shell",
    },
    summary: {
      ko: "카드·그림자·라운드 코너를 배제하고, 부모 배경에 선 색상을 깔고 gap: 1px을 적용해 모든 해상도에서 오차 없는 직교 분할을 구현.",
      ja: "カード・影・角丸を排し、親背景に線色を敷いて gap: 1px を適用することで全解像度で誤差のない直交分割を実現。",
      en: "Eliminates cards, shadows, and border radii by using a hairline background with 1px CSS grid gaps for crisp orthogonal subdivisions.",
    },
    specs: [
      { label: "COLUMNS", value: "12-COL" },
      { label: "GUTTER", value: "1PX SOLID" },
      { label: "SHADOW", value: "NONE" },
      { label: "MAX-W", value: "1440PX" },
    ],
    snippet: `.swiss-shell {\n  display: grid;\n  grid-template-columns: repeat(12, minmax(0, 1fr));\n  gap: 1px;\n  background: var(--color-hairline);\n}`,
    targetModule: "spec",
  },
  {
    code: "IDX-004",
    serial: "GMK-2013-LT",
    category: "fui",
    lineageTag: "MINIMAL FUI",
    year: 2013,
    density: 6,
    glyph: "orbit",
    title: {
      ko: "GMUNK Oblivion Light Table — 극단적 절제와 정보 위계",
      ja: "GMUNK Oblivion Light Table — 極限の節制と情報階層",
      en: "GMUNK Oblivion Light Table — Restrained Hierarchy & Light FUI",
    },
    summary: {
      ko: "어두운 홀로그램 대신 밝은 테이블 위에 얇은 원호, 미세 수치, 단일 강조색만 남겨 시선 위계를 통제한 라이트 모드 FUI의 교과서.",
      ja: "暗いホログラムの代わりに明るいテーブル上へ極細円弧・微細数値・単一強調色のみを配し視線階層を統制したライトFUIの規範。",
      en: "Benchmark light-mode FUI balancing hairline arcs and micro-readouts against a single high-priority accent color.",
    },
    specs: [
      { label: "MODE", value: "LIGHT TABLE" },
      { label: "STROKE", value: "0.75-1.5PX" },
      { label: "GAUGE", value: "RADIAL ARC" },
      { label: "MOTION", value: "SHARP DECEL" },
    ],
    snippet: `<circle stroke="#1E88E5" strokeWidth="1.5" strokeDasharray={C} strokeDashoffset={C * (1 - progress)} />`,
    targetModule: "spec",
  },
  {
    code: "IDX-005",
    serial: "TYP-CJK-PLT",
    category: "grid",
    lineageTag: "CJK / TELEMETRY TYPE",
    year: 2026,
    density: 5,
    glyph: "bracket",
    title: {
      ko: "한·일·영 다국어 기준선 & tabular-nums 정밀 타이포 규격",
      ja: "韓・日・英 多言語ベースライン & tabular-nums 精密組版",
      en: "KO / JA / EN Baseline Alignment & Tabular Telemetry Type",
    },
    summary: {
      ko: "Pretendard JP Variable로 한·일 기준선 단차를 제거하고, :lang(ja) palt 자간 보정과 Geist Mono 고정폭 숫자로 실시간 떨림을 차단.",
      ja: "Pretendard JP Variableで韓日ベースライン段差を解消し、:lang(ja)のpalt詰めとGeist Mono等幅数字で数値ブレを遮断。",
      en: "Unifies Korean and Japanese baselines with Pretendard JP Variable, pairs :lang(ja) proportional kerning with Geist Mono tabular numerals.",
    },
    specs: [
      { label: "CJK/LATIN", value: "PRETENDARD JP" },
      { label: "NUMERIC", value: "GEIST MONO" },
      { label: "JA-FEAT", value: "\"palt\" 1" },
      { label: "NUM-FEAT", value: "TNUM + ZERO" },
    ],
    snippet: `:lang(ja) { font-feature-settings: "palt" 1; }\n.telemetry-num { font-variant-numeric: tabular-nums slashed-zero; }`,
    targetModule: "spec",
  },
  {
    code: "IDX-006",
    serial: "TRN-OH51-80P",
    category: "telemetry",
    lineageTag: "TOPO / TELEMETRY",
    year: 2026,
    density: 7,
    glyph: "cross",
    title: {
      ko: "LINE.01 하코네 등산전차 — 80‰ 산악 등고선 & 스위치백 계측",
      ja: "LINE.01 箱根登山電車 — 80‰ 山岳等高線・スイッチバック計測",
      en: "LINE.01 Hakone Tozan — 80‰ Mountain Contours & Switchback Telemetry",
    },
    summary: {
      ko: "Web Worker 기반 Marching Squares 20m 등고선과 non-scaling-stroke 줌·팬, 3곳의 Z자 스위치백 역주행 물리 모델 실전 검증.",
      ja: "Web WorkerによるMarching Squares 20m等高線とnon-scaling-stroke拡大縮小、3箇所のスイッチバック逆走モデルの実地検証。",
      en: "Field study validating Web Worker Marching Squares contours, non-scaling 1px SVG zoom/pan, and 3-point switchback reversal physics.",
    },
    specs: [
      { label: "GRADIENT", value: "80‰ MAX" },
      { label: "CONTOUR", value: "20M / 100M" },
      { label: "STROKE", value: "NON-SCALING" },
      { label: "DIAGRAM", value: "15M PATTERN" },
    ],
    snippet: `<path d={layer.pathD} vectorEffect="non-scaling-stroke" strokeWidth={layer.isMajor ? 1 : 0.75} />`,
    targetModule: "transit",
    targetRoute: "hakone",
  },
  {
    code: "IDX-007",
    serial: "TRN-EN06-R28",
    category: "telemetry",
    lineageTag: "COASTAL / TELEMETRY",
    year: 2026,
    density: 6,
    glyph: "orbit",
    title: {
      ko: "LINE.02 에노덴 — 사가미만 등심선 & 노면 병용궤도(R28m)",
      ja: "LINE.02 江ノ電 — 相模湾等深線・併用軌道(R28m)セクション",
      en: "LINE.02 Enoden — Sagami Bay Bathymetry & Street-Running R28m",
    },
    summary: {
      ko: "해안 등심선 점선 패턴과 고쿠라쿠지 터널, 노면 병용궤도 진입 시 시그널 블루로 점등되는 협궤 이격 단면도 구현.",
      ja: "海岸等深線の破線パターンと極楽洞トンネル、併用軌道進入時にシグナルブルーへ点灯する狭軌離隔断面図を実装。",
      en: "Combines dashed bathymetric curves, Gokurakuji tunnel markers, and live street-running gauge telemetry in coastal editorial tones.",
    },
    specs: [
      { label: "DEPTH", value: "-5M TO -50M" },
      { label: "CURVE", value: "R=28M MIN" },
      { label: "GAUGE", value: "1067MM" },
      { label: "DIAGRAM", value: "14M PATTERN" },
    ],
    snippet: `strokeDasharray={layer.kind === "sea" ? "4 3" : undefined}`,
    targetModule: "transit",
    targetRoute: "enoden",
  },
  {
    code: "IDX-008",
    serial: "TRN-U01-270L",
    category: "fui",
    lineageTag: "URBAN AGT / GOA4",
    year: 2026,
    density: 7,
    glyph: "bracket",
    title: {
      ko: "LINE.03 유리카모메 — 도쿄만 매립지 그리드 & 270° 루프 무인 관제",
      ja: "LINE.03 ゆりかもめ — 東京湾埋立地グリッド・270°ループ無人管制",
      en: "LINE.03 Yurikamome — Reclaimed Land Grid & 270° Loop GoA4 Telemetry",
    },
    summary: {
      ko: "직선 호안 매립지 클립 그리드, 시바우라 270° 나선형 루프 입체 교차, 실시간 360° 요(Yaw) 컴퍼스와 PSD 스크린도어 계측.",
      ja: "直線護岸の埋立地クリップグリッド、芝浦270°螺旋ループ立体交差、360°ヨーコンパスとPSDホームドア計測を統合。",
      en: "Features clipped rectilinear dockland grids, Shibaura 270° spiral loop overpass halos, and live 360° yaw + PSD door instruments.",
    },
    specs: [
      { label: "AUTO", value: "GOA4 / ATO" },
      { label: "LOOP", value: "270° SPIRAL" },
      { label: "BRIDGE", value: "+52M ALT" },
      { label: "HEADWAY", value: "5M DOUBLE" },
    ],
    snippet: `viewport.focusOn(loopCenterX, loopCenterY, 2.8, 420);`,
    targetModule: "transit",
    targetRoute: "yurikamome",
  },
];

export function filterEntries(category: LineageCategory, query: string, lang: LangCode, sort: SortKey) {
  const normalize = (value: string) => value.normalize("NFKC").toLocaleLowerCase(lang);
  const term = normalize(query.trim());
  return ARCHIVE_ENTRIES.filter((entry) => {
    if (category !== "all" && entry.category !== category) return false;
    return [entry.code, entry.serial, entry.lineageTag, entry.title[lang], entry.summary[lang]]
      .some((value) => normalize(value).includes(term));
  }).sort((a, b) => {
    const byCode = a.code.localeCompare(b.code);
    if (sort === "year") return b.year - a.year || byCode;
    if (sort === "density") return b.density - a.density || byCode;
    return byCode;
  });
}
