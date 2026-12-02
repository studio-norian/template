import { defineConfig, devices } from "@playwright/test";

// Keep 4183 as the local default; factory runs set E2E_PORT so their gates do
// not contend for the same preview server.
const e2ePort = process.env.E2E_PORT ?? "4183";
const e2eUrl = `http://127.0.0.1:${e2ePort}`;

export default defineConfig({
  testDir: "./testing/e2e",
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: e2eUrl,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: {
    command: `npm run web:build && npm run web:preview -- --port ${e2ePort}`,
    url: e2eUrl,
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      NEXT_PUBLIC_FIREBASE_ENABLED: "false",
      NEXT_PUBLIC_FIREBASE_USE_EMULATORS: "false",
    },
  },
});
