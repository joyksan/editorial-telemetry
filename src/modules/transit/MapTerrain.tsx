import { memo, useId } from "react";
import { enodenShoreY } from "./terrain";
import { MAP_SIZE, type RouteId } from "./transitData";
import type { ContourLayerResult } from "./workers/contourTypes";

const SHORE = Array.from({ length: 61 }, (_, i) => {
  const x = i * 16;
  return `${x},${enodenShoreY(x).toFixed(1)}`;
}).join(" L");

const RECLAIMED_LAND = [
  "0,0 245,0 245,74 228,118 220,164 218,236 226,272 224,332 198,370 198,425 0,425",
  "444,336 536,336 588,368 638,414 686,436 686,512 536,512 486,464 474,394",
  "698,256 802,256 802,386 764,454 698,454 698,368",
  "736,192 818,108 928,108 928,214 840,242 736,242",
  "448,284 466,284 475,296 466,308 448,308 439,296",
];

interface TerrainProps {
  id: RouteId;
  layers: readonly ContourLayerResult[];
  visible: boolean;
}

export const MapTerrain = memo(function MapTerrain({ id, layers, visible }: TerrainProps) {
  const idPrefix = useId();
  const grid = `${idPrefix}-grid`;
  const water = `${idPrefix}-water`;
  const city = `${idPrefix}-city`;
  const { width, height } = MAP_SIZE;

  return (
    <g aria-hidden="true" pointerEvents="none">
      <defs>
        <pattern id={grid} width="80" height="80" patternUnits="userSpaceOnUse">
          <path d="M80 0H0V80" fill="none" stroke="var(--color-hairline-subtle)" className="vector-hairline" />
          <path d="M36 40H44 M40 36V44" stroke="var(--color-hairline)" className="vector-hairline" />
        </pattern>
        <pattern id={water} width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M-2 2L2 -2 M0 12L12 0 M10 14L14 10" stroke="var(--color-hairline-subtle)" className="vector-hairline" />
        </pattern>
        <pattern id={city} width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M16 0H0V16" fill="none" stroke="var(--color-hairline-subtle)" className="vector-hairline" />
        </pattern>
      </defs>
      <rect width={width} height={height} fill={`url(#${grid})`} />
      {id === "hakone" && (
        <path d="M385 155C445 222 505 294 568 348C626 396 670 446 742 468C808 490 878 512 960 528"
          className="vector-hairline" stroke="var(--color-ink-muted)" strokeDasharray="5 4" fill="none" />
      )}
      {id === "enoden" && (
        <path d={`M${SHORE}L960,540H0Z`} fill={`url(#${water})`} />
      )}
      {id === "yurikamome" && (
        <g>
          <rect width={width} height={height} fill={`url(#${water})`} />
          {RECLAIMED_LAND.map((points) => (
            <g key={points}>
              <polygon points={points} fill="var(--color-canvas)" stroke="var(--color-ink-muted)" className="vector-hairline" />
              {visible && <polygon points={points} fill={`url(#${city})`} />}
            </g>
          ))}
        </g>
      )}
      <g data-contours visibility={visible ? undefined : "hidden"}>
        {layers.filter((layer) => layer.pathD).map(({ kind, value, isMajor, pathD, labels }) => (
          <g key={`${kind}-${value}`}>
            <path
              d={pathD} fill="none" className="vector-hairline"
              stroke={value === 0 ? "var(--color-ink-muted)" : isMajor ? "#bbbdb8" : "var(--color-hairline)"}
              strokeWidth={isMajor ? 1 : 0.75} strokeDasharray={kind === "sea" ? "4 3" : undefined}
            />
            {labels.map(({ x, y, angleDeg, text }) => (
              <text key={`${x},${y}`} x={x} y={y} textAnchor="middle" dominantBaseline="central"
                transform={`rotate(${angleDeg} ${x} ${y})`} className="contour-label telemetry-num"
              >{text}</text>
            ))}
          </g>
        ))}
      </g>
    </g>
  );
});
