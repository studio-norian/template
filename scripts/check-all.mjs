import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { stripVTControlCharacters } from "node:util";
import { readFileSync } from "node:fs";

const args = process.argv.slice(2);
if (args.length > 1 || (args.length === 1 && args[0] !== "--quality-only")) {
  console.error("Usage: node scripts/check-all.mjs [--quality-only]");
  process.exit(1);
}

const profiles = JSON.parse(
  readFileSync(new URL("./validation/checks.json", import.meta.url), "utf8"),
);
const checks = profiles[args.length ? "quality" : "all"];

// CLI warning markers: npm, Cargo, Prettier, Next.js and Node.js.
// Do not treat progress on stderr or a summary of zero warnings as a failure.
const warning =
  /^\s*(?:(?:npm\s+)?warn(?:ing)?(?:\[[^\]]+\])?(?::|\s|$)|\[warn(?:ing)?\]|⚠|\(node:\d+\)\s*(?:\[[^\]]+\]\s*)?\w*Warning:)/i;
const root = fileURLToPath(new URL("../", import.meta.url));

async function runCheck(name) {
  console.log(`\nChecking ${name}...`);
  const npm = process.env.npm_execpath;
  const child = spawn(
    npm ? process.execPath : "npm",
    [...(npm ? [npm] : []), "run", name],
    {
      cwd: root,
      shell: !npm && process.platform === "win32",
      stdio: ["inherit", "pipe", "pipe"],
    },
  );
  let warnings = 0;

  for (const [source, destination] of [
    [child.stdout, process.stdout],
    [child.stderr, process.stderr],
  ]) {
    let pending = "";
    source.setEncoding("utf8");
    source.on("data", (chunk) => {
      destination.write(chunk);
      const lines = (pending + chunk).split(/\r?\n|\r/);
      pending = lines.pop();
      for (const line of lines) {
        if (warning.test(stripVTControlCharacters(line))) warnings += 1;
      }
    });
    source.on("end", () => {
      if (warning.test(stripVTControlCharacters(pending))) warnings += 1;
    });
  }

  const code = await new Promise((resolve) => {
    child.on("error", (error) => {
      console.error(error.message);
      resolve(1);
    });
    child.on("close", (status) => resolve(status ?? 1));
  });
  const passed = code === 0 && warnings === 0;
  console.log(
    `${passed ? "PASS" : "FAIL"}: ${name} (exit ${code}, ${warnings} warning diagnostics)`,
  );
  return passed;
}

let failed = false;
for (const check of checks) {
  if (!(await runCheck(check))) failed = true;
}
console.log(
  failed
    ? "Validation failed. Fix every error and warning before committing."
    : "All validation checks passed without warnings.",
);
process.exitCode = failed ? 1 : 0;
