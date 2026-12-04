import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const cleanEnv = Object.fromEntries(
  Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")),
);
const treePattern = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/i;

export function git(root, args, extraEnv = {}) {
  const result = spawnSync("git", args, {
    cwd: root,
    env: { ...cleanEnv, ...extraEnv },
    encoding: "utf8",
  });
  if (result.error || result.status === null)
    throw new Error(result.error?.message || "Git was interrupted.");
  return result;
}

function gitText(root, args, extraEnv = {}) {
  const result = git(root, args, extraEnv);
  if (result.status !== 0)
    throw new Error(
      result.stderr.trim() || `Git command failed: git ${args.join(" ")}`,
    );
  return result.stdout.trim();
}

export function batchReceiptPath(root) {
  return path.resolve(
    root,
    gitText(root, ["rev-parse", "--git-path", "local-validation-batch"]),
  );
}

export function readBatchReceipt(root) {
  const file = batchReceiptPath(root);
  if (!fs.existsSync(file)) return null;
  let value;
  try {
    value = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    throw new Error(`Batch validation receipt is invalid: ${error.message}`);
  }
  if (value?.version !== 1 || !treePattern.test(value.tree ?? ""))
    throw new Error(
      "Batch validation receipt has an invalid shape; rerun npm run validate:batch or cancel it.",
    );
  return { ...value, file };
}

export function writeBatchReceipt(root, value) {
  const file = batchReceiptPath(root);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(
    file,
    `${JSON.stringify({ ...value, version: 1 }, null, 2)}\n`,
    { mode: 0o600 },
  );
  return file;
}

export function removeBatchReceipt(root) {
  fs.rmSync(batchReceiptPath(root), { force: true });
}

export function requireStagedTree(root) {
  const diff = git(root, ["diff", "--exit-code", "--quiet"]);
  const untracked = git(root, [
    "ls-files",
    "--others",
    "--exclude-standard",
    "-z",
  ]);
  if (diff.status !== 0 || untracked.status !== 0 || untracked.stdout) {
    throw new Error(
      "Stage the complete intended change set and move unrelated unstaged/untracked work aside before validation. The command never stages or stashes files for you.",
    );
  }
}

export function stagedTree(root) {
  return gitText(root, ["write-tree"]);
}

export function fullWorkingTree(root) {
  const directory = fs.mkdtempSync(
    path.join(os.tmpdir(), "local-validation-batch-"),
  );
  const index = path.join(directory, "index");
  const env = { GIT_INDEX_FILE: index };
  try {
    const head = git(root, ["rev-parse", "--verify", "HEAD"]);
    git(root, ["read-tree", head.status === 0 ? "HEAD" : "--empty"], env);
    git(root, ["add", "-A"], env);
    return gitText(root, ["write-tree"], env);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
}

function treeEntry(root, tree, file) {
  const output = gitText(root, ["ls-tree", "-z", tree, "--", file]);
  if (!output) return null;
  const [record] = output.split("\0");
  const separator = record.indexOf("\t");
  const [mode, type, sha] = record.slice(0, separator).split(/\s+/);
  return { mode, type, sha };
}

export function assertBatchSubset(root, finalTree, commitTree) {
  const head = git(root, ["rev-parse", "--verify", "HEAD"]);
  const args = [
    "diff-tree",
    "--no-commit-id",
    "--no-renames",
    "-r",
    "--raw",
    "-z",
  ];
  if (head.status === 0) args.push(gitText(root, ["rev-parse", "HEAD^{tree}"]));
  else args.push("--root");
  args.push(commitTree);
  const output = git(root, args).stdout;
  const records = output.split("\0").filter(Boolean);
  for (let index = 0; index < records.length; index += 2) {
    const metadata = records[index];
    const file = records[index + 1];
    const match = metadata.match(
      /^:(\d{6}) (\d{6}) ([0-9a-f]+) ([0-9a-f]+) ([A-Z])\d*$/,
    );
    if (!match)
      throw new Error(
        "Could not parse the batch commit diff; retry the commit.",
      );
    const [, , newMode, , newSha, status] = match;
    const final = treeEntry(root, finalTree, file);
    if (status.startsWith("D")) {
      if (final)
        throw new Error(
          `Commit deletes ${file}, but the validated final tree contains it; split only content that survives unchanged into the final tree.`,
        );
      continue;
    }
    if (!final || final.mode !== newMode || final.sha !== newSha)
      throw new Error(
        `Commit contains content at ${file} that differs from the validated final tree; split only content that survives unchanged into the final tree.`,
      );
  }
}

export function runCheckAll(root) {
  const result = spawnSync("npm run check:all", {
    cwd: root,
    stdio: "inherit",
    shell: true,
  });
  return result.status ?? 1;
}
