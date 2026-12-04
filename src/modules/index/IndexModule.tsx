import { useEffect, useId, useMemo, useState } from "react";
import { GridCell } from "../../components/layout/GridCell";
import { useTelemetryStore } from "../../stores/useTelemetryStore";
import { INDEX_COLUMNS, IndexRow } from "./components/IndexRow";
import { ARCHIVE_ENTRIES, INDEX_CATEGORIES, INDEX_I18N, filterEntries, type LineageCategory, type SortKey } from "./indexData";

const SORT_KEYS = ["code", "year", "density"] as const;

export default function IndexModule() {
  const lang = useTelemetryStore((state) => state.lang);
  const setPhaseLabel = useTelemetryStore((state) => state.setPhaseLabel);
  const [category, setCategory] = useState<LineageCategory>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("code");
  const [expanded, setExpanded] = useState<string | null>("IDX-001");
  const searchId = useId();
  const sortId = useId();
  const t = INDEX_I18N[lang];
  const entries = useMemo(() => filterEntries(category, query, lang, sort), [category, query, lang, sort]);

  useEffect(() => {
    setPhaseLabel(`03 // INDEX · ${category.toUpperCase()} · ${String(entries.length).padStart(2, "0")}`);
  }, [category, entries.length, setPhaseLabel]);

  return (
    <>
      <GridCell className="col-span-12 lg:col-span-8">
        <p className="spec-label">03 / INDEX</p>
        <h1 className="editorial-title mt-1 text-3xl md:text-4xl">{t.headerLabel}</h1>
        <div className="mt-5 flex flex-wrap gap-1.5" role="group" aria-label={t.cols.lineage}>
          {INDEX_CATEGORIES.map(({ id, label }) => (
            <button type="button" key={id} className="instrument-control telemetry-num" aria-pressed={category === id}
              onClick={() => setCategory(id)}>{label}</button>
          ))}
        </div>
      </GridCell>
      <GridCell className="col-span-12 grid content-center gap-3 lg:col-span-4">
        <label className="sr-only" htmlFor={searchId}>{t.searchPlaceholder}</label>
        <input id={searchId} type="search" value={query} onChange={(event) => setQuery(event.target.value)}
          className="min-w-0 border border-hairline bg-canvas px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-signal"
          placeholder={t.searchPlaceholder} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p role="status" className="text-xs text-ink-secondary">
            {t.matched} <span className="telemetry-num text-ink-primary">{entries.length} / {ARCHIVE_ENTRIES.length}</span>
          </p>
          <label className="sr-only" htmlFor={sortId}>{t.sort}</label>
          <select id={sortId} className="instrument-control telemetry-num" value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}>
            {SORT_KEYS.map((key) => <option key={key} value={key}>{t.cols[key]}</option>)}
          </select>
        </div>
      </GridCell>
      <section aria-label={t.headerLabel} className="col-span-12 grid content-start gap-px bg-hairline">
        <div aria-hidden="true" className={`grid ${INDEX_COLUMNS} items-center gap-2 bg-surface px-3 py-2 md:px-5`}>
          <span className="spec-label">{t.cols.code}</span>
          <span className="spec-label">{t.cols.glyph}</span>
          <span className="spec-label">{t.cols.title}</span>
          <span className="spec-label hidden lg:inline">{t.cols.lineage}</span>
          <span className="spec-label hidden lg:inline">{t.cols.year}</span>
          <span className="spec-label hidden justify-self-end sm:inline">{t.cols.density}</span>
        </div>
        {entries.map((entry) => (
          <IndexRow entry={entry} lang={lang} key={entry.code} expanded={expanded === entry.code}
            onToggle={() => setExpanded((current) => current === entry.code ? null : entry.code)} />
        ))}
        {entries.length === 0 && <p className="bg-canvas p-8 text-center text-sm text-ink-secondary">{t.empty}</p>}
      </section>
    </>
  );
}
