import { useId } from "react";
import type { TrainTelemetry } from "../../engines/trainSim";
import type { LangCode } from "../../stores/useTelemetryStore";
import type { RouteDefinition } from "./transitData";
import { TRANSIT_TEXT } from "./transitText";

const instrumentLine = "vector-hairline";

function Clinometer({ train }: { train: TrainTelemetry }) {
  const angle = Math.max(-80, Math.min(80, train.gradientPermille)) / 80 * 62;
  return (
    <>
      <path d="M42 61a55 55 0 0 1 110 0M42 61h110M97 10v8" fill="none" className={instrumentLine} />
      <path d="M54 29l8 5m77-5-8 5" fill="none" className={instrumentLine} />
      <line x1="97" y1="61" x2="97" y2="18" transform={`rotate(${angle} 97 61)`} stroke="var(--color-signal)"
        strokeWidth="1.5" className={instrumentLine} />
      <circle cx="97" cy="61" r="3" fill="var(--color-ink-primary)" stroke="none" />
      <text x="43" y="77">−80‰</text><text x="143" y="77">+80‰</text>
      <text x="207" y="49" className="text-[22px]">{train.gradientPermille.toFixed(1)}‰</text>
    </>
  );
}

function StreetGauge({ train }: { train: TrainTelemetry }) {
  const street = train.zone === "street";
  return (
    <>
      <path d="M17 62H193M25 67H57M137 67H185M71 57v11m64-11v11" fill="none" className={instrumentLine} />
      <path d="M73 53V18h60v35zM79 26h48v15H79z" fill="var(--color-surface)"
        stroke={street ? "var(--color-signal)" : undefined} className={instrumentLine} />
      <path d="M71 72h64m-64-3v6m64-6v6" fill="none" className={instrumentLine} />
      <text x="103" y="83" textAnchor="middle">1067 mm</text>
      <text x="207" y="41" className="text-[20px]">{Math.round(train.speedKmh)}</text>
      <text x="207" y="58">km/h · R28 m</text>
    </>
  );
}

function AgtCompass({ train }: { train: TrainTelemetry }) {
  const gap = 2 + train.psdRatio * 17;
  return (
    <>
      <circle cx="62" cy="43" r="30" fill="none" className={instrumentLine} />
      <path d="M62 14v5m0 48v5m-30-29h5m49 0h5" className={instrumentLine} />
      <path d="M42 43h43l-7-5m7 5-7 5" fill="none" stroke="var(--color-signal)"
        transform={`rotate(${train.headingDeg} 62 43)`} className={instrumentLine} />
      <text x="62" y="9" textAnchor="middle">N</text>
      <text x="99" y="47">E</text>
      <text x="62" y="84" textAnchor="middle">S</text>
      <text x="23" y="47">W</text>
      <path d="M157 67h140m-140-6v12m140-12v12" fill="none" className={instrumentLine} />
      <rect x="197" y="29" width="60" height="29" fill="var(--color-surface)" className={instrumentLine} />
      <path d={`M186 18h${41 - gap} M${227 + gap} 18H268`} fill="none" strokeWidth="2"
        stroke={train.psdRatio > 0 ? "var(--color-signal)" : undefined} className={instrumentLine} />
      <text x="227" y="81" textAnchor="middle">PSD · {Math.round(train.psdRatio * 100)}%</text>
    </>
  );
}

const INSTRUMENTS = { clinometer: Clinometer, streetGauge: StreetGauge, agtCompass: AgtCompass };

export function InstrumentBay({ route, train, lang }: {
  route: RouteDefinition;
  train?: TrainTelemetry;
  lang: LangCode;
}) {
  const text = TRANSIT_TEXT[lang];
  const kind = route.instrumentKind;
  const Instrument = INSTRUMENTS[kind];
  const title = useId();
  const zone = train?.zone === "mountain" ? text.gradient : train && text[train.zone];
  const context = train?.status === "SWITCHBACK_REV" ? text.switchback : zone;
  return (
    <section aria-labelledby={title} className="border-t border-hairline bg-canvas p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={title} className="spec-label">{text[kind]}</h2>
        {train && <span className="telemetry-num text-[11px] text-ink-secondary">{train.id}</span>}
      </div>
      {train ? (
        <>
          <svg viewBox="0 0 320 86" aria-hidden="true" className="telemetry-num mt-2 block w-full border border-hairline bg-surface text-[10px] [&_text]:fill-ink-secondary [&_text]:stroke-none"
            stroke="var(--color-ink-secondary)" strokeWidth="1">
            <Instrument train={train} />
          </svg>
          <p className="mt-2 flex flex-wrap justify-between gap-x-2 text-xs text-ink-secondary">
            <span>{context}</span>
            {kind === "clinometer" && <span className="telemetry-num">{text.gradient} {train.gradientPermille.toFixed(1)}‰</span>}
            {kind === "streetGauge" && <span className="telemetry-num">{Math.round(train.speedKmh)} km/h</span>}
            {kind === "agtCompass" && <span className="telemetry-num">{text.heading} {Math.round(train.headingDeg) % 360}° · PSD {Math.round(train.psdRatio * 100)}%</span>}
          </p>
        </>
      ) : <p className="mt-2 text-xs text-ink-secondary">{text.empty}</p>}
    </section>
  );
}
