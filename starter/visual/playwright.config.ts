import { defineConfig } from "@playwright/test";
import { testPort } from "../../scripts/local-port.mjs";
const port = testPort("VISUAL_PORT", 6174);
export default defineConfig({
  testDir: ".",
  outputDir: "../../.ui-audit/diffs",
  updateSnapshots: "none",
  snapshotPathTemplate:
    "{testDir}/references/{platform}/{projectName}/{arg}{ext}",
  webServer: {
    command: `node node_modules/vite/bin/vite.js preview --outDir .ui-audit/catalog --host 127.0.0.1 --port ${port} --strictPort`,
    cwd: "../..",
    port,
  },
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    locale: "en-US",
    timezoneId: "UTC",
    reducedMotion: "reduce",
  },
  projects: [
    {
      name: "mobile",
      use: { viewport: { width: 320, height: 720 }, hasTouch: true },
    },
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
  ],
});
