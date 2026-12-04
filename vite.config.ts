// vite.config.ts
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

import { buildEnodenTerrain, buildHakoneTerrain } from "./src/engines/transitTerrain.ts";

function compileTransitTerrain(): Plugin {
  const moduleId = "virtual:transit-terrain";
  const resolvedId = "\0" + moduleId;
  return {
    name: "compile-transit-terrain",
    resolveId(id) {
      return id === moduleId ? resolvedId : undefined;
    },
    load(id) {
      if (id !== resolvedId) return;
      return [
        `export const hakoneTerrain = ${JSON.stringify(buildHakoneTerrain())};`,
        `export const enodenTerrain = ${JSON.stringify(buildEnodenTerrain())};`,
      ].join("\n");
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), compileTransitTerrain()],
  worker: {
    format: "es",
  },
});
