#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const FETCH_PREFIX = "refs/template-sync/tags/";
const MANIFEST_FILE = "template-sync.json";
const DEFAULT_STATE_FILE = ".template-sync.json";
const MAX_BUFFER = 64 * 1024 * 1024;

const HELP = `Usage: npm run template:sync -- --from <tag> [options]

Preview or apply template changes limited to the paths listed in
${MANIFEST_FILE}. The command never commits, pushes or resolves conflicts.
--apply requires a clean Git worktree.

Options:
  --from <tag>       Baseline template tag (default: .template-sync.json)
  --to <tag>         Target template tag (default: latest vX.Y.Z-template)
  --template <url>   Template Git URL (default: ${MANIFEST_FILE} or TEMPLATE_REPO_URL)
  --apply            Apply the scoped patch with a 3-way merge
  --check            Preview only (default)
  --no-fetch         Do not fetch template tags
  --list             List available template tags
  --set-baseline <tag>
                     Record a synced or manually resolved baseline without applying
  --state <path>     Baseline state file (default: ${DEFAULT_STATE_FILE})
  --help, -h         Show this help

Examples:
  npm run template:sync -- --from v0.1.0-template
  npm run template:sync -- --from v0.1.0-template --to v0.2.0-template
  npm run template:sync -- --from v0.1.0-template --apply
`;

function isSafeRelativePath(value) {
  if (typeof value !== "string" || value.length === 0 || value.includes("\0"))
    return false;
  if (value.startsWith("/") || value.includes("\\")) return false;
  const parts = value.split("/");
  return parts.every(
    (part) =>
      part.length > 0 && part !== "." && part !== ".." && part !== ".git",
  );
}

function pathContains(parent, child) {
  return child === parent || child.startsWith(`${parent}/`);
}

export function validateManifest(value) {
  const errors = [];
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return ["expected a JSON object"];
  }
  if (value.schemaVersion !== 1) errors.push("schemaVersion must be 1");
  if (typeof value.template !== "string" || value.template.trim() === "")
    errors.push("template must be a non-empty string");
  for (const key of ["sync", "regenerate", "local"]) {
    if (value[key] !== undefined && !Array.isArray(value[key]))
      errors.push(`${key} must be an array`);
  }
  if (!Array.isArray(value.sync) || value.sync.length === 0)
    errors.push("sync must be a non-empty array");

  const seen = new Set();
  for (const entry of value.sync ?? []) {
    if (!isSafeRelativePath(entry)) {
      errors.push(`unsafe sync path ${JSON.stringify(entry)}`);
      continue;
    }
    if (seen.has(entry)) errors.push(`duplicate sync path ${entry}`);
    seen.add(entry);
  }
  for (const key of ["regenerate", "local"]) {
    for (const entry of value[key] ?? []) {
      if (!isSafeRelativePath(entry))
        errors.push(`unsafe ${key} path ${JSON.stringify(entry)}`);
    }
  }
  for (const entry of value.regenerate ?? []) {
    for (const syncPath of value.sync ?? []) {
      if (pathContains(syncPath, entry))
        errors.push(
          `regenerate path ${entry} is inside sync path ${syncPath}; exclude it from sync`,
        );
    }
  }
  for (const entry of value.local ?? []) {
    for (const syncPath of value.sync ?? []) {
      if (pathContains(syncPath, entry) || pathContains(entry, syncPath))
        errors.push(`local path ${entry} overlaps sync path ${syncPath}`);
    }
  }
  return errors;
}

export function loadManifest(root) {
  const file = path.join(root, MANIFEST_FILE);
  let value;
  try {
    value = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    throw new Error(`${MANIFEST_FILE}: ${error.message}`);
  }
  const errors = validateManifest(value);
  if (errors.length) throw new Error(`${MANIFEST_FILE}: ${errors.join("; ")}`);
  return value;
}

function manifestAtRef(ref, root) {
  const result = git(["show", `${ref}:${MANIFEST_FILE}`], {
    cwd: root,
    allowFailure: true,
  });
  if (result.status !== 0) return null;
  let value;
  try {
    value = JSON.parse(result.stdout);
  } catch (error) {
    throw new Error(`${MANIFEST_FILE} at ${ref}: ${error.message}`);
  }
  const errors = validateManifest(value);
  if (errors.length)
    throw new Error(`${MANIFEST_FILE} at ${ref}: ${errors.join("; ")}`);
  for (const entry of value.sync) {
    const exists = git(["cat-file", "-e", `${ref}:${entry}`], {
      cwd: root,
      allowFailure: true,
    });
    if (exists.status !== 0)
      throw new Error(
        `${MANIFEST_FILE} at ${ref}: sync path ${entry} does not exist`,
      );
  }
  return value;
}

export function parseArgs(argv) {
  const options = {
    apply: false,
    fetch: true,
    help: false,
    list: false,
    from: undefined,
    to: undefined,
    template: undefined,
    state: DEFAULT_STATE_FILE,
    setBaseline: undefined,
  };
  const valueOptions = new Map([
    ["--from", "from"],
    ["--to", "to"],
    ["--template", "template"],
    ["--state", "state"],
    ["--set-baseline", "setBaseline"],
  ]);

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const option = valueOptions.get(arg);
    if (option) {
      const value = argv[index + 1];
      if (!value || value.startsWith("-"))
        throw new Error(`${arg} requires a value`);
      options[option] = value;
      index += 1;
      continue;
    }
    if (arg.startsWith("--from=")) {
      options.from = arg.slice("--from=".length);
      continue;
    }
    if (arg.startsWith("--to=")) {
      options.to = arg.slice("--to=".length);
      continue;
    }
    if (arg.startsWith("--template=")) {
      options.template = arg.slice("--template=".length);
      continue;
    }
    if (arg.startsWith("--state=")) {
      options.state = arg.slice("--state=".length);
      continue;
    }
    if (arg.startsWith("--set-baseline=")) {
      options.setBaseline = arg.slice("--set-baseline=".length);
      continue;
    }
    if (arg === "--apply") {
      options.apply = true;
      continue;
    }
    if (arg === "--check") {
      options.apply = false;
      continue;
    }
    if (arg === "--no-fetch") {
      options.fetch = false;
      continue;
    }
    if (arg === "--list") {
      options.list = true;
      continue;
    }
    if (arg === "--help" || arg === "-h") {
      options.help = true;
      continue;
    }
    throw new Error(`unknown option ${arg}`);
  }
  return options;
}

function git(args, { cwd, input, allowFailure = false } = {}) {
  const result = spawnSync("git", args, {
    cwd,
    input,
    encoding: "utf8",
    maxBuffer: MAX_BUFFER,
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
  });
  if (result.error) throw result.error;
  if (result.status !== 0 && !allowFailure) {
    const detail = (result.stderr || result.stdout || "").trim();
    throw new Error(
      `git ${args.join(" ")} failed${detail ? `: ${detail}` : ""}`,
    );
  }
  return result;
}

function repoRoot(cwd) {
  const result = git(["rev-parse", "--show-toplevel"], {
    cwd,
    allowFailure: true,
  });
  if (result.status !== 0)
    throw new Error("run this command inside a Git repository");
  return result.stdout.trim();
}

function fetchTemplate(url, cwd) {
  const result = git(
    ["fetch", "--no-tags", url, `+refs/tags/*:${FETCH_PREFIX}*`],
    { cwd, allowFailure: true },
  );
  if (result.status !== 0) {
    const detail = (result.stderr || result.stdout || "").trim();
    throw new Error(
      `could not fetch template tags from ${url}${detail ? `: ${detail}` : ""}`,
    );
  }
}

function resolveRef(ref, cwd) {
  for (const candidate of [`${FETCH_PREFIX}${ref}`, `refs/tags/${ref}`, ref]) {
    const result = git(
      ["rev-parse", "--verify", "--quiet", `${candidate}^{commit}`],
      { cwd, allowFailure: true },
    );
    if (result.status === 0 && result.stdout.trim()) return candidate;
  }
  throw new Error(
    `template ref ${ref} was not found; fetch template tags or pass --from/--to`,
  );
}

function compareVersions(a, b) {
  const left = a.match(/^v(\d+)\.(\d+)\.(\d+)-template$/);
  const right = b.match(/^v(\d+)\.(\d+)\.(\d+)-template$/);
  if (!left || !right) return b.localeCompare(a);
  return (
    Number(right[1]) - Number(left[1]) ||
    Number(right[2]) - Number(left[2]) ||
    Number(right[3]) - Number(left[3])
  );
}

function listTemplateTags(cwd) {
  const tags = new Set();
  for (const pattern of [
    `${FETCH_PREFIX}v*-template`,
    "refs/tags/v*-template",
  ]) {
    const result = git(
      [
        "for-each-ref",
        "--format=%(refname)",
        "--sort=-version:refname",
        pattern,
      ],
      { cwd, allowFailure: true },
    );
    for (const ref of result.stdout.split("\n")) {
      if (!ref) continue;
      const name = ref.startsWith(FETCH_PREFIX)
        ? ref.slice(FETCH_PREFIX.length)
        : ref.slice("refs/tags/".length);
      if (/^v\d+\.\d+\.\d+-template$/.test(name)) tags.add(name);
    }
  }
  return [...tags].sort(compareVersions);
}

function pathspecs(paths) {
  return paths.map((entry) => `:(literal)${entry}`);
}

function diffArgs(fromRef, toRef, paths) {
  return [
    "diff",
    "--binary",
    "--full-index",
    "--no-ext-diff",
    "--no-textconv",
    `${fromRef}..${toRef}`,
    "--",
    ...pathspecs(paths),
  ];
}

function buildPatch(fromRef, toRef, paths, cwd) {
  return git(diffArgs(fromRef, toRef, paths), { cwd }).stdout;
}

function buildStat(fromRef, toRef, paths, cwd) {
  return git(
    [
      "diff",
      "--stat",
      "--no-ext-diff",
      `${fromRef}..${toRef}`,
      "--",
      ...pathspecs(paths),
    ],
    { cwd },
  ).stdout.trim();
}

function readState(file) {
  try {
    const value = JSON.parse(readFileSync(file, "utf8"));
    return typeof value.version === "string" ? value : null;
  } catch {
    return null;
  }
}

function resolveStatePath(root, value) {
  const file = path.resolve(root, value);
  const relative = path.relative(root, file);
  if (relative.startsWith("..") || path.isAbsolute(relative))
    throw new Error(`state path must stay inside the repository: ${value}`);
  return file;
}

function writeState(root, file, template, version) {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify({ template, version }, null, 2)}\n`);
  git(["add", "--", path.relative(root, file)], { cwd: root });
}

function ensureClean(root) {
  const status = git(["status", "--porcelain=v1", "--untracked-files=all"], {
    cwd: root,
  }).stdout.trim();
  if (status)
    throw new Error(
      "the worktree is not clean; commit or stash changes before --apply",
    );
}

function applyPatch(patch, root) {
  const result = git(["apply", "--3way", "--whitespace=nowarn"], {
    cwd: root,
    input: patch,
    allowFailure: true,
  });
  const conflicts = git(["diff", "--name-only", "--diff-filter=U"], {
    cwd: root,
    allowFailure: true,
  })
    .stdout.trim()
    .split("\n")
    .filter(Boolean);
  return {
    ok: result.status === 0,
    conflicts,
    detail: (result.stderr || result.stdout || "").trim(),
  };
}

function assertRef(value, label) {
  if (!/^[A-Za-z0-9][A-Za-z0-9._/@{}^~-]*$/.test(value))
    throw new Error(`${label} must be a Git ref or commit SHA`);
}

export function run(
  argv,
  { cwd = process.cwd(), log = console.log, logError = console.error } = {},
) {
  try {
    const options = parseArgs(argv);
    if (options.help) {
      log(HELP);
      return 0;
    }

    const root = repoRoot(cwd);
    const manifest = loadManifest(root);
    const stateFile = resolveStatePath(root, options.state);
    const state = readState(stateFile);
    const template =
      options.template ??
      process.env.TEMPLATE_REPO_URL ??
      state?.template ??
      manifest.template;

    if (options.fetch) fetchTemplate(template, root);

    if (options.list) {
      const tags = listTemplateTags(root);
      log(tags.length ? tags.join("\n") : "No template tags found.");
      return tags.length ? 0 : 1;
    }

    if (options.setBaseline) {
      assertRef(options.setBaseline, "--set-baseline");
      resolveRef(options.setBaseline, root);
      writeState(root, stateFile, template, options.setBaseline);
      log(
        `Recorded baseline ${options.setBaseline} in ${path.relative(root, stateFile)}.`,
      );
      return 0;
    }

    const from = options.from ?? state?.version;
    if (!from)
      throw new Error(
        "pass --from <tag> or create .template-sync.json with a version",
      );
    const to = options.to ?? listTemplateTags(root)[0];
    if (!to)
      throw new Error(
        "no vX.Y.Z-template tags found; pass --to or publish a template tag",
      );
    if (!/^v\d+\.\d+\.\d+-template$/.test(to))
      throw new Error("--to must be a vX.Y.Z-template release tag");

    assertRef(from, "--from");
    assertRef(to, "--to");
    const fromRef = resolveRef(from, root);
    const toRef = resolveRef(to, root);
    const targetManifest = manifestAtRef(toRef, root) ?? manifest;
    const ancestor = git(["merge-base", "--is-ancestor", fromRef, toRef], {
      cwd: root,
      allowFailure: true,
    });
    if (ancestor.status !== 0)
      throw new Error(
        `${from} is not an ancestor of ${to}; check the baseline and target tags`,
      );

    const patch = buildPatch(fromRef, toRef, targetManifest.sync, root);
    log(`Template: ${template}`);
    log(`From:     ${from}`);
    log(`To:       ${to}`);

    if (!patch.trim()) {
      log("No changes to sync.");
      if (options.apply) writeState(root, stateFile, template, to);
      return 0;
    }

    const stat = buildStat(fromRef, toRef, targetManifest.sync, root);
    log(`\n${stat}\n`);

    if (!options.apply) {
      log("Preview only. Re-run with --apply to apply these changes.");
      return 0;
    }

    ensureClean(root);
    const applied = applyPatch(patch, root);
    if (!applied.ok) {
      logError("Patch did not apply cleanly.");
      if (applied.detail) logError(applied.detail);
      if (applied.conflicts.length) {
        logError("Conflicted files:");
        for (const file of applied.conflicts) logError(`  ${file}`);
      }
      logError(
        "Resolve conflicts, stage the files and run npm run check:all. The baseline was not updated.",
      );
      return 1;
    }

    writeState(root, stateFile, template, to);
    log(`Applied template changes through ${to}.`);
    log("Next steps:");
    log(
      "  1. Review merge-sensitive files such as package.json and AGENTS.md.",
    );
    log("  2. Run npm install and cargo check to refresh lockfiles.");
    log("  3. Run npm run check:all.");
    log("  4. Commit the sync on its branch and open a pull request.");
    return 0;
  } catch (error) {
    logError(`template:sync: ${error.message}`);
    return 1;
  }
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  process.exitCode = run(process.argv.slice(2));
}
