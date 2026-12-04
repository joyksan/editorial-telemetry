import {
  projectLonLatToSvg, unprojectSvgToLonLat,
  type CompiledRouteSpatial, type LonLat, type ProjectionMeta,
} from "../src/data/routes/routeSpatial.ts";

interface CompileOptions {
  routeId: CompiledRouteSpatial["routeId"];
  relationId: number;
  originOsmId: string;
}

interface TrackSection {
  positions: LonLat[];
  osmId: string;
  zone: CompiledRouteSpatial["zones"][number]["kind"];
}

interface OsmStop {
  osmId: string;
  position: LonLat;
  kind: CompiledRouteSpatial["stations"][number]["kind"];
  name?: string;
  ref?: string;
}

const railwayTypes = new Set(["rail", "light_rail", "narrow_gauge", "tram", "monorail", "subway", "funicular"]);
const radians = Math.PI / 180;

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function readPosition(value: unknown, osmId: string): LonLat {
  if (Array.isArray(value) && value.length >= 2) {
    const [lon, lat] = value;
    if (typeof lon === "number" && typeof lat === "number" && Math.abs(lon) <= 180 && Math.abs(lat) <= 90) {
      return [lon, lat];
    }
  }
  throw new Error(`Invalid longitude/latitude in ${osmId}`);
}

function affirmativelyTagged(value: unknown) {
  return typeof value === "string" && value !== "" && !["no", "false", "0"].includes(value);
}

function trackZone(tags: Record<string, unknown>): TrackSection["zone"] {
  if (affirmativelyTagged(tags.tunnel)) return "tunnel";
  if (affirmativelyTagged(tags.bridge)) return "bridge";
  if (affirmativelyTagged(tags.embedded) || affirmativelyTagged(tags.embedded_rails)) return "street";
  return "normal";
}

function distanceKm(a: LonLat, b: LonLat) {
  const h = Math.sin((b[1] - a[1]) * radians / 2) ** 2 +
    Math.cos(a[1] * radians) * Math.cos(b[1] * radians) * Math.sin((b[0] - a[0]) * radians / 2) ** 2;
  return 2 * 6371.0088 * Math.asin(Math.min(1, Math.sqrt(h)));
}

function positionKey([lon, lat]: LonLat) {
  return `${lon},${lat}`;
}

function readMembers(geojson: unknown, relationId: number) {
  if (!isObject(geojson) || geojson.type !== "FeatureCollection" || !Array.isArray(geojson.features)) {
    throw new Error("Expected an OSM GeoJSON FeatureCollection");
  }

  const sections: TrackSection[] = [];
  const stops: OsmStop[] = [];
  const seen = new Set<string>();
  for (const feature of geojson.features as unknown[]) {
    if (!isObject(feature) || feature.type !== "Feature" || !isObject(feature.properties)) {
      throw new Error("Invalid GeoJSON feature");
    }
    const tags = feature.properties;
    const memberships = tags["@relations"];
    if (!Array.isArray(memberships) || !memberships.some((member) =>
      isObject(member) && String(member.rel) === String(relationId))) continue;

    const osmId = tags["@id"] ?? feature.id;
    if (typeof osmId !== "string" || !/^(way|node)\/[1-9]\d*$/.test(osmId) || seen.has(osmId)) {
      throw new Error(`Missing or repeated OSM member ID in relation ${relationId}: ${String(osmId)}`);
    }
    seen.add(osmId);
    const geometry = feature.geometry;
    if (tags["@tainted"] === true || !isObject(geometry)) {
      throw new Error(`Incomplete geometry for OSM member ${osmId}`);
    }

    if (osmId.startsWith("way/") && typeof tags.railway === "string" && railwayTypes.has(tags.railway)) {
      const lines = geometry.type === "MultiLineString" ? geometry.coordinates :
        geometry.type === "LineString" ? [geometry.coordinates] : undefined;
      if (!Array.isArray(lines) || !lines.length) throw new Error(`Expected rail line geometry for ${osmId}`);
      for (const line of lines as unknown[]) {
        if (!Array.isArray(line)) throw new Error(`Invalid rail line in ${osmId}`);
        const positions = (line as unknown[]).map((value) => readPosition(value, osmId))
          .filter((point, index, all) => index === 0 || positionKey(point) !== positionKey(all[index - 1]));
        if (positions.length < 2) throw new Error(`Insufficient rail positions in ${osmId}`);
        sections.push({ positions, osmId, zone: trackZone(tags) });
      }
    } else if (osmId.startsWith("node/")) {
      let kind: OsmStop["kind"] | undefined;
      if (tags.railway === "signal") kind = "signal";
      else if (tags.railway === "station" || tags.railway === "halt") kind = "station";
      else if (tags.railway === "stop" || tags.public_transport === "stop_position") kind = "stop";
      if (!kind) continue;
      if (geometry.type !== "Point") throw new Error(`Expected Point geometry for ${osmId}`);
      stops.push({
        osmId, kind, position: readPosition(geometry.coordinates, osmId),
        name: typeof tags.name === "string" ? tags.name : undefined,
        ref: typeof tags.ref === "string" ? tags.ref : undefined,
      });
    }
  }
  if (!sections.length) throw new Error(`Missing railway ways for OSM relation ${relationId}`);
  return { sections, stops };
}

function stitchSections(sections: TrackSection[], origin: LonLat) {
  const byEndpoint = new Map<string, { position: LonLat; joins: TrackSection[] }>();
  for (const section of sections) {
    for (const position of [section.positions[0], section.positions[section.positions.length - 1]]) {
      const key = positionKey(position);
      const end = byEndpoint.get(key);
      if (end) end.joins.push(section);
      else byEndpoint.set(key, { position, joins: [section] });
    }
  }

  const endpoints = [...byEndpoint.values()];
  const branch = endpoints.find(({ joins }) => joins.length > 2);
  if (branch) {
    throw new Error(`Ambiguous branch at ${positionKey(branch.position)}: ${branch.joins.map((way) => way.osmId).join(", ")}`);
  }
  const terminals = endpoints.filter(({ joins }) => joins.length === 1);
  if (terminals.length !== 2) throw new Error("Disconnected or circular route; expected two railway endpoints");

  const [first, last] = terminals.map(({ position }) => position);
  const start = distanceKm(origin, first) <= distanceKm(origin, last) ? first : last;
  if (distanceKm(origin, start) > 0.2) throw new Error("Origin station is more than 200 m from the nearest railway endpoint");

  let cursor = positionKey(start);
  const visited = new Set<TrackSection>();
  const ordered: TrackSection[] = [];
  for (let next = byEndpoint.get(cursor)?.joins.find((way) => !visited.has(way)); next;
    next = byEndpoint.get(cursor)?.joins.find((way) => !visited.has(way))) {
    visited.add(next);
    const positions = positionKey(next.positions[0]) === cursor ? next.positions : next.positions.toReversed();
    ordered.push({ ...next, positions });
    cursor = positionKey(positions[positions.length - 1]);
  }
  if (visited.size !== sections.length) throw new Error("Disconnected railway ways in selected OSM relation");
  return ordered;
}

function createProjection(sections: TrackSection[]): ProjectionMeta {
  let loLon = Infinity;
  let hiLon = -Infinity;
  let loLat = Infinity;
  let hiLat = -Infinity;
  for (const { positions } of sections) {
    for (const [lon, lat] of positions) {
      loLon = Math.min(loLon, lon);
      hiLon = Math.max(hiLon, lon);
      loLat = Math.min(loLat, lat);
      hiLat = Math.max(hiLat, lat);
    }
  }
  if (hiLon - loLon > 180) throw new Error("Track crosses the antimeridian; expected a local railway");
  const viewWidth = 960;
  const viewHeight = 540;
  const margin = 24;
  const refLat = (loLat + hiLat) / 2;
  const cosLat = Math.cos(refLat * radians);
  const lonMid = (loLon + hiLon) / 2;
  const unitsPerPixel = Math.max(
    (hiLon - loLon) * cosLat / (viewWidth - 2 * margin),
    (hiLat - loLat) / (viewHeight - 2 * margin),
  );
  const halfLon = viewWidth * unitsPerPixel / (2 * cosLat);
  const halfLat = viewHeight * unitsPerPixel / 2;
  return {
    minLon: lonMid - halfLon, maxLon: lonMid + halfLon,
    minLat: refLat - halfLat, maxLat: refLat + halfLat,
    refLat, viewWidth, viewHeight,
  };
}

function locateStops(stops: OsmStop[], projection: ProjectionMeta, points: CompiledRouteSpatial["trackPoints"]) {
  return stops.map(({ position, ...stop }) => {
    const [lon, lat] = position;
    const from = projectLonLatToSvg(projection, lon, lat);
    let best = { x: 0, y: 0, distKm: 0, squaredDistance: Infinity };
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1];
      const b = points[i];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const fraction = Math.max(0, Math.min(1, ((from.x - a.x) * dx + (from.y - a.y) * dy) / (dx * dx + dy * dy)));
      const x = a.x + dx * fraction;
      const y = a.y + dy * fraction;
      const squaredDistance = (from.x - x) ** 2 + (from.y - y) ** 2;
      if (squaredDistance < best.squaredDistance) {
        best = { x, y, distKm: a.distKm + (b.distKm - a.distKm) * fraction, squaredDistance };
      }
    }
    const snapped = unprojectSvgToLonLat(projection, best.x, best.y);
    return {
      ...stop, lon, lat, x: best.x, y: best.y, distKm: best.distKm,
      offsetM: distanceKm(position, [snapped.lon, snapped.lat]) * 1000,
    };
  }).sort((a, b) => a.distKm - b.distKm);
}

export function compileOsmRoute(geojson: unknown, options: CompileOptions): CompiledRouteSpatial {
  const { routeId, relationId, originOsmId } = options;
  const { stops, sections } = readMembers(geojson, relationId);
  const origin = stops.find(({ osmId }) => osmId === originOsmId);
  if (!origin) throw new Error(`Origin station ${originOsmId} is missing from OSM relation ${relationId}`);
  const ordered = stitchSections(sections, origin.position);
  const projection = createProjection(ordered);
  const trackPoints: CompiledRouteSpatial["trackPoints"] = [];
  const zones: CompiledRouteSpatial["zones"] = [];
  let previous: LonLat | undefined;
  let distKm = 0;

  for (const { positions, zone } of ordered) {
    const fromKm = distKm;
    for (const position of previous ? positions.slice(1) : positions) {
      if (previous) distKm += distanceKm(previous, position);
      const [lon, lat] = position;
      trackPoints.push({ lon, lat, ...projectLonLatToSvg(projection, lon, lat), distKm, elevM: null });
      previous = position;
    }
    if (zone !== "normal") {
      const last = zones.at(-1);
      if (last?.kind === zone && last.toKm === fromKm) last.toKm = distKm;
      else zones.push({ fromKm, toKm: distKm, kind: zone });
    }
  }

  return {
    schemaVersion: 1,
    routeId,
    source: {
      relationId, originOsmId,
      relationUrl: `https://www.openstreetmap.org/relation/${relationId}`,
      attribution: "© OpenStreetMap contributors",
      attributionUrl: "https://www.openstreetmap.org/copyright",
      license: "ODbL-1.0",
    },
    projection,
    lengthKm: distKm,
    trackPoints,
    trackPathD: "M" + trackPoints.map(({ x, y }) => `${x.toFixed(3)},${y.toFixed(3)}`).join("L"),
    stations: locateStops(stops, projection, trackPoints),
    zones,
    hasDemBinary: false,
  };
}
