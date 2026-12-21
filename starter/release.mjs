import { execFileSync } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { pathToFileURL } from "node:url";

const release = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)-template$/;
export function nextVersion(tag, messages) {
  const match = release.exec(tag);
  if (!match || !messages.length)
    throw Error("Expected a template release and new commits");
  const parts = match.slice(1).map(BigInt);
  let level = 2;
  for (const message of messages) {
    if (
      /^\w+(?:\([^)]*\))?!: /.test(message) ||
      /^BREAKING[ -]CHANGE: /m.test(message)
    )
      level = 0;
    else if (/^(feat|perf)(?:\([^)]*\))?: /.test(message))
      level = Math.min(level, 1);
  }
  parts[level]++;
  return "v" + parts.map((v, i) => (i > level ? 0 : v)).join(".") + "-template";
}
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
export function plan(head, run = git) {
  const tags = run("tag", "--list", "v*-template", "--sort=-version:refname")
    .split("\n")
    .filter((t) => release.test(t));
  const last = tags[0];
  if (!last) throw Error("Missing template release history");
  const at = run("rev-parse", last + "^{commit}");
  if (at === head) return null;
  if (run("merge-base", at, head) !== at)
    throw Error("Release must advance the latest tag");
  const messages = run("log", "--format=%B", "-z", at + ".." + head)
    .split("\0")
    .filter(Boolean);
  return nextVersion(last, messages);
}
async function publish() {
  const {
    GITHUB_SHA: head,
    GITHUB_REPOSITORY: repo,
    GITHUB_REF: ref,
    GITHUB_EVENT_NAME: event,
    PREVIOUS_SHA: before,
  } = process.env;
  if (
    repo !== "studio-norian/template" ||
    ref !== "refs/heads/main" ||
    event !== "push" ||
    git("rev-parse", "HEAD") !== head ||
    !/^[a-f0-9]{40}$/.test(before)
  )
    throw Error("Expected a validated template main push");
  if (git("merge-base", head, before) !== before)
    throw Error("Non-fast-forward push");
  // Wait for the preceding push even if the current validation finished first.
  for (;;) {
    const result = execFileSync(
      "gh",
      [
        "api",
        "repos/" +
          repo +
          "/actions/workflows/ci.yml/runs?event=push&branch=main&head_sha=" +
          before,
      ],
      { encoding: "utf8" },
    );
    if (!JSON.parse(result).workflow_runs.some((r) => r.status !== "completed"))
      break;
    await delay(15000);
  }
  git("fetch", "--tags", "origin");
  if (
    git("tag", "--points-at", head)
      .split("\n")
      .some((t) => release.test(t))
  )
    return;
  const tag = plan(head);
  if (!tag) return;
  git(
    "-c",
    "user.name=github-actions[bot]",
    "-c",
    "user.email=41898282+github-actions[bot]@users.noreply.github.com",
    "tag",
    "-a",
    tag,
    head,
    "-m",
    "Template " + tag,
  );
  git("push", "origin", "refs/tags/" + tag);
  console.log("Published", tag, head);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await publish();
