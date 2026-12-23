import { auditSpacing } from "./ui-spacing.mjs";
import app from "../config/app.json" with { type: "json" };
import { readFileSync, readdirSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "@playwright/test";
import { spawn, spawnSync } from "node:child_process";
import { mkdir, writeFile, readdir, realpath } from "node:fs/promises";
import { createServer } from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const root = fileURLToPath(new URL("../", import.meta.url));
const { values } = parseArgs({
  options: {
    languages: { type: "string" },
    prototype: { type: "string" },
    "no-build": { type: "boolean", default: false },
    out: { type: "string", default: ".ui-audit" },
  },
});
const prototype = values.prototype !== undefined;
if (prototype && (values.languages !== undefined || values.out === ".ui-audit"))
  throw Error("Use --prototype DIR --out EMPTY_DIR without --languages");
const outDir = path.resolve(root, values.out);
if (prototype && outDir === path.resolve(root, ".ui-audit"))
  throw Error("Choose a separate prototype report directory");
if (values.out !== ".ui-audit") {
  const contents = await readdir(outDir).catch((error) => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  if (contents.length) throw Error("Choose an empty custom audit directory");
}
const viewports = [
  { name: "320", width: 320, height: 700 },
  { name: "390", width: 390, height: 844 },
  { name: "768", width: 768, height: 1024 },
  { name: "1280", width: 1280, height: 800 },
  { name: "1440", width: 1440, height: 900 },
];
const themes = ["light", "dark"];
async function auditPlan() {
  if (prototype) {
    const sandbox = path.resolve(root, ".ui-audit") + path.sep;
    const folder = await realpath(path.resolve(root, values.prototype));
    if (!folder.startsWith(sandbox))
      throw Error("Keep prototypes in a subdirectory of .ui-audit");
    const entry = await realpath(path.join(folder, "index.html"));
    if (!entry.startsWith(folder + path.sep))
      throw Error("Keep prototypes in a subdirectory of .ui-audit");
    const html = readFileSync(entry, "utf8");
    const lang = html.match(
      /<html\b[^>]*?\slang\s*=\s*["']([a-zA-Z0-9-]+)["']/i,
    )?.[1];
    if (!lang) throw Error("Specify the prototype language on html");
    return {
      folder,
      languages: [lang],
      states: ["A", "B", "C"].map((variant) => ({
        language: lang,
        name: variant,
        path: "/index.html?variant=" + variant,
        setup: async (page) => {
          await page.locator("main").waitFor({ timeout: 3000 });
        },
      })),
    };
  }
  const localeRoot = path.join(root, "lib/i18n/locales");
  const available = readdirSync(localeRoot, { withFileTypes: true })
    .filter((f) => f.isDirectory())
    .map((f) => f.name);
  const languages = [
    ...new Set(values.languages?.split(",").map((s) => s.trim()) ?? available),
  ];
  if (!languages.length || languages.some((lang) => !available.includes(lang)))
    throw Error("Choose languages from " + available.join(", "));
  const views = JSON.parse(
    readFileSync(path.join(root, "config/views.json"), "utf8"),
  );
  const example = views.some((v) => v.audit === "example")
    ? (await import("../testing/example-audit.mjs")).default
    : null;
  const states = languages.flatMap((language) => {
    const dir = path.join(localeRoot, language);
    const copy = Object.assign(
      {},
      ...readdirSync(dir, { recursive: true })
        .filter((f) => f.endsWith(".json"))
        .map((f) => JSON.parse(readFileSync(path.join(dir, f), "utf8"))),
    );
    return views
      .flatMap((v) => {
        if (v.audit === false) return [];
        if (v.audit === "example") return example(copy.items);
        const title = v.titleKey.split(".").reduce((obj, k) => obj[k], copy);
        return [
          {
            name: v.id,
            path: v.path,
            setup: (page) =>
              page
                .getByRole("heading", { name: title, level: 1, exact: true })
                .waitFor(),
          },
        ];
      })
      .map((state) => ({ ...state, language }));
  });
  return { languages, states };
}
const { languages, states, folder } = await auditPlan();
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
  if (prototype || values["no-build"]) return;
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
  // Preserve unrelated files in the output directory.
  const screenshotDir = path.join(outDir, "screenshots");
  await mkdir(screenshotDir, { recursive: true });

  const port = prototype ? null : await findFreePort();
  const baseUrl = prototype
    ? "http://prototype.localhost"
    : `http://127.0.0.1:${port}`;
  const preview = prototype
    ? null
    : spawn(
        process.execPath,
        ["scripts/web-preview.mjs", "--port", String(port), "--strict"],
        { cwd: root, stdio: ["ignore", "pipe", "pipe"] },
      );
  let browser;
  const results = [];
  try {
    if (preview) await waitForServer(baseUrl, preview);
    browser = await chromium.launch();
    for (const theme of themes) {
      for (const viewport of viewports) {
        for (const state of states) {
          const context = await browser.newContext({
            viewport: { width: viewport.width, height: viewport.height },
            colorScheme: theme,
            ...(prototype
              ? { serviceWorkers: "block", locale: state.language }
              : {}),
          });
          if (prototype) {
            // Fulfill the browser's same-origin HTTP requests without opening a server.
            await context.route("**/*", async (route) => {
              const url = new URL(route.request().url());
              if (url.origin !== baseUrl) return route.abort();
              try {
                const file = await realpath(
                  path.resolve(folder, "." + decodeURIComponent(url.pathname)),
                );
                if (file.startsWith(folder + path.sep))
                  return await route.fulfill({ path: file });
              } catch {
                // A missing asset must show up in the browser report.
              }
              return route.fulfill({
                status: 404,
                body: "Missing prototype asset",
              });
            });
          } else
            await context.addInitScript(
              ({ themeName, seed, prefix, language }) => {
                window.localStorage.setItem(
                  prefix === "template"
                    ? "mantine-color-scheme-value"
                    : prefix + ".theme",
                  themeName,
                );
                window.localStorage.setItem(
                  prefix + ".preferences",
                  JSON.stringify({
                    state: { language, sidebarCollapsed: false },
                    version: 1,
                  }),
                );
                if (seed)
                  window.localStorage.setItem(
                    prefix + "." + seed.key,
                    JSON.stringify(seed.value),
                  );
              },
              {
                language: state.language,
                themeName: theme,
                seed: state.seed,
                prefix: app.storagePrefix,
              },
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
              waitUntil: prototype ? "load" : "networkidle",
            });
            if (state.name !== "not-found" && response && !response.ok()) {
              failure = `unexpected HTTP ${response.status()}`;
            }
            await page
              .locator(`html[lang="${state.language}"]`)
              .waitFor({ state: "attached", timeout: 5000 });
            await state.setup(page);
            await page.evaluate(() => document.fonts.ready);
            await page.waitForTimeout(150);
            const runtimeStyles = await page.evaluate(() =>
              Array.from(document.querySelectorAll("[style]"), (el) => ({
                tag: el.tagName,
                classes: el.className?.toString(),
                properties: Array.from(el.style),
              })),
            );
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
            if (
              prototype &&
              (runtimeStyles.length || (await page.locator("style").count()))
            ) {
              failure = "Inline prototype styles";
            } else if (overflow > 1) {
              failure = `horizontal overflow ${overflow}px`;
            } else if (pageErrors.length || consoleErrors.length) {
              failure = `console/page errors: ${[...pageErrors, ...consoleErrors].join("; ")}`;
            } else if (failing.length) {
              failure = `${failing.length} serious/critical axe violation(s)`;
            }
            await page.screenshot({
              path: path.join(
                screenshotDir,
                `${state.language}-${state.name}-${theme}-${viewport.name}.png`,
              ),
              fullPage: true,
              animations: "disabled",
              caret: "hide",
            });
            // Preserve the entry screenshot before moving the pointer or focus.
            const spacing = await auditSpacing(page);
            const blocked = spacing.findings.filter(
              (f) => f.severity === "blocker",
            );
            if (blocked.length) {
              failure = [failure, `${blocked.length} spacing blocker(s)`]
                .filter(Boolean)
                .join("; ");
            }
            if (!failure && (pageErrors.length || consoleErrors.length))
              failure = "console/page errors during interaction";
            results.push({
              spacing,
              language: state.language,
              state: state.name,
              path: state.path,
              theme,
              viewport: viewport.name,
              width: viewport.width,
              height: viewport.height,
              overflow,
              runtimeStyles,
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
                    `${state.language}-${state.name}-${theme}-${viewport.name}.png`,
                  ),
                )
                .split(path.sep)
                .join("/"),
            });
            if (failure) {
              console.error(
                `FAIL ${state.language} ${state.name} ${theme} ${viewport.width}px: ${failure}`,
              );
              if (analysis.violations.length) {
                console.error(formatViolations(analysis.violations));
              }
            }
          } catch (error) {
            failure = error.message;
            results.push({
              language: state.language,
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
              `FAIL ${state.language} ${state.name} ${theme} ${viewport.width}px: ${failure}`,
            );
          } finally {
            await context.close();
          }
        }
      }
    }
  } finally {
    if (browser) await browser.close();
    preview?.kill();
  }

  const failures = results.filter((result) => result.failure);
  const allViolations = results.flatMap((result) =>
    result.violations.map((violation) => ({
      language: result.language,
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
    languages,
    states: [...new Set(states.map((state) => state.name))],
    results,
    failures: failures.map((result) => ({
      language: result.language,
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
    prototype ? "# Static proposal audit" : "# UI Audit",
    "",
    `Generated: ${report.generatedAt}`,
    `Matrix: ${languages.length} languages (${languages.join(", ")}) x ${report.states.length} states x ${viewports.length} viewports x ${themes.length} themes = ${results.length} captures`,
    `Screenshots: \`${path.relative(root, screenshotDir)}/\``,
    "",
    `Result: ${failures.length ? `FAIL (${failures.length})` : "PASS"}`,
    "",
    "## Failures",
    "",
    ...(failures.length
      ? failures.map(
          (result) =>
            `- ${result.language} / ${result.state} / ${result.theme} / ${result.viewport}: ${result.failure}`,
        )
      : ["- None"]),
    "",
    "## Spacing",
    "",
    "Measured in CSS pixels. Review unsampled controls and task transitions separately.",
    `Sampled ${results.reduce((total, r) => total + (r.spacing?.samples.hover ?? 0), 0)} hover targets and ${results.reduce((total, r) => total + (r.spacing?.samples.focus ?? 0), 0)} keyboard stops. Entry screenshots precede interaction.`,
    "",
    ...results.flatMap((r) =>
      (r.spacing?.findings ?? []).map(
        (f) =>
          `- ${r.language} / ${r.state} / ${r.theme} / ${r.viewport} · ${f.severity} · ${f.state} · \`${f.target}\` (${f.kind}) · ${f.side} ${f.actual}px, minimum ${f.minimum}px`,
      ),
    ),
    "",
    "## Axe violations",
    "",
    ...(allViolations.length
      ? allViolations.map(
          (violation) =>
            `- ${violation.language} / ${violation.state} / ${violation.theme} / ${violation.viewport}: [${violation.impact ?? "unknown"}] ${violation.id} — ${violation.help}`,
        )
      : ["- None"]),
    "",
    ...(prototype
      ? [
          "## Proposal captures",
          "",
          ...results
            .filter((r) => r.screenshot)
            .map(
              (r) =>
                `- [${r.state} · ${r.viewport}px · ${r.theme}](screenshots/${path.basename(r.screenshot)})`,
            ),
          "",
          "These are entry states. Compare the layouts and exercise success, failure, retry and return separately.",
          "",
        ]
      : []),
    "## Notes",
    "",
    "- Fails on spacing blockers, serious/critical axe violations, horizontal overflow, console/page errors or missing captures.",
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
