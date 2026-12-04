import { deepEqual, equal, ok } from "node:assert/strict";
import { test } from "node:test";
import { extractContours } from "../src/modules/transit/workers/contours.ts";
import { clampView, zoomAt } from "../src/modules/transit/viewport.ts";
import { buildDiagramSeries, evaluateTrains, sampleTrackAtDist, verifySingleTrackSafety } from "../src/engines/trainSim.ts";
import { ROUTES } from "../src/modules/transit/transitData.ts";

test("joins a depth contour across adjacent cells and keeps its label readable", () => {
  const cols = 20;
  const field = new Float32Array([...Array(cols).fill(0), ...Array(cols).fill(-20)]);
  const [layer] = extractContours({
    requestId: 1, cols, rows: 2, viewWidth: 190, viewHeight: 20, field,
    levels: [{ value: -10, kind: "sea", isMajor: true, label: "−10 m" }],
  });
  equal(layer.pathD.match(/M/g)?.length, 1);
  equal(layer.pathD.match(/L/g)?.length, 19);
  equal(layer.labels[0].y, 10);
  equal(layer.labels[0].angleDeg, 0);
});

test("keeps the two branches of an ambiguous saddle independent", () => {
  const [layer] = extractContours({
    requestId: 2, cols: 2, rows: 2, viewWidth: 10, viewHeight: 10,
    field: new Float32Array([1, -1, -1, 1]),
    levels: [{ value: 0, kind: "land", isMajor: false }],
  });
  equal(layer.pathD.match(/M/g)?.length, 2);
  equal(layer.pathD.match(/L/g)?.length, 2);
  deepEqual(layer.labels, []);
});

test("zooms around the same SVG point, within the configured bounds", () => {
  const size = { width: 960, height: 540 };
  const initial = clampView(size, 0, 0, 1);
  const zoomed = zoomAt(size, initial, { x: 720, y: 135 }, 2);
  deepEqual(zoomed, { x: 360, y: 67.5, width: 480, height: 270, zoom: 2 });
  const zoomLimit = zoomAt(size, zoomed, { x: 720, y: 135 }, 100);
  equal(zoomLimit.zoom, 4.5);
  ok(zoomLimit.x > 0);
});

test("simulated trains stay on their line and are ordered by the next arrival", () => {
  for (const route of Object.values(ROUTES)) {
    const trains = evaluateTrains(route, route.startMinute * 60);
    ok(trains.length > 0);
    ok(trains.every((train) => train.km >= 0 && train.km <= route.lengthKm));
    deepEqual(trains.map((train) => train.arrival), trains.map((train) => train.arrival).sort((a, b) => a - b));
  }
});

test("single-track schedules leave opposing trains disjoint across an entire headway", () => {
  assertSingleTrack(ROUTES.hakone);
  assertSingleTrack(ROUTES.enoden);
  const unsafe = { ...ROUTES.enoden, reverseOffset: ROUTES.enoden.reverseOffset + 2 };
  ok(verifySingleTrackSafety(unsafe).conflicts.length > 0);
});

function assertSingleTrack(route: typeof ROUTES.hakone) {
  deepEqual(verifySingleTrackSafety(route), { safe: true, conflicts: [] });
}

test("diagram and map use the same train ID and track position at a station arrival", () => {
  const route = ROUTES.hakone;
  const seconds = route.startMinute * 60;
  const [train] = evaluateTrains(route, seconds);
  const diagram = buildDiagramSeries(route, seconds - 600, seconds + 600);
  const series = diagram.find(({ id }) => id === train.id);
  ok(series?.points.some((point) => point.stationCode === train.next.id && point.timeSec === train.arrival));
  const stop = evaluateTrains(route, train.arrival).find(({ id }) => id === train.id);
  equal(stop?.km, train.next.km);
});

test("track sampling follows the Shibaura loop rather than its end-to-end chord", () => {
  const a = sampleTrackAtDist(ROUTES.yurikamome.trackPoints, 3.4);
  const b = sampleTrackAtDist(ROUTES.yurikamome.trackPoints, 4.0);
  deepEqual({ x: a.x, y: a.y }, { x: 192, y: 356 });
  ok(b.x < 156 && b.y > 355);
});

test("a stationary Hakone train changes heading midway through a switchback", () => {
  const route = ROUTES.hakone;
  const switchback = route.stations.find(({ id }) => id === "SIG1")!;
  const midpoint = 14 * 3600 + 15 * 60 + switchback.minute * 60;
  const atSwitchback = (offset: number) => evaluateTrains(route, midpoint + offset)
    .find((train) => train.forward && train.km === switchback.km)!;
  const before = atSwitchback(-10);
  const after = atSwitchback(10);
  equal(before.id, after.id);
  equal(before.status, "SWITCHBACK_REV");
  equal(after.status, "SWITCHBACK_REV");
  ok(Math.abs(before.headingDeg - after.headingDeg) > 90);
});

test("Yurikamome platform doors open, hold and close during the same dwell", () => {
  const route = ROUTES.yurikamome;
  const station = route.stations[1];
  const midpoint = 15 * 3600 + station.minute * 60;
  const sample = (offset: number) => evaluateTrains(route, midpoint + offset)
    .find((train) => train.forward && train.km === station.km)!;
  deepEqual([-10, 0, 10].map((offset) => sample(offset).status), ["PSD_OPENING", "PSD_OPEN", "PSD_CLOSING"]);
  equal(sample(0).psdRatio, 1);
  ok(sample(-10).psdRatio > 0 && sample(10).psdRatio < 1);
});
