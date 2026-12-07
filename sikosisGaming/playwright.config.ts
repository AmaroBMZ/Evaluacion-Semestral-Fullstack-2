import { defineConfig } from "@playwright/test";

// Navegador aislado: las pruebas no modifican los datos de tu navegador habitual.
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/tienda.spec.ts",
  fullyParallel: false,
  use: { baseURL: "http://127.0.0.1:4177", headless: true },
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 4177 --strictPort",
    url: "http://127.0.0.1:4177",
    reuseExistingServer: false,
  },
});
