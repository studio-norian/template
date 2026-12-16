import AxeBuilder from "@axe-core/playwright";
import { chromium } from "@playwright/test";
import { spawn, spawnSync } from "node:child_process";
import { rm, mkdir, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const root = fileURLToPath(new URL("../", import.meta.url));
const { values } = parseArgs({
  options: {
    "no-build": { type: "boolean", default: false },
    out: { type: "string", default: ".ui-audit" },
  },
});
const outDir = path.resolve(root, values.out);
const viewports = [
  { name: "390", width: 390, height: 844 },
  { name: "768", width: 768, height: 1024 },
  { name: "1280", width: 1280, height: 800 },
  { name: "1440", width: 1440, height: 900 },
];
const themes = ["light", "dark"];
const sampleItems = [
  {
    id: "ui-audit-item-1",
    title: "Quarterly planning checklist for the desktop workspace",
    description:
      "A longer sample description that checks wrapping, list truncation and detail layout with realistic product copy.",
  },
  {
    id: "ui-audit-item-2",
    title: "Groceries",
    description: "Milk, bread and coffee",
  },
];
const states = [
  {
    name: "home",
    path: "/",
    setup: async (page) => {
      await page
        .getByRole("heading", {
          name: "Welcome to your desktop template",
          exact: true,
        })
        .waitFor();
    },
    items: null,
  },
  {
    name: "items-empty",
    path: "/items",
    setup: async (page) => {
      await page.getByRole("heading", { name: "Items", exact: true }).waitFor();
      await page.getByText("No items yet", { exact: true }).waitFor();
    },
    items: [],
  },
  {
    name: "items-populated",
    path: "/items",
    setup: async (page) => {
      await page.getByRole("heading", { name: "Items", exact: true }).waitFor();
      await page.getByRole("button", { name: /Groceries/ }).waitFor();
    },
    items: sampleItems,
  },
  {
    name: "items-create",
    path: "/items",
    setup: async (page) => {
      await page
        .getByRole("button", { name: "New item", exact: true })
        .first()
        .click();
      await page
        .getByRole("button", { name: "Create item", exact: true })
        .waitFor();
    },
    items: sampleItems,
  },
  {
    name: "settings",
    path: "/settings",
    setup: async (page) => {
      await page
        .getByRole("heading", { name: "Settings", exact: true })
        .waitFor();
    },
    items: null,
  },
  {
    name: "not-found",
    path: "/missing-ui-audit-route",
    setup: async (page) => {
      await page
        .getByRole("heading", { name: "Page not found", exact: true })
        .waitFor();
    },
    items: null,
  },
];
const seriousImpacts = new Set(["serious", "critical"]);

async function findFreePort() {
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;
  await new Promise((resolve) => server.close(resolve));
  return port;
}

async function waitForServer(url, child) {
  let failure = null;
  child.once("exit", (code) => {
    failure = `preview server exited with ${code}`;
  });
  const deadline = Date.now() + 20_000;
  while (Date.now() < deadline) {
    if (failure) throw new Error(failure);
    try {
      const response = await fetch(url);
      if (response.status < 500) return;
    } catch {
      // Server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`preview server did not respond at ${url}`);
}

async function buildIfNeeded() {
  if (values["no-build"]) return;
  const npm = process.env.npm_execpath;
  const command = npm ? process.execPath : "npm";
  const args = [...(npm ? [npm] : []), "run", "build"];
  const result = spawnSync(command, args, {
    cwd: root,
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_PUBLIC_FIREBASE_ENABLED: "false",
      NEXT_PUBLIC_FIREBASE_USE_EMULATORS: "false",
    },
  });
  if (result.status !== 0) {
    throw new Error(
      `npm run build failed with exit code ${result.status ?? 1}`,
    );
  }
}

function formatViolations(violations) {
  return violations
    .map(
      (violation) =>
        `- [${violation.impact ?? "unknown"}] ${violation.id}: ${violation.help} (${violation.nodes.length} node(s))`,
    )
    .join("\n");
}

async function main() {
  await buildIfNeeded();
  await rm(outDir, { recursive: true, force: true });
  const screenshotDir = path.join(outDir, "screenshots");
  await mkdir(screenshotDir, { recursive: true });

  const port = await findFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const preview = spawn(
    process.execPath,
    ["scripts/web-preview.mjs", "--port", String(port)],
    { cwd: root, stdio: ["ignore", "pipe", "pipe"] },
  );
  let browser;
  const results = [];
  try {
    await waitForServer(baseUrl, preview);
    browser = await chromium.launch();
    for (const theme of themes) {
      for (const viewport of viewports) {
        for (const state of states) {
          const context = await browser.newContext({
            viewport: { width: viewport.width, height: viewport.height },
            colorScheme: theme,
          });
          await context.addInitScript(
            ({ themeName, items }) => {
              window.localStorage.setItem(
                "mantine-color-scheme-value",
                themeName,
              );
              window.localStorage.setItem(
                "template.preferences",
                JSON.stringify({
                  state: { language: "en", sidebarCollapsed: false },
                  version: 1,
                }),
              );
              if (items === null) {
                window.localStorage.removeItem("template.items");
              } else {
                window.localStorage.setItem(
                  "template.items",
                  JSON.stringify({ state: { items }, version: 1 }),
                );
              }
            },
            { themeName: theme, items: state.items },
          );
          const page = await context.newPage();
          const consoleErrors = [];
          const pageErrors = [];
          page.on("console", (message) => {
            if (message.type() !== "error") return;
            const text = message.text();
            // The not-found route intentionally returns HTTP 404; Chromium logs
            // that document response as a resource error.
            if (
              state.name === "not-found" &&
              /Failed to load resource.*status of 404/.test(text)
            ) {
              return;
            }
            consoleErrors.push(text);
          });
          page.on("pageerror", (error) => pageErrors.push(error.message));
          let failure = null;
          try {
            const response = await page.goto(`${baseUrl}${state.path}`, {
              waitUntil: "networkidle",
            });
            if (state.name !== "not-found" && response && !response.ok()) {
              failure = `unexpected HTTP ${response.status()}`;
            }
            await state.setup(page);
            await page.waitForTimeout(100);
            const overflow = await page.evaluate(() => {
              const root = document.documentElement;
              return root.scrollWidth - root.clientWidth;
            });
            const analysis = await new AxeBuilder({ page })
              .withTags([
                "wcag2a",
                "wcag2aa",
                "wcag21a",
                "wcag21aa",
                "wcag22aa",
                "best-practice",
              ])
              .analyze();
            const failing = analysis.violations.filter((violation) =>
              seriousImpacts.has(violation.impact ?? ""),
            );
            if (overflow > 1) {
              failure = `horizontal overflow ${overflow}px`;
            } else if (pageErrors.length || consoleErrors.length) {
              failure = `console/page errors: ${[...pageErrors, ...consoleErrors].join("; ")}`;
            } else if (failing.length) {
              failure = `${failing.length} serious/critical axe violation(s)`;
            }
            results.push({
              state: state.name,
              path: state.path,
              theme,
              viewport: viewport.name,
              width: viewport.width,
              height: viewport.height,
              overflow,
              violations: analysis.violations.map((violation) => ({
                id: violation.id,
                impact: violation.impact,
                help: violation.help,
                nodes: violation.nodes.map((node) => ({
                  target: node.target,
                  failureSummary: node.failureSummary,
                })),
              })),
              consoleErrors,
              pageErrors,
              failure,
              screenshot: path
                .relative(
                  root,
                  path.join(
                    screenshotDir,
                    `${state.name}-${theme}-${viewport.name}.png`,
                  ),
                )
                .split(path.sep)
                .join("/"),
            });
            if (failure) {
              console.error(
                `FAIL ${state.name} ${theme} ${viewport.width}px: ${failure}`,
              );
              if (analysis.violations.length) {
                console.error(formatViolations(analysis.violations));
              }
            }
            await page.screenshot({
              path: path.join(
                screenshotDir,
                `${state.name}-${theme}-${viewport.name}.png`,
              ),
              fullPage: true,
            });
          } catch (error) {
            failure = error.message;
            results.push({
              state: state.name,
              path: state.path,
              theme,
              viewport: viewport.name,
              width: viewport.width,
              height: viewport.height,
              failure,
              violations: [],
              consoleErrors,
              pageErrors,
            });
            console.error(
              `FAIL ${state.name} ${theme} ${viewport.width}px: ${failure}`,
            );
          } finally {
            await context.close();
          }
        }
      }
    }
  } finally {
    if (browser) await browser.close();
    preview.kill();
  }

  const failures = results.filter((result) => result.failure);
  const allViolations = results.flatMap((result) =>
    result.violations.map((violation) => ({
      state: result.state,
      theme: result.theme,
      viewport: result.viewport,
      ...violation,
    })),
  );
  const report = {
    generatedAt: new Date().toISOString(),
    baseUrl,
    viewports,
    themes,
    states: states.map((state) => state.name),
    results,
    failures: failures.map((result) => ({
      state: result.state,
      theme: result.theme,
      viewport: result.viewport,
      failure: result.failure,
    })),
    violationCounts: allViolations.reduce((counts, violation) => {
      const key = violation.impact ?? "unknown";
      counts[key] = (counts[key] ?? 0) + 1;
      return counts;
    }, {}),
  };
  await writeFile(
    path.join(outDir, "report.json"),
    `${JSON.stringify(report, null, 2)}\n`,
  );
  const lines = [
    "# UI Audit",
    "",
    `Generated: ${report.generatedAt}`,
    `Matrix: ${states.length} states x ${viewports.length} viewports x ${themes.length} themes = ${results.length} captures`,
    `Screenshots: \`${path.relative(root, screenshotDir)}/\``,
    "",
    `Result: ${failures.length ? `FAIL (${failures.length})` : "PASS"}`,
    "",
    "## Failures",
    "",
    ...(failures.length
      ? failures.map(
          (result) =>
            `- ${result.state} / ${result.theme} / ${result.viewport}: ${result.failure}`,
        )
      : ["- None"]),
    "",
    "## Axe violations",
    "",
    ...(allViolations.length
      ? allViolations.map(
          (violation) =>
            `- ${violation.state} / ${violation.theme} / ${violation.viewport}: [${violation.impact ?? "unknown"}] ${violation.id} — ${violation.help}`,
        )
      : ["- None"]),
    "",
    "## Notes",
    "",
    "- Fails on axe serious/critical violations, horizontal overflow, console/page errors or missing captures.",
    "- Screenshots are saved for human or agent visual inspection; this report does not replace design review.",
    "",
  ];
  await writeFile(path.join(outDir, "report.md"), lines.join("\n"));
  console.log(
    `UI audit ${failures.length ? "FAILED" : "passed"}: ${report.results.length} captures, ${allViolations.length} axe violations, ${failures.length} failures. Report: ${path.relative(root, path.join(outDir, "report.md"))}`,
  );
  if (failures.length) process.exitCode = 1;
}

try {
  await main();
} catch (error) {
  console.error(`ui:audit: ${error.message}`);
  process.exitCode = 1;
}
