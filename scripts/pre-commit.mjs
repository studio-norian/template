import { spawnSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";

function git(args) {
  const result = spawnSync("git", args, { encoding: "utf8" });
  if (result.error || result.status === null) {
    console.error(result.error || "Git was interrupted.");
    process.exit(1);
  }
  return result;
}

function requireStagedTree() {
  const diff = git(["diff", "--exit-code", "--quiet"]);
  const untracked = git(["ls-files", "--others", "--exclude-standard", "-z"]);
  if (diff.status !== 0 || untracked.status !== 0 || untracked.stdout) {
    console.error(
      "Commit blocked: stage the intended changes and move unrelated unstaged/untracked work aside before validation. The hook never stages or stashes files for you.",
    );
    process.exit(1);
  }
}

const receipt = git(["rev-parse", "--git-path", "local-validation"]);
if (receipt.status !== 0) process.exit(1);
rmSync(receipt.stdout.trim(), { force: true });
requireStagedTree();
const before = git(["write-tree"]);
if (before.status !== 0) process.exit(1);
console.log(
  "Running project validators, tooling tests, formatting, lint, TypeScript, Rust and critical browser E2E checks...",
);
const result = spawnSync("npm run check:all", {
  stdio: "inherit",
  shell: true,
});
if (result.status !== 0) {
  console.error("Commit blocked: fix validation failures and retry.");
  process.exit(result.status || 1);
}
requireStagedTree();
const after = git(["write-tree"]);
if (after.status !== 0 || before.stdout !== after.stdout) {
  console.error(
    "Commit blocked: the index changed during validation. Retry the commit.",
  );
  process.exit(1);
}
writeFileSync(receipt.stdout.trim(), after.stdout.trim() + "\n");
