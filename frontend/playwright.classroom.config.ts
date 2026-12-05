import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e-classroom",
  outputDir: "./test-results-classroom",
  workers: 1,
  reporter: "list",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL: "http://127.0.0.1:8010",
    headless: true,
    launchOptions: {args:["--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]},
  },
  webServer: {
    command: "python -m cleanmind.classroom --dist ../frontend/dist --port 8010",
    cwd: "../backend",
    port: 8010,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
