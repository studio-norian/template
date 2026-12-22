import { defineConfig } from "@playwright/test";
export default defineConfig({
  workers: 1,
  outputDir: "../../.ui-audit/performance",
  webServer: {
    command: "node scripts/web-preview.mjs --port 6197",
    cwd: "../..",
    port: 6197,
  },
  use: { baseURL: "http://127.0.0.1:6197", locale: "en-US" },
});
