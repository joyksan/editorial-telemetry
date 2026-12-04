import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { compileOsmRoute } from "../scripts/osmGeoJson.ts";
import { projectLonLatToSvg, unprojectSvgToLonLat } from "../src/data/routes/routeSpatial.ts";

const relationId = 101;
const options = { routeId: "enoden", relationId, originOsmId: "node/1" } as const;
const a = [139.48, 35.32];
const b = [139.49, 35.32];
const c = [139.50, 35.32];
const d = [139.51, 35.32];

function feature(id: string, type: string, coordinates: unknown, tags: object) {
  return {
    type: "Feature", id,
    properties: { "@relations": [{ rel: String(relationId) }], ...tags },
    geometry: { type, coordinates },
  };
}

const origin = feature("node/1", "Point", a, { railway: "stop", ref: "EN-01" });
const collection = (...features: unknown[]) => ({ type: "FeatureCollection", features });

test("compiles reversed route members, stations and OSM zone tags in travel order", () => {
  const route = compileOsmRoute(collection(
    feature("way/3", "LineString", [d, c], { railway: "light_rail", embedded: "yes" }),
    feature("way/1", "LineString", [b, a], { railway: "light_rail", tunnel: "yes" }),
    feature("way/2", "MultiLineString", [[c, b]], { railway: "light_rail", bridge: "viaduct" }),
    feature("way/4", "LineString", [b, [139.49, 35.33]], { railway: "rail", "@relations": [{ rel: 102 }] }),
    feature("way/5", "LineString", [b, [139.49, 35.33]], { highway: "secondary", embedded_rails: "tram" }),
    feature("node/2", "Point", [139.495, 35.3201], { railway: "stop", ref: "EN-02" }),
    origin,
  ), options);

  assert.deepEqual(route.trackPoints.map(({ lon, lat }) => [lon, lat]), [a, b, c, d]);
  assert.deepEqual(route.zones.map(({ kind }) => kind), ["tunnel", "bridge", "street"]);
  assert.equal(route.zones[1].fromKm, route.trackPoints[1].distKm);
  assert.ok(route.lengthKm > 2.7 && route.lengthKm < 2.8);
  assert.equal(route.stations[0].distKm, 0);
  assert.ok(Math.abs(route.stations[1].distKm - route.lengthKm / 2) < 1e-8);
  assert.ok(route.stations[1].offsetM > 11 && route.stations[1].offsetM < 12);
  assert.equal(route.trackPoints[0].elevM, null);
  assert.equal(route.hasDemBinary, false);
  const { x, y } = projectLonLatToSvg(route.projection, 139.495, 35.3201);
  const { lon, lat } = unprojectSvgToLonLat(route.projection, x, y);
  assert.ok(Math.abs(lon - 139.495) < 1e-10 && Math.abs(lat - 35.3201) < 1e-10);
});

test("rejects ambiguous branches and incomplete member geometry", () => {
  const segment = feature("way/1", "LineString", [a, b], { railway: "rail" });
  const continuation = feature("way/2", "LineString", [b, c], { railway: "rail" });
  const branch = feature("way/3", "LineString", [b, d], { railway: "rail" });
  assert.throws(() => compileOsmRoute(collection(origin, segment, continuation, branch), options), /branch/i);
  assert.throws(() => compileOsmRoute(collection(origin, segment, feature(
    "way/2", "LineString", [c, d], { railway: "rail" },
  )), options), /disconnected/i);
  assert.throws(() => compileOsmRoute(collection(origin, feature(
    "way/1", "LineString", [a, b], { railway: "rail", "@tainted": true },
  )), options), /incomplete/i);
});

test("compiles the Enoden OSM snapshot from Fujisawa to Kamakura", () => {
  const data = JSON.parse(readFileSync(new URL("../data/osm/enoden.geojson", import.meta.url), "utf8"));
  const route = compileOsmRoute(data, { routeId: "enoden", relationId: 1943301, originOsmId: "node/263260793" });
  assert.equal(route.stations.length, 15);
  assert.equal(route.stations[0].ref, "EN-01");
  assert.equal(route.stations.at(-1)?.ref, "EN-15");
  assert.ok(route.lengthKm > 9.5 && route.lengthKm < 10.6);
  assert.ok(route.trackPoints.every((p, i, points) => i === 0 || p.distKm > points[i - 1].distKm));
  assert.ok(route.zones.some(({ kind }) => kind === "bridge"));
  assert.ok(route.zones.some(({ kind }) => kind === "tunnel"));
});
