import { memo, useId, useMemo, useState, type PointerEvent } from "react";
import { buildDiagramSeries, formatSimTime, type TrainTelemetry } from "../../engines/trainSim";
import type { LangCode } from "../../stores/useTelemetryStore";
import type { RouteDefinition, Station } from "./transitData";
import { TRANSIT_TEXT } from "./transitText";

const CHART = { left: 43, right: 345, top: 14, bottom: 152 };

interface ScheduleProps {
  route: RouteDefinition;
  lang: LangCode;
  station: Station;
  simSec: number;
  trains: readonly TrainTelemetry[];
  trackedId?: string;
  onSeek: (seconds: number) => void;
  onPreview: (station: Station | null) => void;
  onTrain: (train: TrainTelemetry) => void;
}

const TrainDiagramLines = memo(function TrainDiagramLines({ route, start, trackedId }: {
  route: RouteDefinition;
  start: number;
  trackedId?: string;
}) {
  const data = useMemo(() => buildDiagramSeries(route, start, start + 3600), [route, start]);
  return data.map(({ id, forward, points }) => (
    <polyline key={id} className="vector-hairline" fill="none"
      stroke={id === trackedId ? "var(--color-signal)" : forward ? "var(--color-ink-primary)" : "var(--color-ink-muted)"}
      strokeWidth={id === trackedId ? 1.5 : 0.8} strokeDasharray={forward ? undefined : "4 2"}
      points={points.map(({ timeSec, distKm }) => `${chartX(timeSec, start)},${chartY(distKm, route.lengthKm)}`).join(" ")} />
  ));
});

function chartX(time: number, start: number) {
  return CHART.left + (time - start) / 3600 * (CHART.right - CHART.left);
}

function chartY(distKm: number, lengthKm: number) {
  return CHART.bottom - distKm / lengthKm * (CHART.bottom - CHART.top);
}

function TrainDiagram({ route, lang, station, simSec, trackedId, onSeek, onPreview }: ScheduleProps) {
  const text = TRANSIT_TEXT[lang];
  const clipId = useId();
  const labelId = useId();
  const start = Math.floor(simSec / 3600) * 3600;

  function pointAt(event: PointerEvent<SVGSVGElement>) {
    const matrix = event.currentTarget.getScreenCTM();
    return matrix && new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
  }

  function seekAt(event: PointerEvent<SVGSVGElement>) {
    const point = pointAt(event);
    if (!point) return;
    const ratio = (point.x - CHART.left) / (CHART.right - CHART.left);
    onSeek(start + Math.min(3599, Math.max(0, Math.round(ratio * 3600))));
  }

  function move(event: PointerEvent<SVGSVGElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      seekAt(event);
      return;
    }
    const point = pointAt(event);
    if (!point) return;
    if (point.x < CHART.left || point.x > CHART.right || point.y < CHART.top || point.y > CHART.bottom) {
      onPreview(null);
      return;
    }
    const distance = (CHART.bottom - point.y) * route.lengthKm / (CHART.bottom - CHART.top);
    onPreview(route.stations.reduce((closest, candidate) =>
      Math.abs(candidate.km - distance) < Math.abs(closest.km - distance) ? candidate : closest));
  }

  return (
    <>
      <svg viewBox="0 0 360 179" role="img" aria-label={text.diagram}
        className="block w-full touch-none select-none border border-hairline bg-canvas cursor-crosshair"
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          seekAt(event);
        }} onPointerMove={move} onPointerLeave={() => onPreview(null)}>
        <defs><clipPath id={clipId}><rect x={CHART.left} y={CHART.top} width={CHART.right - CHART.left} height={CHART.bottom - CHART.top} /></clipPath></defs>
        <g stroke="var(--color-hairline)" className="telemetry-num text-[9px]" fill="var(--color-ink-secondary)">
          {[0, 900, 1800, 2700, 3600].map((offset) => {
            const x = chartX(start + offset, start);
            return <g key={offset}>
              <line x1={x} x2={x} y1={CHART.top} y2={CHART.bottom} className="vector-hairline" />
              <text x={x} y="167" stroke="none" textAnchor={offset === 3600 ? "end" : "middle"}>
                {formatSimTime(start + offset).slice(0, 5)}
              </text>
            </g>;
          })}
          {route.stations.map((stop, index) => {
            const y = chartY(stop.km, route.lengthKm);
            const selected = stop.id === station.id;
            return <g key={stop.id}>
              <line x1={CHART.left} x2={CHART.right} y1={y} y2={y} className="vector-hairline"
                stroke={selected ? "var(--color-signal)" : undefined} strokeDasharray={selected ? "3 2" : undefined} />
              {(index === 0 || index === route.stations.length - 1 || selected) && (
                <text x={CHART.left - 5} y={y + 3} textAnchor="end" stroke="none">{stop.id}</text>
              )}
            </g>;
          })}
        </g>
        <g clipPath={`url(#${clipId})`}>
          <TrainDiagramLines route={route} start={start} trackedId={trackedId} />
          <line x1={chartX(simSec, start)} x2={chartX(simSec, start)} y1={CHART.top} y2={CHART.bottom}
            stroke="var(--color-signal)" className="vector-hairline" />
        </g>
      </svg>
      <div className="mt-2 flex items-center gap-2">
        <label id={labelId} className="sr-only">{text.seek}</label>
        <input type="range" aria-labelledby={labelId} aria-valuetext={formatSimTime(simSec)}
          min={start} max={start + 3599} step={1} value={Math.floor(simSec)}
          className="min-w-0 flex-1 accent-signal" onChange={(event) => onSeek(event.target.valueAsNumber)} />
        <span className="telemetry-num shrink-0 text-[11px]">{formatSimTime(simSec)}</span>
      </div>
    </>
  );
}

function Timetable({ trains, lang, trackedId, onTrain, onPreview }: ScheduleProps) {
  const text = TRANSIT_TEXT[lang];
  if (!trains.length) return <p className="text-xs text-ink-secondary">{text.empty}</p>;
  return (
    <div className="max-h-55 overflow-y-auto">
      <table className="w-full border-collapse text-left text-xs">
        <caption className="sr-only">{text.timetable}</caption>
        <thead className="sticky top-0 bg-canvas text-[11px] text-ink-secondary">
          <tr>
            <th scope="col" className="pb-1 pr-2 font-normal">{text.time}</th>
            <th scope="col" className="pb-1 pr-2 font-normal">{text.station}</th>
            <th scope="col" className="pb-1 text-right font-normal">{text.train}</th>
          </tr>
        </thead>
        <tbody>
          {trains.map((train) => (
            <tr key={train.id} className="border-t border-hairline-subtle"
              onPointerEnter={() => onPreview(train.next)} onPointerLeave={() => onPreview(null)}>
              <td className="telemetry-num py-1 pr-2">{formatSimTime(train.arrival).slice(0, 5)}</td>
              <td className="py-1 pr-2">{train.next.name[lang]}</td>
              <td className="py-1 text-right">
                <button type="button" className="instrument-control telemetry-num whitespace-nowrap"
                  aria-pressed={trackedId === train.id} onClick={() => onTrain(train)}>{train.forward ? "→" : "←"} {train.id}</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TransitSchedule(props: ScheduleProps) {
  const [diagram, setDiagram] = useState(false);
  const text = TRANSIT_TEXT[props.lang];
  return (
    <section aria-label={text.schedule} className="border-t border-hairline bg-canvas p-4">
      <div role="group" aria-label={text.schedule} className="mb-3 flex gap-1.5">
        <button type="button" className="instrument-control" aria-pressed={!diagram} onClick={() => setDiagram(false)}>{text.schedule}</button>
        <button type="button" className="instrument-control" aria-pressed={diagram} onClick={() => setDiagram(true)}>{text.diagram}</button>
      </div>
      {diagram ? <TrainDiagram {...props} /> : <Timetable {...props} />}
    </section>
  );
}
