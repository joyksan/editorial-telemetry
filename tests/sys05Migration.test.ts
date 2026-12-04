import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import {
  hashForWorkspace, isSys05Hash, workspaceFromHash, WORKSPACES,
} from "../src/modules/sys05/sys05Navigation.ts";

test("SYS.05 workspaces have shareable routes beside the editorial modules", () => {
  for (const workspace of WORKSPACES) {
    const hash = hashForWorkspace(workspace);
    assert.ok(isSys05Hash(hash));
    assert.equal(workspaceFromHash(hash), workspace);
  }
  assert.ok(isSys05Hash("#/sys05"));
  assert.equal(workspaceFromHash("#/sys05"), "index");
  assert.equal(isSys05Hash("#/index"), false);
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
