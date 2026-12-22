import { test } from "node:test";
import assert from "node:assert/strict";
import { nextVersion, plan } from "../release.mjs";
test("one bump per push uses the highest impact including breaking trailers", () => {
  const bump = (...messages) => nextVersion("v0.3.9-template", messages);
  assert.equal(bump("fix: align host", "docs: explain"), "v0.3.10-template");
  assert.equal(bump("feat: alerts", "fix: worker"), "v0.4.0-template");
  assert.equal(bump("perf: cache results"), "v0.4.0-template");
  assert.equal(
    bump("fix!: remove legacy API", "feat: alerts"),
    "v1.0.0-template",
  );
  assert.equal(
    bump("chore: rename\n\nBREAKING CHANGE: incompatible"),
    "v1.0.0-template",
  );
  assert.throws(() => bump());
  assert.throws(() => nextVersion("main", ["fix: error"]));
});
test("publication is idempotent and refuses unrelated history", () => {
  const run = (cmd) =>
    ({
      tag: "v0.3.0-template\nv1.0.0-other",
      "rev-parse": "old",
      "merge-base": "old",
      log: "fix: x\n\0feat: y\n\0",
    })[cmd];
  assert.equal(plan("old", run), null);
  assert.equal(plan("new", run), "v0.4.0-template");
  assert.throws(() =>
    plan("new", (cmd) => (cmd === "merge-base" ? "different" : run(cmd))),
  );
});
import { fullValidation, needsProducts } from "../release-scope.mjs";
test("only documentation pushes take the short publication path", () => {
  assert.equal(fullValidation(["README.md", "docs/a.md"]), false);
  for (const path of [
    "starter/project-init.mjs",
    "package-lock.json",
    ".agents/skills/a/SKILL.md",
    "src-tauri/Cargo.lock",
  ])
    assert.ok(fullValidation(["docs/a.md", path]));
  assert.ok(fullValidation([]));
});

test("a docs follow-up cannot skip an unpublished product change", () => {
  const base = "a".repeat(40);
  const git = (command, ...args) => {
    if (command === "tag") return "v1.2.3-template";
    if (command === "rev-parse" || command === "merge-base") return base;
    assert.equal(command, "diff");
    assert.deepEqual(args.slice(-2), [base, "HEAD"]);
    return "README.md\0scripts/project/modules.mjs\0";
  };
  assert.equal(needsProducts(git), true);
  assert.equal(
    needsProducts((...args) =>
      args[0] === "diff" ? "docs/notes.md\0" : git(...args),
    ),
    false,
  );
  assert.equal(
    needsProducts(() => ""),
    true,
  );
});
