import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { report } from "./validation/common.mjs";

export function validateMessage(message) {
  // Git's default comment lines and scissors section are not part of the subject.
  const clean = message.split(
    /^# ------------------------ >8 ------------------------/m,
  )[0];
  const subject =
    clean.split(/\r?\n/).find((line) => line.trim() && !line.startsWith("#")) ??
    "";
  return /^(?:feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(?:!)?: \S.*$/.test(
    subject,
  )
    ? []
    : [
        "commit message: use type: description or type!: description without a scope (for example, fix: restore settings)",
      ];
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    if (process.argv.length !== 3)
      throw new Error("provide the commit message file path");
    process.exitCode = report(
      "Commit message",
      validateMessage(readFileSync(process.argv[2], "utf8")),
    );
  } catch (error) {
    console.error(`commit message: ${error.message}`);
    process.exitCode = 1;
  }
}
