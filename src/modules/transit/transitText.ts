import type { LangCode } from "../../stores/useTelemetryStore";

const KO = {
  routes: "철도 노선", map: "지형도", terrain: "지형 레이어", zoomIn: "확대", zoomOut: "축소", reset: "초기화",
  computing: "지형선 계산 중", unavailable: "지형선을 불러올 수 없음", schematic: "시뮬레이션용 개략도",
  simulation: "운행 시뮬레이션", pause: "일시정지", run: "재생", speed: "시뮬레이션 배속",
  timetable: "다음 도착", time: "시각", train: "열차", station: "역", altitude: "표고", distance: "거리",
  profile: "고도 단면", headway: "배차 간격", minute: "분", empty: "운행 중인 열차 없음",
  schedule: "시간표", diagram: "운행선도", seek: "시뮬레이션 시각",
  clinometer: "구배 계측기", streetGauge: "병용궤도 단면", agtCompass: "AGT 방위 및 스크린도어",
  heading: "방위", gradient: "구배", door: "개방률", switchback: "스위치백 방향 전환",
  street: "노면 병용", coastal: "해안 구간", tunnel: "터널", loop270: "270° 루프", bridge: "교량", normal: "일반 구간",
};

export const TRANSIT_TEXT: Record<LangCode, typeof KO> = {
  ko: KO,
  ja: {
    routes: "鉄道路線", map: "地形図", terrain: "地形レイヤー", zoomIn: "拡大", zoomOut: "縮小", reset: "リセット",
    computing: "地形線を計算中", unavailable: "地形線を読み込めません", schematic: "シミュレーション用概略図",
    simulation: "運行シミュレーション", pause: "一時停止", run: "再生", speed: "シミュレーション速度",
    timetable: "次の到着", time: "時刻", train: "列車", station: "駅", altitude: "標高", distance: "距離",
    profile: "標高断面", headway: "運転間隔", minute: "分", empty: "運行中の列車なし",
    schedule: "時刻表", diagram: "運行図表", seek: "シミュレーション時刻",
    clinometer: "勾配計", streetGauge: "併用軌道断面", agtCompass: "AGT 方位とホームドア",
    heading: "方位", gradient: "勾配", door: "開放率", switchback: "スイッチバック方向転換",
    street: "併用軌道", coastal: "海岸区間", tunnel: "トンネル", loop270: "270° ループ", bridge: "橋梁", normal: "一般区間",
  },
  en: {
    routes: "Railway lines", map: "Topographic map", terrain: "Terrain layer", zoomIn: "Zoom in", zoomOut: "Zoom out", reset: "Reset",
    computing: "Calculating contours", unavailable: "Contours unavailable", schematic: "Schematic simulation",
    simulation: "Rail simulation", pause: "Pause", run: "Run", speed: "Simulation speed",
    timetable: "Next arrivals", time: "Time", train: "Train", station: "Station", altitude: "Altitude", distance: "Distance",
    profile: "Elevation profile", headway: "Headway", minute: "min", empty: "No active trains",
    schedule: "Timetable", diagram: "Train diagram", seek: "Simulation time",
    clinometer: "Gradient gauge", streetGauge: "Street-running cross-section", agtCompass: "AGT heading and platform doors",
    heading: "Heading", gradient: "Gradient", door: "Open ratio", switchback: "Switchback reversal",
    street: "Street running", coastal: "Coastal section", tunnel: "Tunnel", loop270: "270° loop", bridge: "Bridge", normal: "Main line",
  },
};
