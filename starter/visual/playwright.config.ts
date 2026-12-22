import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: ".",
  outputDir: "../../.ui-audit/diffs",
  updateSnapshots: "none",
  snapshotPathTemplate:
    "{testDir}/references/{platform}/{projectName}/{arg}{ext}",
  webServer: {
    command:
      "node node_modules/vite/bin/vite.js preview --outDir .ui-audit/catalog --host 127.0.0.1 --port 6174 --strictPort",
    cwd: "../..",
    port: 6174,
  },
  use: {
    baseURL: "http://127.0.0.1:6174",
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
