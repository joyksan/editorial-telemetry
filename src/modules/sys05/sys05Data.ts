export const SVG_NS = 'http://www.w3.org/2000/svg';
export const OWNER = {
  github: 'https://github.com/joyksan',
  x: 'https://x.com/bmukna?s=11&t=whwe7JtQq8pyQFygA9I2qA',
  email: 'joyksan@gmail.com'
};
export const THEMES = ['paper', 'vermilion', 'obsidian', 'blueprint'];
export const WS_LABELS = {
  index: '01 INDEX', geomap: '02 GEO_MAP', matrix: '03 MATRIX', labsig: '04 LAB_SIG',
  timeline: '05 TIMELINE', typespec: '06 TYPE_SPEC', research: '07 RESEARCH', uikit: '08 UI_KIT'
};
export const I18N = {
  ko: {
    heroHtml: '여백과 정밀함 사이의<br />인터페이스 아카이브.',
    heroSub: 'bmukna — 1px 스위스 그리드, 텔레메트리 오버레이, 풀스택 시스템 엔지니어링을 결합하는 디자인 엔지니어 포트폴리오.',
    railStatus: '시스템 상태',
    filterLbl: '필터',
    copied: '클립보드 복사 완료'
  },
  ja: {
    heroHtml: '余白と精密さのあいだ、<br />インターフェース書庫。',
    heroSub: 'bmukna — 1pxスイスグリッド、テレメトリオーバーレイ、フルスタック設計を統合するデザインエンジニアのアーカイブ。',
    railStatus: 'システム状態',
    filterLbl: 'フィルタ',
    copied: 'クリップボードにコピーしました'
  },
  en: {
    heroHtml: 'Precision interfaces shaped<br />between grid and void.',
    heroSub: 'bmukna — Design Engineer portfolio uniting 1px Swiss grids, live telemetry overlays, and full-stack software systems.',
    railStatus: 'SYSTEM STATUS',
    filterLbl: 'FILTER',
    copied: 'COPIED TO CLIPBOARD'
  }
};

/* =======================================================================
   2. DATA SETS (PROJECTS, GEO_MAP, ARCHITECTURE, TIMELINE, SYNTH, RESEARCH)
   ======================================================================= */
export const PROJECTS = [
  { id: '001', title: 'Minint (ex. ChzzkTube)', cat: 'TOOL', stack: 'PySide6 / Qt6 / Python', date: '2026.06', level: 11,
    desc: { ko: 'PySide6(Qt6) 네이티브 환경으로 재설계한 비동기 스트림 파서 및 정규화 파이프라인 GUI.', ja: 'PySide6(Qt6)ネイティブ環境へ再設計した非同期ストリームパーサーおよび正規化GUI。', en: 'Native PySide6 (Qt6) desktop GUI parser and async media normalization pipeline.' },
    metrics: [['RUNTIME', 'Qt6 Worker'], ['EXPORT', 'JSON / CSV'], ['STATUS', 'ACTIVE']] },
  { id: '002', title: 'Enterprise ERM · CRP Suite', cat: 'WEB', stack: 'React 19 / TanStack / NestJS', date: '2026.11', level: 12,
    desc: { ko: '고밀도 리소스·리스크 제어 테이블과 키보드 중심 워크플로우를 갖춘 B2B 풀스택 프로토타입.', ja: '高密度リソース・リスク制御テーブルとキーボード操作を備えたB2Bフルスタック試作。', en: 'High-density B2B enterprise resource and capacity planning suite with optimistic caching.' },
    metrics: [['CLIENT', 'React 19'], ['STATE', 'TanStack Q'], ['TARGET', 'PGSQL 16']] },
  { id: '003', title: 'Modular LMS Platform', cat: 'WEB', stack: 'React 19 / NestJS / PGSQL', date: '2026.10', level: 10,
    desc: { ko: '학습자 몰입 뷰와 관리자 커리큘럼 콘솔을 단일 1px 디자인 토큰으로 통합한 LMS.', ja: '受講者ビューと管理者コンソールを単一1pxトークンで統合したLMS基盤。', en: 'Dual-portal Learning Management System structuring authoring and progress telemetry.' },
    metrics: [['PORTALS', 'Dual UI'], ['API', 'NestJS 12'], ['PHASE', 'PROTOTYPE']] },
  { id: '004', title: '50s Telemetry Score Engine', cat: 'AUDIO', stack: 'WebAudio / SVG / Canvas 2D', date: '2026.08', level: 11,
    desc: { ko: '新目鳥 아트워크에서 착안한 162 BPM 악보형 인터랙티브 MIDI 스코어 및 오실로스코프.', ja: '新目鳥アートワークに着想を得た162 BPM楽譜型MIDIスコア＆オシロスコープ。', en: '162 BPM interactive sheet-music MIDI visualizer and Web Audio poly-synth engine.' },
    metrics: [['TEMPO', '162 BPM'], ['VOICES', '6-Ch Poly'], ['RENDER', '1px SVG']] },
  { id: '005', title: 'KR–JP Vector Cartography', cat: 'FUI', stack: 'SVG / Haversine / WGS84', date: '2026.05', level: 10,
    desc: { ko: '외부 타일 없이 한반도·일본 열도 등고선, 해저 광케이블 RTT, 고도 단면도를 계산하는 FUI 지도.', ja: '外部タイルなしで日韓等高線・海底RTT・標高断面を算出するFUIベクター地図。', en: 'Zero-tile Korea–Japan vector cartography with fiber RTT and scrubbing bathymetry profile.' },
    metrics: [['NODES', '08 Hubs'], ['INDEX', 'n = 1.468'], ['PROJ', 'Equirect']] },
  { id: '006', title: 'SYS.05 Swiss Grid Kit', cat: 'FUI', stack: 'CSS Tokens / Pretendard JP', date: '2026.12', level: 12,
    desc: { ko: '0px 직각 기하학, 4종 계측기 테마, 한·일·영 다국어 조판을 통합한 에디토리얼 디자인 시스템.', ja: '0px直角幾何学、4計器テーマ、韓日英多言語組版を統合したデザインシステム。', en: 'Zero-radius editorial technical minimalism system with 4 themes and CJK/Latin harmony.' },
    metrics: [['THEMES', '04 Modes'], ['GRID', '12-Col 1px'], ['A11Y', 'WCAG AA']] },
  { id: '007', title: 'Mantra Localization Utility', cat: 'TOOL', stack: 'TypeScript / Regex / CLI', date: '2025.09', level: 8,
    desc: { ko: '한·일 크리에이터 로컬라이징 작업용 금칙 처리 검증 및 용어집 동기화 유틸리티.', ja: '韓日ローカライズ向けの禁則処理検証および用語集同期ユーティリティ。', en: 'KR/JP localization validation toolkit with strict kinsoku checks and glossary sync.' },
    metrics: [['LOCALE', 'KO <-> JA'], ['CHECK', 'Kinsoku'], ['SPEED', '< 12ms']] },
  { id: '008', title: 'Oscilloscope Audio Poster', cat: 'AUDIO', stack: 'Canvas 2D / FFT / SVG Export', date: '2025.03', level: 9,
    desc: { ko: '실시간 오디오 FFT 스펙트럼을 16:9 인쇄물 포맷 SVG로 내보내는 제너레이티브 툴.', ja: 'リアルタイムFFTスペクトルを16:9印刷用SVGへ書き出すジェネレーティブツール。', en: 'Generative editorial cover tool exporting live spectral geometry to 16:9 vector SVG.' },
    metrics: [['RATIO', '16:9 SVG'], ['FFT', '512 Bins'], ['OUTPUT', 'Vector']] }
];

export const GEO_BOUNDS = { minLon: 123, maxLon: 146, minLat: 30, maxLat: 45 };
export const GEO_W = 960;
export const GEO_H = 600;
export const GEO_COASTS = [
  // Korean Peninsula
  [[124.3,39.9],[125.6,39.6],[125.1,38.7],[126.1,37.8],[126.6,37.4],[126.2,36.7],[126.5,35.8],[126.1,34.8],[126.8,34.3],[127.8,34.7],[128.8,35.0],[129.3,35.4],[129.5,36.1],[129.4,37.1],[128.9,38.0],[127.8,39.2],[127.4,39.8],[128.8,40.4],[129.8,41.6],[130.6,42.3],[129.5,42.8],[127.0,41.8],[124.3,39.9]],
  // Jeju, Geoje, Ulleungdo, Dokdo
  [[126.16,33.30],[126.52,33.56],[126.95,33.50],[126.88,33.24],[126.42,33.20],[126.16,33.30]],
  [[128.55,34.80],[128.72,34.92],[128.74,34.78],[128.55,34.80]],
  [[130.82,37.50],[130.92,37.54],[130.94,37.46],[130.82,37.50]],
  [[131.84,37.24],[131.90,37.26],[131.88,37.22],[131.84,37.24]],
  // Tsushima
  [[129.22,34.68],[129.42,34.62],[129.36,34.18],[129.18,34.24],[129.22,34.68]],
  // Kyushu, Shikoku, Honshu, Hokkaido
  [[129.6,33.4],[130.8,33.9],[131.8,33.2],[131.6,31.9],[130.7,31.0],[130.1,31.4],[129.8,32.5],[129.6,33.4]],
  [[132.1,33.3],[133.5,34.3],[134.7,34.1],[134.2,33.2],[133.0,32.7],[132.1,33.3]],
  [[130.9,34.0],[132.3,34.9],[134.1,35.6],[135.7,35.6],[136.8,37.2],[137.3,36.8],[138.8,37.9],[139.9,39.7],[140.4,41.2],[141.5,41.3],[142.0,39.7],[141.3,38.2],[140.9,36.6],[140.8,35.6],[139.8,35.5],[139.1,35.1],[138.2,34.6],[136.9,34.5],[135.8,33.5],[135.1,34.3],[133.9,34.4],[132.3,34.1],[130.9,34.0]],
  [[139.9,41.5],[140.8,41.8],[141.3,42.6],[141.6,44.2],[141.9,45.2],[143.6,44.2],[145.5,43.3],[144.4,42.9],[143.2,41.9],[141.4,42.5],[140.7,41.7],[139.9,41.5]]
];
export const GEO_CONTOURS = [
  { t: 'land', lon: 128.4, lat: 37.5, rx: 18, ry: 54, rot: -14 },
  { t: 'land', lon: 128.4, lat: 37.5, rx: 10, ry: 30, rot: -14 },
  { t: 'land', lon: 138.1, lat: 36.0, rx: 38, ry: 26, rot: -20 },
  { t: 'land', lon: 142.8, lat: 43.4, rx: 28, ry: 18, rot: 10 },
  { t: 'sea', lon: 133.6, lat: 38.6, rx: 94, ry: 66, rot: 18 },
  { t: 'sea', lon: 136.8, lat: 32.1, rx: 118, ry: 24, rot: -18 }
];
export const GEO_WAYPOINTS = [
  { id: 'ICN', name: { ko: '서울', ja: 'ソウル', en: 'SEOUL' }, sector: '52S CG', status: 'PRIMARY', lat: 37.5665, lon: 126.9780, elev: 38, note: { ko: '기준 거점 (UTC+9). 한·일 측지선 및 해저 광케이블 RTT 기준점.', ja: '基準拠点（UTC+9）。日韓測地線・海底光ケーブルRTTの起点。', en: 'Primary origin (UTC+9) for Korea–Japan geodesic & optical RTT telemetry.' } },
  { id: 'PUS', name: { ko: '부산', ja: '釜山', en: 'BUSAN' }, sector: '52S EQ', status: 'CABLE_HUB', lat: 35.1796, lon: 129.0756, elev: 14, note: { ko: '대한해협 해저 광케이블 육양국 및 일본 릴레이 관문.', ja: '対馬海峡海底光ケーブル陸揚げ局リレー拠点。', en: 'Korea Strait subsea optical cable landing station.' } },
  { id: 'CJU', name: { ko: '제주', ja: '済州', en: 'JEJU' }, sector: '52S BN', status: 'RELAY', lat: 33.4996, lon: 126.5312, elev: 1947, note: { ko: '한라산(1947m) 고도 기준점 및 남방 릴레이 노드.', ja: '漢拏山(1947m)標高基準点および南方リレーノード。', en: 'Mt. Hallasan (1947m) elevation reference & southern relay.' } },
  { id: 'FUK', name: { ko: '후쿠오카', ja: '福岡', en: 'FUKUOKA' }, sector: '52S FR', status: 'GATEWAY', lat: 33.5902, lon: 130.4017, elev: 8, note: { ko: '부산–큐슈 해저 광케이블 직결 게이트웨이.', ja: '釜山–九州海底ケーブル直結ゲートウェイ。', en: 'Kyushu strait gateway receiving direct Busan fiber links.' } },
  { id: 'OSA', name: { ko: '오사카', ja: '大阪', en: 'OSAKA' }, sector: '53S MU', status: 'RELAY', lat: 34.6937, lon: 135.5023, elev: 12, note: { ko: '간사이 광역 백본 노드 및 시마 육양국 연계 지점.', ja: '関西広域バックボーンおよび志摩陸揚げ連携拠点。', en: 'Kansai regional backbone & Shima cable relay.' } },
  { id: 'TYO', name: { ko: '도쿄', ja: '東京', en: 'TOKYO' }, sector: '54S UE', status: 'EAST_HUB', lat: 35.6762, lon: 139.6503, elev: 40, note: { ko: '동방 핵심 허브. 서울–도쿄 대권 거리 1,154km.', ja: '東方ハブ。ソウル–東京大圏距離1,154km。', en: 'Eastern hub. 1,154 km great-circle arc from Seoul.' } },
  { id: 'SPK', name: { ko: '삿포로', ja: '札幌', en: 'SAPPORO' }, sector: '54T WN', status: 'NORTH', lat: 43.0618, lon: 141.3545, elev: 26, note: { ko: '홋카이도 북방 관측 노드 및 고위도 투영 검증점.', ja: '北海道北方観測ノードおよび高緯度投影検証点。', en: 'Northern Hokkaido node & high-latitude projection check.' } },
  { id: 'OKA', name: { ko: '오키나와', ja: '沖縄', en: 'OKINAWA' }, sector: '52R CQ', status: 'SOUTH_INSET', lat: 30.55, lon: 127.68, elev: 12, note: { ko: '남방 26.2°N 오키나와 해저 분기점 인셋 지표.', ja: '南方26.2°N沖縄海底分岐点インセット指標。', en: 'Southern 26.2°N Okinawa subsea branching inset indicator.' } }
];
export const GEO_CABLES = [['ICN','PUS'],['PUS','FUK'],['FUK','OSA'],['OSA','TYO'],['PUS','OSA'],['ICN','CJU'],['TYO','SPK'],['CJU','OKA']];

export const ARCH_NODES = [
  { id: 'CLIENT_UI', x: 30, y: 36, w: 150, h: 52, role: '1px Swiss Grid Shell & Multilingual DOM Renderer', detail: 'Zero-radius layout layer using CSS gap: 1px framing, Pretendard JP Variable, and delegated event architecture.' },
  { id: 'STATE_BUS', x: 245, y: 36, w: 150, h: 52, role: 'Deterministic Single-Source Reactive Store', detail: 'Synchronizes theme tokens, KO/JA/EN locale rules, keyboard shortcuts, and 8 active workspace views without external bloat.' },
  { id: 'SIGNAL_DSP', x: 460, y: 36, w: 150, h: 52, role: 'Shared Web Audio API Synth & Mechanical Foley', detail: 'Lazy-initialized AudioContext driving 162 BPM MIDI sync, 16x6 poly-sequencer, LPF/delay bus, and tactile micro-clicks.' },
  { id: 'GEO_ENGINE', x: 30, y: 146, w: 150, h: 52, role: 'Zero-Tile Vector Cartography & Haversine Solver', detail: 'Pure SVG equirectangular projection computing great-circle km/nm, bearings, subsea fiber RTT (n=1.468), and elevation scrubbing.' },
  { id: 'TOKEN_CORE', x: 245, y: 146, w: 150, h: 52, role: '4-Theme Semantic CSS Variable Engine', detail: 'Switches PAPER, VERMILION, OBSIDIAN, and BLUEPRINT palettes atomically while allowing live --signal-accent overrides.' },
  { id: 'PERSIST_DB', x: 460, y: 146, w: 150, h: 52, role: 'Export Pipeline & Telemetry Event Stream', detail: 'Handles standalone 16:9 SVG poster export, clipboard spec briefs, and live chronological HUD event logging.' }
];

export const TIMELINE_ITEMS = [
  { id: 'T01', title: 'ChzzkTube v1 Web Archive', cat: 'TOOL', start: 1, span: 4, phase: '2023 Q2–2024 Q1', status: 'LEGACY' },
  { id: 'T02', title: 'Swiss Grid Micro-Typography R&D', cat: 'FUI', start: 3, span: 4, phase: '2023 Q4–2024 Q3', status: 'ARCHIVED' },
  { id: 'T03', title: 'Oscilloscope Audio Poster Engine', cat: 'AUDIO', start: 6, span: 4, phase: '2024 Q3–2025 Q2', status: 'SHIPPED' },
  { id: 'T04', title: 'Mantra KR–JP Localization Tool', cat: 'TOOL', start: 8, span: 3, phase: '2025 Q1–2025 Q3', status: 'SHIPPED' },
  { id: 'T05', title: 'KR–JP Vector Cartography HUD', cat: 'FUI', start: 10, span: 4, phase: '2025 Q3–2026 Q2', status: 'SHIPPED' },
  { id: 'T06', title: 'Minint v2 (PySide6 / Qt6)', cat: 'TOOL', start: 11, span: 4, phase: '2025 Q4–2026 Q3', status: 'ACTIVE' },
  { id: 'T07', title: '50s Telemetry Score & Synth Lab', cat: 'AUDIO', start: 12, span: 4, phase: '2026 Q1–2026 Q4', status: 'ACTIVE' },
  { id: 'T08', title: 'Enterprise ERM·CRP & Modular LMS', cat: 'WEB', start: 13, span: 3, phase: '2026 Q2–2026 Q4', status: 'ACTIVE' }
];

export const SYNTH_PITCHES = [
  { name: 'C5', freq: 523.25 }, { name: 'A4', freq: 440.00 }, { name: 'G4', freq: 392.00 },
  { name: 'E4', freq: 329.63 }, { name: 'D4', freq: 293.66 }, { name: 'C4', freq: 261.63 }
];
export const SYNTH_PRESETS = {
  flight: [
    [1,0,0,0, 0,0,1,0, 0,0,0,0, 1,0,0,0],
    [0,0,1,0, 0,0,0,0, 1,0,0,0, 0,0,1,0],
    [0,0,0,0, 1,0,0,0, 0,0,1,0, 0,0,0,0],
    [1,0,0,0, 0,0,0,1, 0,0,0,0, 1,0,0,0],
    [0,0,0,0, 0,1,0,0, 0,0,0,0, 0,1,0,0],
    [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0]
  ],
  minimal: [
    [1,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0],
    [0,0,0,0, 0,0,1,0, 0,0,0,0, 0,0,0,0],
    [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
    [0,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0],
    [0,0,1,0, 0,0,0,0, 0,0,1,0, 0,0,0,0],
    [1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0]
  ],
  ambient: [
    [1,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0],
    [0,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0],
    [0,0,0,0, 1,0,0,0, 0,0,0,0, 0,0,0,0],
    [0,0,0,0, 0,0,0,0, 0,0,0,0, 1,0,0,0],
    [0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0],
    [1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0]
  ]
};

export const RESEARCH_REFS = [
  { id: 'tha', name: 'tha ltd. (Yugo Nakamura)', x: 64, y: 26, era: '2004–PRESENT',
    thesis: 'Kinetic Swiss typography and mathematical UI micro-interactions on generous light-mode canvases.',
    grid: 'Fluid hairline frames, generous negative space (50%+), responsive modular columns.',
    typo: 'Ultra-clean grotesque paired with monospace counters and razor-sharp alignment.',
    motion: 'Deterministic deceleration curves tied directly to pointer velocity and scroll.',
    takeaway: 'Treat interactive UI as a tactile physical instrument rather than a static brochure.' },
  { id: 'semi', name: 'Semitransparent Design', x: 54, y: 34, era: '2003–PRESENT',
    thesis: 'Web-as-editorial-exhibition: radical restraint, stark black-on-white typographic rhythm, and conceptual navigation.',
    grid: 'Asymmetric Japanese magazine grid translated into 1px browser borders.',
    typo: 'Proportional Japanese Kana (palt) balanced against technical Latin metadata.',
    motion: 'Minimalist cut transitions and subtle state inversions without decorative fluff.',
    takeaway: 'Eliminate chrome until only content, structure, and spatial tension remain.' },
  { id: 'rhizo', name: 'Rhizomatiks / Ryoji Ikeda', x: 92, y: 82, era: '2006–PRESENT',
    thesis: 'Data as pure audiovisual architecture—barcodes, sine waves, coordinates, and high-frequency telemetry streams.',
    grid: 'Strict high-density binary/matrix divisions with zero ornamental margins.',
    typo: 'Pure tabular monospace numerals used as both data readout and visual texture.',
    motion: '60/120fps step-quantized flashes, oscilloscope sweeps, and audio-reactive pulses.',
    takeaway: 'Real-time system telemetry (cursor, FPS, audio FFT) can serve as the primary visual.' },
  { id: 'wow', name: 'WOW inc.', x: 42, y: 40, era: '1997–PRESENT',
    thesis: 'Poetic Japanese negative space (Ma / 間) fused with precision digital motion and spatial projection.',
    grid: 'Balanced editorial margins with calm focal anchors.',
    typo: 'Light-weight display titles contrasted with structured technical captions.',
    motion: 'Smooth exponential deceleration—never noisy, always composed.',
    takeaway: 'Contrast emotional stillness with razor-sharp technical execution.' },
  { id: 'tdr', name: 'The Designers Republic (tDR)', x: 76, y: 62, era: '1986–PRESENT',
    thesis: 'Vectorheart & WipEout lineage: hyper-dense micro-typography, warning chevrons, barcodes, and futurist systems.',
    grid: 'Modular spec-sheet blocks packed with nested sub-labels and technical callouts.',
    typo: 'Condensed uppercase labels, inverted badges, and mixed Katakana/Latin systems.',
    motion: 'Instant digital snaps and HUD lock-on indicators.',
    takeaway: 'Use micro-labels and bracketed spec tags to create high-precision visual density.' },
  { id: 'sym', name: 'Symmetori (新目鳥)', x: 24, y: 22, era: '2020s MV',
    thesis: 'Lyrical everyday/celestial atmosphere overlaid with hairline musical score telemetry and a single active signal hue.',
    grid: 'Open paper-like 16:9 canvas with peripheral chord, BPM, and track-spec strips.',
    typo: 'Thin poetic CJK titles paired with crisp condensed/mono musical notation.',
    motion: 'BPM-locked playheads, subtle waveform breathing, and active-note color highlights.',
    takeaway: 'Reserve high-saturation color exclusively for live active signals (≤3% of viewport).' },
  { id: 'te', name: 'Teenage Engineering', x: 70, y: 18, era: '2005–PRESENT',
    thesis: 'Industrial hardware spec-sheet aesthetic translated directly to web UI: matte off-white, 1px lines, single accent.',
    grid: 'Strict hardware-manual grid with zero drop shadows and 0px corners.',
    typo: 'Technical sans/mono hierarchy inspired by Braun and Swiss industrial manuals.',
    motion: 'Crisp mechanical detents, rotary encoder feedback, and zero bounce.',
    takeaway: 'Hardware industrial design rules produce the cleanest, most timeless web interfaces.' }
];
