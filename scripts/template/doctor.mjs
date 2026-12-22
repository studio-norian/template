import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { run } from "../template-sync.mjs";
export function assess(plan) {
  const rows = plan.rows;
  const review = rows.filter((r) => ["review", "conflict"].includes(r.action));
  const sensitive = rows
    .filter(
      (r) =>
        r.action !== "preserve" &&
        /^(src-tauri\/capabilities|\.github\/|\.githooks\/|package\.json|scripts\/)/.test(
          r.file,
        ),
    )
    .map((r) => r.file);
  const risk =
    plan.breaking || review.length || plan.newlyVisible?.length
      ? "high"
      : sensitive.length || plan.migrations?.length
        ? "medium"
        : "low";
  return {
    risk,
    id: plan.id,
    to: plan.to,
    breaking: plan.breaking,
    migrations: plan.migrations,
    review,
    sensitive,
    newlyVisible: plan.newlyVisible,
    counts: plan.counts,
  };
}
export function doctor(args) {
  const { values } = parseArgs({
    args,
    options: Object.fromEntries(
      [
        "from",
        "to",
        "template",
        "only",
        "exclude",
        "state",
        "signed",
        "no-fetch",
      ].map((k) => [
        k,
        { type: ["signed", "no-fetch"].includes(k) ? "boolean" : "string" },
      ]),
    ),
  });
  const flags = Object.entries(values).map(
    ([k, v]) => "--" + k + (v === true ? "" : "=" + v),
  );
  let result, error;
  const inspect = (argv) =>
    run(argv, {
      log: (line) => {
        result = JSON.parse(line);
      },
      logError: (e) => {
        error = e;
      },
    });
  if (inspect(["status", ...flags.filter((f) => f.startsWith("--state="))]))
    throw Error(error);
  if (result.pending || result.dirty) {
    console.log(JSON.stringify({ risk: "blocked", ...result }, null, 2));
    return 1;
  }
  result = null;
  const code = inspect(["plan", "--json", ...flags]);
  if (!result || (code && error !== "Review required"))
    throw Error(error ?? "Missing plan");
  console.log(JSON.stringify(assess(result), null, 2));
  return code;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  process.exitCode = doctor(process.argv.slice(2));
