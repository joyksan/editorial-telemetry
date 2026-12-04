import assert from "node:assert/strict";
import { test } from "node:test";
import { filterEntries } from "../src/modules/index/indexData.ts";

test("search combines a lineage filter and the selected language", () => {
  assert.deepEqual(filterEntries("telemetry", "  箱根登山電車  ", "ja", "code").map(({ code }) => code), ["IDX-006"]);
  assert.deepEqual(filterEntries("grid", "箱根登山電車", "ja", "code"), []);
});

test("sorts the catalog without reordering its source data", () => {
  const byYear = filterEntries("all", "", "en", "year");
  assert.equal(byYear.length, 8);
  assert.equal(byYear.at(-1)?.code, "IDX-002");
  assert.equal(filterEntries("all", "sym-162", "en", "density")[0]?.code, "IDX-001");
  assert.equal(filterEntries("all", "", "en", "code")[0]?.code, "IDX-001");
});
