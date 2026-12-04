import type { LangCode } from "../../stores/useTelemetryStore";
import { formatSimTime } from "../../engines/trainSim";
import type { RouteDefinition, Station } from "./transitData";
import { TRANSIT_TEXT } from "./transitText";

const SPEEDS = [1, 10, 60] as const;
export type Speed = typeof SPEEDS[number];

interface TelemetryProps {
  route: RouteDefinition;
  lang: LangCode;
  station: Station;
  simSec: number;
  playing: boolean;
  speed: Speed;
  onSpeed: (speed: Speed) => void;
  onToggle: () => void;
  onStation: (station: Station) => void;
}

export function TransitTelemetry(props: TelemetryProps) {
  const { route, lang, station, simSec, playing, speed, onSpeed, onToggle, onStation } = props;
  const text = TRANSIT_TEXT[lang];

  return (
    <section className="grid content-start gap-px bg-hairline">
      <div className="grid gap-3 bg-canvas p-4">
        <h2 className="spec-label">{text.simulation}</h2>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="telemetry-num text-3xl">{formatSimTime(simSec)}</div>
          <button type="button" className="instrument-control" onClick={onToggle}>{playing ? text.pause : text.run}</button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div role="group" aria-label={text.speed} className="flex gap-1.5">
            {SPEEDS.map((value) => (
              <button type="button" key={value} className="instrument-control telemetry-num"
                aria-pressed={speed === value} onClick={() => onSpeed(value)}>{value}×</button>
            ))}
          </div>
          <span className="text-xs text-ink-secondary">{text.headway} <b className="telemetry-num text-ink-primary">{route.headway}</b> {text.minute}</span>
        </div>
      </div>
      <div className="bg-canvas p-4">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="transit-station" className="spec-label">{text.station}</label>
          <select id="transit-station" className="instrument-control min-w-0 max-w-[80%]"
            value={station.id} onChange={(event) => {
              const stop = route.stations.find(({ id }) => id === event.target.value);
              if (stop) onStation(stop);
            }}>
            {route.stations.map((stop) => <option key={stop.id} value={stop.id}>{stop.id} · {stop.name[lang]}</option>)}
          </select>
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-2">
          <div>
            <dt className="text-[11px] text-ink-secondary">{text.altitude}</dt>
            <dd className="telemetry-num text-lg">{station.alt} m</dd>
          </div>
          <div>
            <dt className="text-[11px] text-ink-secondary">{text.distance}</dt>
            <dd className="telemetry-num text-lg">{station.km.toFixed(1)} km</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
