import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const tree = git("rev-parse", "HEAD^{tree}");
const marker = `Local-Validation: v1 ${tree}`;
// Checkout uses the PR merge result. Its tree, not just the branch head, must match.
const parents = git("show", "-s", "--format=%P", "HEAD")
  .split(/\s+/)
  .filter(Boolean);
const candidates = ["HEAD", ...parents];
const local =
  process.env.GITHUB_EVENT_NAME !== "workflow_dispatch" &&
  candidates.some((ref) => {
    try {
      if (git("rev-parse", `${ref}^{tree}`) !== tree) return false;
      return git("show", "-s", "--format=%B", ref)
        .split(/\r?\n/)
        .includes(marker);
    } catch {
      return false;
    }
  });
appendFileSync(process.env.GITHUB_OUTPUT, `required=${!local}\n`);
const summary = local
  ? `Local validation receipt matches tree ${tree}. Expensive checks skipped.`
  : "No matching local validation receipt (or manual run). CI checks required; browser E2E remains local/manual.";
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY)
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`);
