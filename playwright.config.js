import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60000,
  use: {
    baseURL: "http://127.0.0.1:4173",
    headless: true,
  },
  webServer: {
    command: "python3 -m http.server 4173",
    port: 4173,
    reuseExistingServer: true,
    timeout: 30000,
  },
  projects: [
    { name: "chromium", testIgnore: /large-data\.spec\.js/, use: { browserName: "chromium" } },
    { name: "firefox", testIgnore: /large-data\.spec\.js/, use: { browserName: "firefox" } },
    // R35: the large-data perf bench measures a cold 1K-row render; running it
    // in parallel with the full suite starves the bench and flakes the p75
    // budget. Isolate it in its own single-worker project.
    {
      name: "perf",
      testMatch: /large-data\.spec\.js/,
      workers: 1,
      fullyParallel: false,
      use: { browserName: "chromium" },
    },
  ],
});
