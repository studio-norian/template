import { test as base } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

// macOS may protect the user's real Firefox application-data directory even when
// Playwright supplies a fresh profile. Keep CoreFoundation's home isolated too.
// https://github.com/microsoft/playwright/issues/42768
export const test = base.extend({
  launchOptions: async ({ browserName }, provide, workerInfo) => {
    if (process.platform !== "darwin" || browserName !== "firefox") {
      await provide({});
      return;
    }
    // Retain OS-created home metadata in the ignored cache: macOS adds protected
    // standard folders. Playwright still owns a fresh, disposable browser profile.
    const home = path.resolve(
      "node_modules/.cache/playwright",
      `firefox-home-${workerInfo.parallelIndex}`,
    );
    await mkdir(home, { recursive: true });
    await provide({ env: { ...process.env, CFFIXED_USER_HOME: home } });
  },
});

export { expect } from "@playwright/test";
