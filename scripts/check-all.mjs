import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readFileSync, existsSync, globSync } from "node:fs";
import { isWarningLine } from "./validation/warnings.mjs";

const args = process.argv.slice(2);
if (
  args.length > 1 ||
  (args.length === 1 &&
    !["--quality-only", "--ci", "--quick"].includes(args[0]))
) {
  console.error(
    "Usage: node scripts/check-all.mjs [--quality-only | --ci | --quick]",
  );
  process.exit(1);
}

const profiles = JSON.parse(
  readFileSync(new URL("./validation/checks.json", import.meta.url), "utf8"),
);
const root = fileURLToPath(new URL("../", import.meta.url));
// Only real product suites need a browser and a fresh export. The shared
// fixtures alone do not constitute a suite. Never ignore a failing spec.
const hasBrowserTests = () =>
  globSync("testing/e2e/**/*.{spec,test}.{js,ts,mjs,mts,cjs,cts,jsx,tsx}", {
    cwd: root,
  }).length > 0;
const selected =
  args[0] === "--quick"
    ? profiles.quick
    : args[0] === "--quality-only"
      ? profiles.quality
      : profiles.all.filter(
          (name) =>
            name !== "test:e2e:critical" ||
            (args[0] !== "--ci" && hasBrowserTests()),
        );

const config = new URL("../config/capabilities.json", import.meta.url);
const web =
  existsSync(config) &&
  JSON.stringify(JSON.parse(readFileSync(config)).platforms) === '["web"]';
const checks = selected.filter(
  (name) => !web || !["lint:rust", "format:rust:check"].includes(name),
);
// Count warning diagnostics on both streams, even when the command exits zero.
async function runCheck(name, concurrent = false) {
  const started = performance.now();
  console.log(`\nChecking ${name}...`);
  const npm = process.env.npm_execpath;
  const env = { ...process.env };
  // Playwright enables FORCE_COLOR for its children. Node warns if both are set.
  if (name === "test:e2e:critical") delete env.NO_COLOR;
  const child = spawn(
    npm ? process.execPath : "npm",
    [...(npm ? [npm] : []), "run", name],
    {
      cwd: root,
      env,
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
      if (!concurrent) destination.write(chunk);
      const lines = (pending + chunk).split(/\r?\n|\r/);
      pending = lines.pop();
      for (const line of lines) {
        if (concurrent) destination.write("[" + name + "] " + line + "\n");
        if (isWarningLine(line)) warnings += 1;
      }
    });
    source.on("end", () => {
      if (concurrent && pending)
        destination.write("[" + name + "] " + pending + "\n");
      if (isWarningLine(pending)) warnings += 1;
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
    `${passed ? "PASS" : "FAIL"}: ${name} (exit ${code}, ${warnings} warning diagnostics) ${((performance.now() - started) / 1000).toFixed(1)}s`,
  );
  return passed;
}

let failed = false;
for (let i = 0; i < checks.length; i++) {
  // Separate fixture roots. Join before unit tests or any build starts.
  if (checks[i] === "test:validation" && checks[i + 1] === "test:template") {
    const results = await Promise.all([
      runCheck(checks[i], true),
      runCheck(checks[i + 1], true),
    ]);
    if (!results.every(Boolean)) failed = true;
    i++;
  } else if (!(await runCheck(checks[i]))) failed = true;
}
console.log(
  failed
    ? "Validation failed. Fix every error and warning before committing."
    : args[0] === "--quick"
      ? "Quick checks passed. Run npm run check before delivery."
      : "All validation checks passed without warnings.",
);
process.exitCode = failed ? 1 : 0;
