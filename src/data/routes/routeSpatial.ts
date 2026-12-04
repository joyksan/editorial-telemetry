import type { TrackPoint, TrackZone } from "./trackTypes.ts";
import type { RouteId } from "./railGeometry.ts";

export type LonLat = readonly [lon: number, lat: number];

export interface ProjectionMeta {
  minLon: number;
  minLat: number;
  maxLon: number;
  maxLat: number;
  refLat: number;
  viewWidth: number;
  viewHeight: number;
}

export interface CompiledRouteSpatial {
  schemaVersion: 1;
  routeId: RouteId;
  source: {
    relationId: number;
    originOsmId: string;
    relationUrl: string;
    attribution: string;
    attributionUrl: string;
    license: "ODbL-1.0";
  };
  projection: ProjectionMeta;
  lengthKm: number;
  // OSM supplies alignment here. Rail elevation is filled in by the DEM stage.
  trackPoints: (Omit<TrackPoint, "elevM"> & { lon: number; lat: number; elevM: null })[];
  trackPathD: string;
  stations: {
    osmId: string;
    kind: "station" | "stop" | "signal";
    name?: string;
    ref?: string;
    lon: number;
    lat: number;
    x: number;
    y: number;
    distKm: number;
    offsetM: number;
  }[];
  zones: { fromKm: number; toKm: number; kind: TrackZone }[];
  hasDemBinary: false;
}

// Bounds describe the entire SVG viewport, including its aspect-ratio padding.
export function projectLonLatToSvg(p: ProjectionMeta, lon: number, lat: number) {
  return {
    x: (lon - p.minLon) / (p.maxLon - p.minLon) * p.viewWidth,
    y: (p.maxLat - lat) / (p.maxLat - p.minLat) * p.viewHeight,
  };
}

export function unprojectSvgToLonLat(p: ProjectionMeta, x: number, y: number) {
  return {
    lon: p.minLon + (x / p.viewWidth) * (p.maxLon - p.minLon),
    lat: p.maxLat - (y / p.viewHeight) * (p.maxLat - p.minLat),
  };
}
