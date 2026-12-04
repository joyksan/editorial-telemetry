import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement, type ComponentType } from "react";
import { renderToReadableStream } from "react-dom/server";
import { createServer } from "vite";

for (const { route, surfaces } of [
  { route: "spec", surfaces: [/<canvas\b[^>]*\bid="midiCanvas"/, /<canvas\b[^>]*\bid="oscCanvas"/] },
  { route: "transit", surfaces: [/<svg\b[^>]*\bid="mapSvg"/, /<svg\b[^>]*\bid="elevationSvg"/, /<svg\b[^>]*\bid="diagramSvg"/] },
]) {
  test(`/${route} renders its instruments directly in the React document`, async (context) => {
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
    const navigation = markup.match(/<nav\b[^>]*aria-label="Instrument modules"[^>]*>(.*?)<\/nav>/)?.[1];
    assert.ok(navigation, "Both routes expose the app shell's module navigation");
    for (const module of ["spec", "transit"]) {
      const link = navigation.match(new RegExp(`<a\\b[^>]*href="#/${module}"[^>]*>`))?.[0];
      assert.ok(link, `Navigation links to /${module}`);
      assert.equal(link.includes('aria-current="page"'), module === route);
    }
    for (const surface of surfaces) assert.match(markup, surface);
  });
}
