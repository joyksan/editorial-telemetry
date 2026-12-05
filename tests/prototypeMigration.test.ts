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
  const navigations = [...header.matchAll(/<nav\b[^>]*>(.*?)<\/nav>/g)].map((match) => match[1]);
  assert.equal(navigations.length, 2);
  for (const navigation of navigations) {
    const links = [...navigation.matchAll(/data-ws="([^"]+)" href="([^"]+)"/g)];
    assert.deepEqual(links.map((link) => link[1]).sort(), [
      "geomap", "index", "labsig", "matrix", "research", "timeline", "transit", "typespec", "uikit",
    ]);
    assert.ok(links.every((link) => link[2] === `#/sys05/${link[1]}`));
    assert.match(navigation, /data-ws="transit"[^>]*><span[^>]*lang="en">03 TRANSIT/);
  }
  assert.match(header, /id="brandHomeBtn" href="#\/sys05" aria-current="page"/);
  for (const panel of ["labs", "spec", "hud", "language", "menu"]) {
    assert.match(header, new RegExp(`aria-expanded="false" aria-controls="sys05-sheet-${panel}"`));
    assert.match(header, new RegExp(`id="sys05-sheet-${panel}"[^>]* hidden`));
  }
  assert.match(markup, /<section\b[^>]*id="ws-home"[^>]*is-active.*data-scene="paper"/);
  assert.match(markup, /href="#\/sys05\/index" lang="en">01 INDEX/);
  assert.match(markup, /class="sys05-surface" lang="en"/);
  assert.match(markup, /href="\/s\/A\/work\/">STAFF WEB DEMO/);
  const languageMenus = [...header.matchAll(/role="group" aria-label="Language">(.*?)<\/div>/g)];
  assert.equal(languageMenus.length, 2);
  for (const [, options] of languageMenus) {
    assert.match(options, /lang="en" aria-pressed="true">English.*?lang="ko" aria-pressed="false">한국어.*?lang="ja" aria-pressed="false">日本語/);
  }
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
