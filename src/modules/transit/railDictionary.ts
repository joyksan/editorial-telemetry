export const I18N = {
  ko: {
    lines: { hakone: "하코네", enoden: "에노덴", yurikamome: "유리카모메" },
    panels: {
      map: "[ 01 / 지형 노선도 ]",
      elev: "[ 03 / 고도 · 선형 종단면도 ]",
      sched: "[ 02 / 운행선도 · 시간표 ]",
      tel: "[ 04 / 추적 열차 텔레메트리 ]"
    },
    controls: {
      pause: "일시정지",
      run: "재개",
      diagram: "운행선도",
      timetable: "시간표",
      reset: "초기화",
      allStations: "전체 역",
      dragScrub: "운행선도를 좌우로 드래그해 시각을 조절하세요",
      clickRow: "행을 클릭해 열차를 고정 추적하세요",
      hoverElev: "종단면도 호버 시 상단 지형도와 연동됩니다",
      nextStop: "다음 정차역",
      active: "운행 중"
    },
    layers: {
      contour: "등고선",
      bathy: "등심선",
      urban: "도시그리드",
      zones: "특수구간",
      grid: "좌표격자",
      labels: "라벨"
    },
    focus: {
      hakone: "FOCUS: 스위치백",
      enoden: "FOCUS: 병용궤도",
      yurikamome: "FOCUS: 270° 루프"
    },
    tt: { time: "시각", unit: "열차", dir: "방면", status: "상태" },
    kv: { speed: "속도", alt: "고도", grad: "구배", zone: "구간", shore: "해안거리", curve: "곡률" },
    status: {
      climbing: "등판 주행",
      descending: "강판 주행",
      dwell: "역 정차 중",
      switchback: "SWITCHBACK // 방향 전환",
      streetRun: "병용궤도 // R467 (최고 15KM/H)",
      coastal: "해안 구간 // 국도 134호선",
      tunnel: "터널 통과 // 극락동",
      dedicated: "전용궤도 주행",
      passing: "교행 대기",
      loopClimb: "ATO // 270° 루프 등판",
      loopDesc: "ATO // 270° 루프 강판",
      bridge: "ATO // 레인보우 브리지",
      psdOpen: "ATO // 스크린도어 개방",
      atoCruise: "ATO // 무인 자동주행"
    },
    inst: {
      hakoneTitle: "경사계 // ±80‰ 구배 실측",
      enodenStreet: "병용궤도 단면 // 1067MM & R467 차로",
      enodenCoast: "해안 호안 단면 // 시치리가하마",
      enodenTunnel: "터널 단면 // 극락동 200M",
      yuriTitle: "360° 요(YAW) 컴퍼스 & AGT / PSD"
    }
  },
  ja: {
    lines: { hakone: "箱根", enoden: "江ノ電", yurikamome: "ゆりかもめ" },
    panels: {
      map: "[ 01 / 地形路線図 ]",
      elev: "[ 03 / 縦断勾配・線形図 ]",
      sched: "[ 02 / ダイヤグラム · 時刻表 ]",
      tel: "[ 04 / 追尾列車テレメトリ ]"
    },
    controls: {
      pause: "停止",
      run: "再開",
      diagram: "ダイヤ",
      timetable: "時刻表",
      reset: "リセット",
      allStations: "全駅",
      dragScrub: "ダイヤを左右ドラッグして時刻を操作",
      clickRow: "行をクリックして列車を追尾固定",
      hoverElev: "縦断図ホバーで上部地形図と同期",
      nextStop: "次停車駅",
      active: "在線"
    },
    layers: {
      contour: "等高線",
      bathy: "等深線",
      urban: "街区グリッド",
      zones: "特殊区間",
      grid: "測量格子",
      labels: "ラベル"
    },
    focus: {
      hakone: "FOCUS: スイッチバック",
      enoden: "FOCUS: 併用軌道",
      yurikamome: "FOCUS: 270° ループ"
    },
    tt: { time: "時刻", unit: "列車", dir: "行先", status: "状態" },
    kv: { speed: "速度", alt: "標高", grad: "勾配", zone: "区間", shore: "海岸距離", curve: "曲線" },
    status: {
      climbing: "登坂運転",
      descending: "降坂運転",
      dwell: "停車中",
      switchback: "SWITCHBACK // 進行方向転換",
      streetRun: "併用軌道 // 国道467号 (上限15KM/H)",
      coastal: "沿岸軌道 // 国道134号",
      tunnel: "隧道通過 // 極楽洞",
      dedicated: "専用軌道運転",
      passing: "交換待ち",
      loopClimb: "ATO // 270° ループ登坂",
      loopDesc: "ATO // 270° ループ降坂",
      bridge: "ATO // レインボーブリッジ",
      psdOpen: "ATO // ホームドア開",
      atoCruise: "ATO // 無人自動運転"
    },
    inst: {
      hakoneTitle: "勾配傾斜計 // ±80‰ クリノメータ",
      enodenStreet: "併用軌道断面 // 1067MM & R467車線",
      enodenCoast: "海岸護岸断面 // 七里ヶ浜",
      enodenTunnel: "隧道断面 // 極楽洞 200M",
      yuriTitle: "360° ヨー方位環 & AGT / PSD"
    }
  },
  en: {
    lines: { hakone: "HAKONE", enoden: "ENODEN", yurikamome: "YURIKAMOME" },
    panels: {
      map: "[ 01 / TOPOGRAPHIC ROUTE MAP ]",
      elev: "[ 03 / ELEVATION & ALIGNMENT PROFILE ]",
      sched: "[ 02 / SCHEDULE & DIAGRAM ]",
      tel: "[ 04 / LOCKED UNIT TELEMETRY ]"
    },
    controls: {
      pause: "PAUSE",
      run: "RUN",
      diagram: "DIAGRAM",
      timetable: "TIMETABLE",
      reset: "RESET",
      allStations: "ALL",
      dragScrub: "DRAG DIAGRAM HORIZONTALLY TO SCRUB TIME",
      clickRow: "CLICK ANY ROW TO LOCK UNIT",
      hoverElev: "HOVER PROFILE TO SYNC MAP CROSSHAIR",
      nextStop: "NEXT STOP",
      active: "ACTIVE"
    },
    layers: {
      contour: "CONTOUR",
      bathy: "BATHY",
      urban: "URBAN",
      zones: "ZONES",
      grid: "GRID",
      labels: "LABELS"
    },
    focus: {
      hakone: "FOCUS: SWITCHBACK",
      enoden: "FOCUS: STREET-RUN",
      yurikamome: "FOCUS: 270° LOOP"
    },
    tt: { time: "TIME", unit: "UNIT", dir: "DIR", status: "STATUS" },
    kv: { speed: "SPEED", alt: "ALTITUDE", grad: "GRADIENT", zone: "ZONE", shore: "SHORE", curve: "CURVE" },
    status: {
      climbing: "CLIMBING",
      descending: "DESCENDING",
      dwell: "STATION DWELL",
      switchback: "SWITCHBACK // REV",
      streetRun: "STREET-RUNNING // R467 (MAX 15KM/H)",
      coastal: "COASTAL CORRIDOR // R134",
      tunnel: "TUNNEL // GOKURAKUJI",
      dedicated: "DEDICATED TRACK",
      passing: "PASSING DWELL",
      loopClimb: "ATO // 270° LOOP CLIMB",
      loopDesc: "ATO // 270° LOOP DESCEND",
      bridge: "ATO // RAINBOW BRIDGE",
      psdOpen: "ATO // PSD OPEN",
      atoCruise: "ATO // GoA4 AUTO"
    },
    inst: {
      hakoneTitle: "CLINOMETER // ±80‰ SLOPE",
      enodenStreet: "STREET-RUNNING // 1067MM & R467 LANE",
      enodenCoast: "COASTAL SEAWALL // SHICHIRIGAHAMA",
      enodenTunnel: "TUNNEL PORTAL // GOKURAKUJI 200M",
      yuriTitle: "360° YAW COMPASS & AGT / PSD"
    }
  }
};
