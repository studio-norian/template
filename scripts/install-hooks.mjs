import { chmodSync } from "node:fs";
import { spawnSync } from "node:child_process";

function git(args) {
  return spawnSync("git", args, { encoding: "utf8" });
}

const root = git(["rev-parse", "--show-toplevel"]);
if (root.status !== 0) {
  console.error("Install hooks from a Git checkout of this project.");
  process.exit(1);
}
process.chdir(root.stdout.trim());
const current = git(["config", "--get", "core.hooksPath"]);
if (current.status !== 0 && current.status !== 1) {
  console.error(current.stderr || current.error);
  process.exit(1);
}
if (current.stdout.trim() && current.stdout.trim() !== ".githooks") {
  console.error(
    "An existing core.hooksPath is configured. Reconcile it before installing these hooks.",
  );
  process.exit(1);
}
chmodSync(".githooks/pre-commit", 0o755);
chmodSync(".githooks/prepare-commit-msg", 0o755);
chmodSync(".githooks/commit-msg", 0o755);
const result = git(["config", "--local", "core.hooksPath", ".githooks"]);
if (result.status !== 0) {
  console.error(result.stderr || result.error);
  process.exit(1);
}
console.log(
  "Installed validation, receipt and commit-message hooks for this checkout.",
);
