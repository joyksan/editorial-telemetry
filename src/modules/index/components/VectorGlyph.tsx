import type { GlyphVariant } from "../indexData";

const GLYPHS: Record<GlyphVariant, string> = {
  cross: "M2 11h18M11 2v18M7 7h8v8H7z",
  orbit: "M11 2a9 9 0 1 0 0 18 9 9 0 0 0 0-18M2 11h18M11 2v18",
  grid: "M3 3h16v16H3zM3 11h16M11 3v16",
  slash: "M3 17 12 3h5L8 17zM13 19l6-9",
  bracket: "M7 3H3v16h4m8-16h4v16h-4M8 11h6",
  pulse: "M1 12h5l3-8 4 14 3-6h5",
};

export function VectorGlyph({ variant, active }: { variant: GlyphVariant; active: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 22 22" className={`size-[22px] shrink-0 ${active ? "text-signal" : "text-ink-secondary"}`}>
      <path d={GLYPHS[variant]} className="vector-hairline" stroke="currentColor" fill="none" />
    </svg>
  );
}

export function MicroBarcode({ serial }: { serial: string }) {
  const bars = Array.from(serial, (character) =>
    Array.from({ length: 6 }, (_, i) => Boolean((character.codePointAt(0) ?? 0) & (1 << i))),
  ).flat();
  return (
    <figure className="min-w-0">
      <svg viewBox={`0 0 ${bars.length * 2} 24`} className="block h-6 max-w-full" aria-hidden="true">
        {bars.map((filled, i) => filled && <rect key={i} x={i * 2} y="0" width="1" height="24" fill="currentColor" />)}
      </svg>
      <figcaption className="telemetry-num mt-1 text-[11px] text-ink-secondary">{serial}</figcaption>
    </figure>
  );
}

export function DensityMeter({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className="flex gap-px">
        {Array.from({ length: 7 }, (_, index) => (
          <span key={index} className={`h-2 w-1.5 ${index < value ? "bg-ink-secondary" : "bg-hairline"}`} />
        ))}
      </span>
      <span className="telemetry-num text-[11px]">{value}/7</span>
    </span>
  );
}
