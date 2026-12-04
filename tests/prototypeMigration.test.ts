import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

test("the domain entry renders the SYS.05 shell and shared workspace navigation", async (context) => {
  const vite = await createServer({
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  context.after(() => vite.close());

  const { default: App } = await vite.ssrLoadModule("/src/App.tsx");
  const markup = renderToStaticMarkup(createElement(App));
  assert.doesNotMatch(markup, /<iframe\b|ARCHIVE\.SYS/i);
  assert.equal(markup.match(/<header\b/g)?.length, 1);
  assert.equal(markup.match(/<main\b/g)?.length, 1);
  assert.equal(markup.match(/<footer\b/g)?.length, 1);
  const header = markup.match(/<header\b[^>]*>(.*?)<\/header>/)?.[1];
  assert.ok(header);
  const navigation = header.match(/<nav\b[^>]*aria-label="Workspaces"[^>]*>(.*?)<\/nav>/)?.[1];
  assert.ok(navigation);
  assert.equal(navigation.match(/data-ws=/g)?.length, 9);
  assert.match(header, /id="brandHomeBtn" aria-current="page"/);
  assert.match(navigation, /data-ws="transit"[^>]*><span class="spec-label" lang="en">03 TRANSIT/);
  assert.match(markup, /<section\b[^>]*id="ws-home"[^>]*is-active.*data-scene="paper"/);
  assert.match(markup, /href="#\/sys05\/index" lang="en">01 INDEX/);
  assert.equal(markup.match(/data-scene="paper"/g)?.length, 1);
});

test("TRANSIT keeps its native instruments and the three Archive route specifications", async (context) => {
  const vite = await createServer({
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  context.after(() => vite.close());

  const { default: TransitModule } = await vite.ssrLoadModule("/src/modules/transit/TransitModule.tsx");
  const markup = renderToStaticMarkup(createElement(TransitModule));
  for (const id of ["mapSvg", "elevationSvg", "diagramSvg"]) {
    assert.match(markup, new RegExp(`<svg\\b[^>]*id="${id}"`));
  }
  assert.deepEqual(
    [...markup.matchAll(/data-route-spec="([^"]+)"/g)].map((match) => match[1]),
    ["hakone", "enoden", "yurikamome"],
  );
  assert.match(markup, /TRN-OH51-80P/);
  assert.match(markup, /TRN-EN06-R28/);
  assert.match(markup, /TRN-U01-270L/);
});
