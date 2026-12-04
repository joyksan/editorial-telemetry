import { memo, useCallback, useEffect, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { LangCode } from "../../stores/useTelemetryStore";
import { MapTerrain } from "./MapTerrain";
import type { TrainTelemetry } from "../../engines/trainSim";
import { MAP_SIZE, type RouteDefinition, type Station } from "./transitData";
import { TRANSIT_TEXT } from "./transitText";
import { useSvgViewport } from "./useSvgViewport";
import { MAX_ZOOM, MIN_ZOOM } from "./viewport";
import type { ContourLayerResult } from "./workers/contourTypes";

function markerKey(event: KeyboardEvent<SVGGElement>, select: () => void) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    select();
  }
}

const MapStations = memo(function MapStations({ route, lang, selectedId, previewId, select, preview }: {
  route: RouteDefinition;
  lang: LangCode;
  selectedId: string | undefined;
  previewId: string | undefined;
  select: (station: Station) => void;
  preview: (station: Station | null) => void;
}) {
  return route.stations.map((station, index) => {
    const { id, name, x, y, dx, dy, anchor } = station;
    const selected = selectedId === id;
    const isTerminal = index === 0 || index === route.stations.length - 1;
    return (
      <g key={id} transform={`translate(${x} ${y})`} role="button" tabIndex={0}
        aria-label={`${id} ${name[lang]}`} aria-pressed={selected} className="map-marker map-station"
        data-preview={previewId === id} onPointerEnter={() => preview(station)} onPointerLeave={() => preview(null)}
        onClick={() => select(station)} onKeyDown={(event) => markerKey(event, () => select(station))}>
        <circle className="marker-hit" fill="transparent" />
        <circle className="station-dot vector-hairline" strokeWidth="1" />
        <text textAnchor={anchor} className={`station-label${isTerminal ? " terminal-label" : ""}`}
          style={{ "--label-x": `${dx}px`, "--label-y": `${dy}px` } as CSSProperties}>
          {name[lang]}
        </text>
      </g>
    );
  });
});

interface MapProps {
  route: RouteDefinition;
  lang: LangCode;
  layers: readonly ContourLayerResult[];
  status: string;
  station?: Station;
  previewStation?: Station;
  trains: readonly TrainTelemetry[];
  trackedId: string | null;
  selectStation: (station: Station) => void;
  previewStop: (station: Station | null) => void;
  selectTrain: (train: TrainTelemetry) => void;
  registerMarker: (id: string, node: SVGGElement | null) => void;
}

function TrainMarker({ train, selected, lang, select, register }: {
  train: TrainTelemetry;
  selected: boolean;
  lang: LangCode;
  select: MapProps["selectTrain"];
  register: MapProps["registerMarker"];
}) {
  const ref = useCallback((node: SVGGElement | null) => register(train.id, node), [register, train.id]);
  return (
    <g ref={ref} role="button" tabIndex={0} className="map-marker map-train"
      aria-label={`${TRANSIT_TEXT[lang].train} ${train.id} · ${train.next.name[lang]}`} aria-pressed={selected}
      transform={`translate(${train.x} ${train.y})`}
      onClick={() => select(train)} onKeyDown={(event) => markerKey(event, () => select(train))}>
      <circle className="marker-hit" fill="transparent" />
      <circle className="train-dot vector-hairline" stroke="var(--color-canvas)" strokeWidth="1.4" />
    </g>
  );
}

export function TransitMap({ route, lang, layers, status, station, previewStation, trains, trackedId,
  selectStation, previewStop, selectTrain, registerMarker }: MapProps) {
  const text = TRANSIT_TEXT[lang];
  const viewport = useSvgViewport();
  const svg = viewport.svgRef;
  const [terrainVisible, setTerrainVisible] = useState(true);
  const [screenWidth, setScreenWidth] = useState(MAP_SIZE.width);

  useEffect(() => {
    if (!svg.current) return;
    const observer = new ResizeObserver(([entry]) => setScreenWidth(entry.contentRect.width));
    observer.observe(svg.current);
    return () => observer.disconnect();
  }, [svg]);

  return (
    <section aria-label={text.map}>
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-4 py-2">
        <h2 className="spec-label">{text.map}</h2>
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" className="instrument-control" aria-pressed={terrainVisible}
            onClick={() => setTerrainVisible((value) => !value)}>{text.terrain}</button>
          <button type="button" className="instrument-control" aria-label={text.zoomOut} disabled={viewport.zoom <= MIN_ZOOM}
            onClick={() => viewport.zoomBy(1 / 1.35)}>−</button>
          <output className="telemetry-num w-12 text-center text-[11px]" aria-live="off">
            {viewport.zoom.toFixed(2)}×
          </output>
          <button type="button" className="instrument-control" aria-label={text.zoomIn} disabled={viewport.zoom >= MAX_ZOOM}
            onClick={() => viewport.zoomBy(1.35)}>+</button>
          <button type="button" className="instrument-control" onClick={viewport.reset}>{text.reset}</button>
        </div>
      </header>
      <svg ref={svg} viewBox={viewport.viewBox} role="group" aria-label={`${route.name[lang]} · ${text.map}`}
        tabIndex={0} className={`transit-map block aspect-video w-full touch-none select-none ${viewport.isPanning ? "cursor-grabbing" : "cursor-grab"}`}
        style={{ "--map-unit": MAP_SIZE.width / (Math.max(1, screenWidth) * viewport.zoom) } as CSSProperties}
        {...viewport.bind}>
        <MapTerrain id={route.id} layers={layers} visible={terrainVisible} />
        <path aria-hidden="true" pointerEvents="none" fill="none" stroke="var(--color-ink-primary)" strokeWidth="1.35"
          d={route.trackPathD} className="vector-hairline" />
        <MapStations route={route} lang={lang} selectedId={station?.id} previewId={previewStation?.id}
          select={selectStation} preview={previewStop} />
        {trains.map((train) => <TrainMarker key={train.id} train={train} selected={train.id === trackedId}
          lang={lang} select={selectTrain} register={registerMarker} />)}
      </svg>
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline px-4 py-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-secondary">
          <span className="telemetry-num">{route.coordinates}</span>
          <span role="status" aria-live="polite">{status || text.schematic}</span>
        </div>
        <button type="button" className="instrument-control"
          onClick={() => viewport.focusOn(route.focus.x, route.focus.y, route.focus.zoom)}>{route.landmark[lang]} ↗</button>
      </footer>
    </section>
  );
}
