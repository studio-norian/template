import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  loadManifest,
  parseArgs,
  validateManifest,
} from "../template-sync.mjs";

const projectRoot = fileURLToPath(new URL("../../", import.meta.url));
const script = path.join(projectRoot, "scripts/template-sync.mjs");
const env = Object.fromEntries(
  Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")),
);

function fixture(t) {
  const directory = path.join(
    projectRoot,
    "node_modules/.cache/template-sync-fixtures",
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
    typeof value === "string" ? value : `${JSON.stringify(value, null, 2)}\n`,
  );
}

function read(root, file) {
  return fs.readFileSync(path.join(root, file), "utf8");
}

function git(root, ...args) {
  return execFileSync("git", args, {
    cwd: root,
    env,
    encoding: "utf8",
  }).trim();
}

function init(root) {
  fs.mkdirSync(root, { recursive: true });
  git(root, "init", "-q", "-b", "main", "--template=");
  git(root, "config", "user.email", "template-test@example.com");
  git(root, "config", "user.name", "Template Test");
}

function commit(root, message) {
  git(root, "add", "--", ".");
  git(root, "commit", "-q", "-m", message);
}

const manifest = {
  schemaVersion: 1,
  template: "template",
  sync: ["scripts", "shared", "package.json", "template-sync.json"],
  regenerate: ["package-lock.json"],
  local: ["app", "docs", "package-lock.json"],
};

const baselineFiles = {
  "template-sync.json": manifest,
  "scripts/template-sync.mjs": fs.readFileSync(script, "utf8"),
  "shared/tool.txt": "v1\n",
  "package.json": {
    name: "app",
    dependencies: {},
    scripts: {},
    devDependencies: {},
  },
  "package-lock.json": "lock-v1\n",
  "app/local.txt": "template\n",
  "docs/local.md": "template docs\n",
};

function createTemplate(t) {
  const root = fixture(t);
  init(root);
  for (const [file, value] of Object.entries(baselineFiles))
    write(root, file, value);
  commit(root, "baseline");
  git(root, "tag", "v0.1.0-template");

  write(root, "shared/tool.txt", "v2\n");
  write(root, "shared/new.txt", "added\n");
  write(root, "package.json", {
    name: "app",
    dependencies: { template: "2.0.0" },
    scripts: {},
    devDependencies: {},
  });
  write(root, "package-lock.json", "lock-v2\n");
  write(root, "app/local.txt", "template-v2\n");
  write(root, "docs/local.md", "template docs v2\n");
  write(root, "template-sync.json", {
    ...manifest,
    sync: [...manifest.sync, "tooling"],
  });
  write(root, "tooling/new.txt", "new shared tooling\n");
  commit(root, "next template");
  git(root, "tag", "v0.2.0-template");
  return root;
}

function createProject(t, templateRoot) {
  const root = fixture(t);
  init(root);
  for (const [file, value] of Object.entries(baselineFiles))
    write(root, file, value);
  commit(root, "baseline");

  write(root, "package.json", {
    name: "app",
    dependencies: {},
    scripts: {},
    devDependencies: { downstream: "1.0.0" },
  });
  write(root, "package-lock.json", "lock-downstream\n");
  write(root, "app/local.txt", "downstream\n");
  commit(root, "product work");
  return { root, templateRoot };
}

function run(root, args) {
  return spawnSync(process.execPath, [script, ...args], {
    cwd: root,
    env,
    encoding: "utf8",
    timeout: 30_000,
  });
}

test("manifest validation rejects unsafe, duplicate and overlapping paths", () => {
  assert.deepEqual(
    validateManifest({
      schemaVersion: 1,
      template: "template",
      sync: ["shared"],
      local: ["app"],
    }),
    [],
  );
  assert.match(
    validateManifest({
      schemaVersion: 1,
      template: "template",
      sync: ["../outside"],
    }).join("\n"),
    /unsafe sync path/,
  );
  assert.match(
    validateManifest({
      schemaVersion: 1,
      template: "template",
      sync: ["shared", "shared"],
    }).join("\n"),
    /duplicate sync path/,
  );
  assert.match(
    validateManifest({
      schemaVersion: 1,
      template: "template",
      sync: ["shared"],
      local: ["shared/local"],
    }).join("\n"),
    /overlaps sync path/,
  );
  assert.match(
    validateManifest({
      schemaVersion: 1,
      template: "template",
      sync: ["src"],
      regenerate: ["src/Cargo.lock"],
    }).join("\n"),
    /regenerate path .* inside sync path/,
  );
});

test("repository manifest is valid and lists existing sync paths", () => {
  const manifest = loadManifest(projectRoot);
  assert.deepEqual(validateManifest(manifest), []);
  for (const file of manifest.sync) {
    assert.ok(
      fs.existsSync(path.join(projectRoot, file)),
      `${file} is listed in template-sync.json but does not exist`,
    );
  }
});

test("arguments require values and support inline options", () => {
  const options = parseArgs([
    "--from=v0.1.0-template",
    "--to",
    "v0.2.0-template",
    "--apply",
  ]);
  assert.equal(options.from, "v0.1.0-template");
  assert.equal(options.to, "v0.2.0-template");
  assert.equal(options.apply, true);
  assert.throws(() => parseArgs(["--from"]), /requires a value/);
  assert.throws(() => parseArgs(["--unknown"]), /unknown option/);
});

test("preview selects the latest tag and leaves the worktree unchanged", (t) => {
  const templateRoot = createTemplate(t);
  const { root } = createProject(t, templateRoot);
  const result = run(root, [
    "--from",
    "v0.1.0-template",
    "--template",
    templateRoot,
  ]);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /To:\s+v0\.2\.0-template/);
  assert.match(result.stdout, /shared\/tool\.txt/);
  assert.match(result.stdout, /Preview only/);
  assert.equal(git(root, "status", "--porcelain"), "");
  assert.equal(fs.existsSync(path.join(root, ".template-sync.json")), false);

  const invalid = run(root, [
    "--from",
    "v0.1.0-template",
    "--to",
    "main",
    "--template",
    templateRoot,
  ]);
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /release tag/);
});

test("apply updates sync paths, preserves local paths and records the baseline", (t) => {
  const templateRoot = createTemplate(t);
  const { root } = createProject(t, templateRoot);
  const result = run(root, [
    "--from",
    "v0.1.0-template",
    "--to",
    "v0.2.0-template",
    "--apply",
    "--template",
    templateRoot,
  ]);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(read(root, "shared/tool.txt"), "v2\n");
  assert.equal(read(root, "shared/new.txt"), "added\n");
  assert.equal(read(root, "tooling/new.txt"), "new shared tooling\n");
  assert.equal(read(root, "app/local.txt"), "downstream\n");
  assert.equal(read(root, "package-lock.json"), "lock-downstream\n");
  assert.deepEqual(JSON.parse(read(root, "package.json")), {
    name: "app",
    dependencies: { template: "2.0.0" },
    scripts: {},
    devDependencies: { downstream: "1.0.0" },
  });
  assert.deepEqual(JSON.parse(read(root, ".template-sync.json")), {
    template: templateRoot,
    version: "v0.2.0-template",
  });
  const staged = git(root, "diff", "--cached", "--name-only").split("\n");
  for (const file of [
    "shared/tool.txt",
    "shared/new.txt",
    "tooling/new.txt",
    "package.json",
    ".template-sync.json",
  ]) {
    assert.ok(staged.includes(file), `${file} was not staged`);
  }
  assert.ok(!staged.includes("package-lock.json"));
  assert.ok(!staged.includes("app/local.txt"));

  const rerun = run(root, ["--from", "v0.2.0-template"]);
  assert.equal(rerun.status, 0, rerun.stdout + rerun.stderr);
  assert.match(rerun.stdout, /No changes to sync/);
});

test("list and set-baseline resolve template tags without applying", (t) => {
  const templateRoot = createTemplate(t);
  const { root } = createProject(t, templateRoot);
  const list = run(root, ["--list", "--template", templateRoot]);
  assert.equal(list.status, 0, list.stdout + list.stderr);
  assert.match(list.stdout, /v0\.1\.0-template/);
  assert.match(list.stdout, /v0\.2\.0-template/);

  const baseline = run(root, [
    "--set-baseline",
    "v0.2.0-template",
    "--template",
    templateRoot,
  ]);
  assert.equal(baseline.status, 0, baseline.stdout + baseline.stderr);
  assert.deepEqual(JSON.parse(read(root, ".template-sync.json")), {
    template: templateRoot,
    version: "v0.2.0-template",
  });
});

test("conflicts are reported and do not advance the baseline", (t) => {
  const templateRoot = createTemplate(t);
  const { root } = createProject(t, templateRoot);
  write(root, "shared/tool.txt", "downstream\n");
  commit(root, "conflicting product change");
  const result = run(root, [
    "--from",
    "v0.1.0-template",
    "--to",
    "v0.2.0-template",
    "--apply",
    "--template",
    templateRoot,
  ]);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Patch did not apply cleanly/);
  assert.match(
    git(root, "diff", "--name-only", "--diff-filter=U"),
    /shared\/tool\.txt/,
  );
  assert.equal(fs.existsSync(path.join(root, ".template-sync.json")), false);
});
