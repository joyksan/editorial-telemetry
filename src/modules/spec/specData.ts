import type { LangCode } from "../../stores/useTelemetryStore";

export interface SpecDictionary {
  grammar: string;
  principles: string;
  type: string;
  sample: string;
  guides: string;
  numbers: string;
  palt: string;
  palette: string;
  motion: string;
  play: string;
  precision: string;
  step: string;
  bounce: string;
  copy: string;
  title: string;
  thought: string;
  axioms: readonly (readonly [title: string, body: string])[];
  description: string;
}

export const SPEC_TEXT: Record<LangCode, SpecDictionary> = {
  "ko": {
    "grammar": "디자인 문법",
    "principles": "5대 설계 원칙",
    "type": "타이포그래피 실험실",
    "sample": "입력 문구",
    "guides": "광학 기준선",
    "numbers": "고정폭 숫자",
    "palt": "일본어 자간",
    "palette": "캔버스와 잉크",
    "motion": "모션 비교",
    "play": "동시에 재생",
    "precision": "정밀 감속",
    "step": "디지털 스텝",
    "bounce": "탄성 비교",
    "copy": "토큰 값 복사",
    "title": "여백 위의 계측기, 침묵 속의 신호",
    "thought": "카드와 그림자, 장식적 네온을 모두 걷어낸 종이 같은 캔버스 위에 오직 1px 헤어라인과 정밀한 수치 데이터를 올립니다. 색채는 오직 지금 살아 움직이는 단 하나의 신호에만 허락됩니다.",
    "axioms": [
      [
        "CANVAS & SIGNAL",
        "순백과 순흑을 피한 오프화이트 종이 캔버스와 4단계 무채색 잉크. 고채도 시그널 블루는 오직 활성 신호에만 제한적으로 점등합니다."
      ],
      [
        "1PX SWISS GRID",
        "카드와 그림자, 둥근 모서리를 폐기합니다. 부모 배경을 선 색으로 깔고 1px gap을 주어 이중선 없는 정밀한 스위스 그리드를 형성합니다."
      ],
      [
        "LYRICAL VS. SPEC",
        "얇은 웨이트(300)의 서정적 제목과 고정폭·장평 축소 스펙 라벨의 온도차. Pretendard JP로 한·일·영 기준선 단차를 제거합니다."
      ],
      [
        "LIVE TELEMETRY",
        "무거운 장식 그래픽 대신 스크롤·마우스·비트에 실시간 반응하는 1px SVG 원호, MIDI 바, 오실로스코프를 주 비주얼로 삼습니다."
      ],
      [
        "PRECISION MOTION",
        "탄성 바운스를 배제합니다. 빠르게 출발해 칼같이 멈추는 정밀 감속 커브와 계측기 특유의 짧은 디지털 스텝 전환만 허용합니다."
      ]
    ],
    "description": "계측기 바늘은 튕기지 않습니다. 즉각 가속 후 오차 없이 정지하는 감속 곡선만 허용합니다."
  },
  "ja": {
    "grammar": "デザイン文法",
    "principles": "5つの設計原則",
    "type": "タイポグラフィ実験室",
    "sample": "サンプルテキスト",
    "guides": "光学ガイド",
    "numbers": "等幅数字",
    "palt": "日本語字間",
    "palette": "紙面とインク",
    "motion": "モーションの比較",
    "play": "同時に再生",
    "precision": "精密減速",
    "step": "デジタルステップ",
    "bounce": "弾性の比較",
    "copy": "トークン値をコピー",
    "title": "余白の上の計測器、沈黙の中の信号",
    "thought": "カードや影、装飾的なネオンを削ぎ落とした紙のようなキャンバスの上に、1pxのヘアラインと精密な数値データだけを配置します。色彩は、今まさに生きている一つの信号にのみ許されます。",
    "axioms": [
      [
        "CANVAS & SIGNAL",
        "純白と純黒を避けたオフホワイトの紙キャンバスと4段階の無彩色インク。高彩度のシグナルブルーは活性状態にのみ最小限で点灯させます。"
      ],
      [
        "1PX SWISS GRID",
        "カード・影・角丸を完全に排します。親要素の背景に線色を敷き、gap: 1pxで二重線のない正確なスイスグリッドを構成します。"
      ],
      [
        "LYRICAL VS. SPEC",
        "細いウェイト(300)の叙情的な見出しと、等幅・長体スペックラベルの温度差。Pretendard JPで日・韓・英のベースライン段差を解消します。"
      ],
      [
        "LIVE TELEMETRY",
        "重い装飾グラフィックではなく、スクロール・カーソル・拍に同期する1px SVG円弧、MIDIバー、波形を主ビジュアルに据えます。"
      ],
      [
        "PRECISION MOTION",
        "弾性バウンスを禁じます。瞬時に加速し誤差なく静止する精密減速カーブと、計器らしい短いデジタルステップ遷移のみを許可します。"
      ]
    ],
    "description": "計器の針は跳ねません。即時加速から誤差なく静止する減速カーブのみを標準とします。"
  },
  "en": {
    "grammar": "Design grammar",
    "principles": "Five design principles",
    "type": "Typography lab",
    "sample": "Specimen text",
    "guides": "Optical guides",
    "numbers": "Tabular numerals",
    "palt": "Japanese spacing",
    "palette": "Canvas and ink",
    "motion": "Motion comparison",
    "play": "Play together",
    "precision": "Precision deceleration",
    "step": "Digital step",
    "bounce": "Elastic comparison",
    "copy": "Copy token value",
    "title": "Instrument on Paper, Signal in Silence",
    "thought": "Stripped of cards, drop shadows, and neon ornament, only 1px hairlines and live numerical telemetry rest upon an off-white paper canvas. Color is rationed exclusively to the active signal.",
    "axioms": [
      [
        "CANVAS & SIGNAL",
        "Warm off-white instrument paper paired with four steps of charcoal ink. Saturated Signal Blue is strictly rationed for live, active states."
      ],
      [
        "1PX SWISS GRID",
        "Zero cards, zero shadows, zero border-radius. A parent grid colored with hairline gray and gap: 1px eliminates 2px double-border artifacts."
      ],
      [
        "LYRICAL VS. SPEC",
        "Emotional contrast between light-weight (300) editorial titles and cold monospace/condensed telemetry labels, optically aligned across KO, JA, and EN."
      ],
      [
        "LIVE TELEMETRY",
        "Replace decorative stock visuals with 1px SVG arcs, live MIDI notation bars, and velocity-reactive waveforms driven by real user interaction."
      ],
      [
        "PRECISION MOTION",
        "Zero elastic bounce. Motion behaves like calibrated hardware: rapid initial launch followed by crisp precision deceleration or digital steps."
      ]
    ],
    "description": "An instrument needle never bounces. Only sharp precision deceleration and clean digital steps are permitted."
  }
};
