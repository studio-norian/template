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
