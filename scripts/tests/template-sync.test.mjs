import { newlyVisible, repository } from "../template/git.mjs";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { merge } from "../template/merge.mjs";
import { select } from "../template/groups.mjs";
import { planRange } from "../template/planner.mjs";
import { simulate, workspace } from "../template/transaction.mjs";
import { classify } from "../template/state.mjs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  loadManifest,
  run as sync,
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
  t.after(() => {
    if (fs.existsSync(path.join(root, ".git/template-update/owned")))
      run(root, ["abort"]);
    fs.rmSync(root, { recursive: true, force: true });
  });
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
  let stdout = "",
    stderr = "";
  const status = sync(args, {
    cwd: root,
    log: (v) => (stdout += v + "\n"),
    logError: (v) => (stderr += v + "\n"),
    verifyMigration: () => {},
  });
  return { status, stdout, stderr };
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
  const state = JSON.parse(read(root, ".template-sync.json"));
  assert.equal(state.template, templateRoot);
  assert.equal(state.version, "v0.2.0-template");
  assert.ok(state.lastUpdate);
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

  commit(root, "verified update");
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
  const state = JSON.parse(read(root, ".template-sync.json"));
  assert.equal(state.template, templateRoot);
  assert.equal(state.version, "v0.2.0-template");
  assert.ok(state.lastUpdate);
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
  assert.deepEqual(
    JSON.parse(run(root, ["status"]).stdout).changes.unresolved,
    ["shared/tool.txt"],
  );
  assert.match(
    git(
      path.join(root, ".git/template-update/candidate"),
      "diff",
      "--name-only",
      "--diff-filter=U",
    ),
    /shared\/tool\.txt/,
  );
  assert.equal(fs.existsSync(path.join(root, ".template-sync.json")), false);
});

test("even an empty update refuses a dirty project", (t) => {
  const { root } = createProject(t, createTemplate(t));
  write(root, "unfinished.txt", "local");
  const result = run(root, [
    "--from",
    "v0.1.0-template",
    "--to",
    "v0.1.0-template",
    "--no-fetch",
    "--apply",
  ]);
  assert.match(result.stderr, /not clean/);
  assert.ok(!fs.existsSync(path.join(root, ".template-sync.json")));
});

test("a failed migration check keeps the previous baseline", (t) => {
  const template = createTemplate(t);
  const { root } = createProject(t, template);
  const result = sync(
    [
      "--template",
      template,
      "--from",
      "v0.1.0-template",
      "--to",
      "v0.2.0-template",
      "--apply",
    ],
    {
      cwd: root,
      log: () => {},
      logError: () => {},
      verifyMigration(dir) {
        write(dir, "package-lock.json", "regenerated\n");
        throw Error("migration failed");
      },
    },
  );
  assert.equal(result, 1);
  assert.equal(read(root, "shared/tool.txt"), "v1\n");
  assert.ok(!fs.existsSync(path.join(root, ".template-sync.json")));
  assert.equal(run(root, ["continue"]).status, 0);
  assert.equal(read(root, "package-lock.json"), "regenerated\n");
});

const range = (template) => [
  "--template",
  template,
  "--from",
  "v0.1.0-template",
  "--to",
  "v0.2.0-template",
];
test("bind plans to the product and protect local overrides", (t) => {
  const template = createTemplate(t),
    { root } = createProject(t, template);
  const args = range(template);
  const { id } = JSON.parse(run(root, ["plan", "--json", ...args]).stdout);
  write(root, ".template/overrides.json", { protect: ["shared/tool.txt"] });
  commit(root, "protect customization");
  assert.match(
    run(root, ["apply", ...args, "--plan-id", id]).stderr,
    /Stale plan/,
  );
  assert.equal(run(root, ["apply", ...args]).status, 0);
  assert.equal(read(root, "shared/tool.txt"), "v1\n");
  assert.equal(read(root, "shared/new.txt"), "added\n");
});
test("manual review stays isolated until accepted, abort discards only candidate", (t) => {
  const template = createTemplate(t),
    { root } = createProject(t, template);
  write(root, ".template/overrides.json", { manual: ["shared/tool.txt"] });
  commit(root, "manual review");
  const args = ["apply", ...range(template)];
  assert.equal(run(root, args).status, 1);
  assert.equal(
    read(root, ".git/template-update/incoming/shared/tool.txt"),
    "v2\n",
  );
  assert.equal(run(root, ["continue"]).status, 1);
  assert.equal(run(root, ["abort"]).status, 0);
  assert.equal(git(root, "status", "--porcelain"), "");
  assert.equal(run(root, args).status, 1);
  const dir = path.join(root, ".git/template-update/candidate");
  write(dir, "shared/tool.txt", "integrated\n");
  git(dir, "add", "shared/tool.txt");
  const result = run(root, ["continue", "--accept-reviewed"]);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(read(root, "shared/tool.txt"), "integrated\n");
});
test("partial sync pins groups separately and completes the remaining groups", (t) => {
  const template = createTemplate(t),
    { root } = createProject(t, template);
  const result = run(root, ["apply", ...range(template), "--only", "core"]);
  assert.equal(result.status, 0, result.stderr);
  const state = JSON.parse(read(root, ".template-sync.json"));
  assert.equal(state.version, "v0.1.0-template");
  assert.equal(state.groups.core.version, "v0.2.0-template");
  assert.equal(state.groups.tooling.version, state.version);
  commit(root, "partial");
  const next = run(root, ["apply"]);
  assert.equal(next.status, 0, next.stderr);
  assert.equal(
    JSON.parse(read(root, ".template-sync.json")).version,
    "v0.2.0-template",
  );
});
test("rollback restores touched paths and refuses subsequent edits", (t) => {
  const template = createTemplate(t),
    { root } = createProject(t, template);
  const previous = git(root, "rev-parse", "HEAD");
  assert.equal(run(root, ["apply", ...range(template)]).status, 0);
  commit(root, "applied");
  assert.equal(JSON.parse(run(root, ["history"]).stdout).length, 1);
  write(root, "shared/tool.txt", "changed later");
  commit(root, "changed");
  assert.match(run(root, ["rollback"]).stderr, /Changed since update/);
  write(root, "shared/tool.txt", "v2\n");
  commit(root, "restored");
  const result = run(root, ["rollback"]);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(git(root, "diff", "--name-only", previous), "");
});
test("moved tags and missing verification are rejected", (t) => {
  const template = createTemplate(t),
    { root } = createProject(t, template);
  const args = range(template);
  assert.equal(run(root, args).status, 0);
  const errors = [];
  assert.equal(
    sync(["apply", ...args], {
      cwd: root,
      log: () => {},
      logError: (m) => errors.push(m),
    }),
    1,
  );
  assert.match(errors.join(" "), /mandatory check:all/);
  assert.equal(run(root, ["abort"]).status, 0);
  git(template, "tag", "-f", "v0.2.0-template", "HEAD~1");
  assert.match(run(root, args).stderr, /Moved template tag/);
});

test("conflict matrix preserves deletion and distinguishes additions and retirements", () => {
  assert.equal(classify("old", undefined, "updated"), "deleted-locally");
  assert.equal(classify(undefined, "local", "release"), "collision");
  assert.equal(classify("old", "new", undefined), "modified-retirement");
  assert.equal(classify("old", "old", undefined), "remove");
  assert.equal(classify("old", "new", "new"), "identical");
  assert.throws(
    () => select({ only: "testing", exclude: "tooling" }),
    /required group/,
  );
  assert.ok(select({ only: "agents" }).includes("quality"));
});
test("Cargo merges respect section boundaries, comments and product metadata", () => {
  const base = '[package]\nname = "app"\n[dependencies]\nshared = "1"\n';
  const local =
    '# See [dependencies] below\n[package]\nname = "custom"\n[dependencies]\nshared = "1"\n';
  const next = base.replace('shared = "1"', 'new_dep = "1"\nshared = "2"');
  assert.equal(
    merge("src-tauri/Cargo.toml", base, local, next),
    local.replace('shared = "1"', 'new_dep = "1"\nshared = "2"'),
  );
  assert.throws(
    () => merge("src-tauri/Cargo.toml", base, local + "[dependencies]\n", next),
    /duplicate Cargo/,
  );
  assert.equal(
    merge("Cargo.toml", "flag = 1\n", "# custom\nflag = 1\n", "flag = 2\n"),
    "# custom\nflag = 2\n",
  );
});

test("package merges keep identity and flag conflicting or inconsistent versions", () => {
  const pkg = (name, dependencies) => JSON.stringify({ name, dependencies });
  const a = pkg("starter", { react: "2.0.0", "react-dom": "2.0.0" });
  const b = pkg("product", {
    react: "2.0.0",
    "react-dom": "2.0.0",
    local: "1",
  });
  const combine = (c) => merge("package.json", a, b, pkg("renamed", c));
  assert.throws(() => combine({ react: "1.0.0" }), /downgrade/);
  assert.throws(
    () => combine({ react: "3.0.0", "react-dom": "2.0.0" }),
    /related/,
  );
  assert.throws(() => combine({ local: "2" }), /Both sides/);
  assert.equal(
    JSON.parse(combine({ react: "3.0.0", "react-dom": "3.0.0" })).name,
    "product",
  );
});
test("index merges preserve product rows and reject two edits to a shared row", () => {
  const doc = (rows) => "# Guide\n\n## Index\n\n" + rows + "\n";
  const a = "| Shared | one |",
    b = "| Shared | two |",
    extra = "| Product | local |";
  assert.equal(
    merge("AGENTS.md", doc(a), doc(a + "\n" + extra), doc(b)),
    doc(b + "\n" + extra),
  );
  assert.throws(
    () => merge("AGENTS.md", doc(a), doc("| Shared | custom |"), doc(b)),
    /Conflicting index entry ## Index Shared/,
  );
});

test("explicit untagged commits require reviewed plans and stay pinned", (t) => {
  const template = createTemplate(t),
    { root } = createProject(t, template);
  write(template, "shared/tool.txt", "unreleased\n");
  commit(template, "next");
  const sha = git(template, "rev-parse", "HEAD");
  const args = [...range(template).slice(0, -1), sha];
  const preview = run(root, ["plan", ...args, "--json"]);
  assert.equal(preview.status, 0, preview.stderr);
  const { id, to } = JSON.parse(preview.stdout);
  assert.deepEqual(to, { version: sha, commit: sha });
  assert.match(run(root, ["apply", ...args]).stderr, /--plan-id/);
  assert.match(
    run(root, ["apply", ...args, "--plan-id", "wrong"]).stderr,
    /Stale plan/,
  );
  assert.match(run(root, ["plan", ...args, "--signed"]).stderr, /release tag/);
  assert.match(
    run(root, ["plan", ...args.slice(0, -1), sha.slice(0, 8)]).stderr,
    /release tag/,
  );
  assert.match(
    run(root, ["adopt", "--template", template, "--to", sha]).stderr,
    /release tag/,
  );
  const applied = run(root, ["apply", ...args, "--plan-id", id]);
  assert.equal(applied.status, 0, applied.stderr);
  assert.equal(read(root, "shared/tool.txt"), "unreleased\n");
  assert.equal(JSON.parse(read(root, ".template-sync.json")).commit, sha);
  commit(root, "update");
  assert.match(run(root, ["plan"]).stderr, /does not descend/);
  git(template, "tag", "v0.3.0-template");
  assert.match(run(root, ["plan"]).stdout, /No changes/);
});
test("reviewed product adaptations are exact, protected and reversible", (t) => {
  const template = createTemplate(t),
    { root } = createProject(t, template);
  write(root, ".template/overrides.json", {
    manual: ["shared/tool.txt"],
    protect: ["app/brand"],
  });
  commit(root, "review");
  assert.equal(run(root, ["apply", ...range(template)]).status, 1);
  const { candidate, review } = JSON.parse(run(root, ["status"]).stdout);
  assert.ok(review.some((r) => r.file === "shared/tool.txt"));
  const args = ["continue", "--accept-reviewed"];
  write(candidate, "app/brand/logo.txt", "blocked");
  git(candidate, "add", "app/brand/logo.txt");
  const staged = () => JSON.parse(run(root, ["status"]).stdout).changes;
  assert.deepEqual(staged(), {
    unresolved: [],
    adaptable: [],
    unexpected: ["app/brand/logo.txt"],
  });
  assert.match(
    run(root, [...args, "--adapt", "app/brand/logo.txt"]).stderr,
    /unprotected/,
  );
  git(candidate, "rm", "-q", "-f", "app/brand/logo.txt");
  write(candidate, "app/local.txt", "adjusted\n");
  write(candidate, "app/new.ts", "export {};\n");
  git(candidate, "add", "app");
  assert.deepEqual(staged(), {
    unresolved: [],
    adaptable: ["app/local.txt", "app/new.ts"],
    unexpected: [],
  });
  assert.match(run(root, args).stderr, /Unexpected staged/);
  assert.match(run(root, [...args, "--adapt", "app"]).stderr, /unprotected/);
  assert.throws(
    () => parseArgs(["continue", "--adapt", "app/local.txt"]),
    /Conflicting/,
  );
  assert.equal(read(root, "app/local.txt"), "downstream\n");
  const result = run(root, [
    ...args,
    "--adapt",
    "app/local.txt",
    "--adapt",
    "app/new.ts",
  ]);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(run(root, ["history"]).stdout)[0].adaptations, [
    "app/local.txt",
    "app/new.ts",
  ]);
  commit(root, "migration");
  const rolled = run(root, ["rollback"]);
  assert.equal(rolled.status, 0, rolled.stderr);
  assert.equal(read(root, "app/local.txt"), "downstream\n");
  assert.ok(!fs.existsSync(path.join(root, "app/new.ts")));
});
test("validation cannot silently rewrite a reviewed file", (t) => {
  const template = createTemplate(t),
    { root } = createProject(t, template);
  let error;
  const code = sync(["apply", ...range(template)], {
    cwd: root,
    log: () => {},
    logError: (m) => (error = m),
    verifyMigration(dir) {
      write(dir, "shared/tool.txt", "changed\n");
      git(dir, "add", "shared/tool.txt");
    },
  });
  assert.equal(code, 1);
  assert.match(error, /changed reviewed files/);
  assert.equal(git(root, "status", "--porcelain"), "");
});

test("ignore drift lists local paths without reading their contents", (t) => {
  const root = fixture(t),
    incoming = fixture(t);
  init(root);
  init(incoming);
  write(root, ".gitignore", "cache/\nprivate/\n");
  write(incoming, ".gitignore", "cache/\n");
  write(root, "cache/file", "ignored");
  write(root, "private/notes", "local");
  assert.deepEqual(newlyVisible(repository(root), repository(incoming)), [
    "private/",
  ]);
});

test("notifications migrate only their local paths and preserve product edits", (t) => {
  const root = fixture(t);
  init(root);
  const page = "features/settings/components/settings-page.tsx";
  const card = "features/settings/components/push-settings.tsx";
  const copy = "lib/i18n/locales/es/settings.json";
  const config = "config/capabilities.json";
  const gradle = "src-tauri/gen/android/app/build.gradle.kts";
  const protectedFile = "src-tauri/gen/android/gradle.properties";
  const custom = "features/settings/custom.ts";
  const lock = "src-tauri/Cargo.lock";
  const policy = {
    ...manifest,
    local: ["features", "config", "lib/i18n", "src-tauri/gen", lock],
    regenerate: [lock],
  };
  const layout = "header\none\ntwo\nthree\nfour\nfooter\n";
  write(root, page, layout);
  write(root, config, { platforms: ["web"], sqlite: false });
  write(root, copy, { settings: { title: "Settings" } });
  write(root, gradle, layout);
  write(root, custom, "old");
  write(root, protectedFile, "local");
  write(root, lock, "old");
  commit(root, "base");
  const left = git(root, "rev-parse", "HEAD");
  write(root, page, "push\n" + layout);
  write(root, card, "new component");
  write(root, config, {
    platforms: ["web"],
    sqlite: false,
    notifications: false,
  });
  write(root, copy, {
    settings: { title: "Settings", push: { enable: "Activar" } },
  });
  write(root, gradle, "plugin\n" + layout);
  write(root, protectedFile, "new");
  write(root, lock, "new");
  write(root, custom, "new");
  commit(root, "target");
  const right = git(root, "rev-parse", "HEAD");
  git(root, "checkout", "-q", "--detach", left);
  write(root, page, layout + "custom view\n");
  write(root, gradle, layout + "custom identifier\n");
  write(root, copy, { settings: { title: "Mis preferencias" } });
  write(root, config, { platforms: ["web"], sqlite: false, brand: "blue" });
  commit(root, "product");
  const range = { left, right, groups: select({}) };
  const ctx = {
    current: policy,
    previous: policy,
    policy,
    override: { protect: [protectedFile] },
    webOnly: true,
  };
  const repo = repository(root);
  assert.deepEqual(planRange(repo, range, ctx), []);
  const rows = planRange(repo, range, { ...ctx, migrateNotifications: true });
  const tx = workspace(root);
  tx.create();
  try {
    simulate(repo, tx, range, rows);
    assert.deepEqual(JSON.parse(read(tx.sandbox, copy)), {
      settings: { title: "Mis preferencias", push: { enable: "Activar" } },
    });
    assert.equal(read(tx.sandbox, page), "push\n" + layout + "custom view\n");
    assert.equal(
      read(tx.sandbox, gradle),
      "plugin\n" + layout + "custom identifier\n",
    );
    assert.equal(read(tx.sandbox, custom), "old");
    assert.equal(read(tx.sandbox, lock), "new");
    assert.equal(read(tx.sandbox, protectedFile), "local");
    assert.equal(read(tx.sandbox, card), "new component");
    assert.deepEqual(JSON.parse(read(tx.sandbox, config)), {
      platforms: ["web"],
      sqlite: false,
      brand: "blue",
      notifications: false,
    });
    assert.equal(git(root, "status", "--porcelain"), "");
  } finally {
    tx.clear();
  }
  write(root, card, "existing custom component");
  write(root, lock, "custom");
  commit(root, "custom collision");
  assert.ok(
    !planRange(repo, range, { ...ctx, migrateNotifications: true }).some(
      (r) => r.file === lock && r.action !== "preserve",
    ),
  );
  assert.equal(
    planRange(repo, range, { ...ctx, migrateNotifications: true }).find(
      (r) => r.file === card,
    ).action,
    "review",
  );
});

test("script conflicts retain local choices and stage independent upgrades for review", (t) => {
  const template = createTemplate(t);
  const { root } = createProject(t, template);
  const pkg = (dir) => JSON.parse(read(dir, "package.json"));
  write(template, "package.json", {
    ...pkg(template),
    scripts: { dev: "original", retired: "original" },
  });
  commit(template, "old scripts");
  git(template, "tag", "v0.3.0-template");
  write(template, "package.json", {
    ...pkg(template),
    scripts: { dev: "upstream", retired: "new", quick: "check" },
    dependencies: { template: "3.0.0" },
  });
  commit(template, "upgrade and change scripts");
  git(template, "tag", "v0.4.0-template");
  write(root, "package.json", {
    ...pkg(root),
    dependencies: { template: "2.0.0" },
    scripts: { dev: "custom", backup: "daily" },
  });
  commit(root, "custom scripts");
  const args = [
    "--template",
    template,
    "--from",
    "v0.3.0-template",
    "--to",
    "v0.4.0-template",
  ];
  const preview = run(root, ["plan", "--json", ...args]);
  const plan = JSON.parse(preview.stdout);
  assert.equal(preview.status, 1);
  assert.deepEqual(plan.rows.find((r) => r.file === "package.json").retained, [
    "scripts.dev",
    "scripts.retired",
  ]);
  assert.equal(run(root, ["apply", ...args, "--plan-id", plan.id]).status, 1);
  const { candidate, review } = JSON.parse(run(root, ["status"]).stdout);
  assert.deepEqual(review[0].retained, ["scripts.dev", "scripts.retired"]);
  assert.deepEqual(pkg(candidate).scripts, {
    dev: "custom",
    backup: "daily",
    quick: "check",
  });
  assert.equal(pkg(candidate).dependencies.template, "3.0.0");
  assert.equal(pkg(root).dependencies.template, "2.0.0");
  assert.equal(run(root, ["continue"]).status, 1);
  assert.equal(run(root, ["continue", "--accept-reviewed"]).status, 0);
  assert.equal(pkg(root).dependencies.template, "3.0.0");
});

test("index proposals keep local prose and disputed rows across repeated tables", () => {
  const doc = (intro, tool, extra = "") =>
    "# Guide\n## Commands\n" +
    intro +
    "\n| Command | Purpose |\n| --- | --- |\n| Tool | " +
    tool +
    " |\n\nMore\n| Command | Purpose |\n| --- | --- |\n| Other | unchanged |\n" +
    extra;
  const retained = [];
  const extra = "| Check | quick |\n";
  assert.equal(
    merge(
      ".agents/commands.md",
      doc("intro", "one"),
      doc("local", "custom"),
      doc("new", "two", extra),
      (key) => retained.push(key),
    ),
    doc("local", "custom", extra),
  );
  assert.deepEqual(retained, [
    "## Commands prose 0",
    "## Commands Tool (table 1)",
  ]);
});
