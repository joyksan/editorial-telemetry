import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import {
  hashForWorkspace, workspaceFromHash, workspaceLabel, WORKSPACES,
} from "../src/modules/sys05/sys05Navigation.ts";

test("SYS.05 keeps TRANSIT third and redirects old Archive addresses", () => {
  assert.deepEqual(WORKSPACES, ["index", "geomap", "transit", "matrix", "labsig", "timeline", "typespec", "research", "uikit"]);
  assert.equal(workspaceLabel("transit"), "03 TRANSIT");
  assert.equal(workspaceLabel("uikit"), "09 UI_KIT");
  for (const workspace of WORKSPACES) {
    const hash = hashForWorkspace(workspace);
    assert.equal(workspaceFromHash(hash), workspace);
  }
  assert.equal(workspaceFromHash(""), "home");
  assert.equal(workspaceFromHash(hashForWorkspace("home")), "home");
  assert.equal(workspaceFromHash("#/index"), "index");
  assert.equal(workspaceFromHash("#/spec"), "research");
  assert.equal(workspaceFromHash("#/signal"), "labsig");
  assert.equal(workspaceFromHash("#/transit"), "transit");
});

test("SYS.05 keeps an English workspace name and supports Korean and Japanese aliases", () => {
  for (const workspace of WORKSPACES) {
    const en = workspaceLabel(workspace);
    const ko = workspaceLabel(workspace, "ko");
    const ja = workspaceLabel(workspace, "ja");
    assert.match(en, /^\d{2} [A-Z_]+$/u);
    assert.match(ko, /[가-힣]/u);
    assert.match(ja, /[ぁ-んァ-ヶ一-龯]/u);
    assert.equal(ko.split(" ")[0], en.split(" ")[0]);
    assert.equal(ja.split(" ")[0], en.split(" ")[0]);
    assert.equal(workspaceFromHash(hashForWorkspace(workspace)), workspace);
  }
});

test("the shared frame renders all eight original instrument surfaces in React", async (context) => {
  const vite = await createServer({
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  context.after(() => vite.close());

  const { default: Sys05 } = await vite.ssrLoadModule("/src/modules/sys05/Sys05.tsx");
  const markup = renderToStaticMarkup(createElement(Sys05));
  assert.doesNotMatch(markup, /<iframe\b|<script\b/i);
  assert.doesNotMatch(markup, /ARCHIVE\.SYS/);
  assert.match(markup, /data-ws="transit"[^>]*>.*?03 TRANSIT/);
  assert.match(markup, /id="ws-transit"/);
  assert.match(markup, /data-scene="paper"/);
  assert.equal(markup.match(/<main\b/g)?.length, 1);
  for (const [workspace, surface] of [
    ["index", "heroMidiSvg"],
    ["geomap", "geoMainSvg"],
    ["matrix", "archBusSvg"],
    ["labsig", "labScopeCanvas"],
    ["timeline", "tlHistSvg"],
    ["typespec", "tsSampleInput"],
    ["research", "resContentMount"],
    ["uikit", "uiRotarySvg"],
  ]) {
    assert.match(markup, new RegExp(`data-ws="${workspace}"`));
    assert.match(markup, new RegExp(`id="ws-${workspace}"[^>]*>[\\s\\S]*?id="${surface}"`));
  }
});
