import { exists, json, read } from "./common.mjs";
import { validateBrowserPolicy } from "./browser-policy.mjs";

export function validate(root) {
  const errors = validateBrowserPolicy(root);
  const scripts = json(root, "package.json").scripts;
  const profiles = json(root, "scripts/validation/checks.json");
  const fail = (file, message) => errors.push(`${file}: ${message}`);
  const required = [
    "check:agents",
    "check:commands",
    "check:i18n",
    "check:architecture",
    "check:tauri-config",
    "check:validation-policy",
    "check:tracked-files",
    "test:validation",
    "test:factory",
    "test:models",
    "test:template",
    "test:council",
    "test:unit",
    "format:check",
    "lint",
    "typecheck",
    "format:rust:check",
    "lint:rust",
    "test:e2e:critical",
  ];
  for (const name of required)
    if (!profiles.all.includes(name))
      fail("scripts/validation/checks.json", `restore mandatory check ${name}`);
  for (const name of [
    "lint",
    "format:check",
    "format:rust:check",
    "lint:rust",
  ]) {
    if (!profiles.quality.includes(name))
      fail("scripts/validation/checks.json", `restore quality check ${name}`);
  }
  for (const name of [
    "commands",
    "i18n",
    "architecture",
    "tauri-config",
    "validation-policy",
    "tracked-files",
  ]) {
    if (scripts[`check:${name}`] !== `node scripts/check-project.mjs ${name}`)
      fail("package.json", `check:${name} must invoke its matching validator`);
  }
  if (
    scripts["test:validation"] !==
    "node --test scripts/tests/validation.test.mjs"
  )
    fail(
      "package.json",
      "test:validation must execute the validation regression suite",
    );
  if (
    scripts["test:models"] !==
    "node --test scripts/tests/model-evaluation.test.mjs"
  )
    fail(
      "package.json",
      "test:models must execute model evaluation regressions",
    );
  const factoryCommand =
    "node --test scripts/tests/factory.test.mjs scripts/tests/factory-context.test.mjs";
  if (scripts["test:factory"] !== factoryCommand)
    fail(
      "package.json",
      "test:factory must execute the factory regression suite",
    );
  const templateCommand = "node --test scripts/tests/template-sync.test.mjs";
  if (scripts["test:template"] !== templateCommand)
    fail(
      "package.json",
      "test:template must execute the template sync regression suite",
    );
  const councilCommand = "node --test scripts/tests/council.test.mjs";
  if (scripts["test:council"] !== councilCommand)
    fail(
      "package.json",
      "test:council must execute the council consensus regression suite",
    );
  const criticalE2ECommand = "playwright test --project=chromium --workers=1";
  if (scripts["test:e2e:critical"] !== criticalE2ECommand)
    fail(
      "package.json",
      "test:e2e:critical must execute the complete critical Chromium suite without skip/filter overrides",
    );
  // The E2E webServer is the only permitted build inside the local gate.
  for (const [name, command] of [
    ["build", "next build"],
    ["web:build", "npm run build --"],
    ["web:preview", "node scripts/web-preview.mjs"],
  ]) {
    if (scripts[name] !== command)
      fail("package.json", `${name} must retain the declared E2E prerequisite`);
    for (const lifecycle of [`pre${name}`, `post${name}`])
      if (scripts[lifecycle])
        fail(
          "package.json",
          `${lifecycle} is not an approved E2E prerequisite`,
        );
  }
  if (
    scripts["check:all"] !== "node scripts/check-all.mjs" ||
    scripts["check:ci"] !== "node scripts/check-all.mjs --ci" ||
    scripts["check:quality"] !== "node scripts/check-all.mjs --quality-only" ||
    scripts["validate:batch"] !== "node scripts/validate-batch.mjs"
  )
    fail(
      "package.json",
      "aggregate and batch validation commands must use the shared zero-warning runner",
    );
  for (const name of ["lint", "lint:fix"])
    if (!/--max-warnings(?:=| )0(?:\s|$)/.test(scripts[name]))
      fail("package.json", `${name} must set --max-warnings 0`);
  if (
    !/--all-targets\b/.test(scripts["lint:rust"]) ||
    !/--locked\b/.test(scripts["lint:rust"]) ||
    !/-- -D warnings$/.test(scripts["lint:rust"])
  )
    fail(
      "package.json",
      "lint:rust must use --locked --all-targets -- -D warnings",
    );
  const allowed =
    /^(?:eslint \. --max-warnings 0|prettier \. --check|next typegen|node node_modules\/@typescript\/native\/bin\/tsc --noEmit|cargo fmt --manifest-path src-tauri\/Cargo.toml --all -- --check|cargo clippy --manifest-path src-tauri\/Cargo.toml --locked --all-targets -- -D warnings|node --test scripts\/tests\/(?:validation|factory|council)\.test\.mjs|node (?:\.agents\/scripts\/check-[\w-]+\.mjs|\.agents\/skills\/use-mantine\/scripts\/check-references\.mjs|scripts\/check-project\.mjs [\w-]+))$/;
  const visiting = new Set();
  const visited = new Set();
  function visit(name) {
    if (visiting.has(name)) {
      fail("package.json", `validation script cycle at ${name}`);
      return;
    }
    if (visited.has(name)) return;
    if (!scripts[name]) {
      fail("package.json", `restore referenced validator ${name}`);
      return;
    }
    visiting.add(name);
    for (const lifecycle of [`pre${name}`, `post${name}`])
      if (scripts[lifecycle]) visit(lifecycle);
    for (const command of scripts[name].split(/\s*&&\s*/)) {
      const alias = command.match(/^npm run ([\w:-]+)$/)?.[1];
      if (alias) visit(alias);
      else if (
        !allowed.test(command) &&
        !(name === "test:factory" && command === factoryCommand) &&
        !(name === "test:template" && command === templateCommand) &&
        !(name === "test:e2e:critical" && command === criticalE2ECommand) &&
        !(name === "test:unit" && command === "vitest run") &&
        !(
          name === "test:models" &&
          command === "node --test scripts/tests/model-evaluation.test.mjs"
        )
      )
        fail(
          "package.json",
          `${name} invokes unapproved gate command ${JSON.stringify(command)}; only critical E2E may build its static export; keep other builds/fixes/network work outside validation`,
        );
      else {
        const file = command.match(/^node (?:--test )?([^ ]+)/)?.[1];
        if (file && !exists(root, file))
          fail("package.json", `${name} points to missing ${file}`);
      }
    }
    visiting.delete(name);
    visited.add(name);
  }
  for (const profile of ["all", "quality"]) {
    if (new Set(profiles[profile]).size !== profiles[profile].length)
      fail("scripts/validation/checks.json", `${profile} has duplicate checks`);
    for (const name of profiles[profile]) visit(name);
  }
  for (const lifecycle of [
    "precheck:all",
    "postcheck:all",
    "precheck:ci",
    "postcheck:ci",
    "precheck:quality",
    "postcheck:quality",
  ])
    if (scripts[lifecycle]) visit(lifecycle);
  for (const name of [
    "check:agent-resources",
    "check:skills",
    "check:adrs",
    "check:mantine-references",
  ]) {
    if (!visited.has(name))
      fail("package.json", `check:agents must include ${name}`);
  }
  for (const [hook, script] of [
    ["pre-commit", "pre-commit"],
    ["prepare-commit-msg", "prepare-commit-msg"],
    ["commit-msg", "check-commit-message"],
  ]) {
    const file = `.githooks/${hook}`;
    const text = read(root, file);
    if (
      !/^set -eu$/m.test(text) ||
      !text.includes(`node scripts/${script}.mjs`) ||
      /\|\|\s*true|exit 0/.test(text)
    )
      fail(
        file,
        "invoke the matching script and propagate failures with set -eu",
      );
  }
  const hook = read(root, "scripts/pre-commit.mjs");
  if (
    !hook.includes('spawnSync("npm run check:all"') ||
    !hook.includes("result.status !== 0")
  )
    fail("scripts/pre-commit.mjs", "run check:all and block on failure");
  const batch = read(root, "scripts/validation/batch.mjs");
  if (
    !batch.includes('spawnSync("npm run check:all"') ||
    !batch.includes("result.status ?? 1")
  )
    fail(
      "scripts/validation/batch.mjs",
      "batch validation must run check:all and propagate failure",
    );
  const ci = read(root, ".github/workflows/ci.yml");
  if (
    !/^\s*run: npm run check:ci\s*$/m.test(ci) ||
    /continue-on-error:\s*true/.test(ci)
  )
    fail(
      ".github/workflows/ci.yml",
      "validation CI must run check:ci and propagate failures",
    );
  if (/\b(?:next|tauri|cargo) build\b|npm run [\w:-]*build[\w:-]*\b/.test(ci))
    fail(
      ".github/workflows/ci.yml",
      "move application builds to the manual build workflow",
    );
  for (const file of [
    ".github/workflows/builds.yml",
    ".github/workflows/e2e.yml",
  ]) {
    const buildTriggers =
      read(root, file)
        .split(/^on:\s*$/m)[1]
        ?.split(/^\S/m)[0] ?? "";
    if (
      !/^  workflow_dispatch:/m.test(buildTriggers) ||
      /^  (?!workflow_dispatch:)[\w]+:/m.test(buildTriggers)
    )
      fail(
        file,
        "testing builds and browser matrix must be workflow_dispatch-only",
      );
  }
  return errors;
}
