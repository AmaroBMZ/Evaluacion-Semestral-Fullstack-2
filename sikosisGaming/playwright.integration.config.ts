import { defineConfig } from "@playwright/test";

// Ejecuta el frontend contra los microservicios reales del stack de prueba aislado.
export default defineConfig({
  testDir: "./tests/integration",
  fullyParallel: false,
  timeout: 90000,
  expect: { timeout: 15000 },
  reporter: [["list"], ["html", { outputFolder: "playwright-integration-report", open: "never" }]],
  use: {
    baseURL: "http://localhost:4178",
    headless: true,
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 4178 --strictPort",
    url: "http://localhost:4178",
    reuseExistingServer: false,
    env: {
      VITE_USUARIOS_API: "http://localhost:18086",
      VITE_PRODUCTOS_API: "http://localhost:18085",
      VITE_ORDENES_API: "http://localhost:18087",
      VITE_CONTACTO_API: "http://localhost:18088",
    },
  },
});
