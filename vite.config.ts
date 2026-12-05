import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import { resolve } from "node:path";
import { copyFileSync } from "node:fs";

function manifestPlugin() {
  let isPluginBundle = false;
  return {
    name: "orbit-manifest",
    apply: "build" as const,
    configResolved(config: { build: { lib: unknown } }) {
      // Storybook can reuse this Vite config, but only the plugin library build
      // should package Obsidian's manifest into dist/.
      isPluginBundle = Boolean(config.build.lib);
    },
    closeBundle() {
      if (!isPluginBundle) return;
      copyFileSync(resolve(__dirname, "manifest.json"), resolve(__dirname, "dist/manifest.json"));
    }
  };
}

export default defineConfig({
  plugins: [
    svelte(),
    manifestPlugin()
  ],
  resolve: {
    alias: {
      "@core": resolve(__dirname, "core/build/dist/js/productionLibrary/orbit-hq-core.mjs"),
      "@frontend": resolve(__dirname, "frontend/src"),
      "@plugin": resolve(__dirname, "plugin/src")
    }
  },
  build: {
    // Obsidian distributes only main.js, styles.css, and manifest.json.
    // Inline the local Inter subsets so styles.css has no missing font files.
    assetsInlineLimit: 100_000,
    outDir: "dist",
    emptyOutDir: true,
    lib: {
      entry: resolve(__dirname, "plugin/src/main.ts"),
      formats: ["cjs"],
      fileName: () => "main.js"
    },
    rollupOptions: {
      external: ["obsidian"],
      output: {
        assetFileNames: (asset) => asset.name?.endsWith(".css") ? "styles.css" : "assets/[name][extname]"
      }
    },
    sourcemap: true,
    target: "es2020",
    minify: "esbuild"
  }
});
