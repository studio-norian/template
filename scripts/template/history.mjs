import { repository } from "./git.mjs";
import { materialize, patchFor } from "./transaction.mjs";
import { treeIndex, writeJSON, readJSON } from "./state.mjs";
import { assertResolved } from "./validation.mjs";
import { registry, verifyMigrations } from "./migrations.mjs";
import { matches, safe, validatePolicies } from "./ownership.mjs";
export const blocked = (row) => ["review", "conflict"].includes(row.action);
const historyPath = (id) => ".template/history/" + id + ".json";
const diff = (repo) =>
  repo("diff", "--cached", "--no-renames", "--name-only", "-z")
    .split("\0")
    .filter(Boolean);
function verify(repo, allowed) {
  assertResolved(repo);
  if (
    repo("status", "--porcelain")
      .split("\n")
      .some((l) => l && l[1] !== " ")
  )
    throw Error("Stage all resolutions in the candidate");
  const extra = diff(repo).filter((file) => !allowed.has(file));
  if (extra.length)
    throw Error(
      "Unexpected staged file(s): " +
        extra.join(", ") +
        ". Review the candidate. Use --accept-reviewed --adapt PATH for each intentional product adaptation.",
    );
}
// Authorize only exact, reviewed product files. Never let a staged manifest
// expand its own permissions. The accepted blobs also belong to rollback.
function reviewAdaptations(root, repo, p, allowed, paths) {
  if (!paths.length) return;
  const policy = readJSON(root, "template-sync.json", {});
  const { protect } = readJSON(root, ".template/overrides.json", {});
  const migrationPaths = registry
    .filter((m) => p.migrations.includes(m.id))
    .flatMap((m) => m.paths);
  const changed = new Set(diff(repo));
  const tree = treeIndex(repo, repo("write-tree"));
  for (const file of paths) {
    const entry = tree.get(file);
    if (
      !safe(file) ||
      !changed.has(file) ||
      allowed.has(file) ||
      file === p.file ||
      file.startsWith(".template/") ||
      matches(protect, file) ||
      matches(policy.sync, file) ||
      matches(policy.regenerate, file) ||
      (!matches(policy.local, file) && !matches(migrationPaths, file)) ||
      (entry && entry.mode !== "100644")
    )
      throw Error(
        "Expected an unprotected, staged product file for --adapt: " + file,
      );
    allowed.add(file);
  }
}
export function finish(root, tx, p, accept, check, adaptations = []) {
  if (!tx.sandbox || !tx.owned())
    throw Error("Candidate unavailable. Abort and replan");
  const repo = repository(tx.sandbox);
  if (p.rows.some(blocked) && !accept)
    throw Error(
      "Patch did not apply cleanly. Review " +
        tx.sandbox +
        " and continue --accept-reviewed or abort",
    );
  if (repo("rev-parse", "HEAD") !== p.head)
    throw Error("Candidate HEAD changed");
  const allowed = new Set(
    p.rows.filter((r) => r.action !== "preserve").map((r) => r.file),
  );
  const locks = ["package-lock.json", "src-tauri/Cargo.lock"];
  for (const f of locks) allowed.add(f);
  assertResolved(repo);
  reviewAdaptations(root, repo, p, allowed, adaptations);
  verify(repo, allowed);
  const reviewedTree = repo("write-tree");
  const errors = validatePolicies(
    readJSON(tx.sandbox, "template-sync.json", {}),
  );
  if (errors.length) throw Error(errors.join("\n"));
  verifyMigrations(
    tx.sandbox,
    p.migrations,
    treeIndex(repo, repo("write-tree")),
  );
  try {
    check(tx.sandbox);
  } catch (error) {
    // Keep a retry possible after an interrupted install generated a lock.
    for (const f of locks)
      if (repo("status", "--porcelain", "--", f)) repo("add", "--", f);
    throw error;
  }
  verify(repo, allowed);
  if (
    repo(
      "diff",
      "--no-renames",
      "--name-only",
      reviewedTree,
      repo("write-tree"),
      "-z",
    )
      .split("\0")
      .some((f) => f && !locks.includes(f))
  )
    throw Error(
      "Validation changed reviewed files. Inspect the candidate before continuing",
    );
  const after = treeIndex(repo, repo("write-tree"));
  const files = Object.fromEntries(
    diff(repo).map((f) => [f, after.get(f) ?? null]),
  );
  const history = historyPath(p.id);
  if (after.has(history)) throw Error("History already exists");
  writeJSON(tx.sandbox, history, {
    ...p,
    files,
    validated: true,
    adaptations,
    reviewed: p.rows.filter(blocked).map((r) => r.file),
  });
  writeJSON(tx.sandbox, p.file, { ...p.state, lastUpdate: p.id });
  repo("add", "--", history, p.file);
  try {
    materialize(root, tx, p.head);
  } catch (error) {
    repo(
      "restore",
      "--source=HEAD",
      "--staged",
      "--worktree",
      "--",
      history,
      p.file,
    );
    throw error;
  }
  tx.clear();
}
export function rollback(root, tx, state, file, check) {
  if (!/^[a-f0-9]{64}$/.test(state.lastUpdate))
    throw Error("Missing rollback record");
  const history = historyPath(state.lastUpdate);
  const p = readJSON(root, history);
  const git = repository(root);
  const current = treeIndex(git, "HEAD");
  if (
    !/^[a-f0-9]{40,64}$/.test(p.head) ||
    p.id !== state.lastUpdate ||
    p.file !== file ||
    JSON.stringify({ ...p.state, lastUpdate: p.id }) !== JSON.stringify(state)
  )
    throw Error("Changed update metadata");
  git("merge-base", "--is-ancestor", p.head, "HEAD");
  for (const [f, blob] of Object.entries(p.files)) {
    if (
      !safe(f) ||
      JSON.stringify(current.get(f) ?? null) !== JSON.stringify(blob)
    )
      throw Error("Changed since update: " + f);
  }
  const paths = [...Object.keys(p.files), history, file];
  const head = git("rev-parse", "HEAD");
  const repo = tx.create();
  try {
    repo.invoke(["apply", "--index"], patchFor(git, head, p.head, paths));
    const tree = repo("write-tree");
    check(tx.sandbox);
    verify(repo, new Set(paths));
    if (tree !== repo("write-tree")) throw Error("Validation changed rollback");
    materialize(root, tx, head);
  } finally {
    tx.clear();
  }
}
