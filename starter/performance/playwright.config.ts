import { defineConfig } from "@playwright/test";
import { testPort } from "../../scripts/local-port.mjs";
const port = testPort("PERFORMANCE_PORT", 6197);
export default defineConfig({
  workers: 1,
  outputDir: "../../.ui-audit/performance",
  webServer: {
    command: `node scripts/web-preview.mjs --port ${port} --strict`,
    cwd: "../..",
    port,
  },
  use: { baseURL: `http://127.0.0.1:${port}`, locale: "en-US" },
});
