import { useId, useState } from "react";
import { MODULE_LABELS, useTelemetryStore, type LangCode } from "../../../stores/useTelemetryStore";
import { INDEX_I18N, type ArchiveEntry } from "../indexData";
import { DensityMeter, MicroBarcode, VectorGlyph } from "./VectorGlyph";

interface IndexRowProps {
  entry: ArchiveEntry;
  lang: LangCode;
  expanded: boolean;
  onToggle: () => void;
}

export const INDEX_COLUMNS = "grid-cols-[54px_24px_minmax(0,1fr)] sm:grid-cols-[74px_28px_minmax(0,1fr)_78px] lg:grid-cols-[86px_36px_minmax(0,1fr)_145px_55px_84px]";

function EntryDetails({ entry, lang, id }: { entry: ArchiveEntry; lang: LangCode; id: string }) {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");
  const setActiveModule = useTelemetryStore((state) => state.setActiveModule);
  const setTransitRoute = useTelemetryStore((state) => state.setTransitRoute);
  const text = INDEX_I18N[lang];
  const target = entry.targetModule;

  async function copy() {
    try {
      await navigator.clipboard.writeText(entry.snippet);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  }

  return (
    <div id={id} className="grid min-w-0 gap-px border-t border-hairline bg-hairline lg:grid-cols-[5fr_7fr]">
      <div className="min-w-0 bg-canvas p-4 md:p-6">
        <p className="text-sm leading-relaxed">{entry.summary[lang]}</p>
        <dl className="my-4 grid grid-cols-2 gap-x-4 gap-y-2 border-y border-hairline py-3">
          {entry.specs.map(({ label, value }) => (
            <div key={label}>
              <dt className="spec-label mb-1">{label}</dt>
              <dd className="telemetry-num text-xs">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <MicroBarcode serial={entry.serial} />
          {target && (
            <button className="instrument-control telemetry-num" type="button" onClick={() => {
              if (entry.targetRoute) setTransitRoute(entry.targetRoute);
              setActiveModule(target);
            }}>
              {text.jumpPrefix} {MODULE_LABELS[target]} ↗
            </button>
          )}
        </div>
      </div>
      <div className="min-w-0 bg-surface p-4 md:p-6">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="spec-label">{entry.snippet.trimStart().startsWith("<") ? "SVG / JSX" : "CSS / SPEC"}</span>
          <button type="button" className="instrument-control" onClick={copy}>
            {copyStatus === "copied" ? text.copied : text.copy}
          </button>
        </div>
        <p className="text-xs text-ink-secondary" role="status">
          {copyStatus === "error" ? text.copyFailed : null}
        </p>
        <pre tabIndex={0} className="telemetry-num max-w-full overflow-x-auto border border-hairline bg-canvas p-3 text-xs leading-relaxed">
          <code>{entry.snippet}</code>
        </pre>
      </div>
    </div>
  );
}

export function IndexRow({ entry, lang, expanded, onToggle }: IndexRowProps) {
  const detailsId = useId();
  return (
    <article className="min-w-0 bg-canvas">
      <button type="button" aria-expanded={expanded} aria-controls={detailsId} onClick={onToggle}
        className={`group grid w-full ${INDEX_COLUMNS} items-center gap-2 px-3 py-3 text-left hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-signal md:px-5 ${expanded ? "bg-surface" : ""}`}>
        <span className="telemetry-num text-[11px] text-ink-secondary">{entry.code}</span>
        <VectorGlyph variant={entry.glyph} active={expanded} />
        <span className="flex min-w-0 items-start justify-between gap-2 text-sm">
          <span>{entry.title[lang]}</span><span aria-hidden="true" className="telemetry-num shrink-0">{expanded ? "−" : "+"}</span>
        </span>
        <span className="spec-label hidden lg:inline">{entry.lineageTag}</span>
        <span className="telemetry-num hidden text-xs lg:inline">{entry.year}</span>
        <span className="hidden justify-self-end sm:inline"><DensityMeter value={entry.density} /></span>
      </button>
      {expanded ? <EntryDetails id={detailsId} entry={entry} lang={lang} /> : <div id={detailsId} hidden />}
    </article>
  );
}
