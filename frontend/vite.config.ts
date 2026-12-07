import { defineConfig } from "vite";

export default defineConfig({
  build: {
    outDir: "../custom_components/vinyl_library/frontend",
    emptyOutDir: true,
    lib: {
      entry: "src/index.ts",
      formats: ["es"],
      fileName: () => "vinyl-library-panel.js",
    },
    minify: true,
    sourcemap: false,
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.ts"],
  },
});
