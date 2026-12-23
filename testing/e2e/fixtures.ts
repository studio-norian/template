import { storageKey } from "../../config/storage";
import AxeBuilder from "@axe-core/playwright";
import {
  expect,
  test as base,
  type Locator,
  type Page,
} from "@playwright/test";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";

// A supported narrow layout must not create horizontal page scrolling. This is a
// deterministic guard for the projects responsive UI contract.
export async function expectNoHorizontalOverflow(page: Page) {
  await expect
    .poll(async () =>
      page.evaluate(() => {
        const root = document.documentElement;
        return root.scrollWidth - root.clientWidth;
      }),
    )
    .toBeLessThanOrEqual(1);
}

// Wait for the actual portal transition before reading its styles or running axe.
export async function waitForDialogTransition(dialog: Locator) {
  await dialog.evaluate(async (element) => {
    await Promise.all(
      element.getAnimations().map((animation) => animation.finished),
    );
  });
}

// Gate axe findings that block users or fail a hard accessibility requirement.
export async function expectNoSeriousA11yViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags([
      "wcag2a",
      "wcag2aa",
      "wcag21a",
      "wcag21aa",
      "wcag22aa",
      "best-practice",
    ])
    .analyze();
  const serious = violations
    .filter((violation) =>
      ["serious", "critical"].includes(violation.impact ?? ""),
    )
    .map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      help: violation.help,
      targets: violation.nodes.map((node) => node.target),
    }));
  expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);
}

// Playwright discards the previous document's precise ranges on some reloads.
// Snapshot before leaving each document in the optional Chromium report.
const coverageDir = process.env.TEMPLATE_COVERAGE_DIR;
const begin = (page: Page) =>
  page.coverage.startJSCoverage({ resetOnNavigation: false });
export async function coverageCheckpoint(page: Page, resume = true) {
  if (!coverageDir) return;
  const chunks = (await page.coverage.stopJSCoverage()).filter(({ url }) =>
    url.includes("/_next/static/"),
  );
  await writeFile(
    path.join(coverageDir, randomUUID() + ".json"),
    JSON.stringify(chunks),
  );
  if (resume) await begin(page);
}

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
      homedir(),
      "Library",
      "Caches",
      "norian-playwright",
      path.basename(process.cwd()),
      `firefox-home-${workerInfo.parallelIndex}`,
    );
    await mkdir(home, { recursive: true });
    await provide({ env: { ...process.env, CFFIXED_USER_HOME: home } });
  },
  // Start each journey in English once. Reloads retain the user's actual preference.
  page: async ({ page }, provide) => {
    await page.addInitScript((key) => {
      if (!sessionStorage.getItem("journey")) {
        sessionStorage.setItem("journey", "started");
        localStorage.setItem(
          key,
          JSON.stringify({
            state: { language: "en", sidebarCollapsed: false },
            version: 1,
          }),
        );
      }
    }, storageKey("preferences"));
    if (coverageDir) await begin(page);
    await provide(page);
    await coverageCheckpoint(page, false);
  },
});
export { expect };
