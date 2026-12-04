import { memo, useId, type MouseEvent } from "react";
import type { LangCode } from "../../stores/useTelemetryStore";
import type { RouteDefinition, Station } from "./transitData";
import { TRANSIT_TEXT } from "./transitText";

export const TransitProfile = memo(function TransitProfile({ route, lang, station, preview, onPreview, onSelect }: {
  route: RouteDefinition;
  lang: LangCode;
  station: Station;
  preview: Station | null;
  onPreview: (station: Station | null) => void;
  onSelect: (station: Station) => void;
}) {
  const text = TRANSIT_TEXT[lang];
  const titleId = useId();
  const [min, max] = route.altitude;
  const chartLeft = 55;
  const chartRight = 938;
  const bottom = 112;
  const x = (km: number) => chartLeft + km / route.lengthKm * (chartRight - chartLeft);
  const y = (meters: number) => bottom - (meters - min) / (max - min) * 94;
  const path = (route.elevation ?? route.stations).map(({ km, alt }) => `${x(km)},${y(alt)}`).join(" ");
  const active = preview ?? station;

  function stopAt(event: MouseEvent<SVGSVGElement>) {
    const matrix = event.currentTarget.getScreenCTM();
    if (!matrix) return station;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const distance = (point.x - chartLeft) * route.lengthKm / (chartRight - chartLeft);
    return route.stations.reduce((closest, candidate) =>
      Math.abs(candidate.km - distance) < Math.abs(closest.km - distance) ? candidate : closest);
  }

  return (
    <section aria-labelledby={titleId}>
      <header className="flex items-center justify-between gap-3 border-b border-hairline px-4 py-2">
        <h2 id={titleId} className="spec-label">{text.profile}</h2>
        <span className="telemetry-num text-xs text-ink-secondary">{active.id} / {active.alt} m</span>
      </header>
      <div className="overflow-x-auto">
        <svg viewBox="0 0 960 140" aria-hidden="true" className="block w-full min-w-[480px] cursor-crosshair"
          onPointerMove={(event) => onPreview(stopAt(event))} onPointerLeave={() => onPreview(null)}
          onClick={(event) => onSelect(stopAt(event))}>
          {[min, (max + min) / 2, max].map((alt) => (
            <g key={alt}>
              <line x1={chartLeft} y1={y(alt)} x2={chartRight} y2={y(alt)}
                stroke="var(--color-hairline)" className="vector-hairline" />
              <text x={chartLeft - 10} y={y(alt) + 4} textAnchor="end"
                className="telemetry-num fill-ink-secondary text-[12px]">{alt} m</text>
            </g>
          ))}
          <polygon points={`${chartLeft},${bottom} ${path} ${chartRight},${bottom}`} fill="var(--color-surface)" />
          <polyline points={path} fill="none" stroke="var(--color-ink-primary)" className="vector-hairline" />
          <line x1={x(active.km)} x2={x(active.km)} y1="15" y2={bottom}
            stroke="var(--color-signal)" strokeDasharray="3 3" className="vector-hairline" />
          <circle cx={x(active.km)} cy={y(active.alt)} r="4" fill="var(--color-signal)" />
          <text x={chartLeft} y="130" className="telemetry-num fill-ink-secondary text-[12px]">0 km</text>
          <text x={chartRight} y="130" textAnchor="end" className="telemetry-num fill-ink-secondary text-[12px]">
            {route.lengthKm.toFixed(1)} km
          </text>
        </svg>
      </div>
    </section>
  );
});
