import { dirname } from "node:path";
import { distribution } from "../inventory.mjs";
import { tmpdir } from "node:os";
import {
  readFileSync,
  mkdtempSync,
  rmSync,
  copyFileSync,
  writeFileSync,
  mkdirSync,
} from "node:fs";
import { spawnSync } from "node:child_process";
import { parseArgs } from "node:util";
import { context } from "../../scripts/project/context.mjs";
const { values } = parseArgs({
  options: { live: { type: "boolean" }, case: { type: "string" } },
});
const cases = JSON.parse(
  readFileSync(new URL("./cases.json", import.meta.url)),
).filter((c) => !values.case || c.id === values.case);
if (!cases.length) throw Error("Unknown evaluation");
const results = [];
for (const c of cases) {
  const suggestions = context(c.task);
  const result = {
    id: c.id,
    routing:
      suggestions.recommendedSkills[0] === c.skill &&
      (c.include ?? []).every((name) =>
        suggestions.recommendedSkills.includes(name),
      ) &&
      (c.exclude ?? []).every(
        (name) => !suggestions.recommendedSkills.includes(name),
      ),
  };
  if (values.live) {
    const dir = mkdtempSync(tmpdir() + "/norian-evaluation-");
    try {
      for (const f of distribution()) {
        if (
          !/^(AGENTS\.md$|package\.json$|template-sync\.json$|(?:\.agents|config|docs|components\/shared|features|scripts)\/)/.test(
            f,
          ) ||
          !/\.(md|json|tsx?|mjs|css)$/.test(f) ||
          f.includes("benchmarks")
        )
          continue;
        mkdirSync(dirname(dir + "/" + f), { recursive: true });
        copyFileSync(f, dir + "/" + f);
      }
      const start = Date.now();
      const run = spawnSync(
        "codex",
        [
          "exec",
          "--ephemeral",
          "--no-subagents",
          "--sandbox",
          "read-only",
          "--skip-git-repo-check",
          "--json",
          "-o",
          dir + "/answer.txt",
          c.task +
            " Answer in English. Read the relevant SKILL.md and name it. Give concrete commands and evidence. Do not change files.",
        ],
        { cwd: dir, encoding: "utf8", timeout: 180000, maxBuffer: 8e6 },
      );
      if (run.status !== 0)
        throw Error(
          "Codex failed or timed out: " +
            (run.error?.code ?? run.signal ?? run.status),
        );
      const events = run.stdout
        .trim()
        .split("\n")
        .map((l) => JSON.parse(l));
      const answer = readFileSync(dir + "/answer.txt", "utf8").toLowerCase();
      const commands = events.filter(
        (e) =>
          e.type === "item.completed" && e.item?.type === "command_execution",
      );
      Object.assign(result, {
        durationMs: Date.now() - start,
        usage: events.findLast((e) => e.usage)?.usage,
        commands: commands.length,
        failedCommands: commands.filter((e) => e.item.exit_code !== 0).length,
        readSkill: commands.some(
          (e) =>
            e.item.exit_code === 0 &&
            e.item.command.includes(c.skill + "/SKILL.md"),
        ),
        missing: [c.skill, ...c.proof].filter(
          (p) => !answer.includes(p.toLowerCase()),
        ),
      });
    } catch (error) {
      result.failure = error.message;
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
  results.push(result);
}
mkdirSync(".ui-audit", { recursive: true });
const report = JSON.stringify(
  { mode: values.live ? "live" : "routing", results },
  null,
  2,
);
writeFileSync(
  ".ui-audit/agents-" + (values.live ? "live" : "routing") + ".json",
  report,
);
console.log(report);
if (
  results.some(
    (r) =>
      r.failure || !r.routing || r.missing?.length || r.readSkill === false,
  )
)
  process.exitCode = 1;
