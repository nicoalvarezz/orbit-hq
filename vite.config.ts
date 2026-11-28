import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import { resolve } from "node:path";
import { copyFileSync } from "node:fs";

export default defineConfig({
  plugins: [
    svelte(),
    {
      name: "orbit-manifest",
      closeBundle() {
        copyFileSync(resolve(__dirname, "manifest.json"), resolve(__dirname, "dist/manifest.json"));
      }
    }
  ],
  resolve: {
    alias: {
      "@core": resolve(__dirname, "core/build/dist/js/productionLibrary/orbit-hq-core.mjs"),
      "@frontend": resolve(__dirname, "frontend/src"),
      "@plugin": resolve(__dirname, "plugin/src")
    }
  },
  build: {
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
