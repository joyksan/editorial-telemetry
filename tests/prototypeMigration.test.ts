import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement, type ComponentType } from "react";
import { renderToReadableStream } from "react-dom/server";
import { createServer } from "vite";

for (const { route, surfaces } of [
  { route: "spec", surfaces: [/<canvas\b[^>]*\bid="midiCanvas"/, /<canvas\b[^>]*\bid="oscCanvas"/] },
  { route: "signal", surfaces: [/aria-label="E5 step 1"/] },
  { route: "transit", surfaces: [/<svg\b[^>]*\bid="mapSvg"/, /<svg\b[^>]*\bid="elevationSvg"/, /<svg\b[^>]*\bid="diagramSvg"/] },
  { route: "index", surfaces: [/<h1\b[^>]*>벡터하트 스펙 아카이브<\/h1>/] },
]) {
  test(`/${route} renders its instruments in the shared app shell`, async (context) => {
    const vite = await createServer({
      appType: "custom",
      optimizeDeps: { noDiscovery: true, include: [] },
      server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    });
    context.after(() => vite.close());

    // The store initializes from the hash when App first imports it.
    const windowBefore = Object.getOwnPropertyDescriptor(globalThis, "window");
    Object.defineProperty(globalThis, "window", { configurable: true, value: { location: { hash: `#/${route}` } } });
    let App: ComponentType;
    try {
      ({ default: App } = await vite.ssrLoadModule("/src/App.tsx"));
    } finally {
      if (windowBefore) Object.defineProperty(globalThis, "window", windowBefore);
      else Reflect.deleteProperty(globalThis, "window");
    }

    const stream = await renderToReadableStream(createElement(App));
    await stream.allReady;
    const markup = await new Response(stream).text();
    assert.doesNotMatch(markup, /<iframe\b/i);
    assert.equal(markup.match(/<header\b/g)?.length, 1);
    const header = markup.match(/<header\b[^>]*>(.*?)<\/header>/)?.[1];
    assert.ok(header, "The route has the shared app header");
    assert.equal(markup.match(/<main\b/g)?.length, 1);
    assert.equal(markup.match(/<footer\b/g)?.length, 1);
    const navigation = header.match(/<nav\b[^>]*aria-label="Modules"[^>]*>(.*?)<\/nav>/)?.[1];
    assert.ok(navigation, "The shared header contains module navigation");
    for (const module of ["spec", "signal", "transit", "index"]) {
      const link = navigation.match(new RegExp(`<a\\b[^>]*href="#/${module}"[^>]*>`))?.[0];
      assert.ok(link, `Navigation links to /${module}`);
      assert.equal(link.includes('aria-current="page"'), module === route);
    }
    for (const surface of surfaces) assert.match(markup, surface);
  });
}
