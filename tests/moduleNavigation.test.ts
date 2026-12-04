import assert from "node:assert/strict";
import { test } from "node:test";
import { hashForModule, moduleFromHash, moduleShortcut } from "../src/moduleNavigation.ts";

test("the Archive route parser recognizes the four original module hashes", () => {
  for (const module of ["spec", "signal", "transit", "index"] as const) {
    assert.equal(moduleFromHash(hashForModule(module)), module);
  }
  assert.equal(moduleFromHash(""), "spec");
  assert.equal(moduleFromHash("#phase-archive"), "spec");
});

test("module shortcuts preserve unmodified number keys in the prototype", () => {
  const key = { code: "Digit3", altKey: false, shiftKey: false, ctrlKey: false, metaKey: false };
  assert.equal(moduleShortcut(key), undefined);
  assert.equal(moduleShortcut({ ...key, altKey: true, shiftKey: true }), "transit");
});
