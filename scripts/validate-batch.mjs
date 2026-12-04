import fs from "node:fs";
import path from "node:path";
import {
  fullWorkingTree,
  git,
  readBatchReceipt,
  removeBatchReceipt,
  requireStagedTree,
  runCheckAll,
  stagedTree,
  writeBatchReceipt,
} from "./validation/batch.mjs";

const args = process.argv.slice(2);
if (
  args.length > 1 ||
  (args.length === 1 && !["--cancel", "--status", "--help"].includes(args[0]))
) {
  console.error(
    "Usage: node scripts/validate-batch.mjs [--status | --cancel | --help]",
  );
  process.exit(1);
}

const root = process.cwd();
const top = git(root, ["rev-parse", "--show-toplevel"]);
if (top.status !== 0) {
  console.error("Run this command from a Git checkout.");
  process.exit(1);
}

if (args[0] === "--help") {
  console.log(`Usage: npm run validate:batch [-- --status | --cancel]

Run check:all once for a complete staged change set, then split it into
cohesive commits. Intermediate commits reuse the batch receipt; the final
commit receives the Local-Validation trailer.

  --status   Show the batch receipt tree and whether the working tree matches.
  --cancel   Discard the batch receipt before changing the change set.`);
  process.exit(0);
}

if (args[0] === "--cancel") {
  removeBatchReceipt(root);
  console.log("Batch validation receipt removed.");
  process.exit(0);
}

if (args[0] === "--status") {
  const receipt = readBatchReceipt(root);
  if (!receipt) {
    console.log("No batch validation receipt is active.");
    process.exit(0);
  }
  try {
    const workingTree = fullWorkingTree(root);
    console.log(`Batch tree:   ${receipt.tree}`);
    console.log(`Working tree: ${workingTree}`);
    console.log(
      workingTree === receipt.tree
        ? "Status: match"
        : "Status: drift; rerun npm run validate:batch or cancel it.",
    );
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
  process.exit(0);
}

try {
  removeBatchReceipt(root);
  const normalReceipt = path.resolve(
    root,
    git(root, ["rev-parse", "--git-path", "local-validation"]).stdout.trim(),
  );
  fs.rmSync(normalReceipt, { force: true });
  requireStagedTree(root);
  const before = stagedTree(root);
  if (git(root, ["diff", "--cached", "--quiet"]).status === 0) {
    throw new Error(
      "Stage the intended changes before running batch validation.",
    );
  }
  console.log(
    "Running check:all once for the complete staged change set; intermediate commits will reuse this receipt...",
  );
  if (runCheckAll(root) !== 0) {
    console.error("Batch validation blocked: fix the gate failures and retry.");
    process.exit(1);
  }
  requireStagedTree(root);
  const after = stagedTree(root);
  if (after !== before)
    throw new Error(
      "The index changed during batch validation; retry the command.",
    );
  const file = writeBatchReceipt(root, {
    tree: after,
    source: "validate-batch",
    createdAt: new Date().toISOString(),
  });
  console.log(`Batch validation receipt: ${file}`);
  console.log(`Validated final tree: ${after}`);
  console.log(
    "Next: unstage with `git reset`, stage and commit each cohesive subset; the final commit receives Local-Validation.",
  );
  console.log(
    "If any file changes, rerun `npm run validate:batch`; cancel with `npm run validate:batch -- --cancel`.",
  );
} catch (error) {
  removeBatchReceipt(root);
  console.error(`Batch validation blocked: ${error.message}`);
  process.exit(1);
}
