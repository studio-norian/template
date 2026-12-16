import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { ESLint } from "eslint";
import { projectRoot, json, read } from "../validation/common.mjs";
import { validate as commands } from "../validation/commands.mjs";
import { validate as i18n } from "../validation/i18n.mjs";
import { validate as architecture } from "../validation/architecture.mjs";
import { validate as tauri } from "../validation/tauri-config.mjs";
import { validate as policy } from "../validation/policy.mjs";
import {
  validate as tracked,
  validatePaths,
} from "../validation/tracked-files.mjs";
import { validateMessage } from "../check-commit-message.mjs";
import { scoreSubmissions } from "../score-design-review.mjs";
import { anchors } from "../../.agents/scripts/markdown-anchors.mjs";
import { checkLibrarySnapshot } from "../../.agents/skills/use-mantine/scripts/check-references.mjs";
import { cleanCases, warningCases } from "./warning-cases.mjs";

// Git exports index/worktree variables while running real hooks. Never let those
// point fixture Git commands back at the user's repository or staged content.
const env = Object.fromEntries(
  Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")),
);

test("ESLint enforces private component ownership for relative, alias and TypeScript imports", async () => {
  const eslint = new ESLint({ cwd: projectRoot });
  const owner = "components/shared/example";
  const target = `@/${owner}/private/helpers/value`;
  const violations = async (code, file) => {
    const [result] = await eslint.lintText(code, {
      filePath: path.join(projectRoot, file),
    });
    assert.ok(
      !result.messages.some((message) => message.fatal),
      JSON.stringify(result.messages),
    );
    return result.messages.filter(
      (message) => message.ruleId === "project/component-privacy",
    );
  };
  for (const code of [
    `import { value } from "${target}";`,
    `import type { Value } from "${target}";`,
    `export { value } from "${target}";`,
    `export * from "${target}";`,
    `const value = import("${target}");`,
    `const value = import(\`${target}\`);`,
    `const value = require("${target}");`,
    `type Value = import("${target}").Value;`,
    `import value = require("${target}");`,
    'import "../components/shared/example/private";',
  ])
    assert.equal((await violations(code, "app/example.ts")).length, 1, code);
  for (const file of [
    `${owner}/example.tsx`,
    `${owner}/public/hooks/use-example.ts`,
    `${owner}/testing/example.test.ts`,
    `${owner}/private/hooks/use-internal.ts`,
  ]) {
    assert.equal(
      (await violations(`import "${target}";`, file)).length,
      0,
      file,
    );
  }
  assert.equal(
    (await violations(`import "${target}";`, `${owner}-other/index.ts`)).length,
    1,
  );
  assert.equal(
    (
      await violations(
        'import "../example/private/helpers/value";',
        "components/shared/other/index.ts",
      )
    ).length,
    1,
  );
  assert.equal(
    (
      await violations(
        'import "./subcomponents/child/private/value";',
        `${owner}/example.tsx`,
      )
    ).length,
    1,
  );
  for (const source of [
    `@/${owner}`,
    `@/${owner}/public/helpers/format-value`,
    "some-package/private/value",
    `@/${owner}/private/../public/value`,
  ]) {
    assert.equal(
      (await violations(`import "${source}";`, "app/example.ts")).length,
      0,
      source,
    );
  }
});
test("ESLint keeps UI source on design-system tokens and off inline styles", async () => {
  const eslint = new ESLint({ cwd: projectRoot });
  const messages = async (code, file) => {
    const [result] = await eslint.lintText(code, {
      filePath: path.join(projectRoot, file),
    });
    assert.ok(
      !result.messages.some((message) => message.fatal),
      JSON.stringify(result.messages),
    );
    return result.messages.filter(
      (message) => message.ruleId === "project/design-system",
    );
  };
  const uiFile = "components/shared/example.tsx";

  for (const [code, messageId] of [
    ['export const tone = "#ff0000";', "rawColor"],
    ["export const tone = `rgb(0 0 0 / 50%)`;", "rawColor"],
    [
      "export function Example() { return <div style={{ padding: 8 }} />; }",
      "inlineStyle",
    ],
  ]) {
    const [violation, ...rest] = await messages(code, uiFile);
    assert.equal(rest.length, 0, code);
    assert.equal(violation?.messageId, messageId, code);
  }
  assert.equal(
    (
      await messages(
        'export function Example() { return <div style={{ color: "#fff" }} />; }',
        uiFile,
      )
    ).length,
    2,
  );
  for (const code of [
    "export function Example() { return <Stack gap={4} />; }",
    'export function Example() { return <Stack gap="16px" />; }',
    'export function Example() { return <Stack p={{ base: 8, sm: "md" }} />; }',
    "export function Example() { return <Stack px={`${4}px`} />; }",
    "export function Example() { return <Stack m={`${4}px`} />; }",
  ]) {
    const [violation, ...rest] = await messages(code, uiFile);
    assert.equal(rest.length, 0, code);
    assert.equal(violation?.messageId, "rawSpacing", code);
  }
  for (const [code, messageId] of [
    [
      "export function Example() { return <Icon size={18} />; }",
      "rawDimension",
    ],
    ["export function Example() { return <Box w={420} />; }", "rawDimension"],
    [
      'export function Example() { return <Stack maw="420px" />; }',
      "rawDimension",
    ],
    [
      "export function Example() { return <Text>Hello</Text>; }",
      "hardcodedCopy",
    ],
    [
      'export function Example() { return <Button aria-label="Close" />; }',
      "hardcodedCopy",
    ],
    [
      'export function Example() { return <Text title={"Save"} />; }',
      "hardcodedCopy",
    ],
    ["export function Example() { return <svg><path /></svg>; }", "inlineSvg"],
    [
      'import { IconHome } from "react-icons/fi";\nexport function Example() { return <IconHome />; }',
      "disallowedIcon",
    ],
    [
      'import { motion } from "motion/react";\nexport const value = motion.div;',
      "motionReduced",
    ],
  ]) {
    const [violation, ...rest] = await messages(code, uiFile);
    assert.equal(rest.length, 0, code);
    assert.equal(violation?.messageId, messageId, code);
  }
  for (const code of [
    'export function Example() { return <Button color="red" variant="light" />; }',
    'export function Example() { return <Stack gap="md" p="xs" m="auto" mx="lg" />; }',
    'export function Example() { return <Stack gap={{ base: "sm", md: "lg" }} />; }',
    "export function Example() { return <Icon size={uiTokens.icons.control} />; }",
    'export function Example() { return <Stack w="100%" mih="60vh" />; }',
    'export function Example() { return <Text>{t("items.title")}</Text>; }',
    "export function Example() { return <Text>404</Text>; }",
    'import { motion, useReducedMotion } from "motion/react";\nexport const value = [motion, useReducedMotion];',
  ]) {
    assert.equal((await messages(code, uiFile)).length, 0, code);
  }
  assert.equal(
    (await messages('export const tone = "#ff0000";', "lib/example.ts")).length,
    0,
  );
  assert.equal(
    (
      await messages(
        "export function Example() { return <div style={{ padding: 8 }} />; }",
        "components/shared/testing/example.test.tsx",
      )
    ).length,
    0,
  );
  for (const [code, messageId] of [
    [
      "const card = {};\nexport function Example() { return <div style={card} />; }",
      "styleOutsideModule",
    ],
    [
      'export function Example() { return <div className="card" />; }',
      "inlineStyle",
    ],
    [
      "export function Example() { return <div styles={{ root: {} }} />; }",
      "inlineStyle",
    ],
    [
      "const classes = {};\nexport function Example() { return <div classNames={classes} />; }",
      "styleOutsideModule",
    ],
  ]) {
    const [violation, ...rest] = await messages(code, uiFile);
    assert.equal(rest.length, 0, code);
    assert.equal(violation?.messageId, messageId, code);
  }
  for (const code of [
    'import { card } from "./example.style";\nexport function Example() { return <div style={card} styles={card} className={card.root} />; }',
    'import * as styles from "./example.style";\nexport function Example() { return <div style={styles.card} />; }',
  ]) {
    assert.equal((await messages(code, uiFile)).length, 0, code);
  }
  assert.equal(
    (
      await messages(
        'export const card = { background: "#f8fafc" };',
        "app/global-error.style.ts",
      )
    ).length,
    0,
  );
});
test("design review scorer measures recall, precision, severity, false blockers and incomplete findings", () => {
  const cases = {
    vocabulary: ["hierarchy", "contrast", "spacing"],
    reviewCases: [
      {
        id: "case-1",
        expectedDefects: [
          { id: "D1", categories: ["hierarchy"], severity: "major" },
          { id: "D2", categories: ["contrast"], severity: "blocker" },
        ],
      },
      { id: "case-2", expectedDefects: [] },
    ],
    designCases: [{ id: "design-1", rubric: ["one", "two"] }],
  };
  const report = scoreSubmissions(cases, [
    {
      caseId: "case-1",
      findings: [
        {
          category: "hierarchy",
          severity: "minor",
          evidence: "Three equal solid buttons",
          fix: "Demote two actions",
        },
        {
          category: "contrast",
          severity: "major",
          evidence: "Hint text is faint",
          fix: "",
        },
        {
          category: "spacing",
          severity: "blocker",
          evidence: "Cards touch",
          fix: "Use token gap",
        },
      ],
    },
  ]);
  assert.equal(report.totals.expected, 2);
  assert.equal(report.totals.matched, 2);
  assert.equal(report.totals.findings, 3);
  assert.equal(report.totals.falsePositives, 1);
  assert.equal(report.totals.falseBlockers, 1);
  assert.equal(report.totals.severityCorrect, 0);
  assert.equal(report.totals.incomplete, 1);
  assert.equal(report.totals.recall, 1);
  assert.equal(report.totals.precision, 2 / 3);
  assert.deepEqual(report.missing, ["case-2"]);
  assert.deepEqual(report.manualCases, [{ id: "design-1", criteria: 2 }]);
  assert.throws(
    () =>
      scoreSubmissions(cases, [
        { caseId: "case-1", findings: [] },
        { caseId: "case-1", findings: [] },
      ]),
    /duplicate submission/,
  );
  assert.throws(
    () => scoreSubmissions(cases, [{ caseId: "missing-case", findings: [] }]),
    /unknown review case/,
  );
  assert.throws(
    () =>
      scoreSubmissions(cases, [
        {
          caseId: "case-1",
          findings: [{ category: "spacing", severity: "severe" }],
        },
      ]),
    /invalid finding severity/,
  );
});

function fixture(t) {
  const directory = path.join(
    projectRoot,
    "node_modules/.cache/validation-fixtures",
  );
  fs.mkdirSync(directory, { recursive: true });
  const root = fs.mkdtempSync(path.join(directory, "case-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}
function write(root, file, value) {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(
    target,
    typeof value === "string" ? value : JSON.stringify(value),
  );
}
function copy(root, file) {
  fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  fs.cpSync(path.join(projectRoot, file), path.join(root, file), {
    recursive: true,
  });
}
function node(root, file, args = [], extraEnv = {}) {
  return spawnSync(process.execPath, [file, ...args], {
    cwd: root,
    env: { ...env, ...extraEnv },
    encoding: "utf8",
    timeout: 20_000,
  });
}
test("agent resources ignore browser artifacts but still validate source links", (t) => {
  const root = fixture(t);
  copy(root, ".agents/scripts/check-utils.mjs");
  copy(root, ".agents/scripts/markdown-anchors.mjs");
  write(
    root,
    "test-results/failure/error-context.md",
    "[generated](missing.md)",
  );
  write(root, "playwright-report/index.html", "generated");
  write(root, "guide.md", "[broken](missing.md)");
  write(
    root,
    "probe.mjs",
    `
    import assert from 'node:assert/strict';
    import {files, checkLinks, read} from './.agents/scripts/check-utils.mjs';
    const found = files();
    assert.ok(found.includes('guide.md'));
    assert.ok(!found.some(file => file.startsWith('test-results/') || file.startsWith('playwright-report/')));
    const errors = [];
    checkLinks('guide.md', read('guide.md'), (...args) => errors.push(args));
    assert.equal(errors.length, 1);
    checkLinks('guide.md', '[valid](guide.md)', () => { throw Error('valid link rejected'); });
  `,
  );
  const result = node(root, "probe.mjs");
  assert.equal(result.status, 0, result.stderr);
});

function git(root, ...args) {
  return execFileSync("git", args, { cwd: root, env, encoding: "utf8" }).trim();
}
function hook(root, name, args = [], extraEnv = {}) {
  return spawnSync("git", ["hook", "run", name, "--", ...args], {
    cwd: root,
    env: { ...env, ...extraEnv },
    encoding: "utf8",
    timeout: 20_000,
  });
}
function commit(root, message, extraEnv = {}) {
  return spawnSync("git", ["commit", "-m", message], {
    cwd: root,
    env: { ...env, ...extraEnv },
    encoding: "utf8",
    timeout: 20_000,
  });
}
function rejects(result, pattern) {
  assert.ok(
    result.some((error) => pattern.test(error)),
    JSON.stringify(result),
  );
}

test("command inventory accepts real aliases and rejects missing, stale and false aliases", (t) => {
  const root = fixture(t);
  write(root, "package.json", {
    scripts: { dev: "next dev", "web:dev": "npm run dev --" },
  });
  const docs =
    "| `npm run dev` | Develop |\n| `npm run web:dev` | Alias of `dev`. |\n";
  write(root, ".agents/commands.md", docs);
  assert.deepEqual(commands(root), []);
  write(
    root,
    ".agents/commands.md",
    docs.replace("Alias of `dev`", "Alias of `gone`"),
  );
  rejects(commands(root), /not an alias/);
  write(root, ".agents/commands.md", "| `npm run old` | Removed |\n");
  rejects(commands(root), /no longer exists/);
  rejects(commands(root), /needs a row/);
  write(root, "package.json", { scripts: { dev: "npm run gone" } });
  rejects(commands(root), /missing script gone/);
});

test("translations enforce shape, interpolation, escaping, nonempty values and namespaces", (t) => {
  const root = fixture(t);
  write(
    root,
    "lib/i18n/index.ts",
    'export const supportedLanguages = ["en", "es"] as const; export const defaultLanguage = "en";',
  );
  write(root, "lib/i18n/locales/en/common.json", {
    welcome: "Hello {{name}}",
    nested: { total: "{{count, number}}" },
  });
  write(root, "lib/i18n/locales/es/common.json", {
    welcome: "Hola {{name}}",
    nested: { total: "{{ count, number }}" },
  });
  assert.deepEqual(i18n(root), []);
  write(root, "lib/i18n/locales/es/common.json", {
    welcome: "Hola {{- name}}",
    nested: { total: "" },
    extra: "Otro",
  });
  rejects(i18n(root), /interpolation/);
  rejects(i18n(root), /empty/);
  rejects(i18n(root), /extra differs/);
  write(root, "lib/i18n/locales/es/other.json", { key: "Texto" });
  rejects(i18n(root), /en\/other.json: missing namespace/);
  write(root, "lib/i18n/locales/fr/common.json", { welcome: "Bonjour" });
  rejects(i18n(root), /not registered/);
});

test("architecture follows transitive client imports and ignores type-only imports/comments", (t) => {
  const root = fixture(t);
  write(
    root,
    "next.config.ts",
    'const config = { output: "export", images: { unoptimized: true } }; export default config;',
  );
  write(
    root,
    "app/page.tsx",
    '"use client"; import "@/lib/first"; import type { Stats } from "node:fs"; export { type Dirent } from "node:fs"; // use server',
  );
  write(root, "lib/first.ts", 'export { value } from "./second";');
  write(root, "lib/second.ts", "export const value = 1;");
  write(
    root,
    "lib/platform/runtime.ts",
    'import { isTauri } from "@tauri-apps/api/core";',
  );
  assert.deepEqual(architecture(root), []);
  write(
    root,
    "lib/second.ts",
    'import fs from "node:fs"; export const value = fs;',
  );
  rejects(architecture(root), /lib\/second.ts: node:fs is reachable/);
  write(root, "lib/second.ts", 'export { value } from "../extra.js";');
  write(root, "extra.ts", 'import fs from "node:fs"; export const value = fs;');
  rejects(architecture(root), /extra.ts: node:fs is reachable/);
  write(root, "lib/native.ts", 'import("@tauri-apps/plugin-sql");');
  rejects(architecture(root), /lib\/platform adapter/);
  write(
    root,
    "app/action.ts",
    'export async function save() { "use server"; }',
  );
  rejects(architecture(root), /Server Actions/);
  write(root, "proxy.ts", "export function proxy() {}");
  rejects(architecture(root), /request middleware/);
});

test("architecture permits static GET and rejects runtime routes and image optimization", (t) => {
  const root = fixture(t);
  write(
    root,
    "next.config.ts",
    'export default { output: "export", images: { unoptimized: true } };',
  );
  write(
    root,
    "app/data/route.ts",
    'export const dynamic = "force-static"; export function GET() { return Response.json({ok:true}); }',
  );
  assert.deepEqual(architecture(root), []);
  write(root, "app/data/route.ts", "export function POST() {}");
  rejects(architecture(root), /force-static/);
  rejects(architecture(root), /only static GET/);
  write(
    root,
    "next.config.ts",
    'export default { output: "standalone", images: { unoptimized: false } };',
  );
  rejects(architecture(root), /output/);
  rejects(architecture(root), /unoptimized/);
});

test("Tauri identity permits debug suffix/minor-version differences and catches native drift", (t) => {
  const root = fixture(t);
  for (const file of [
    "package.json",
    "src-tauri/Cargo.toml",
    "src-tauri/tauri.conf.json",
    "src-tauri/tauri.macos.conf.json",
    "src-tauri/icons",
    "src-tauri/capabilities",
    "src-tauri/gen/android/app/build.gradle.kts",
    "src-tauri/gen/apple/project.yml",
    "src-tauri/gen/apple/app_iOS/Info.plist",
    "src-tauri/gen/apple/app.xcodeproj/project.pbxproj",
  ])
    copy(root, file);
  assert.deepEqual(tauri(root), []);
  const android = "src-tauri/gen/android/app/build.gradle.kts";
  write(
    root,
    android,
    fs
      .readFileSync(path.join(root, android), "utf8")
      .replace(
        'applicationIdSuffix = ".debug"',
        'applicationIdSuffix = ".wrong"',
      ),
  );
  rejects(tauri(root), /debug applicationIdSuffix/);
  const plist = "src-tauri/gen/apple/app_iOS/Info.plist";
  write(
    root,
    plist,
    fs
      .readFileSync(path.join(root, plist), "utf8")
      .replaceAll("0.1.0", "0.2.0"),
  );
  rejects(tauri(root), /Info.plist: align CFBundle/);
  const config = json(root, "src-tauri/tauri.conf.json");
  config.bundle.icon.push("icons/missing.png");
  config.version = "9.0.0";
  write(root, "src-tauri/tauri.conf.json", config);
  rejects(tauri(root), /missing icon/);
  rejects(tauri(root), /application version/);
  const cap = json(root, "src-tauri/capabilities/default.json");
  cap.windows = ["missing"];
  cap.permissions.push("unknown:default");
  write(root, "src-tauri/capabilities/default.json", cap);
  rejects(tauri(root), /unknown static window/);
  rejects(tauri(root), /no declared Rust plugin/);
});

test("validation policy rejects omissions, builds through aliases/lifecycle, relaxed flags and automatic packaging", (t) => {
  const root = fixture(t);
  for (const file of [
    "package.json",
    "playwright.config.ts",
    "scripts",
    ".githooks",
    ".github/workflows",
    ".agents/scripts",
    ".agents/skills/use-mantine/scripts/check-references.mjs",
  ])
    copy(root, file);
  // Only existence is needed for the compiler command; no dependency installation.
  write(root, "node_modules/@typescript/native/bin/tsc", "");
  assert.deepEqual(policy(root), []);
  const originalBrowserConfig = read(root, "playwright.config.ts");
  for (const [before, after] of [
    ["forbidOnly: true", "forbidOnly: false"],
    ["retries: 0", "retries: 2"],
    ["reuseExistingServer: false", "reuseExistingServer: true"],
    ["npm run web:build && npm run web:preview", "npm run web:preview"],
    ["process.env.E2E_PORT", "process.env.PORT"],
    ['testDir: "./testing/e2e"', 'testDir: "./testing/empty"'],
    ['name: "chromium"', 'name: "chromium", grep: /Home/'],
    ["fullyParallel: true", "fullyParallel: true, grepInvert: /Items/"],
    ["forbidOnly: true", "forbidOnly: true, ...overrides"],
    ["retries: 0", "retries: 0, retries: 2"],
    [
      'NEXT_PUBLIC_FIREBASE_ENABLED: "false"',
      'NEXT_PUBLIC_FIREBASE_ENABLED: "true"',
    ],
  ]) {
    assert.ok(originalBrowserConfig.includes(before), before);
    write(
      root,
      "playwright.config.ts",
      originalBrowserConfig.replace(before, after),
    );
    rejects(policy(root), /playwright.config.ts/);
  }
  write(root, "playwright.config.ts", originalBrowserConfig);
  const originalBrowserWorkflow = read(root, ".github/workflows/e2e.yml");
  write(
    root,
    ".github/workflows/e2e.yml",
    originalBrowserWorkflow.replace(
      "  workflow_dispatch:",
      "  push:\n  workflow_dispatch:",
    ),
  );
  rejects(policy(root), /e2e.yml.*workflow_dispatch-only/);
  write(root, ".github/workflows/e2e.yml", originalBrowserWorkflow);
  assert.deepEqual(policy(root), []);
  const factoryChecks = json(root, "scripts/validation/checks.json");
  const originalChecks = structuredClone(factoryChecks);
  factoryChecks.all = factoryChecks.all.filter(
    (name) => name !== "test:e2e:critical",
  );
  write(root, "scripts/validation/checks.json", factoryChecks);
  rejects(policy(root), /restore mandatory check test:e2e:critical/);
  factoryChecks.all = [...originalChecks.all];
  factoryChecks.all = factoryChecks.all.filter(
    (name) => name !== "test:factory",
  );
  write(root, "scripts/validation/checks.json", factoryChecks);
  rejects(policy(root), /restore mandatory check test:factory/);
  write(root, "scripts/validation/checks.json", originalChecks);
  const factoryPackage = json(root, "package.json");
  const originalPackage = structuredClone(factoryPackage);
  factoryPackage.scripts["test:factory"] =
    "node --test scripts/tests/validation.test.mjs";
  write(root, "package.json", factoryPackage);
  rejects(
    policy(root),
    /test:factory must execute the factory regression suite/,
  );
  write(root, "package.json", originalPackage);
  factoryPackage.scripts["test:factory"] =
    "node --test scripts/tests/factory.test.mjs";
  write(root, "package.json", factoryPackage);
  rejects(
    policy(root),
    /test:factory must execute the factory regression suite/,
  );
  write(root, "package.json", originalPackage);
  const pkg = json(root, "package.json");
  pkg.scripts["test:e2e:critical"] =
    "playwright test --project=chromium --workers=1 --pass-with-no-tests";
  write(root, "package.json", pkg);
  rejects(policy(root), /test:e2e:critical must execute/);
  pkg.scripts["test:e2e:critical"] =
    originalPackage.scripts["test:e2e:critical"];
  pkg.scripts.pretypecheck = "npm run hidden";
  pkg.scripts.hidden = "npm run build";
  pkg.scripts.lint = "eslint . --max-warnings 2";
  write(root, "package.json", pkg);
  rejects(policy(root), /next build/);
  rejects(policy(root), /max-warnings 0/);
  const checks = json(root, "scripts/validation/checks.json");
  checks.all = checks.all.filter((name) => name !== "test:validation");
  write(root, "scripts/validation/checks.json", checks);
  rejects(policy(root), /restore mandatory check test:validation/);
  write(
    root,
    ".github/workflows/builds.yml",
    "on:\n  push:\n  workflow_dispatch:\njobs:\n",
  );
  rejects(policy(root), /workflow_dispatch-only/);
  write(root, ".githooks/commit-msg", "#!/bin/sh\nexit 0\n");
  rejects(policy(root), /propagate failures/);
});

test("local aggregate requires E2E even with CI env and only explicit CI profile omits it", (t) => {
  const root = fixture(t);
  copy(root, "scripts/check-all.mjs");
  copy(root, "scripts/validation/warnings.mjs");
  write(root, "scripts/validation/checks.json", {
    all: ["fast", "test:e2e:critical"],
    quality: ["fast"],
  });
  write(
    root,
    "mock-npm.mjs",
    `import fs from 'node:fs'; const name = process.argv[3]; fs.appendFileSync('calls', name+'\\n'); if(name === 'test:e2e:critical') { console.error('browser assertion failed'); process.exitCode = 1; }`,
  );
  const runEnv = {
    npm_execpath: path.join(root, "mock-npm.mjs"),
    CI: "true",
  };
  write(root, "calls", "");
  const local = node(root, "scripts/check-all.mjs", [], runEnv);
  assert.equal(local.status, 1, local.stdout + local.stderr);
  assert.equal(read(root, "calls"), "fast\ntest:e2e:critical\n");
  assert.match(local.stdout, /FAIL: test:e2e:critical/);
  for (const flag of ["--ci", "--quality-only"]) {
    write(root, "calls", "");
    const result = node(root, "scripts/check-all.mjs", [flag], runEnv);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.equal(read(root, "calls"), "fast\n");
  }
  assert.equal(
    node(root, "scripts/check-all.mjs", ["--ci", "--quality-only"], runEnv)
      .status,
    1,
  );
});

test("tracked-file validator allows native source projects and rejects staged generated files", (t) => {
  assert.deepEqual(
    validatePaths([
      "src-tauri/gen/android/gradle/wrapper/gradle-wrapper.jar",
      "src-tauri/gen/apple/app.xcodeproj/project.pbxproj",
      "src-tauri/icons/icon.png",
    ]),
    [],
  );
  for (const file of [
    "node_modules/a.js",
    "out/index.html",
    "src-tauri/target/debug/app",
    "src-tauri/gen/schemas/desktop-schema.json",
    "src-tauri/gen/android/app/build/out.apk",
    "src-tauri/gen/apple/Externals/libapp.a",
    "next-env.d.ts",
    ".factory/worktrees/run/app/page.tsx",
  ])
    assert.equal(validatePaths([file]).length, 1, file);
  const root = fixture(t);
  git(root, "init", "-q", "--template=");
  write(root, "out/index.html", "generated");
  git(root, "add", "--", "out/index.html");
  rejects(tracked(root, env), /generated artifact is in the Git index/);
});

test("commit messages accept unscoped Conventional Commits and reject scope/default merge/revert subjects", () => {
  for (const subject of [
    "feat: add items",
    "fix!: change storage",
    "revert: undo settings",
    "docs: update guide\n\nLocal-Validation: v1 hash",
    "# comment\n\nci: update checks",
  ])
    assert.deepEqual(validateMessage(subject), [], subject);
  for (const subject of [
    "",
    "feat(items): add items",
    "fix: ",
    "Merge branch main",
    'Revert "feat: add items"',
    "fixup! fix: items",
  ])
    assert.equal(validateMessage(subject).length, 1, subject);
});

test("Markdown anchors support duplicate headings, Unicode, explicit IDs and exclude fences", () => {
  const result = anchors(
    '# Hello `World`\n## Hello World\n## Español\n<a id="custom"></a>\n```md\n# Fake\n```\nSetext\n------\n',
  );
  for (const id of [
    "hello-world",
    "hello-world-1",
    "español",
    "custom",
    "setext",
  ])
    assert.ok(result.has(id), id);
  assert.ok(!result.has("fake"));
});

test("resource validator catches broken anchors and missing state/product index entries", (t) => {
  const root = fixture(t);
  copy(root, ".agents/scripts");
  write(
    root,
    "README.md",
    "# Readme\n[Guide](.agents/state/guide.md#details)\n[Product](docs/guide.md)\n",
  );
  write(
    root,
    "AGENTS.md",
    "# Context\n## State Index\n| [Guide](.agents/state/guide.md) | Read for details |\n## Product Docs Index\n| [Product guide](docs/guide.md) | Read for product context |\n",
  );
  write(root, ".agents/state/guide.md", "# Guide\n## Details\n");
  write(root, "docs/guide.md", "# Product Guide\n");
  write(
    root,
    ".factory/worktrees/other-run/README.md",
    "[Unrelated run](missing.md)\n",
  );
  assert.equal(
    node(root, ".agents/scripts/check-agent-resources.mjs").status,
    0,
  );
  const index = fs.readFileSync(path.join(root, "AGENTS.md"), "utf8");
  for (const condition of ["", "TODO"]) {
    write(root, "AGENTS.md", index.replace("Read for details", condition));
    const invalid = node(root, ".agents/scripts/check-agent-resources.mjs");
    assert.equal(invalid.status, 1);
    assert.match(invalid.stderr, /concrete read condition/);
  }
  write(
    root,
    "AGENTS.md",
    index.replace(
      "| [Guide](.agents/state/guide.md) | Read for details |",
      "| [Guide](.agents/state/guide.md) | Read for details |\n| [Guide](.agents/state/guide.md) | Another trigger |",
    ),
  );
  const duplicate = node(root, ".agents/scripts/check-agent-resources.mjs");
  assert.equal(duplicate.status, 1);
  assert.match(duplicate.stderr, /duplicate entry in root State Index/);
  write(root, "AGENTS.md", index);
  write(root, ".agents/state/guide.md", "# Guide\n## Renamed\n");
  const broken = node(root, ".agents/scripts/check-agent-resources.mjs");
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /missing heading\/anchor/);
  write(root, ".agents/state/extra.md", "# Extra\n");
  assert.match(
    node(root, ".agents/scripts/check-agent-resources.mjs").stderr,
    /missing entry in root State Index/,
  );
  write(root, "docs/extra.md", "# Extra product knowledge\n");
  assert.match(
    node(root, ".agents/scripts/check-agent-resources.mjs").stderr,
    /missing entry in root Product Docs Index/,
  );
});

test("reference integrity detects modified stored source even if metadata stays intact", () => {
  const body = "# Reference\nOriginal source.\n";
  const entry = {
    sha256: "original",
    storedSha256: createHash("sha256").update(body).digest("hex"),
  };
  const page = `<!-- Source -->\n<!-- SHA-256 of original: original -->\n\n${body}`;
  assert.deepEqual(checkLibrarySnapshot(page, entry), []);
  assert.ok(
    checkLibrarySnapshot(
      page.replace("Original source.", "Modified source."),
      entry,
    ).includes("stored body hash mismatch"),
  );
});

test("aggregate runner fails exit-zero diagnostics on both streams and continues every selected check", (t) => {
  const root = fixture(t);
  copy(root, "scripts/check-all.mjs");
  copy(root, "scripts/validation/warnings.mjs");
  write(root, "scripts/validation/checks.json", {
    all: ["first", "second"],
    quality: ["first"],
  });
  write(
    root,
    "mock-npm.mjs",
    `import fs from 'node:fs'; fs.appendFileSync('calls', process.argv[3]+'\\n'); if(process.argv[3]==='first'){const stream=process.env.STREAM==='stdout'?process.stdout:process.stderr;const text=process.env.TEXT;stream.write(text.slice(0,3));setImmediate(()=>{stream.write(text.slice(3));process.exitCode=Number(process.env.EXIT);});}`,
  );
  const cases = [
    ...warningCases.map((text) => [text, 0, 1]),
    ...cleanCases.map((text) => [text, 0, 0]),
    ["failure\n", 2, 1],
  ];
  for (const [text, exit, expected] of cases) {
    for (const stream of ["stdout", "stderr"]) {
      write(root, "calls", "");
      const result = node(root, "scripts/check-all.mjs", [], {
        npm_execpath: path.join(root, "mock-npm.mjs"),
        TEXT: text,
        EXIT: String(exit),
        STREAM: stream,
      });
      assert.equal(result.status, expected, result.stdout + result.stderr);
      assert.equal(
        fs.readFileSync(path.join(root, "calls"), "utf8"),
        "first\nsecond\n",
      );
    }
  }
  assert.equal(node(root, "scripts/check-all.mjs", ["--unknown"]).status, 1);
});

function hookFixture(t) {
  const root = fixture(t);
  git(root, "init", "-q", "--template=");
  git(root, "config", "user.name", "Validation Fixture");
  git(root, "config", "user.email", "validation-fixture@example.invalid");
  for (const file of [
    "scripts/pre-commit.mjs",
    "scripts/prepare-commit-msg.mjs",
    "scripts/check-all.mjs",
    "scripts/validate-batch.mjs",
    "scripts/validation/batch.mjs",
    "scripts/validation/warnings.mjs",
    "scripts/install-hooks.mjs",
    "scripts/check-commit-message.mjs",
    "scripts/validation/common.mjs",
    ".githooks",
  ])
    copy(root, file);
  write(root, "scripts/validation/checks.json", {
    all: ["fixture"],
    quality: ["fixture"],
  });
  write(root, "package.json", {
    scripts: {
      "check:all": "node scripts/check-all.mjs",
      fixture: "node fixture-check.mjs",
    },
  });
  write(
    root,
    "fixture-check.mjs",
    `import fs from 'node:fs';import {execFileSync} from 'node:child_process';const mode=process.env.MODE;if(mode==='warn')console.warn('warning: fixture diagnostic');if(mode==='error')process.exitCode=2;if(mode==='index'||mode==='working'){fs.writeFileSync('watched.txt','changed');if(mode==='index')execFileSync('git',['add','--','watched.txt']);}if(mode==='untracked')fs.writeFileSync('unexpected.txt','new');`,
  );
  write(root, "watched.txt", "original");
  assert.equal(node(root, "scripts/install-hooks.mjs").status, 0);
  git(root, "add", "--", ".");
  return root;
}

test("real pre-commit hook blocks warnings, errors, dirty work and index mutation without receipts", (t) => {
  for (const mode of [
    "warn",
    "error",
    "index",
    "working",
    "untracked",
    "missing-tool",
  ]) {
    const root = hookFixture(t);
    if (mode === "missing-tool") {
      const pkg = json(root, "package.json");
      pkg.scripts.fixture = "node missing-tool.mjs";
      write(root, "package.json", pkg);
      git(root, "add", "--", "package.json");
    }
    const result = hook(root, "pre-commit", [], { MODE: mode });
    assert.notEqual(result.status, 0, mode + result.stdout + result.stderr);
    assert.ok(
      !fs.existsSync(
        path.join(
          root,
          git(root, "rev-parse", "--git-path", "local-validation"),
        ),
      ),
      mode,
    );
  }
  const root = hookFixture(t);
  write(root, "watched.txt", "unstaged");
  assert.match(hook(root, "pre-commit").stderr, /Commit blocked/);
});

test("real receipt hooks bind success to the staged tree, consume once and drop obsolete receipts", (t) => {
  const root = hookFixture(t);
  const run = () => {
    const result = hook(root, "pre-commit", [], { MODE: "ok" });
    assert.equal(result.status, 0, result.stdout + result.stderr);
  };
  const message = ".git/COMMIT_EDITMSG";
  run();
  const tree = git(root, "write-tree");
  write(root, message, "feat: fixture\n");
  assert.equal(hook(root, "prepare-commit-msg", [message]).status, 0);
  assert.match(
    fs.readFileSync(path.join(root, message), "utf8"),
    new RegExp(`Local-Validation: v1 ${tree}`),
  );
  assert.equal(hook(root, "commit-msg", [message]).status, 0);
  assert.equal(hook(root, "prepare-commit-msg", [message]).status, 0);
  assert.doesNotMatch(
    fs.readFileSync(path.join(root, message), "utf8"),
    /Local-Validation/,
  );
  run();
  write(root, "watched.txt", "new staged tree");
  git(root, "add", "--", "watched.txt");
  assert.equal(hook(root, "prepare-commit-msg", [message]).status, 0);
  assert.doesNotMatch(
    fs.readFileSync(path.join(root, message), "utf8"),
    /Local-Validation/,
  );
  write(root, message, "feat(scope): forbidden\n");
  assert.equal(hook(root, "commit-msg", [message]).status, 1);
  assert.equal(git(root, "config", "--get", "core.hooksPath"), ".githooks");
});

test("batch validation covers multiple commits with one gate run", (t) => {
  const root = hookFixture(t);
  assert.equal(commit(root, "feat: base", { MODE: "ok" }).status, 0);
  write(root, "a.txt", "a\n");
  write(root, "b.txt", "b\n");
  git(root, "add", "-A");
  const validation = node(root, "scripts/validate-batch.mjs", [], {
    MODE: "ok",
  });
  assert.equal(validation.status, 0, validation.stdout + validation.stderr);
  const receiptFile = path.resolve(
    root,
    git(root, "rev-parse", "--git-path", "local-validation-batch"),
  );
  const finalTree = JSON.parse(fs.readFileSync(receiptFile, "utf8")).tree;
  const status = node(root, "scripts/validate-batch.mjs", ["--status"], {
    MODE: "error",
  });
  assert.match(status.stdout, /Status: match/);
  git(root, "reset");
  git(root, "add", "--", "a.txt");
  const first = commit(root, "feat: add a", { MODE: "error" });
  assert.equal(first.status, 0, first.stdout + first.stderr);
  assert.doesNotMatch(
    git(root, "show", "-s", "--format=%B", "HEAD"),
    /Local-Validation/,
  );
  git(root, "add", "--", "b.txt");
  const second = commit(root, "feat: add b", { MODE: "error" });
  assert.equal(second.status, 0, second.stdout + second.stderr);
  assert.equal(git(root, "rev-parse", "HEAD^{tree}"), finalTree);
  assert.match(
    git(root, "show", "-s", "--format=%B", "HEAD"),
    new RegExp(`Local-Validation: v1 ${finalTree}`),
  );
  assert.equal(fs.existsSync(receiptFile), false);
  assert.equal(git(root, "status", "--porcelain"), "");
});

test("batch validation blocks drift and invalid receipts", (t) => {
  const root = hookFixture(t);
  assert.equal(commit(root, "feat: base", { MODE: "ok" }).status, 0);
  write(root, "a.txt", "a\n");
  write(root, "b.txt", "b\n");
  git(root, "add", "-A");
  assert.equal(
    node(root, "scripts/validate-batch.mjs", [], { MODE: "ok" }).status,
    0,
  );
  const receiptFile = path.resolve(
    root,
    git(root, "rev-parse", "--git-path", "local-validation-batch"),
  );
  git(root, "reset");
  write(root, "a.txt", "changed after validation\n");
  git(root, "add", "--", "a.txt");
  const drift = commit(root, "feat: drift", { MODE: "error" });
  assert.notEqual(drift.status, 0);
  assert.match(drift.stderr, /working tree|batch-validated/i);
  assert.equal(
    node(root, "scripts/validate-batch.mjs", ["--cancel"]).status,
    0,
  );
  assert.equal(fs.existsSync(receiptFile), false);
  fs.writeFileSync(receiptFile, "not a receipt\n");
  const invalid = commit(root, "feat: invalid", { MODE: "error" });
  assert.notEqual(invalid.status, 0);
  assert.match(invalid.stderr, /Batch validation receipt is invalid/i);
});
