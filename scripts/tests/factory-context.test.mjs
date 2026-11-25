import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const project = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const helper = path.join(
  project,
  ".agents/skills/development-factory/scripts/factory.mjs",
);
const env = Object.fromEntries(
  Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")),
);
const digest = (value) => createHash("sha256").update(value).digest("hex");
function git(root, ...args) {
  return execFileSync("git", args, { cwd: root, env, encoding: "utf8" }).trim();
}
function cli(root, ...args) {
  return spawnSync(process.execPath, [helper, ...args], {
    cwd: root,
    env,
    encoding: "utf8",
    timeout: 15000,
  });
}
function ok(result) {
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}
function fixture(t, configure = () => {}) {
  const cache = path.join(project, "node_modules/.cache/factory-fixtures");
  fs.mkdirSync(cache, { recursive: true });
  const root = fs.mkdtempSync(path.join(cache, "context-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  git(root, "init", "-q", "--template=");
  git(root, "config", "user.name", "Context Fixture");
  git(root, "config", "user.email", "context@example.invalid");
  fs.writeFileSync(
    path.join(root, "README.md"),
    "Accepted local-first decision.\n",
  );
  configure(root);
  git(root, "add", ".");
  const base = git(
    root,
    "commit-tree",
    git(root, "write-tree"),
    "-m",
    "fixture",
  );
  git(root, "update-ref", "refs/heads/main", base);
  git(root, "symbolic-ref", "HEAD", "refs/heads/main");
  fs.mkdirSync(path.join(root, ".git/info"), { recursive: true });
  fs.appendFileSync(path.join(root, ".git/info/exclude"), "\n/.factory/\n");
  git(root, "remote", "add", "origin", "https://invalid.example/offline.git");
  const input = path.join(root, ".git/request.md");
  fs.writeFileSync(input, "Keep local receipt validation; do not build.\n");
  const { id, state } = JSON.parse(ok(cli(root, "init", input, "context")));
  const spec = JSON.parse(
    fs.readFileSync(
      path.join(
        project,
        ".agents/skills/development-factory/templates/spec.json",
      ),
    ),
  );
  spec.contextEvidence = [
    { path: "README.md", establishes: "Accepted baseline decision." },
  ];
  spec.publication.remote = "origin";
  spec.publication.hostedChecks.evidence = spec.contextEvidence[0];
  spec.tasks[0].paths = ["README.md"];
  spec.tasks[0].testPlan = {
    command: process.execPath,
    args: [
      "-e",
      "console.error('AssertionError: behavior absent'); process.exit(1)",
    ],
  };
  const specFile = path.join(root, ".git/spec.json");
  fs.writeFileSync(specFile, JSON.stringify(spec));
  return {
    root,
    id,
    state,
    base,
    spec,
    specFile,
    directory: path.dirname(state),
  };
}
function packet(fx, root = fx.root) {
  return JSON.parse(ok(cli(root, "context", fx.id)));
}
function plan(fx, root = fx.root) {
  ok(cli(root, "plan", fx.id, fx.specFile));
}
function prepare(fx) {
  return JSON.parse(ok(cli(fx.root, "prepare", fx.id))).worktree;
}

test("context reconstructs persisted input and identities offline without changing disk", (t) => {
  const fx = fixture(t);
  plan(fx);
  const worktree = prepare(fx);
  ok(
    cli(
      worktree,
      "capture",
      fx.id,
      "T-IMPLEMENT",
      "red",
      "--",
      ...[fx.spec.tasks[0].testPlan.command, ...fx.spec.tasks[0].testPlan.args],
    ),
  );
  ok(cli(worktree, "block", fx.id, "Missing required capability"));
  const before = fs.readFileSync(fx.state);
  const index = fs.readFileSync(path.join(fx.root, ".git/index"));
  const recovered = packet(fx);
  assert.equal(recovered.run.id, fx.id);
  assert.equal(recovered.run.status, "blocked");
  assert.equal(recovered.run.publication.stage, "unpublished");
  assert.equal(recovered.run.activeCapture, null);
  assert.equal(recovered.run.blockReason, "Missing required capability");
  assert.ok(recovered.run.captureProgress["T-IMPLEMENT"].redCaptureId);
  assert.equal(
    recovered.input.text,
    "Keep local receipt validation; do not build.\n",
  );
  assert.equal(recovered.provenance.status, "current");
  assert.equal(
    recovered.provenance.evidence[0].sha256,
    digest(fs.readFileSync(path.join(worktree, "README.md"))),
  );
  assert.deepEqual(fs.readFileSync(fx.state), before);
  assert.deepEqual(fs.readFileSync(path.join(fx.root, ".git/index")), index);
  assert.match(recovered.limitations, /permission|authority/);
});

test("pre-prepare plans reject a different HEAD and dirty selected context but permit same-baseline linked invocation", (t) => {
  const fx = fixture(t);
  const linked = path.join(fx.root, ".factory/linked");
  git(fx.root, "worktree", "add", "--detach", linked, fx.base);
  plan(fx, linked);
  fs.writeFileSync(path.join(linked, "README.md"), "Uncommitted decision\n");
  assert.match(cli(linked, "plan", fx.id, fx.specFile).stderr, /baseline/);
  git(linked, "add", "README.md");
  const other = git(
    linked,
    "commit-tree",
    git(linked, "write-tree"),
    "-p",
    fx.base,
    "-m",
    "other fixture",
  );
  git(linked, "update-ref", "HEAD", other);
  assert.match(cli(linked, "plan", fx.id, fx.specFile).stderr, /baseline/);
});

for (const mode of ["autocrlf", "attributes"]) {
  test(`planning accepts clean CRLF context via ${mode} and hashes checkout bytes`, (t) => {
    const fx = fixture(t, (root) => {
      git(
        root,
        "config",
        "core.autocrlf",
        mode === "autocrlf" ? "true" : "false",
      );
      if (mode === "attributes")
        fs.writeFileSync(
          path.join(root, ".gitattributes"),
          "README.md text eol=crlf\n",
        );
      fs.writeFileSync(
        path.join(root, "README.md"),
        "Accepted local-first decision.\r\n",
      );
    });
    fs.unlinkSync(path.join(fx.root, "README.md"));
    git(fx.root, "checkout-index", "-f", "--", "README.md");
    const bytes = fs.readFileSync(path.join(fx.root, "README.md"));
    assert.match(bytes.toString(), /\r\n/);
    assert.equal(git(fx.root, "diff", "--name-only", "HEAD"), "");
    const index = fs.readFileSync(path.join(fx.root, ".git/index"));
    plan(fx);
    assert.equal(packet(fx).provenance.evidence[0].sha256, digest(bytes));
    assert.deepEqual(fs.readFileSync(path.join(fx.root, ".git/index")), index);
  });
}

test("planning accepts tracked context larger than Git's default output buffer", (t) => {
  const bytes = Buffer.alloc(2 * 1024 * 1024, "x");
  const fx = fixture(t, (root) =>
    fs.writeFileSync(path.join(root, "README.md"), bytes),
  );
  plan(fx);
  const evidence = packet(fx).provenance.evidence[0];
  assert.equal(evidence.bytes, bytes.length);
  assert.equal(evidence.sha256, digest(bytes));
});

test("planning accepts clean filtered context and hashes smudged checkout bytes", (t) => {
  const fx = fixture(t, (root) => {
    git(root, "config", "filter.context.clean", "sed s/checkout/canonical/g");
    git(root, "config", "filter.context.smudge", "sed s/canonical/checkout/g");
    git(root, "config", "filter.context.required", "true");
    fs.writeFileSync(
      path.join(root, ".gitattributes"),
      "README.md filter=context\n",
    );
    fs.writeFileSync(path.join(root, "README.md"), "checkout decision\n");
  });
  assert.equal(git(fx.root, "show", "HEAD:README.md"), "canonical decision");
  assert.equal(git(fx.root, "diff", "--name-only", "HEAD"), "");
  plan(fx);
  assert.equal(
    packet(fx).provenance.evidence[0].sha256,
    digest("checkout decision\n"),
  );
  git(fx.root, "config", "filter.context.clean", "false");
  fs.writeFileSync(
    path.join(fx.root, "README.md"),
    "changed checkout decision\n",
  );
  const failure = cli(fx.root, "plan", fx.id, fx.specFile);
  assert.notEqual(failure.status, 0);
  assert.match(failure.stderr, /Cannot verify context/);
});

test("planning refuses unstaged, staged, index-only and untracked selected context", (t) => {
  const fx = fixture(t);
  const file = path.join(fx.root, "README.md");
  const original = fs.readFileSync(file);
  const refused = () => {
    const result = cli(fx.root, "plan", fx.id, fx.specFile);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /baseline/);
  };
  fs.writeFileSync(file, "Dirty decision\n");
  refused();
  git(fx.root, "add", "README.md");
  refused();
  fs.writeFileSync(file, original);
  refused();
  git(fx.root, "rm", "--cached", "-f", "README.md");
  refused();
});

test("cold packet projects recovery guard and coordinator lease scalar identities", (t) => {
  const fx = fixture(t);
  const guard = {
    kind: "run-command-recovery",
    targetNonce: "dead-owner",
    nonce: "guard-owner",
  };
  const lease = {
    runLockNonce: "run-lock",
    pidRole: "coordinator",
    pidSource: "explicit",
    pid: 123,
  };
  const guardPath = path.join(fx.directory, "recovery-lock");
  const leasePath = path.join(fx.root, ".git/factory/global-lock");
  fs.writeFileSync(
    guardPath,
    JSON.stringify({
      ...guard,
      args: ["private-argument"],
      target: { secret: "private-nested" },
    }),
  );
  fs.writeFileSync(leasePath, JSON.stringify(lease));
  const recovered = packet(fx);
  assert.deepEqual(recovered.locks.recovery.owner, guard);
  assert.deepEqual(recovered.locks.integration.owner, lease);
  assert.doesNotMatch(
    JSON.stringify(recovered),
    /private-argument|private-nested/,
  );
});

test("same-spec context reconciliation archives captures and preserves immutable manifests", (t) => {
  const fx = fixture(t);
  plan(fx);
  const worktree = prepare(fx);
  const args = [
    fx.spec.tasks[0].testPlan.command,
    ...fx.spec.tasks[0].testPlan.args,
  ];
  ok(cli(worktree, "capture", fx.id, "T-IMPLEMENT", "red", "--", ...args));
  const first = packet(fx);
  const original = fs.readFileSync(first.provenance.artifactPath);
  plan(fx);
  assert.deepEqual(packet(fx).run.captureProgress, first.run.captureProgress);
  fs.writeFileSync(
    path.join(worktree, "README.md"),
    "Intentional task-owned decision update.\n",
  );
  assert.equal(packet(fx).provenance.status, "drifted");
  // Plan from the initiating checkout must still inspect the assigned worktree.
  plan(fx);
  const reconciled = packet(fx);
  assert.equal(reconciled.provenance.status, "current");
  assert.equal(reconciled.run.specHash, first.run.specHash);
  assert.deepEqual(reconciled.run.captureProgress, {});
  assert.ok(
    reconciled.run.history.some(
      (entry) =>
        entry.type === "capture-progress-archived" && entry.contextChanged,
    ),
  );
  assert.deepEqual(fs.readFileSync(first.provenance.artifactPath), original);
  assert.notEqual(
    reconciled.provenance.artifactPath,
    first.provenance.artifactPath,
  );
  fs.unlinkSync(path.join(worktree, "README.md"));
  assert.equal(packet(fx).provenance.evidence[0].status, "missing");
});

test("legacy state never invents historical context provenance", (t) => {
  const fx = fixture(t);
  plan(fx);
  const state = JSON.parse(fs.readFileSync(fx.state));
  delete state.contextProvenance;
  fs.writeFileSync(fx.state, JSON.stringify(state));
  const recovered = packet(fx);
  assert.equal(recovered.provenance.status, "unavailable");
  assert.equal(recovered.provenance.replanNeeded, true);
  assert.deepEqual(recovered.provenance.evidence, []);
});

test("context reports missing worktree and manifest tampering without writing recovery state", (t) => {
  const fx = fixture(t);
  plan(fx);
  const worktree = prepare(fx);
  const first = packet(fx);
  fs.appendFileSync(first.provenance.artifactPath, " ");
  assert.equal(packet(fx).provenance.status, "unavailable");
  fs.rmSync(worktree, { recursive: true, force: true });
  assert.match(packet(fx).worktreeError, /worktree|missing|exist/i);
});

test("cold packet remains readable under operation locks and reports saved identities without command arguments", (t) => {
  const fx = fixture(t);
  plan(fx);
  const state = JSON.parse(fs.readFileSync(fx.state));
  // Model a persisted interrupted-operation snapshot, not a successful publication.
  state.activeCapture = {
    id: "pending-capture",
    nonce: "capture-nonce",
    host: "fixture",
    pid: 123,
    operation: "capture",
    args: ["private-argument"],
  };
  state.activePublication = {
    stage: "pushed",
    sha: fx.base,
    nonce: "publication-nonce",
  };
  state.publication.stage = "committed";
  state.publication.commitSha = fx.base;
  state.history.push({
    type: "round-archived",
    round: 1,
    candidate: { output: "private-log" },
  });
  state.publication.history.push({
    event: "result",
    outcome: "failed",
    error: "private-diagnostic",
  });
  fs.writeFileSync(fx.state, JSON.stringify(state));
  const owner = {
    runId: fx.id,
    nonce: "owner-nonce",
    host: "fixture",
    pid: 123,
    operation: "capture",
  };
  const lock = path.join(fx.directory, "command-lock");
  fs.writeFileSync(lock, JSON.stringify(owner));
  const before = fs.readFileSync(fx.state);
  const recovered = packet(fx);
  assert.equal(recovered.run.publication.stage, "committed");
  assert.equal(recovered.run.activePublication.stage, "pushed");
  assert.equal(recovered.run.activeCapture.id, "pending-capture");
  assert.equal(recovered.locks.command.owner.nonce, "owner-nonce");
  assert.doesNotMatch(
    JSON.stringify(recovered),
    /private-argument|private-log|private-diagnostic/,
  );
  assert.deepEqual(fs.readFileSync(fx.state), before);
  assert.equal(fs.readFileSync(lock, "utf8"), JSON.stringify(owner));
});

test("context cannot follow an evidence symlink outside its assigned checkout", (t) => {
  const fx = fixture(t);
  plan(fx);
  const worktree = prepare(fx);
  fs.unlinkSync(path.join(worktree, "README.md"));
  fs.symlinkSync(
    path.join(fx.root, "README.md"),
    path.join(worktree, "README.md"),
  );
  assert.equal(packet(fx).provenance.evidence[0].status, "unavailable");
  assert.match(
    cli(fx.root, "plan", fx.id, fx.specFile).stderr,
    /inside|escape/,
  );
});

test("frozen documentation context reconciles after explicit invalidation and can freeze again", (t) => {
  const fx = fixture(t);
  const task = fx.spec.tasks[0];
  task.runtime = false;
  delete task.testPlan;
  task.structuralPlan = {
    reason: "Documentation only",
    command: process.execPath,
    args: ["-e", "console.log('structure verified')"],
  };
  fs.writeFileSync(fx.specFile, JSON.stringify(fx.spec));
  plan(fx);
  const worktree = prepare(fx);
  function freeze(session) {
    const state = packet(fx).run;
    const capture = JSON.parse(
      ok(
        cli(
          worktree,
          "capture",
          fx.id,
          task.id,
          "check",
          "--",
          task.structuralPlan.command,
          ...task.structuralPlan.args,
        ),
      ),
    );
    const report = {
      runId: fx.id,
      round: state.round,
      specHash: state.specHash,
      tree: git(worktree, "write-tree"),
      head: git(worktree, "rev-parse", "HEAD"),
      builderModel: fx.spec.models.builder,
      builderSessionId: session,
      tasks: [
        {
          taskId: task.id,
          nonRuntimeReason: task.structuralPlan.reason,
          structuralCaptureId: capture.id,
          structuralCheck: "structure verified",
        },
      ],
    };
    const reportFile = path.join(fx.root, ".git/candidate.json");
    fs.writeFileSync(reportFile, JSON.stringify(report));
    ok(cli(worktree, "candidate", fx.id, reportFile));
  }
  freeze("ses_context_first");
  fs.writeFileSync(
    path.join(worktree, "README.md"),
    "Reconciled documentation\n",
  );
  git(worktree, "add", "README.md");
  assert.equal(packet(fx).provenance.status, "drifted");
  assert.notEqual(cli(fx.root, "plan", fx.id, fx.specFile).status, 0);
  ok(
    cli(
      fx.root,
      "invalidate",
      fx.id,
      "Intentional documentation reconciliation",
    ),
  );
  plan(fx);
  assert.equal(packet(fx).provenance.status, "current");
  freeze("ses_context_second");
  assert.equal(packet(fx).run.status, "reviewing");
});
