import { useEffect, useId, useState } from "react";
import { GridCell } from "../../../components/layout/GridCell";
import type { SpecDictionary } from "../specData";

const SAMPLE = "여백의 신호 · 静けさの信号 · Signal 012345";
const JAPANESE = "「サンプル」　撮影：50秒・静かな夜空。";

export function TypographyLab({ text }: { text: SpecDictionary }) {
  const inputId = useId();
  const [sample, setSample] = useState(SAMPLE);
  const [guides, setGuides] = useState(true);
  const [tabular, setTabular] = useState(true);
  const [palt, setPalt] = useState(true);
  const [tick, setTick] = useState(14208);

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    function syncTimer() {
      window.clearInterval(timer);
      if (!preference.matches) timer = window.setInterval(() => setTick((value) => (value + 137) % 99999), 130);
    }
    syncTimer();
    preference.addEventListener("change", syncTimer);
    return () => {
      window.clearInterval(timer);
      preference.removeEventListener("change", syncTimer);
    };
  }, []);

  return (
    <GridCell className="col-span-12 lg:col-span-8">
      <h2 className="font-medium">{text.type}</h2>
      <div className="my-3 flex flex-wrap gap-1.5" role="group" aria-label={text.type}>
        <button type="button" className="instrument-control" aria-pressed={guides} onClick={() => setGuides(!guides)}>{text.guides}</button>
        <button type="button" className="instrument-control" aria-pressed={tabular} onClick={() => setTabular(!tabular)}>{text.numbers}</button>
        <button type="button" className="instrument-control" aria-pressed={palt} onClick={() => setPalt(!palt)}>{text.palt}</button>
      </div>
      <label className="spec-label mb-1 block" htmlFor={inputId}>{text.sample}</label>
      <input id={inputId} value={sample} maxLength={120} onChange={(event) => setSample(event.target.value)}
        className="w-full min-w-0 border border-hairline bg-canvas px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-signal" />
      <div className="relative mt-2 flex min-h-20 items-center overflow-hidden border border-hairline bg-surface px-3 py-3">
        {guides && [24, 53, 72].map((top) => (
          <span aria-hidden="true" key={top} className="pointer-events-none absolute inset-x-0 border-t border-dashed border-signal/40"
            style={{ top: `${top}%` }} />
        ))}
        <p data-specimen className="editorial-title relative min-w-0 break-words text-xl sm:text-2xl">{sample || " "}</p>
      </div>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="spec-label mb-1">{tabular ? "TNUM • 1" : "PNUM • 1"}</p>
          <p aria-hidden="true" data-type-digits className="text-2xl" style={{ fontVariantNumeric: tabular ? "tabular-nums" : "proportional-nums" }}>
            {String(tick).padStart(5, "0")}
          </p>
        </div>
        <div>
          <p className="spec-label mb-1">PALT • {palt ? 1 : 0}</p>
          <p lang="ja" data-type-palt className="text-base" style={{ fontFeatureSettings: `"palt" ${palt ? 1 : 0}` }}>{JAPANESE}</p>
        </div>
      </div>
    </GridCell>
  );
}
