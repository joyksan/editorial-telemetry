import { useEffect, useRef, useState } from "react";
import { useTelemetryStore } from "../../stores/useTelemetryStore";
import { commandPaletteShortcut, searchCommands, type PaletteCommand } from "./commands";
import "./commandPalette.css";

const labels = {
  ko: { open: "검색", title: "명령 팔레트", search: "모듈 또는 언어 검색", results: "검색 결과", empty: "일치하는 명령이 없습니다.", close: "닫기" },
  ja: { open: "検索", title: "コマンドパレット", search: "モジュールまたは言語を検索", results: "検索結果", empty: "一致するコマンドがありません。", close: "閉じる" },
  en: { open: "Search", title: "Command palette", search: "Search modules or languages", results: "Search results", empty: "No matching commands.", close: "Close" },
};

export function CommandPaletteTrigger({ className }: { className?: string }) {
  const lang = useTelemetryStore((state) => state.lang);
  const open = useTelemetryStore((state) => state.setCommandPaletteOpen);

  return (
    <button
      type="button"
      className={className}
      aria-label={labels[lang].title}
      aria-haspopup="dialog"
      aria-keyshortcuts="Meta+K Control+K"
      title={`${labels[lang].title} (Ctrl/⌘+K)`}
      onClick={() => open(true)}
    >
      {labels[lang].open}
    </button>
  );
}

function CommandSearch() {
  const lang = useTelemetryStore((state) => state.lang);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const options = searchCommands(query);
  const active = options[selected];
  const activeOption = useRef<HTMLDivElement>(null);
  const text = labels[lang];

  useEffect(() => {
    activeOption.current?.scrollIntoView({ block: "nearest" });
  }, [active?.id]);

  function run(command: PaletteCommand) {
    const store = useTelemetryStore.getState();
    store.setCommandPaletteOpen(false);
    if (command.kind === "module") store.setActiveModule(command.module);
    else store.setLang(command.language);
  }

  return (
    <>
      <div className="command-palette-heading">
        <span id="command-palette-title">{text.title}</span>
        <button type="button" aria-label={text.close} onClick={() => useTelemetryStore.getState().setCommandPaletteOpen(false)}>
          [ESC]
        </button>
      </div>
      <input
        type="text"
        role="combobox"
        aria-label={text.search}
        aria-autocomplete="list"
        aria-expanded="true"
        aria-controls="command-palette-results"
        aria-activedescendant={active && `command-${active.id}`}
        autoComplete="off"
        placeholder={text.search}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setSelected(0);
        }}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Enter" && active) {
            event.preventDefault();
            run(active);
          }
          if (options.length && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
            event.preventDefault();
            const step = event.key === "ArrowDown" ? 1 : -1;
            setSelected((index) => (index + step + options.length) % options.length);
          }
        }}
      />
      <div id="command-palette-results" role="listbox" aria-label={text.results}>
        {options.map((option, index) => (
          <div
            key={option.id}
            id={`command-${option.id}`}
            role="option"
            ref={selected === index ? activeOption : undefined}
            aria-selected={selected === index}
            onClick={() => run(option)}
          >
            <span className="command-palette-code">{option.label}</span>
            <span>{option.description[lang]}</span>
            {selected === index && <span className="command-palette-enter" aria-hidden="true">↵</span>}
          </div>
        ))}
      </div>
      {options.length === 0 && <p className="command-palette-empty" role="status">{text.empty}</p>}
    </>
  );
}

export function CommandPalette() {
  const open = useTelemetryStore((state) => state.commandPaletteOpen);
  const setOpen = useTelemetryStore((state) => state.setCommandPaletteOpen);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || !commandPaletteShortcut(event)) return;
      event.preventDefault();
      setOpen(!useTelemetryStore.getState().commandPaletteOpen);
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [setOpen]);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      element.showModal();
      element.querySelector("input")?.focus();
    } else if (!open && element.open) {
      element.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialog}
      className="command-palette"
      aria-labelledby="command-palette-title"
      onCancel={(event) => { event.preventDefault(); setOpen(false); }}
      onClick={(event) => { if (event.target === event.currentTarget) setOpen(false); }}
    >
      {open && <CommandSearch />}
    </dialog>
  );
}
