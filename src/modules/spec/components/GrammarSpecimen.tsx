import { useId, useState } from "react";
import { GridCell } from "../../../components/layout/GridCell";
import type { SpecDictionary } from "../specData";

export function GridSpecimen() {
  const grid = useId();
  return (
    <svg viewBox="0 0 480 240" aria-hidden="true" className="block aspect-[2/1] w-full">
      <defs>
        <pattern id={grid} width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="var(--color-hairline)" className="vector-hairline" />
        </pattern>
      </defs>
      <rect width="480" height="240" fill={`url(#${grid})`} />
      <g fill="none" stroke="var(--color-ink-primary)" strokeWidth="1">
        <path d="M40 40h240v160H40z M320 40h120v80H320z M320 160h120v40H320z" className="vector-hairline" />
        <path d="M80 160H112L152 120H184L224 80H256" className="vector-hairline" />
        <path d="M341 100a39 39 0 0 1 78 0 M380 62v36 M357 85h46" className="vector-hairline" />
        <path d="M340 180h24l8-8 8 16 8-8h32" className="vector-hairline" />
      </g>
      <g fill="var(--color-signal)">
        <rect x="148" y="116" width="8" height="8" />
        <rect x="377" y="79" width="6" height="6" />
      </g>
    </svg>
  );
}

export function GrammarSpecimen({ text }: { text: SpecDictionary }) {
  return (
    <GridCell flush className="col-span-12">
      <h2 className="border-b border-hairline px-4 py-2 text-sm font-medium md:px-6">{text.principles}</h2>
      <ol className="grid gap-px bg-hairline sm:grid-cols-2 lg:grid-cols-5">
        {text.axioms.map(([title, body], index) => (
          <li key={title} className="bg-canvas p-4 last:sm:col-span-2 last:lg:col-span-1">
            <h3 className="spec-label mb-2">
              <span className="telemetry-num mr-1.5">{String(index + 1).padStart(2, "0")}</span>{title}
            </h3>
            <p className="text-xs leading-relaxed text-ink-secondary">{body}</p>
          </li>
        ))}
      </ol>
    </GridCell>
  );
}

const SWATCHES = [
  { name: "canvas", style: "bg-canvas" },
  { name: "surface", style: "bg-surface" },
  { name: "ink-primary", style: "bg-ink-primary" },
  { name: "ink-secondary", style: "bg-ink-secondary" },
  { name: "hairline", style: "bg-hairline" },
  { name: "signal", style: "bg-signal" },
] as const;

export function PaletteLab({ text }: { text: SpecDictionary }) {
  const [status, setStatus] = useState("");
  const id = useId();

  async function copy(name: string) {
    const value = getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim();
    try {
      await navigator.clipboard.writeText(value);
      setStatus(`${value.toUpperCase()} ✓`);
    } catch {
      setStatus(value.toUpperCase());
    }
  }

  return (
    <GridCell className="col-span-12 lg:col-span-4">
      <h2 id={id} className="font-medium">{text.palette}</h2>
      <div role="group" aria-labelledby={id} className="mt-3 grid grid-cols-3 gap-px border border-hairline bg-hairline">
        {SWATCHES.map(({ name, style }) => (
          <button type="button" key={name} onClick={() => copy(name)} title={text.copy}
            aria-label={`${text.copy} · ${name}`} className="min-w-0 cursor-pointer bg-canvas p-2 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-signal">
            <span aria-hidden="true" className={`mb-1 block h-8 border border-hairline ${style}`} />
            <span className="telemetry-num text-[10px]">{name}</span>
          </button>
        ))}
      </div>
      <output role="status" className="telemetry-num mt-2 block min-h-4 text-[11px] text-ink-secondary">{status}</output>
    </GridCell>
  );
}
