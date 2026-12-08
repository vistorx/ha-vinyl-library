import { defineConfig } from "vite";

// The dashboard cards: a second, small bundle, loaded by Home Assistant on every page.
export default defineConfig({
  build: {
    outDir: "../custom_components/vinyl_library/frontend",
    emptyOutDir: false, // the panel bundle is built first and stays
    lib: {
      entry: "src/cards/index.ts",
      formats: ["es"],
      fileName: () => "vinyl-library-cards.js",
    },
    minify: true,
    sourcemap: false,
  },
});
