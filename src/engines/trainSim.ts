import type { RouteDefinition, Station } from "../modules/transit/transitData";
import type { TrackPoint, TrackZone } from "../data/routes/trackTypes";

export type { TrackPoint, TrackZone } from "../data/routes/trackTypes";
export type TrainStatus = "RUNNING" | "DWELLING" | "SWITCHBACK_REV" | "PSD_OPENING" | "PSD_OPEN" | "PSD_CLOSING";

export interface TrainTelemetry {
  id: string;
  forward: boolean;
  status: TrainStatus;
  km: number;
  x: number;
  y: number;
  elevation: number;
  gradientPermille: number;
  headingDeg: number;
  speedKmh: number;
  zone: TrackZone;
  arrival: number;
  next: Station;
  switchbackProgress: number;
  psdRatio: number;
}

interface StopTiming {
  station: Station;
  arrival: number;
  departure: number;
}

export interface DiagramPoint {
  timeSec: number;
  distKm: number;
  stationCode: string;
}

export interface DiagramSeries {
  id: string;
  forward: boolean;
  points: DiagramPoint[];
}

const scheduleCache = new WeakMap<RouteDefinition, { forward: StopTiming[]; reverse: StopTiming[] }>();

function routeSchedules(route: RouteDefinition) {
  const cached = scheduleCache.get(route);
  if (cached) return cached;
  function timetable(forward: boolean) {
    const stops = forward ? route.stations : route.stations.toReversed();
    return stops.map((station) => {
      const midpoint = 60 * (forward ? station.minute : route.reverseOffset - station.minute);
      const halfDwell = station.dwell * 30;
      return { station, arrival: midpoint - halfDwell, departure: midpoint + halfDwell };
    });
  }
  const schedules = { forward: timetable(true), reverse: timetable(false) };
  scheduleCache.set(route, schedules);
  return schedules;
}

export function formatSimTime(timeSec: number) {
  const seconds = ((Math.floor(timeSec) % 86400) + 86400) % 86400;
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((value) => String(value).padStart(2, "0")).join(":");
}

export function sampleTrackAtDist(points: readonly TrackPoint[], km: number) {
  let first = 1;
  let last = points.length - 1;
  while (first < last) {
    const mid = Math.floor((first + last) / 2);
    if (points[mid].distKm < km) first = mid + 1;
    else last = mid;
  }
  const a = points[first - 1];
  const b = points[first];
  const distance = b.distKm - a.distKm;
  const ratio = Math.max(0, Math.min(1, (km - a.distKm) / distance));
  const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  return {
    x: a.x + (b.x - a.x) * ratio,
    y: a.y + (b.y - a.y) * ratio,
    elevM: a.elevM + (b.elevM - a.elevM) * ratio,
    ux: (b.x - a.x) / length,
    uy: (b.y - a.y) / length,
    gradient: (b.elevM - a.elevM) / distance,
  };
}

function trainId(slot: number, forward: boolean) {
  return `TR-${(slot * 2 + (forward ? 0 : 1) + 1000).toString().padStart(4, "0")}`;
}

function evaluateTrain(
  route: RouteDefinition, stops: StopTiming[], forward: boolean, id: string, origin: number, now: number,
): TrainTelemetry | undefined {
  const time = now - origin;
  if (time < stops[0].departure || time >= stops[stops.length - 1].arrival) return;
  for (let index = 0; index < stops.length - 1; index++) {
    const here = stops[index];
    const next = stops[index + 1];
    if (time >= next.arrival) continue;

    const dwelling = time < here.departure;
    const duration = next.arrival - here.departure;
    const progress = dwelling ? 0 : (time - here.departure) / duration;
    const eased = progress * progress * (3 - 2 * progress);
    const km = here.station.km + (next.station.km - here.station.km) * eased;
    const dwellProgress = dwelling ? (time - here.arrival) / Math.max(1, here.departure - here.arrival) : 0;
    const switchback = dwelling && Boolean(here.station.switchback);
    const zone = route.zones.find(({ fromKm, toKm }) => km >= fromKm && km < toKm)?.kind ?? "normal";

    // On a switchback the stationary train changes from the arrival tangent to the departure tangent.
    const direction = forward ? 1 : -1;
    const offset = switchback && dwellProgress < 0.5 ? -direction : direction;
    const tangent = sampleTrackAtDist(route.trackPoints, km + offset * 0.00001);
    const point = sampleTrackAtDist(route.trackPoints, km);
    const side = (route.isDoubleTrack ? route.doubleTrackOffsetPx ?? 0 : 0) * direction;
    let status: TrainStatus = "RUNNING";
    let psdRatio = 0;
    if (switchback) status = "SWITCHBACK_REV";
    else if (dwelling && route.hasPsd) {
      if (dwellProgress < 0.2) {
        status = "PSD_OPENING";
        psdRatio = dwellProgress / 0.2;
      } else if (dwellProgress > 0.8) {
        status = "PSD_CLOSING";
        psdRatio = (1 - dwellProgress) / 0.2;
      } else {
        status = "PSD_OPEN";
        psdRatio = 1;
      }
    } else if (dwelling) status = "DWELLING";

    return {
      id, forward, status, km, zone, psdRatio,
      x: point.x - tangent.uy * side,
      y: point.y + tangent.ux * side,
      elevation: point.elevM,
      gradientPermille: dwelling ? 0 : tangent.gradient * direction,
      headingDeg: (Math.atan2(tangent.uy * direction, tangent.ux * direction) * 180 / Math.PI + 360) % 360,
      speedKmh: dwelling ? 0 : Math.abs(next.station.km - here.station.km) * 3600 / duration * 6 * progress * (1 - progress),
      arrival: origin + next.arrival,
      next: next.station,
      switchbackProgress: switchback ? dwellProgress : 0,
    };
  }
}

function eachService(route: RouteDefinition, start: number, end: number,
  visit: (stops: StopTiming[], forward: boolean, id: string, origin: number) => void,
) {
  const headway = route.headway * 60;
  const schedules = routeSchedules(route);
  for (const forward of [true, false]) {
    const stops = forward ? schedules.forward : schedules.reverse;
    const first = Math.ceil((start - stops[stops.length - 1].arrival) / headway);
    const last = Math.floor((end - stops[0].departure) / headway);
    for (let slot = first; slot <= last; slot++) visit(stops, forward, trainId(slot, forward), slot * headway);
  }
}

export function evaluateTrains(route: RouteDefinition, simSec: number): TrainTelemetry[] {
  const trains: TrainTelemetry[] = [];
  eachService(route, simSec, simSec, (stops, forward, id, origin) => {
    const train = evaluateTrain(route, stops, forward, id, origin, simSec);
    if (train) trains.push(train);
  });
  return trains.sort((a, b) => a.arrival - b.arrival);
}

export function buildDiagramSeries(route: RouteDefinition, startSec: number, endSec: number): DiagramSeries[] {
  const series: DiagramSeries[] = [];
  eachService(route, startSec, endSec, (stops, forward, id, origin) => {
    const points = stops.flatMap(({ station, arrival, departure }) => {
      const point = { timeSec: origin + arrival, distKm: station.km, stationCode: station.id };
      return arrival === departure ? [point] : [point, { ...point, timeSec: origin + departure }];
    });
    series.push({ id, forward, points });
  });
  return series;
}

export function verifySingleTrackSafety(route: RouteDefinition) {
  const conflicts: { timeSec: number; segment: string }[] = [];
  if (route.isDoubleTrack) return { safe: true, conflicts };
  const { forward, reverse } = routeSchedules(route);
  const headway = route.headway * 60;
  for (let index = 0; index < forward.length - 1; index++) {
    const a = forward[index];
    const b = forward[index + 1];
    const incoming = reverse[reverse.length - 2 - index];
    const incomingEnd = reverse[reverse.length - 1 - index].arrival;
    const slot = Math.floor((a.departure - incomingEnd) / headway) + 1;
    const overlapStart = Math.max(a.departure, incoming.departure + slot * headway);
    const overlapEnd = Math.min(b.arrival, incomingEnd + slot * headway);
    if (overlapEnd - overlapStart > 1e-6) {
      conflicts.push({ timeSec: overlapStart, segment: `${a.station.id}–${b.station.id}` });
    }
  }
  return { safe: conflicts.length === 0, conflicts };
}
