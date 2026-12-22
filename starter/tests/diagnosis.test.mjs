import { test } from "node:test";
import assert from "node:assert/strict";
import { rewrite } from "../../scripts/template/imports.mjs";
import { assess } from "../../scripts/template/doctor.mjs";
test("risk keeps blockers distinct from sensitive clean changes", () => {
  assert.equal(assess({ rows: [] }).risk, "low");
  assert.equal(
    assess({ rows: [{ file: "package.json", action: "combine" }] }).risk,
    "medium",
  );
  assert.equal(
    assess({ rows: [{ file: "app/page.tsx", action: "review" }] }).risk,
    "high",
  );
});
test("rewrite only proven re-exports and preserve local names and comments", () => {
  const src = '// keep\nimport {Page as Home} from "@/features/home/view";';
  const run = (s, file = "app/page.tsx") =>
    rewrite(file, s, () => 'export {Page} from "./view";');
  assert.equal(run(src), src.replace("/view", "/public"));
  assert.equal(run(run(src)), run(src));
  assert.equal(run(src, "features/home/a.ts"), src);
  assert.equal(
    run(src.replace("Page", "Unknown")),
    src.replace("Page", "Unknown"),
  );
  assert.equal(run(src.replace("view", "other")), src.replace("view", "other"));
});

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { workspace } from "../../scripts/template/transaction.mjs";
test("import writes require a candidate and preserve the working project", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "norian-import-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  execFileSync("git", [
    "clone",
    "--quiet",
    "--local",
    "--",
    process.cwd(),
    root,
  ]);
  const file = "app/(workspace)/page.tsx";
  const source =
    'import {HomeView} from "@/features/home/components/home-view";';
  const invoke = (...args) =>
    JSON.parse(
      execFileSync(
        process.execPath,
        [path.resolve("scripts/template/imports.mjs"), "--file", file, ...args],
        { cwd: root, encoding: "utf8", stdio: "pipe" },
      ),
    );
  fs.writeFileSync(path.join(root, file), source);
  assert.equal(invoke().changed, true);
  assert.throws(() => invoke("--write"), /pending owned update/);
  const tx = workspace(root);
  tx.create();
  try {
    tx.save({ id: "test" });
    fs.writeFileSync(path.join(tx.sandbox, file), source);
    assert.equal(invoke("--write").written, true);
    assert.equal(invoke("--write").changed, false);
    assert.equal(fs.readFileSync(path.join(root, file), "utf8"), source);
    fs.writeFileSync(
      path.join(root, ".template/overrides.json"),
      JSON.stringify({ protect: [file] }),
    );
    assert.throws(() => invoke("--write"), /Protected/);
  } finally {
    tx.clear();
  }
});
