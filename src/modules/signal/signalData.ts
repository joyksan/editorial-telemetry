import type { LangCode } from "../../stores/useTelemetryStore";

export type SceneMode = "paper" | "dusk" | "lunar";

export interface PitchLane {
  id: string;
  note: string;
  freq: number;
  kind: "melody" | "perc";
}

export interface SignalText {
  stageLabel: string;
  title: string;
  subtitle: string;
  scoreLabel: string;
  hint: string;
  lunarNote: string;
  scenes: Record<SceneMode, string>;
}

const SCENE_LABELS = { paper: "OPTICS", dusk: "HORIZON", lunar: "LUNAR" };

export const DEFAULT_BPM = 162;
export const TOTAL_STEPS = 16;

export const CHORD_PROGRESSION = ["Fmaj7", "Em7", "Dm9", "Cmaj7"] as const;

// 맑은 일본 일렉트로닉(DnB / UKG) 계열의 5음계 + 퍼커션 레인
export const PITCH_LANES: PitchLane[] = [
  { id: "e5", note: "E5", freq: 659.25, kind: "melody" },
  { id: "d5", note: "D5", freq: 587.33, kind: "melody" },
  { id: "c5", note: "C5", freq: 523.25, kind: "melody" },
  { id: "a4", note: "A4", freq: 440.0, kind: "melody" },
  { id: "g4", note: "G4", freq: 392.0, kind: "melody" },
  { id: "e4", note: "E4", freq: 329.63, kind: "melody" },
  { id: "hh", note: "HH", freq: 0, kind: "perc" },
  { id: "kd", note: "KD", freq: 0, kind: "perc" },
];

// 8레인 x 16스텝 초기 패턴 (1 = 노트 활성)
export const INITIAL_PATTERN: number[][] = [
  [0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0], // E5
  [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0], // D5
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0], // C5
  [0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0], // A4
  [0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], // G4
  [1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0], // E4
  [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1], // HH (Hi-Hat)
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0], // KD (2-step Kick)
];

export const SIGNAL_I18N: Record<LangCode, SignalText> = {
  ko: {
    stageLabel: "01A / 광학 뷰파인더 & 천문 오버레이",
    title: "50초 벽락비행",
    subtitle: "정밀 계측 레이어와 서정적 대기 신호의 동기화",
    scoreLabel: "01D / 종이 악보 MIDI 시퀀서 (셀 클릭으로 노트 편집)",
    hint: "포인터·터치·방향키로 적경과 적위 추적",
    lunarNote: "월면 모식도",
    scenes: SCENE_LABELS,
  },
  ja: {
    stageLabel: "01A / 光学ファインダー・天測オーバーレイ",
    title: "50秒碧落飛行",
    subtitle: "精密計測レイヤーと叙情的な大気信号の同期",
    scoreLabel: "01D / 紙面スコア MIDIシーケンサー（セルクリックで編集）",
    hint: "ポインター・タッチ・矢印キーで赤経と赤緯を追尾",
    lunarNote: "月面模式図",
    scenes: SCENE_LABELS,
  },
  en: {
    stageLabel: "01A / OPTICAL VIEWFINDER & ASTRO OVERLAY",
    title: "50s Azure Flight",
    subtitle: "Synchronizing precision telemetry with lyrical atmospheric cues",
    scoreLabel: "01D / PAPER MIDI SCORE (CLICK CELLS TO EDIT NOTES)",
    hint: "Track RA / DEC with pointer, touch, or arrow keys",
    lunarNote: "LUNAR SCHEMATIC",
    scenes: SCENE_LABELS,
  },
};
