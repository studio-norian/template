import { spawnSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import {
  assertBatchSubset,
  fullWorkingTree,
  readBatchReceipt,
  removeBatchReceipt,
  requireStagedTree,
  stagedTree,
} from "./validation/batch.mjs";

function git(args) {
  const result = spawnSync("git", args, { encoding: "utf8" });
  if (result.error || result.status === null) {
    console.error(result.error || "Git was interrupted.");
    process.exit(1);
  }
  return result;
}

const root = process.cwd();
const receipt = git(["rev-parse", "--git-path", "local-validation"]);
if (receipt.status !== 0) process.exit(1);
const receiptPath = receipt.stdout.trim();
rmSync(receiptPath, { force: true });

let batch;
try {
  batch = readBatchReceipt(root);
} catch (error) {
  console.error(`Commit blocked: ${error.message}`);
  process.exit(1);
}

if (batch) {
  try {
    const workingTree = fullWorkingTree(root);
    if (workingTree !== batch.tree)
      throw new Error(
        "The working tree no longer matches the batch-validated final tree. Rerun npm run validate:batch or cancel it with npm run validate:batch -- --cancel.",
      );
    const staged = stagedTree(root);
    assertBatchSubset(root, batch.tree, staged);
    if (staged === batch.tree) {
      writeFileSync(receiptPath, `${staged}\n`);
      removeBatchReceipt(root);
      console.log(
        "Batch validation receipt matches the final tree; check:all was already run once and is not rerun.",
      );
    } else {
      console.log(
        "Batch validation covers this intermediate commit; check:all is not rerun.",
      );
    }
  } catch (error) {
    console.error(`Commit blocked: ${error.message}`);
    process.exit(1);
  }
  process.exit(0);
}

try {
  requireStagedTree(root);
} catch (error) {
  console.error(`Commit blocked: ${error.message}`);
  process.exit(1);
}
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
try {
  requireStagedTree(root);
} catch (error) {
  console.error(`Commit blocked: ${error.message}`);
  process.exit(1);
}
const after = git(["write-tree"]);
if (after.status !== 0 || before.stdout !== after.stdout) {
  console.error(
    "Commit blocked: the index changed during validation. Retry the commit.",
  );
  process.exit(1);
}
writeFileSync(receiptPath, after.stdout.trim() + "\n");
