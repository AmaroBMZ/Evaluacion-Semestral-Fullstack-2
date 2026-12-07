import react from "@vitejs/plugin-react";
import istanbul from "vite-plugin-istanbul";
import { defineConfig } from "vite";

// Empaqueta las pruebas y mide el código TypeScript/React que estas ejecutan.
export default defineConfig({
  define: {
    "process.env.NODE_ENV": JSON.stringify("test"),
  },
  plugins: [
    react(),
    istanbul({
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["node_modules/**", "tests/**"],
      extension: [".js", ".ts", ".tsx"],
      requireEnv: false,
      forceBuildInstrument: true,
    }),
  ],
  build: {
    lib: {
      entry: "tests/unit/entry.tsx",
      name: "SikosisUnitTests",
      formats: ["iife"],
      fileName: "unit-tests",
    },
    outDir: "jasmine-build",
    emptyOutDir: true,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
