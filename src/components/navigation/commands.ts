import { MODULE_LABELS, type ModuleId } from "../../moduleNavigation.ts";
import type { LangCode } from "../../stores/useTelemetryStore";

type LocalizedLabel = Record<LangCode, string>;

interface CommandLabels {
  id: string;
  label: string;
  description: LocalizedLabel;
}

export type PaletteCommand = CommandLabels & (
  | { kind: "module"; module: ModuleId }
  | { kind: "language"; language: LangCode }
);

const moduleDescriptions: Record<ModuleId, LocalizedLabel> = {
  spec: { ko: "디자인 규격과 실험실", ja: "デザイン仕様書と実験室", en: "Design grammar and verification lab" },
  signal: { ko: "악보와 신호", ja: "楽譜と信号", en: "MIDI score and signal stage" },
  transit: { ko: "철도 노선도와 운행선도", ja: "鉄道路線図と運行ダイヤ", en: "Railway map and train diagram" },
  index: { ko: "벡터하트 스펙 아카이브", ja: "ベクターハートの仕様アーカイブ", en: "Vectorheart spec archive" },
};

const languageDescriptions: Record<LangCode, LocalizedLabel> = {
  ko: { ko: "한국어", ja: "韓国語", en: "Korean" },
  ja: { ko: "일본어", ja: "日本語", en: "Japanese" },
  en: { ko: "영어", ja: "英語", en: "English" },
};

const commands: readonly PaletteCommand[] = [
  ...(Object.keys(MODULE_LABELS) as ModuleId[]).map((module): PaletteCommand => ({
    id: `module-${module}`,
    kind: "module",
    module,
    label: MODULE_LABELS[module].replace(":", ": "),
    description: moduleDescriptions[module],
  })),
  ...(Object.keys(languageDescriptions) as LangCode[]).map((language): PaletteCommand => ({
    id: `language-${language}`,
    kind: "language",
    language,
    label: language.toUpperCase(),
    description: languageDescriptions[language],
  })),
];

function normalize(text: string) {
  return text.normalize("NFKC").toLowerCase().trim();
}

export function searchCommands(query: string) {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  return commands.filter((command) => {
    const category = command.kind === "module" ? "module workspace 모듈 ワークスペース" : "language 언어 言語";
    const text = normalize([command.label, ...Object.values(command.description), category].join(" "));
    return terms.every((term) => text.includes(term));
  });
}

export function commandPaletteShortcut(event: Pick<KeyboardEvent,
  "key" | "ctrlKey" | "metaKey" | "altKey" | "shiftKey" | "repeat" | "isComposing"
>) {
  return (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k" &&
    !event.altKey && !event.shiftKey && !event.repeat && !event.isComposing;
}
