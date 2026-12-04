import assert from "node:assert/strict";
import { test } from "node:test";
import { commandPaletteShortcut, searchCommands } from "../src/components/navigation/commands.ts";

test("finds modules by translated names and normalizes full-width input", () => {
  assert.equal(searchCommands("").length, 7);
  assert.deepEqual(searchCommands("  ＴＲＡＮＳＩＴ 철도 ").map(({ id }) => id), ["module-transit"]);
  assert.deepEqual(searchCommands("仕様書").map(({ id }) => id), ["module-spec"]);
  assert.deepEqual(searchCommands("검색 결과 없음"), []);
});

test("finds language commands by code, category and native name", () => {
  assert.deepEqual(searchCommands("language ja").map(({ id }) => id), ["language-ja"]);
  assert.deepEqual(searchCommands("한국어").map(({ id }) => id), ["language-ko"]);
});

test("opens with Command+K and Ctrl+K while preserving plain and composing input", () => {
  const event = { key: "k", ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, repeat: false, isComposing: false };
  assert.equal(commandPaletteShortcut(event), false);
  assert.equal(commandPaletteShortcut({ ...event, metaKey: true }), true);
  assert.equal(commandPaletteShortcut({ ...event, ctrlKey: true }), true);
  assert.equal(commandPaletteShortcut({ ...event, ctrlKey: true, isComposing: true }), false);
  assert.equal(commandPaletteShortcut({ ...event, ctrlKey: true, repeat: true }), false);
  assert.equal(commandPaletteShortcut({ ...event, ctrlKey: true, shiftKey: true }), false);
});
