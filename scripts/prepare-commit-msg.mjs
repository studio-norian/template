import { readFileSync, writeFileSync, existsSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const path = git("rev-parse", "--git-path", "local-validation");
const messagePath = process.argv[2];
// Amend, cherry-pick and reused messages must not inherit an obsolete receipt.
const message = readFileSync(messagePath, "utf8")
  .replace(/^Local-Validation:.*(?:\r?\n|$)/gm, "")
  .trimEnd();
const receipt = existsSync(path) ? readFileSync(path, "utf8").trim() : "";
rmSync(path, { force: true });
const valid = receipt && receipt === git("write-tree");
writeFileSync(
  messagePath,
  `${message}\n${valid ? `\nLocal-Validation: v1 ${receipt}\n` : ""}`,
);
