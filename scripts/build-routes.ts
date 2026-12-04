import { randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { LINES, type RouteId } from "../src/data/routes/railGeometry.ts";
import { compileOsmRoute } from "./osmGeoJson.ts";

try {
  const { values } = parseArgs({
    options: {
      route: { type: "string" },
      input: { type: "string" },
      relation: { type: "string" },
      origin: { type: "string" },
      "output-dir": { type: "string", default: "public/data" },
    },
  });
  const { route, input, relation, origin, "output-dir": outputDir } = values;
  const relationId = Number(relation);
  if (!route || !Object.hasOwn(LINES, route) || !input || !relation || !/^[1-9]\d*$/.test(relation) ||
    !Number.isSafeInteger(relationId) || !origin || !/^node\/[1-9]\d*$/.test(origin)) {
    throw new Error("Usage: node scripts/build-routes.ts --route <id> --input <file.geojson> --relation <OSM ID> --origin node/<OSM ID>");
  }

  const inputData: unknown = JSON.parse(readFileSync(input, "utf8"));
  const payload = compileOsmRoute(inputData, { routeId: route as RouteId, relationId, originOsmId: origin });
  const output = join(outputDir, `${route}.route.json`);
  const temporary = `${output}.${randomUUID()}.tmp`;
  mkdirSync(outputDir, { recursive: true });
  try {
    writeFileSync(temporary, JSON.stringify(payload) + "\n", { flag: "wx" });
    renameSync(temporary, output);
  } finally {
    rmSync(temporary, { force: true });
  }
  process.stdout.write(`${output} | ${payload.lengthKm.toFixed(3)} km | ${payload.trackPoints.length} track points | ${payload.stations.length} stations/signals\n`);
} catch (error) {
  process.stderr.write(`Route compilation failed: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
