import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs";
import path from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { spawn, spawnSync, execFileSync } from "node:child_process";
import os from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  revokeCaptureLaunch,
  warningCount,
} from "../../.agents/skills/development-factory/scripts/capture.mjs";
import { cleanCases, warningCases } from "./warning-cases.mjs";

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const factory = path.join(
  projectRoot,
  ".agents/skills/development-factory/scripts/factory.mjs",
);
const fixtureRoot = path.join(
  projectRoot,
  "node_modules/.cache/factory-fixtures",
);
const env = Object.fromEntries(
  Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")),
);

function git(root, ...args) {
  return gitRaw(root, ...args).trim();
}

function gitRaw(root, ...args) {
  return execFileSync("git", args, { cwd: root, env, encoding: "utf8" });
}

function fixture(t) {
  fs.mkdirSync(fixtureRoot, { recursive: true });
  const root = fs.mkdtempSync(path.join(fixtureRoot, "factory-contract-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  git(root, "init", "-q", "--template=");
  git(root, "config", "user.name", "Factory Fixture");
  git(root, "config", "user.email", "factory-fixture@example.invalid");
  git(root, "config", "core.hooksPath", path.join(root, ".git/fixture-hooks"));
  fs.writeFileSync(
    path.join(root, "README.md"),
    "fixture baseline\nThis isolated bare fixture remote has no hosted required checks.\n",
  );
  git(root, "add", "README.md");
  const tree = git(root, "write-tree");
  const commit = git(
    root,
    "-c",
    "user.name=Factory Fixture",
    "-c",
    "user.email=factory-fixture@example.invalid",
    "commit-tree",
    tree,
    "-m",
    "fixture baseline",
  );
  git(root, "update-ref", "refs/heads/main", commit);
  git(root, "symbolic-ref", "HEAD", "refs/heads/main");
  const exclude = path.join(
    root,
    git(root, "rev-parse", "--git-path", "info/exclude"),
  );
  fs.mkdirSync(path.dirname(exclude), { recursive: true });
  fs.appendFileSync(exclude, "\n/.factory/\n");
  fs.writeFileSync(
    path.join(root, "package.json"),
    JSON.stringify(
      {
        private: true,
        scripts: {
          "check:all":
            "node -e \"if (process.env.FIXTURE_CHECK_FAIL) process.exit(1); console.log('fixture check:all passed')\"",
        },
      },
      null,
      2,
    ) + "\n",
  );
  git(root, "add", "package.json");
  const baselineTree = git(root, "write-tree");
  const baseline = git(
    root,
    "-c",
    "user.name=Factory Fixture",
    "-c",
    "user.email=factory-fixture@example.invalid",
    "commit-tree",
    baselineTree,
    "-m",
    "fixture baseline with check command",
  );
  git(root, "update-ref", "refs/heads/main", baseline);
  const remote = path.join(root, ".git", "fixture-remote.git");
  git(root, "init", "--bare", "-q", remote);
  git(root, "remote", "add", "origin", remote);
  git(root, "push", "-q", "origin", "main");
  const inputs = path.join(root, ".git", "factory-test-inputs");
  fs.mkdirSync(inputs, { recursive: true });
  const inputFile = path.join(inputs, "request.md");
  fs.writeFileSync(inputFile, "Build the requested fixture behavior.\n");
  return { root, inputs, inputFile };
}

function cli(root, ...args) {
  return spawnSync(process.execPath, [factory, ...args], {
    cwd: root,
    env,
    encoding: "utf8",
    timeout: 15_000,
  });
}

function cliWithEnv(root, extraEnv, ...args) {
  return spawnSync(process.execPath, [factory, ...args], {
    cwd: root,
    env: { ...env, ...extraEnv },
    encoding: "utf8",
    timeout: 15_000,
  });
}

function ok(result) {
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  return result.stdout;
}

function rejects(result, pattern) {
  assert.notEqual(result.status, 0, result.stdout);
  assert.match(result.stderr, pattern);
}

function writeJson(file, value) {
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
  return file;
}

function runLockOwner(fx, nonce, overrides = {}) {
  return {
    runId: fx.id,
    nonce,
    host: os.hostname(),
    pid: 99999999,
    operation: "candidate",
    acquiredAt: new Date().toISOString(),
    ...overrides,
  };
}

function assertNoControlSequences(text) {
  assert.doesNotMatch(
    text,
    /[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u061c\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/,
  );
}

function recoveryPaths(fx) {
  const runDirectory = path.join(fx.root, ".git/factory/runs", fx.id);
  return {
    runDirectory,
    runLock: path.join(runDirectory, "command-lock"),
    guard: path.join(runDirectory, "recovery-lock"),
    recoveryDirectory: path.join(runDirectory, "artifacts/recovery"),
  };
}

function reportPath(fx, name, value) {
  return writeJson(path.join(fx.inputs, name), value);
}

function plan() {
  const assertion =
    "const fs = require('node:fs'); const assert = require('node:assert/strict'); assert.ok(fs.existsSync('value.txt'), 'implemented value should exist'); assert.equal(fs.readFileSync('value.txt', 'utf8'), 'implemented\\n');";
  return {
    schemaVersion: 1,
    actor: "Factory fixture builder",
    problem: "The fixture value is absent before implementation.",
    outcome:
      "The fixture contains the expected value and passes its assertion.",
    context: "A small contract-test feature.",
    contextEvidence: [
      {
        path: "README.md",
        establishes:
          "Fixture baseline behavior and its no-hosted-check test setup.",
      },
    ],
    scope: ["Implement the fixture value."],
    nonGoals: ["Publish fixture source."],
    assumptions: [],
    blockingQuestions: [],
    acceptanceCriteria: [
      {
        id: "AC-VALUE",
        given: "The fixture value is absent.",
        when: "The task assertion runs after implementation.",
        then: "value.txt contains the expected value.",
      },
    ],
    tasks: [
      {
        id: "T-VALUE",
        description: "Add the requested value.",
        runtime: true,
        dependsOn: [],
        paths: ["value.txt"],
        criteria: ["AC-VALUE"],
        testPlan: { command: "node", args: ["-e", assertion] },
      },
    ],
    ux: {
      actor: "Factory fixture builder",
      steps: ["Run the assertion."],
      recovery: [],
      states: [],
    },
    uiRelevant: true,
    ui: {
      reason: "The fixture contract has a UI review surface.",
      routes: [],
      viewports: [],
      states: [],
    },
    security: {
      boundaries: ["Fixture-local files only."],
      checks: ["No network mutation."],
    },
    verification: ["npm run check:all"],
    compatibility: "No migration or platform constraints.",
    publication: {
      authorizedBy: "Isolated test fixture only.",
      remote: "origin",
      target: "main",
      hostedChecks: {
        state: "not-configured",
        required: [],
        evidence: {
          path: "README.md",
          establishes: "The local bare fixture remote has no hosted checks.",
        },
      },
    },
    models: {
      builder: "vendor/builder#fast",
      security: "opencode-go/security#careful",
      ux: "opencode-go/ux",
      ui: "opencode-go/ui",
      consistency: "opencode-go/consistency",
      approver: "vendor/approver",
      specWriter: "vendor/spec-writer",
    },
  };
}

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, canonical(value[key])]),
    );
  return value;
}

function specHash(spec) {
  return createHash("sha256")
    .update(JSON.stringify(canonical(spec)))
    .digest("hex");
}

function initialize(fx, spec = plan(), { maxRepairRounds } = {}) {
  const args = ["init", fx.inputFile, "fixture-run"];
  if (maxRepairRounds !== undefined) args.push(String(maxRepairRounds));
  const init = JSON.parse(ok(cli(fx.root, ...args)));
  const id = init.id;
  fx = { ...fx, spec };
  const specFile = reportPath(fx, `spec-${id}.json`, spec);
  ok(cli(fx.root, "plan", id, specFile));
  ok(cli(fx.root, "prepare", id));
  return {
    ...fx,
    id,
    worktree: path.join(fx.root, ".factory/worktrees", id),
  };
}

function capture(fx, target, phase, command, args) {
  const result = cli(
    fx.root,
    "capture",
    fx.id,
    target,
    phase,
    "--",
    command,
    ...args,
  );
  return JSON.parse(ok(result));
}

function stageTask(fx) {
  const testPlan = fx.spec.tasks[0].testPlan;
  fs.rmSync(path.join(fx.worktree, "value.txt"), { force: true });
  const red = capture(fx, "T-VALUE", "red", testPlan.command, testPlan.args);
  fs.writeFileSync(path.join(fx.worktree, "value.txt"), "implemented\n");
  const green = capture(
    fx,
    "T-VALUE",
    "green",
    testPlan.command,
    testPlan.args,
  );
  return {
    taskId: "T-VALUE",
    red: {
      captureId: red.id,
      reason: "behavior",
      assertion: "implemented value should exist",
    },
    green: {
      captureId: green.id,
    },
  };
}

function stageCandidate(fx, extraFiles = []) {
  const tasks = fx.spec.tasks.map((task) =>
    task.runtime ? stageTask(fx) : { taskId: task.id },
  );
  for (const [file, content] of extraFiles)
    fs.writeFileSync(path.join(fx.worktree, file), content);
  if (fx.spec.tasks.some((task) => task.runtime))
    git(fx.worktree, "add", "value.txt", ...extraFiles.map(([file]) => file));
  for (const [index, task] of fx.spec.tasks.entries()) {
    if (!task.runtime) continue;
    const verification = capture(
      fx,
      task.id,
      "check",
      task.testPlan.command,
      task.testPlan.args,
    );
    tasks[index].verificationCaptureId = verification.id;
  }
  return {
    runId: fx.id,
    round: JSON.parse(ok(cli(fx.root, "status", fx.id))).round,
    tree: git(fx.worktree, "write-tree"),
    head: git(fx.worktree, "rev-parse", "HEAD"),
    specHash: specHash(fx.spec),
    builderModel: fx.spec.models.builder,
    builderSessionId: `builder-session-${fx.id}-${randomUUID()}`,
    tasks,
  };
}

function submitCandidate(fx, override = {}) {
  const report = { ...stageCandidate(fx), ...override };
  const file = reportPath(
    fx,
    `candidate-${fx.id}-${report.round}.json`,
    report,
  );
  ok(cli(fx.root, "candidate", fx.id, file));
  return report;
}

function reviewReport(
  fx,
  candidate,
  role,
  round = candidate.round,
  session = `${role}-session-${fx.id}-round-${round}`,
) {
  const proof = [
    {
      kind: "inspection",
      description: `Reviewed ${role} acceptance criteria and candidate.`,
    },
  ];
  if (role === "ui") {
    const screenshot = path.join(
      fx.root,
      ".git/factory/runs",
      fx.id,
      "artifacts/ui-review.png",
    );
    const bytes = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aV1sAAAAASUVORK5CYII=",
      "base64",
    );
    fs.writeFileSync(screenshot, bytes);
    proof.push({
      kind: "computer-use",
      description: "Opened the UI and exercised the primary interaction.",
      screenshot: "artifacts/ui-review.png",
      screenshotSha256: createHash("sha256").update(bytes).digest("hex"),
      transport: "coordinator-relay",
      operatorSessionId: "fixture-coordinator",
      url: "http://127.0.0.1:3000/fixture",
      viewport: "1280x800",
      actions: [
        "Open fixture route",
        "Click primary action",
        "Observe success state",
      ],
    });
  }
  if (role === "consistency") {
    const gate = fx.gateCapture;
    if (gate)
      proof.push({
        kind: "check:all",
        command: "npm run check:all",
        exitCode: 0,
        warnings: 0,
        description: "check:all completed with zero warnings.",
        output: gate.stdoutPath,
        captureId: gate.id,
      });
  }
  return {
    runId: fx.id,
    round,
    role,
    tree: candidate.tree,
    head: candidate.head,
    specHash: candidate.specHash,
    model: fx.spec.models[role],
    builderSessionId: candidate.builderSessionId,
    sessionId: session,
    verdict: "pass",
    applicabilityReason: "The review criteria apply to the requested feature.",
    positives: ["The report is bound to the current candidate."],
    findings: [],
    proof,
  };
}

function submitReview(fx, candidate, role, options = {}) {
  const report = {
    ...reviewReport(fx, candidate, role, options.round, options.session),
    ...options.override,
  };
  const file = reportPath(
    fx,
    `${role}-${fx.id}-${report.round}-${report.sessionId}.json`,
    report,
  );
  return {
    report,
    result: cli(options.cwd ?? fx.root, "review", fx.id, role, file),
  };
}

function submitAllReviews(fx, candidate, options = {}) {
  ensureGateCapture(fx, candidate);
  for (const role of ["security", "ux", "ui", "consistency"]) {
    const result = submitReview(fx, candidate, role, options[role]);
    ok(result.result);
  }
}

function ensureGateCapture(fx, candidate) {
  if (candidate.round !== fx.gateCapture?.round)
    fx.gateCapture = capture(fx, "gate", "check", "npm", ["run", "check:all"]);
}

function approverReport(fx, candidate, verdict = "approve") {
  return {
    runId: fx.id,
    round: candidate.round,
    tree: candidate.tree,
    head: candidate.head,
    specHash: candidate.specHash,
    model: fx.spec.models.approver,
    sessionId: `approver-session-${fx.id}-${candidate.round}`,
    verdict,
    ...(verdict === "blocked"
      ? { reason: "The required capability is unavailable." }
      : {}),
    proof: [
      {
        description: `Approver recorded ${verdict} after checking the required evidence.`,
      },
    ],
  };
}

function decide(fx, candidate, verdict = "approve") {
  const file = reportPath(
    fx,
    `approver-${fx.id}-${candidate.round}.json`,
    approverReport(fx, candidate, verdict),
  );
  return cli(fx.root, "decide", fx.id, file);
}

test("factory helper approves a shared-model tree-bound lifecycle with separate role sessions", (t) => {
  const spec = plan();
  for (const role of Object.keys(spec.models)) {
    spec.models[role] = "opencode-go/deepseek-v4.1-flash#high";
  }
  const fx = initialize(fixture(t), spec);
  const candidate = submitCandidate(fx);
  submitAllReviews(fx, candidate);
  ok(decide(fx, candidate));
  const approved = JSON.parse(ok(cli(fx.root, "assert-approved", fx.id)));
  assert.equal(approved.approved, true);
  assert.equal(approved.tree, candidate.tree);
  assert.equal(
    JSON.parse(ok(cli(fx.root, "status", fx.id))).status,
    "approved",
  );
  assert.ok(
    fs.existsSync(
      path.join(
        fx.root,
        ".git/factory/runs",
        fx.id,
        "artifacts/round-1/security.json",
      ),
    ),
  );
});

test("decision rejects missing reviews and stale candidate trees", (t) => {
  const missing = initialize(fixture(t));
  const missingCandidate = submitCandidate(missing);
  rejects(decide(missing, missingCandidate), /missing security review/);

  const stale = initialize(fixture(t));
  const candidate = submitCandidate(stale);
  fs.writeFileSync(
    path.join(stale.worktree, "value.txt"),
    "mutated after candidate\n",
  );
  git(stale.worktree, "add", "value.txt");
  rejects(
    submitReview(stale, candidate, "security").result,
    /Candidate report tree\/HEAD|Candidate tree\/HEAD changed/,
  );
});

test("leading porcelain whitespace blocks candidate and post-approval assertions", (t) => {
  const candidateFx = initialize(fixture(t));
  const candidate = stageCandidate(candidateFx);
  const candidateFile = reportPath(
    candidateFx,
    "unstaged-candidate.json",
    candidate,
  );
  fs.appendFileSync(path.join(candidateFx.worktree, "README.md"), "unstaged\n");
  assert.match(
    gitRaw(candidateFx.worktree, "status", "--porcelain=v1"),
    /^ M README\.md/m,
  );
  rejects(
    cli(candidateFx.root, "candidate", candidateFx.id, candidateFile),
    /unstaged or untracked changes/,
  );

  const approvedFx = initialize(fixture(t));
  const approvedCandidate = submitCandidate(approvedFx);
  submitAllReviews(approvedFx, approvedCandidate);
  ok(decide(approvedFx, approvedCandidate));
  fs.appendFileSync(path.join(approvedFx.worktree, "README.md"), "unstaged\n");
  rejects(
    cli(approvedFx.root, "assert-approved", approvedFx.id),
    /unstaged or untracked changes/,
  );
});

test("run commands resolve stored worktree from any linked worktree and prepare is idempotent", (t) => {
  const fx = initialize(fixture(t));
  const state = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  const auxiliary = path.join(fx.root, ".factory/worktrees", `aux-${fx.id}`);
  git(
    fx.root,
    "worktree",
    "add",
    "-b",
    `factory/aux-${fx.id}`,
    auxiliary,
    state.baseHead,
  );
  const prepared = JSON.parse(ok(cli(auxiliary, "prepare", fx.id)));
  assert.equal(prepared.worktree, fx.worktree);
  assert.equal(JSON.parse(ok(cli(auxiliary, "status", fx.id))).id, fx.id);
  const candidate = stageCandidate(fx);
  const candidateFile = reportPath(
    fx,
    "candidate-from-worktree.json",
    candidate,
  );
  ok(cli(auxiliary, "candidate", fx.id, candidateFile));
  const security = submitReview(fx, candidate, "security", { cwd: auxiliary });
  ok(security.result);
});

test("prepare recovers only an exact registered worktree at the recorded base", (t) => {
  const fx = fixture(t);
  const id = JSON.parse(ok(cli(fx.root, "init", fx.inputFile, "recovery"))).id;
  const spec = plan();
  const specFile = reportPath(fx, "recovery-spec.json", spec);
  ok(cli(fx.root, "plan", id, specFile));
  const state = JSON.parse(ok(cli(fx.root, "status", id)));
  const worktree = path.join(fx.root, ".factory/worktrees", id);
  git(
    fx.root,
    "worktree",
    "add",
    "-b",
    `factory/${id}`,
    worktree,
    state.baseHead,
  );
  const recovered = JSON.parse(ok(cli(worktree, "prepare", id)));
  assert.equal(recovered.worktree, worktree);
  assert.equal(JSON.parse(ok(cli(fx.root, "status", id))).prepared, true);

  const unrelated = fixture(t);
  const unrelatedId = JSON.parse(
    ok(cli(unrelated.root, "init", unrelated.inputFile, "unrelated-path")),
  ).id;
  const unrelatedSpec = reportPath(unrelated, "unrelated-spec.json", plan());
  ok(cli(unrelated.root, "plan", unrelatedId, unrelatedSpec));
  const unrelatedPath = path.join(
    unrelated.root,
    ".factory/worktrees",
    unrelatedId,
  );
  fs.mkdirSync(unrelatedPath, { recursive: true });
  fs.writeFileSync(path.join(unrelatedPath, "marker"), "unregistered\n");
  rejects(
    cli(unrelated.root, "prepare", unrelatedId),
    /not the registered run branch/,
  );
  assert.equal(
    JSON.parse(ok(cli(unrelated.root, "status", unrelatedId))).prepared,
    false,
  );

  const dirty = fixture(t);
  const dirtyId = JSON.parse(
    ok(cli(dirty.root, "init", dirty.inputFile, "dirty-base")),
  ).id;
  const dirtySpec = reportPath(dirty, "dirty-spec.json", plan());
  ok(cli(dirty.root, "plan", dirtyId, dirtySpec));
  fs.appendFileSync(path.join(dirty.root, "README.md"), "unrelated edit\n");
  rejects(
    cli(dirty.root, "prepare", dirtyId),
    /baseline repository must be clean/,
  );
});

test("plan permits shared underlying models and enforces unique task IDs", (t) => {
  const fx = fixture(t);
  const dependent = plan();
  dependent.models.builder = "opencode-go/builder#fast";
  dependent.models.security = "opencode-go/builder#other-variant";
  const dependentFile = reportPath(fx, "dependent-models.json", dependent);
  const run = JSON.parse(
    ok(cli(fx.root, "init", fx.inputFile, "dependent")),
  ).id;
  ok(cli(fx.root, "plan", run, dependentFile));
  dependent.models.builder = "opencode-go/deepseek-v4.1-flash#high";
  dependent.models.security = dependent.models.builder;
  ok(cli(fx.root, "plan", run, reportPath(fx, "same-model.json", dependent)));

  const duplicate = plan();
  duplicate.tasks.push({ ...duplicate.tasks[0] });
  const duplicateFile = reportPath(fx, "duplicate-tasks.json", duplicate);
  const duplicateRun = JSON.parse(
    ok(cli(fx.root, "init", fx.inputFile, "duplicate")),
  ).id;
  rejects(
    cli(fx.root, "plan", duplicateRun, duplicateFile),
    /Duplicate spec task ID/,
  );

  const aliased = plan();
  aliased.models.builder = "openai/gpt-6-luna#high";
  aliased.models.security = "opencode-go/gpt-6-luna#low";
  const aliasedFile = reportPath(fx, "provider-aliased-models.json", aliased);
  const aliasedRun = JSON.parse(
    ok(cli(fx.root, "init", fx.inputFile, "aliased-models")),
  ).id;
  ok(cli(fx.root, "plan", aliasedRun, aliasedFile));
});

test("plan requires at least one task and an explicit runtime classification", (t) => {
  for (const spec of [
    { ...plan(), tasks: [] },
    {
      ...plan(),
      tasks: [{ id: "T-IMPLICIT", description: "No runtime field." }],
    },
  ]) {
    const fx = fixture(t);
    const id = JSON.parse(
      ok(cli(fx.root, "init", fx.inputFile, "strict-plan")),
    ).id;
    const file = reportPath(fx, `strict-${id}.json`, spec);
    rejects(
      cli(fx.root, "plan", id, file),
      /tasks must be non-empty|runtime must be boolean/,
    );
  }
});

test("plan enforces the strict versioned schema, existing evidence paths, criterion mappings, and acyclic dependencies", (t) => {
  const invalidCases = [
    [{ schemaVersion: 2 }, /schemaVersion must equal 1/],
    [{ extraField: true }, /unknown spec field extraField/],
    [
      {
        contextEvidence: [
          { path: "missing-source.md", establishes: "Not present." },
        ],
      },
      /must reference an existing repository path/,
    ],
    [{ acceptanceCriteria: [] }, /acceptanceCriteria must be non-empty/],
    [
      { tasks: [{ ...plan().tasks[0], criteria: ["AC-MISSING"] }] },
      /unknown criterion AC-MISSING/,
    ],
    [
      { tasks: [{ ...plan().tasks[0], dependsOn: ["T-OTHER"] }] },
      /unknown dependency T-OTHER/,
    ],
  ];
  for (const [override, expected] of invalidCases) {
    const fx = fixture(t);
    const spec = { ...plan(), ...override };
    const id = JSON.parse(
      ok(cli(fx.root, "init", fx.inputFile, "strict-schema")),
    ).id;
    rejects(
      cli(fx.root, "plan", id, reportPath(fx, `invalid-spec-${id}.json`, spec)),
      expected,
    );
  }

  const cyclic = plan();
  cyclic.tasks[0].dependsOn = ["T-OTHER"];
  cyclic.tasks.push({
    ...cyclic.tasks[0],
    id: "T-OTHER",
    description: "A dependent fixture task.",
    dependsOn: ["T-VALUE"],
    criteria: ["AC-VALUE"],
  });
  const fx = fixture(t);
  const id = JSON.parse(
    ok(cli(fx.root, "init", fx.inputFile, "cyclic-schema")),
  ).id;
  rejects(
    cli(fx.root, "plan", id, reportPath(fx, "cyclic-spec.json", cyclic)),
    /dependency cycle/,
  );
});

test("plan validates documented npm scripts and rejects alternative package managers", (t) => {
  const invalid = [
    [
      (spec) => {
        spec.tasks[0].testPlan = { command: "pnpm", args: ["test"] };
      },
      /documents npm commands/,
    ],
    [
      (spec) => {
        spec.tasks[0].testPlan = {
          command: "npm",
          args: ["run", "missing:script"],
        };
      },
      /undocumented npm script missing:script/,
    ],
    [
      (spec) => {
        spec.verification = ["pnpm run check:all"];
      },
      /undocumented package manager/,
    ],
    [
      (spec) => {
        spec.verification = ["npm run missing:script"];
      },
      /undocumented npm script missing:script/,
    ],
    [
      (spec) => {
        spec.tasks[0].testPlan = {
          command: "npm run check:all",
          args: [],
        };
      },
      /one executable/,
    ],
  ];
  for (const [mutate, expected] of invalid) {
    const fx = fixture(t);
    const spec = plan();
    mutate(spec);
    const id = JSON.parse(
      ok(cli(fx.root, "init", fx.inputFile, "command-plan")),
    ).id;
    rejects(
      cli(
        fx.root,
        "plan",
        id,
        reportPath(fx, `invalid-command-${id}.json`, spec),
      ),
      expected,
    );
  }

  const fx = fixture(t);
  const valid = plan();
  valid.tasks[0].testPlan = { command: "npm", args: ["run", "check:all"] };
  const id = JSON.parse(
    ok(cli(fx.root, "init", fx.inputFile, "documented-command")),
  ).id;
  ok(
    cli(fx.root, "plan", id, reportPath(fx, "documented-command.json", valid)),
  );
});

test("publication binds the inspected remote URL instead of trusting a mutable remote name", (t) => {
  const fx = initialize(fixture(t));
  git(
    fx.root,
    "remote",
    "set-url",
    "origin",
    path.join(fx.root, ".git/other-remote.git"),
  );
  rejects(
    cli(fx.root, "publication", fx.id, "committed", "1".repeat(40)),
    /remote URL changed after planning/,
  );
});

test("changing the planned spec archives stale capture progress and permits fresh phase evidence", (t) => {
  const fx = initialize(fixture(t));
  const taskPlan = fx.spec.tasks[0].testPlan;
  const oldRed = capture(fx, "T-VALUE", "red", taskPlan.command, taskPlan.args);
  let state = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.equal(state.captureProgress["T-VALUE"].redCaptureId, oldRed.id);

  const revised = {
    ...fx.spec,
    outcome: "A revised but still testable outcome.",
  };
  ok(
    cli(
      fx.root,
      "plan",
      fx.id,
      reportPath(fx, "revised-capture-spec.json", revised),
    ),
  );
  state = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.deepEqual(state.captureProgress, {});
  assert.ok(
    state.history.some(
      (event) =>
        event.type === "capture-progress-archived" &&
        event.captureProgress["T-VALUE"].redCaptureId === oldRed.id,
    ),
  );

  const newRed = capture(fx, "T-VALUE", "red", taskPlan.command, taskPlan.args);
  assert.notEqual(newRed.id, oldRed.id);
  assert.equal(newRed.specHash, state.specHash);
});

test("capture records argument-array execution, output hashes, tree snapshots, and immutable IDs", (t) => {
  const fx = initialize(fixture(t));
  const testPlan = fx.spec.tasks[0].testPlan;
  rejects(
    cli(
      fx.root,
      "capture",
      fx.id,
      "T-VALUE",
      "green",
      "--",
      testPlan.command,
      ...testPlan.args,
    ),
    /green capture requires its red capture first/,
  );
  const red = capture(fx, "T-VALUE", "red", testPlan.command, testPlan.args);
  assert.equal(red.exitCode, 1);
  assert.match(
    fs.readFileSync(
      path.join(fx.root, ".git/factory/runs", fx.id, red.stderrPath),
      "utf8",
    ),
    /implemented value should exist/,
  );
  assert.equal(red.before.head, red.after.head);
  assert.deepEqual(red.before.mergeHeads, []);
  assert.deepEqual(red.after.mergeHeads, []);
  assert.equal(red.before.branch, `factory/${fx.id}`);
  assert.equal(red.after.branch, `factory/${fx.id}`);
  assert.match(red.sha256, /^[a-f0-9]{64}$/);
  const record = path.join(fx.root, ".git/factory/runs", fx.id, red.recordPath);
  assert.equal(fs.existsSync(record), true);
  const retry = capture(fx, "T-VALUE", "red", testPlan.command, testPlan.args);
  assert.notEqual(retry.id, red.id);
  assert.equal(JSON.parse(fs.readFileSync(record, "utf8")).id, red.id);
});

test("failed GREEN can retry in the same round while preserving RED and all attempts", (t) => {
  const fx = initialize(fixture(t));
  const testPlan = fx.spec.tasks[0].testPlan;
  const red = capture(fx, "T-VALUE", "red", testPlan.command, testPlan.args);
  fs.writeFileSync(path.join(fx.worktree, "value.txt"), "wrong value\n");
  const green = capture(
    fx,
    "T-VALUE",
    "green",
    testPlan.command,
    testPlan.args,
  );
  assert.notEqual(green.exitCode, 0);
  rejects(
    cli(
      fx.root,
      "capture",
      fx.id,
      "T-VALUE",
      "red",
      "--",
      testPlan.command,
      ...testPlan.args,
    ),
    /cannot replace RED after GREEN/,
  );
  fs.writeFileSync(path.join(fx.worktree, "value.txt"), "implemented\n");
  const retry = capture(
    fx,
    "T-VALUE",
    "green",
    testPlan.command,
    testPlan.args,
  );
  assert.equal(retry.exitCode, 0);
  const state = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.equal(state.round, 1);
  assert.equal(state.captureProgress["T-VALUE"].redCaptureId, red.id);
  assert.equal(state.captureProgress["T-VALUE"].greenCaptureId, retry.id);
  assert.ok(
    state.history.some(
      (event) => event.captureId === green.id && event.exitCode !== 0,
    ),
  );
});

test("candidate rejects modified capture outputs even when the report still names the original ID", (t) => {
  const fx = initialize(fixture(t));
  const candidate = stageCandidate(fx);
  const runDir = path.join(fx.root, ".git/factory/runs", fx.id);
  const red = JSON.parse(
    fs.readFileSync(
      path.join(
        runDir,
        "artifacts/captures",
        `${candidate.tasks[0].red.captureId}.json`,
      ),
      "utf8",
    ),
  );
  fs.appendFileSync(path.join(runDir, red.stderrPath), "tampered output\n");
  rejects(
    cli(
      fx.root,
      "candidate",
      fx.id,
      reportPath(fx, "tampered-capture.json", candidate),
    ),
    /output hash does not match/,
  );
});

test("latest final check supersedes older success and frozen tasks cannot recapture", (t) => {
  const fx = initialize(fixture(t));
  const candidate = stageCandidate(fx);
  const plan = fx.spec.tasks[0].testPlan;
  const retry = capture(fx, "T-VALUE", "check", plan.command, plan.args);
  rejects(
    cli(
      fx.root,
      "candidate",
      fx.id,
      reportPath(fx, "old-check.json", candidate),
    ),
    /recorded red then green capture order/,
  );
  candidate.tasks[0].verificationCaptureId = retry.id;
  ok(
    cli(
      fx.root,
      "candidate",
      fx.id,
      reportPath(fx, "new-check.json", candidate),
    ),
  );
  rejects(
    cli(
      fx.root,
      "capture",
      fx.id,
      "T-VALUE",
      "check",
      "--",
      plan.command,
      ...plan.args,
    ),
    /require building status/,
  );
});

test("UI evidence requires retained image bytes and detects later tampering and path escape", (t) => {
  const fx = initialize(fixture(t));
  const candidate = submitCandidate(fx);
  const report = reviewReport(fx, candidate, "ui");
  const proof = report.proof.find((item) => item.kind === "computer-use");
  const original = proof.screenshot;
  const run = path.join(fx.root, ".git/factory/runs", fx.id);
  const submit = () =>
    cli(
      fx.root,
      "review",
      fx.id,
      "ui",
      reportPath(fx, "image-review.json", report),
    );
  proof.screenshot = "artifacts/missing.png";
  rejects(submit(), /screenshot must exist/);
  proof.screenshot = path.join(fx.root, "README.md");
  rejects(submit(), /stay inside run artifacts/);
  proof.screenshot = original;
  fs.appendFileSync(path.join(run, original), "tamper");
  rejects(submit(), /hash does not match/);
});

test("consistency cannot hide a later failed gate behind an older passing capture", (t) => {
  const fx = initialize(fixture(t));
  const candidate = submitCandidate(fx);
  ensureGateCapture(fx, candidate);
  ok(
    cliWithEnv(
      fx.root,
      { FIXTURE_CHECK_FAIL: "1" },
      "capture",
      fx.id,
      "gate",
      "check",
      "--",
      "npm",
      "run",
      "check:all",
    ),
  );
  rejects(
    submitReview(fx, candidate, "consistency").result,
    /latest gate check capture/,
  );
  fx.gateCapture = capture(fx, "gate", "check", "npm", ["run", "check:all"]);
  ok(submitReview(fx, candidate, "consistency").result);
});

test("runtime task verification captures bind each task to the final candidate tree", (t) => {
  const valid = initialize(fixture(t));
  const candidate = stageCandidate(valid);
  const candidateFile = reportPath(valid, "final-task-check.json", candidate);
  ok(cli(valid.root, "candidate", valid.id, candidateFile));
  const check = JSON.parse(
    fs.readFileSync(
      path.join(
        valid.root,
        ".git/factory/runs",
        valid.id,
        "artifacts/captures",
        `${candidate.tasks[0].verificationCaptureId}.json`,
      ),
      "utf8",
    ),
  );
  assert.equal(check.before.tree, candidate.tree);
  assert.equal(check.after.tree, candidate.tree);

  const stale = initialize(fixture(t));
  const staleCandidate = stageCandidate(stale);
  fs.writeFileSync(
    path.join(stale.worktree, "value.txt"),
    "later task changed the tree\n",
  );
  git(stale.worktree, "add", "value.txt");
  staleCandidate.tree = git(stale.worktree, "write-tree");
  rejects(
    cli(
      stale.root,
      "candidate",
      stale.id,
      reportPath(stale, "stale-final-check.json", staleCandidate),
    ),
    /final task verification capture.*candidate tree\/HEAD/,
  );
});

test("sequential runtime tasks preserve their own RED/GREEN trees and bind all final checks to the combined candidate", (t) => {
  function twoTaskSpec() {
    const firstAssertion =
      "const fs=require('node:fs'); const assert=require('node:assert/strict'); assert.ok(fs.existsSync('value.txt'),'first value exists'); assert.equal(fs.readFileSync('value.txt','utf8'),'one\\n');";
    const secondAssertion =
      "const fs=require('node:fs'); const assert=require('node:assert/strict'); assert.ok(fs.existsSync('second.txt'),'second value exists'); assert.equal(fs.readFileSync('second.txt','utf8'),'two\\n');";
    const spec = plan();
    spec.tasks[0] = {
      ...spec.tasks[0],
      id: "T-FIRST",
      paths: ["value.txt"],
      testPlan: { command: "node", args: ["-e", firstAssertion] },
    };
    spec.tasks.push({
      id: "T-SECOND",
      description: "Add the second sequential value.",
      runtime: true,
      dependsOn: ["T-FIRST"],
      paths: ["second.txt"],
      criteria: ["AC-VALUE"],
      testPlan: { command: "node", args: ["-e", secondAssertion] },
    });
    return spec;
  }

  function runTasks(fx, keepFirstCheckStale) {
    const firstPlan = fx.spec.tasks[0].testPlan;
    const secondPlan = fx.spec.tasks[1].testPlan;
    const firstRed = capture(
      fx,
      "T-FIRST",
      "red",
      firstPlan.command,
      firstPlan.args,
    );
    fs.writeFileSync(path.join(fx.worktree, "value.txt"), "one\n");
    const firstGreen = capture(
      fx,
      "T-FIRST",
      "green",
      firstPlan.command,
      firstPlan.args,
    );
    git(fx.worktree, "add", "value.txt");
    const firstTree = git(fx.worktree, "write-tree");
    const firstFinalCheck = keepFirstCheckStale
      ? capture(fx, "T-FIRST", "check", firstPlan.command, firstPlan.args)
      : null;

    const secondRed = capture(
      fx,
      "T-SECOND",
      "red",
      secondPlan.command,
      secondPlan.args,
    );
    fs.writeFileSync(path.join(fx.worktree, "second.txt"), "two\n");
    const secondGreen = capture(
      fx,
      "T-SECOND",
      "green",
      secondPlan.command,
      secondPlan.args,
    );
    git(fx.worktree, "add", "second.txt");
    git(fx.worktree, "add", "value.txt");
    const tree = git(fx.worktree, "write-tree");
    const firstVerification =
      firstFinalCheck ??
      capture(fx, "T-FIRST", "check", firstPlan.command, firstPlan.args);
    const secondVerification = capture(
      fx,
      "T-SECOND",
      "check",
      secondPlan.command,
      secondPlan.args,
    );
    const report = {
      runId: fx.id,
      round: JSON.parse(ok(cli(fx.root, "status", fx.id))).round,
      tree,
      head: git(fx.worktree, "rev-parse", "HEAD"),
      specHash: specHash(fx.spec),
      builderModel: fx.spec.models.builder,
      builderSessionId: `multi-task-builder-${fx.id}`,
      tasks: [
        {
          taskId: "T-FIRST",
          red: {
            captureId: firstRed.id,
            reason: "behavior",
            assertion: "first value exists",
          },
          green: { captureId: firstGreen.id },
          verificationCaptureId: firstVerification.id,
        },
        {
          taskId: "T-SECOND",
          red: {
            captureId: secondRed.id,
            reason: "behavior",
            assertion: "second value exists",
          },
          green: { captureId: secondGreen.id },
          verificationCaptureId: secondVerification.id,
        },
      ],
    };
    return { report, firstTree };
  }

  const valid = initialize(fixture(t), twoTaskSpec());
  const { report, firstTree } = runTasks(valid, false);
  assert.notEqual(firstTree, report.tree);
  const firstRedRecord = JSON.parse(
    fs.readFileSync(
      path.join(
        valid.root,
        ".git/factory/runs",
        valid.id,
        "artifacts/captures",
        `${report.tasks[0].red.captureId}.json`,
      ),
      "utf8",
    ),
  );
  const secondRedRecord = JSON.parse(
    fs.readFileSync(
      path.join(
        valid.root,
        ".git/factory/runs",
        valid.id,
        "artifacts/captures",
        `${report.tasks[1].red.captureId}.json`,
      ),
      "utf8",
    ),
  );
  assert.notEqual(firstRedRecord.before.tree, secondRedRecord.before.tree);
  ok(
    cli(
      valid.root,
      "candidate",
      valid.id,
      reportPath(valid, "multi-task-candidate.json", report),
    ),
  );

  const stale = initialize(fixture(t), twoTaskSpec());
  const staleCandidate = runTasks(stale, true).report;
  rejects(
    cli(
      stale.root,
      "candidate",
      stale.id,
      reportPath(stale, "stale-first-final-check.json", staleCandidate),
    ),
    /final task verification capture must match the final candidate tree\/HEAD/,
  );
});

test("warning counting matches the project gate markers and ignores clean summaries", () => {
  for (const diagnostic of warningCases)
    assert.equal(warningCount(diagnostic), 1, diagnostic);
  for (const summary of cleanCases)
    assert.equal(warningCount(summary), 0, summary);
});

test("candidate requires behavioral red evidence and a passing green result", (t) => {
  const fx = initialize(fixture(t));
  const bad = stageCandidate(fx);
  bad.tasks[0].red.reason = "tool-failure";
  let file = reportPath(fx, "tool-failure.json", bad);
  rejects(
    cli(fx.root, "candidate", fx.id, file),
    /classify the failure as behavior/,
  );
  bad.tasks[0].red.reason = "behavior";
  bad.tasks[0].green.captureId = "00000000-0000-4000-8000-000000000000";
  file = reportPath(fx, "green-failure.json", bad);
  rejects(
    cli(fx.root, "candidate", fx.id, file),
    /capture evidence .* does not exist|missing capture/,
  );
});

test("candidate recognizes ANSI-colored assertion diagnostics without accepting setup failures", (t) => {
  for (const behavioral of [true, false]) {
    const spec = plan();
    const diagnostic = behavioral
      ? "\u001b[2mexpect(\u001b[22m\u001b[31mreceived\u001b[39m\u001b[2m).toBeInTheDocument()\u001b[22m"
      : "\u001b[31mError: Cannot find module\u001b[39m";
    spec.tasks[0].testPlan.args = [
      "-e",
      `const fs = require('node:fs'); if (!fs.existsSync('value.txt')) { console.error(${JSON.stringify(diagnostic)}); process.exit(1); }`,
    ];
    const fx = initialize(fixture(t), spec);
    const candidate = stageCandidate(fx);
    candidate.tasks[0].red.assertion = behavioral
      ? "expect(received).toBeInTheDocument()"
      : "Error: Cannot find module";
    const file = reportPath(fx, "colored-red.json", candidate);
    const result = cli(fx.root, "candidate", fx.id, file);
    if (behavioral) ok(result);
    else rejects(result, /assertion failure diagnostic/);
  }
});

test("candidate binds task captures, builder identity, argument arrays, and capture order", (t) => {
  const cases = [
    [{ builderModel: "vendor/other" }, /builderModel/],
    [{ builderSessionId: "" }, /builderSessionId/],
    [{ specHash: "0".repeat(64) }, /specHash/],
    [
      {
        tasks: [
          {
            taskId: "T-VALUE",
            red: {
              captureId: "00000000-0000-4000-8000-000000000000",
              reason: "behavior",
              assertion: "implemented value should exist",
            },
            green: { captureId: "00000000-0000-4000-8000-000000000001" },
            verificationCaptureId: "00000000-0000-4000-8000-000000000002",
          },
        ],
      },
      /capture evidence .* does not exist|missing capture/,
    ],
  ];
  for (const [override, expected] of cases) {
    const fx = initialize(fixture(t));
    const candidate = { ...stageCandidate(fx), ...override };
    const file = reportPath(fx, `invalid-${randomUUID()}.json`, candidate);
    rejects(cli(fx.root, "candidate", fx.id, file), expected);
  }
});

test("documentation-only tasks use a declared non-runtime reason and structural evidence", (t) => {
  const spec = plan();
  spec.tasks = [
    {
      id: "T-GUIDE",
      description: "Document the helper contract.",
      runtime: false,
      dependsOn: [],
      paths: ["README.md"],
      criteria: ["AC-VALUE"],
      structuralPlan: {
        reason: "The task changes explanatory Markdown only.",
        command: "node",
        args: ["-e", "console.log('structure checked')"],
      },
    },
  ];
  spec.uiRelevant = false;
  const fx = initialize(fixture(t), spec);
  const candidate = stageCandidate(fx);
  const structural = capture(fx, "T-GUIDE", "check", "node", [
    "-e",
    "console.log('structure checked')",
  ]);
  candidate.tasks = [
    {
      taskId: "T-GUIDE",
      nonRuntimeReason:
        "This task changes explanatory Markdown only; it adds no executable behavior.",
      structuralCaptureId: structural.id,
      structuralCheck: "structure checked",
    },
  ];
  const file = reportPath(fx, "docs-candidate.json", candidate);
  ok(cli(fx.root, "candidate", fx.id, file));
});

test("sessions are new per run and reusable only for the same role across repair rounds", (t) => {
  const fx = initialize(fixture(t));
  const first = submitCandidate(fx, {
    builderSessionId: "builder-session-persistent",
  });
  submitAllReviews(fx, first, {
    security: { session: "security-session-persistent" },
  });
  ok(decide(fx, first, "revise"));
  const second = submitCandidate(fx, {
    builderSessionId: "builder-session-persistent",
  });
  const reused = submitReview(fx, second, "security", {
    session: "security-session-persistent",
  });
  ok(reused.result);
  const crossRole = submitReview(fx, second, "ux", {
    session: "security-session-persistent",
  });
  rejects(crossRole.result, /reuse it only for the same review role/);
  const ui = submitReview(fx, second, "ui", {
    override: {
      sessionId: "ui-new-round-session",
      proof: [{ kind: "inspection", description: "No computer-use proof." }],
    },
  });
  rejects(ui.result, /requires computer-use proof/);
});

test("sessions cannot be reused across factory runs", (t) => {
  const fx = fixture(t);
  const first = initialize(fx);
  const candidate = submitCandidate(first);
  submitAllReviews(first, candidate, {
    security: { session: "cross-run-security-session" },
  });
  const second = initialize(fx);
  const secondCandidate = submitCandidate(second);
  const reused = submitReview(second, secondCandidate, "security", {
    session: "cross-run-security-session",
  });
  rejects(reused.result, /already used by run/);
});

test("the approver may continue the same session across repair rounds", (t) => {
  const fx = initialize(fixture(t));
  const first = submitCandidate(fx);
  submitAllReviews(fx, first);
  ok(decide(fx, first, "revise"));
  const second = submitCandidate(fx);
  submitAllReviews(fx, second);
  const report = approverReport(fx, second);
  report.sessionId = `approver-session-${fx.id}-1`;
  ok(
    cli(
      fx.root,
      "decide",
      fx.id,
      reportPath(fx, "approver-reused-session.json", report),
    ),
  );
  assert.equal(
    JSON.parse(ok(cli(fx.root, "status", fx.id))).status,
    "approved",
  );
});

test("repair budget pauses the run and resume extends it explicitly", (t) => {
  const fx = initialize(fixture(t), plan(), { maxRepairRounds: 1 });
  const first = submitCandidate(fx);
  submitAllReviews(fx, first);
  ok(decide(fx, first, "revise"));
  const second = submitCandidate(fx);
  submitAllReviews(fx, second);
  ok(decide(fx, second, "revise"));
  let state = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.equal(state.status, "blocked");
  assert.equal(state.budget.exhausted, true);
  assert.equal(state.budget.repairRounds, 1);
  assert.equal(state.budget.maxRepairRounds, 1);
  assert.match(state.blockReason, /Repair budget exhausted/);
  assert.equal(state.round, 2);
  assert.ok(state.decision, "the review round and decision remain inspectable");

  ok(cli(fx.root, "resume", fx.id, "User authorized another repair round"));
  state = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.equal(state.status, "building");
  assert.equal(state.round, 3);
  assert.equal(state.budget.maxRepairRounds, 2);
  assert.equal(state.budget.repairRounds, 1);
  assert.equal(state.budget.exhausted, false);
  const resumed = state.history.find((event) => event.type === "resume");
  assert.equal(resumed.budgetExtendedFrom, 1);
  assert.equal(resumed.budgetExtendedTo, 2);

  rejects(
    cli(fx.root, "init", fx.inputFile, "invalid-budget", "-1"),
    /max-repair-rounds/,
  );
});

test("metrics summarize reviews, sessions, captures and publication stages", (t) => {
  const fx = initialize(fixture(t));
  const candidate = submitCandidate(fx);
  submitAllReviews(fx, candidate);
  ok(decide(fx, candidate));
  const commit = commitCandidate(fx, candidate);
  ok(cli(fx.root, "publication", fx.id, "committed", commit));
  const metrics = JSON.parse(ok(cli(fx.root, "metrics", fx.id)));
  assert.equal(metrics.id, fx.id);
  assert.equal(metrics.round, 1);
  assert.equal(metrics.budget.maxRepairRounds, 2);
  assert.equal(metrics.reviews.rounds.length, 4);
  assert.equal(metrics.reviews.verdicts.pass, 4);
  assert.equal(metrics.reviews.findingsBySeverity.medium ?? 0, 0);
  assert.equal(metrics.reviews.sessionsByRole.security.length, 1);
  assert.deepEqual(metrics.sessions.builder, [candidate.builderSessionId]);
  assert.equal(metrics.sessions.approver.length, 1);
  assert.equal(metrics.sessions.reviewers.security.length, 1);
  assert.ok(metrics.captures.total >= 4);
  assert.equal(metrics.captures.unreadable, 0);
  assert.ok(metrics.captures.gates.length >= 1);
  assert.ok(Number.isInteger(metrics.captures.gates[0].durationMs));
  assert.equal(metrics.publication.stage, "committed");
  assert.equal(metrics.publication.commits.length, 1);
  assert.ok(metrics.publication.durations.createdToCommitted >= 0);
});

test("metrics count findings by severity across archived rounds", (t) => {
  const fx = initialize(fixture(t));
  const candidate = submitCandidate(fx);
  ensureGateCapture(fx, candidate);
  const finding = {
    severity: "medium",
    description: "Candidate accepts an invalid value.",
    path: "value.txt",
    location: "fixture assertion",
    reproduction: "Run the fixture assertion with an invalid value.",
    expectedCorrection: "Reject the invalid value before writing it.",
  };
  ok(
    submitReview(fx, candidate, "security", {
      override: { verdict: "revise", findings: [finding] },
    }).result,
  );
  for (const role of ["ux", "ui", "consistency"])
    ok(submitReview(fx, candidate, role).result);
  ok(decide(fx, candidate, "revise"));
  const metrics = JSON.parse(ok(cli(fx.root, "metrics", fx.id)));
  assert.equal(metrics.reviews.findingsBySeverity.medium, 1);
  assert.equal(metrics.reviews.verdicts.revise, 1);
  assert.equal(metrics.reviews.verdicts.pass, 3);
  assert.equal(metrics.round, 2);
  assert.equal(metrics.budget.repairRounds, 1);
});

test("successful UI and consistency reviews require concrete role-specific evidence", (t) => {
  const fx = initialize(fixture(t));
  const candidate = submitCandidate(fx);
  ensureGateCapture(fx, candidate);
  const ui = submitReview(fx, candidate, "ui", {
    override: {
      proof: [
        {
          kind: "computer-use",
          description: "Insufficient computer evidence.",
        },
      ],
    },
  });
  rejects(ui.result, /computer-use proof screenshot/);
  const consistency = submitReview(fx, candidate, "consistency", {
    override: {
      proof: [
        {
          kind: "check:all",
          command: "npm run check:all",
          exitCode: 0,
          warnings: 0,
          description: "Passed but no output reference.",
          captureId: fx.gateCapture.id,
        },
      ],
    },
  });
  rejects(consistency.result, /output/);
});

test("negative UI and consistency reviews do not require unavailable success-only tools", (t) => {
  const fx = initialize(fixture(t));
  const candidate = submitCandidate(fx);
  const finding = {
    severity: "medium",
    description: "A required inspection tool is unavailable.",
    path: "app/page.tsx",
    location: "review setup",
    reproduction: "The browser and test runner are unavailable.",
    expectedCorrection: "Restore the tool and repeat review before approval.",
  };
  for (const role of ["ui", "consistency"]) {
    const review = submitReview(fx, candidate, role, {
      override: {
        verdict: "revise",
        findings: [finding],
        proof: [
          { kind: "tool-failure", description: "Required tool unavailable." },
        ],
      },
    });
    ok(review.result);
  }
});

test("candidate, reviews, and approver bind to spec hash and distinct sessions", (t) => {
  const staleCandidateFx = initialize(fixture(t));
  const staleCandidate = {
    ...stageCandidate(staleCandidateFx),
    specHash: "f".repeat(64),
  };
  const staleCandidateFile = reportPath(
    staleCandidateFx,
    "stale-spec-candidate.json",
    staleCandidate,
  );
  rejects(
    cli(
      staleCandidateFx.root,
      "candidate",
      staleCandidateFx.id,
      staleCandidateFile,
    ),
    /specHash/,
  );

  const fx = initialize(fixture(t));
  const candidate = submitCandidate(fx);
  const staleReview = submitReview(fx, candidate, "security", {
    override: { specHash: "e".repeat(64) },
  });
  rejects(staleReview.result, /specHash/);
  const builderSession = submitReview(fx, candidate, "security", {
    override: { sessionId: candidate.builderSessionId },
  });
  rejects(builderSession.result, /builder session/);
  submitAllReviews(fx, candidate);
  const staleApprover = approverReport(fx, candidate);
  staleApprover.specHash = "d".repeat(64);
  rejects(
    cli(
      fx.root,
      "decide",
      fx.id,
      reportPath(fx, "stale-approver-spec.json", staleApprover),
    ),
    /specHash/,
  );
  const approver = approverReport(fx, candidate);
  approver.sessionId = candidate.builderSessionId;
  const approverFile = reportPath(fx, "reused-builder-approver.json", approver);
  rejects(cli(fx.root, "decide", fx.id, approverFile), /already used|distinct/);
});

test("negative review findings are concrete and prevent approval", (t) => {
  const fx = initialize(fixture(t));
  const candidate = submitCandidate(fx);
  ensureGateCapture(fx, candidate);
  const security = reviewReport(fx, candidate, "security");
  security.verdict = "revise";
  security.findings = [
    {
      severity: "medium",
      description: "Candidate does not reject an invalid input.",
      path: "src/input.mjs",
      location: "validateInput",
      reproduction: "Pass an empty value and observe it is accepted.",
      expectedCorrection: "Reject empty values before persistence.",
    },
  ];
  const securityFile = reportPath(fx, "negative-security.json", security);
  ok(cli(fx.root, "review", fx.id, "security", securityFile));
  for (const role of ["ux", "ui", "consistency"])
    ok(submitReview(fx, candidate, role).result);
  rejects(decide(fx, candidate), /negative verdict/);
  ok(decide(fx, candidate, "revise"));
  const state = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.equal(state.status, "building");
  assert.equal(state.round, 2);
});

test("invalidation archives approval, increments round, and permits versioned replanning", (t) => {
  const fx = initialize(fixture(t));
  const firstSpec = fx.spec;
  const firstCandidate = submitCandidate(fx);
  submitAllReviews(fx, firstCandidate);
  ok(decide(fx, firstCandidate));
  ok(
    cli(
      fx.worktree,
      "invalidate",
      fx.id,
      "Main refreshed after candidate review",
    ),
  );
  let state = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.equal(state.status, "building");
  assert.equal(state.round, 2);
  assert.equal(state.candidate, null);
  assert.equal(state.decision, null);
  assert.ok(
    state.history.some(
      (event) => event.type === "round-archived" && event.decision,
    ),
  );

  const secondSpec = {
    ...firstSpec,
    context: "Replanned against the refreshed main.",
  };
  const secondSpecFile = reportPath(fx, "second-spec.json", secondSpec);
  ok(cli(fx.worktree, "plan", fx.id, secondSpecFile));
  state = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.equal(state.specVersion, 2);
  assert.equal(state.specHash, specHash(secondSpec));
  assert.equal(firstSpec.context, "A small contract-test feature.");
  assert.ok(
    fs.existsSync(
      path.join(fx.root, ".git/factory/runs", fx.id, "artifacts/spec-v1.json"),
    ),
  );
  assert.ok(
    fs.existsSync(
      path.join(fx.root, ".git/factory/runs", fx.id, "artifacts/spec-v2.json"),
    ),
  );
  const stale = {
    ...stageCandidate(fx),
    round: 2,
    specHash: specHash(firstSpec),
  };
  const staleFile = reportPath(fx, "old-spec-round-two.json", stale);
  rejects(cli(fx.root, "candidate", fx.id, staleFile), /specHash/);
  const current = {
    ...stale,
    specHash: specHash(secondSpec),
  };
  const currentFile = reportPath(fx, "new-spec-round-two.json", current);
  ok(cli(fx.root, "candidate", fx.id, currentFile));
});

test("block preserves current reports and resume archives them for a new round", (t) => {
  const fx = initialize(fixture(t));
  const candidate = submitCandidate(fx);
  const security = submitReview(fx, candidate, "security");
  ok(security.result);
  ok(
    cli(fx.worktree, "block", fx.id, "Reviewer capability became unavailable"),
  );
  let state = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.equal(state.status, "blocked");
  assert.equal(state.blockReason, "Reviewer capability became unavailable");
  assert.equal(state.candidate.tree, candidate.tree);
  assert.equal(state.reviews.security.sessionId, security.report.sessionId);
  assert.ok(
    state.history.some(
      (event) =>
        event.type === "block" &&
        event.reason === "Reviewer capability became unavailable",
    ),
  );
  ok(cli(fx.worktree, "resume", fx.id, "Reviewer capability was restored"));
  state = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.equal(state.status, "building");
  assert.equal(state.round, 2);
  assert.equal(state.candidate, null);
  assert.ok(
    state.history.some(
      (event) => event.type === "round-archived" && event.reviews.security,
    ),
  );
});

test("verify-commit accepts only the exact validated candidate commit", (t) => {
  const fx = initialize(fixture(t));
  const candidate = submitCandidate(fx);
  submitAllReviews(fx, candidate);
  ok(decide(fx, candidate));
  const committed = git(
    fx.worktree,
    "-c",
    "user.name=Factory Fixture",
    "-c",
    "user.email=factory-fixture@example.invalid",
    "commit-tree",
    candidate.tree,
    "-p",
    candidate.head,
    "-m",
    "fixture validated candidate",
  );
  git(fx.worktree, "update-ref", `refs/heads/factory/${fx.id}`, committed);
  assert.equal(
    JSON.parse(ok(cli(fx.worktree, "verify-commit", fx.id, committed))).form,
    "delivery-commit",
  );
  rejects(
    cli(fx.worktree, "assert-approved", fx.id),
    /Approved candidate tree\/HEAD changed/,
  );

  const sameTreeSameParent = git(
    fx.worktree,
    "-c",
    "user.name=Factory Fixture",
    "-c",
    "user.email=factory-fixture@example.invalid",
    "commit-tree",
    candidate.tree,
    "-p",
    candidate.head,
    "-m",
    "different commit with same tree and parent",
  );
  rejects(
    cli(fx.worktree, "verify-commit", fx.id, sameTreeSameParent),
    /Current HEAD does not match the supplied commit SHA/,
  );

  const orphanBase = git(
    fx.worktree,
    "-c",
    "user.name=Factory Fixture",
    "-c",
    "user.email=factory-fixture@example.invalid",
    "commit-tree",
    candidate.tree,
    "-m",
    "orphan base without the approved parent",
  );
  const orphanChild = git(
    fx.worktree,
    "-c",
    "user.name=Factory Fixture",
    "-c",
    "user.email=factory-fixture@example.invalid",
    "commit-tree",
    candidate.tree,
    "-p",
    orphanBase,
    "-m",
    "orphan child",
  );
  git(fx.worktree, "update-ref", `refs/heads/factory/${fx.id}`, orphanChild);
  rejects(
    cli(fx.worktree, "verify-commit", fx.id, orphanChild),
    /first parent|linear descendant/,
  );
});

test("verify-commit accepts a re-reviewed already-committed snapshot without a new commit", (t) => {
  const fx = initialize(fixture(t));
  const firstCandidate = submitCandidate(fx);
  submitAllReviews(fx, firstCandidate);
  ok(decide(fx, firstCandidate));
  const committedHead = git(
    fx.worktree,
    "-c",
    "user.name=Factory Fixture",
    "-c",
    "user.email=factory-fixture@example.invalid",
    "commit-tree",
    firstCandidate.tree,
    "-p",
    firstCandidate.head,
    "-m",
    "fixture delivery commit",
  );
  git(fx.worktree, "update-ref", `refs/heads/factory/${fx.id}`, committedHead);
  ok(
    cli(
      fx.worktree,
      "invalidate",
      fx.id,
      "Post-push gate failed without source changes",
    ),
  );
  const reReviewed = stageCandidate(fx);
  assert.equal(reReviewed.head, committedHead);
  assert.equal(reReviewed.tree, firstCandidate.tree);
  assert.equal(git(fx.worktree, "rev-parse", "HEAD^{tree}"), reReviewed.tree);
  const report = reportPath(fx, "already-committed-candidate.json", reReviewed);
  ok(cli(fx.worktree, "candidate", fx.id, report));
  submitAllReviews(fx, reReviewed);
  ok(decide(fx, reReviewed));
  ok(cli(fx.worktree, "assert-approved", fx.id));
  assert.equal(
    JSON.parse(ok(cli(fx.worktree, "verify-commit", fx.id, committedHead)))
      .form,
    "existing-snapshot",
  );
  assert.equal(git(fx.worktree, "rev-parse", "HEAD"), committedHead);
  assert.equal(git(fx.worktree, "rev-list", "--count", "HEAD"), "2");
});

function commitCandidate(fx, candidate, { receipt = true } = {}) {
  // Test-only synthetic commit-tree fixture. The marker tests shape validation;
  // this does not invoke, replace, or bypass the repository's real commit hook.
  const message = ["fixture delivery commit"];
  if (receipt) message.push(`Local-Validation: v1 ${candidate.tree}`);
  const commit = git(
    fx.worktree,
    "-c",
    "user.name=Factory Fixture",
    "-c",
    "user.email=factory-fixture@example.invalid",
    "commit-tree",
    candidate.tree,
    "-p",
    candidate.head,
    ...message.flatMap((part) => ["-m", part]),
  );
  git(fx.worktree, "update-ref", `refs/heads/factory/${fx.id}`, commit);
  return commit;
}

function approve(fx) {
  const candidate = submitCandidate(fx);
  submitAllReviews(fx, candidate);
  ok(decide(fx, candidate));
  return candidate;
}

test("batch seeds the single validation receipt from the latest gate check capture", (t) => {
  const fx = initialize(fixture(t));
  const candidate = submitCandidate(fx);
  submitAllReviews(fx, candidate);
  ok(decide(fx, candidate));
  const output = JSON.parse(
    ok(cli(fx.worktree, "batch", fx.id, fx.gateCapture.id)),
  );
  assert.equal(output.tree, candidate.tree);
  assert.equal(output.captureId, fx.gateCapture.id);
  const receiptFile = path.resolve(
    fx.worktree,
    git(fx.worktree, "rev-parse", "--git-path", "local-validation-batch"),
  );
  const receipt = JSON.parse(fs.readFileSync(receiptFile, "utf8"));
  assert.equal(receipt.tree, candidate.tree);
  assert.equal(receipt.captureId, fx.gateCapture.id);
  assert.equal(receipt.source, "factory-gate");
  fs.rmSync(receiptFile, { force: true });
});

test("publication accepts a linear multi-commit delivery with one final-tree receipt", (t) => {
  const fx = initialize(fixture(t));
  const report = stageCandidate(fx, [["second.txt", "reviewed second file\n"]]);
  ok(
    cli(
      fx.root,
      "candidate",
      fx.id,
      reportPath(fx, "multi-commit-candidate.json", report),
    ),
  );
  submitAllReviews(fx, report);
  ok(decide(fx, report));

  const valueLine = git(fx.worktree, "ls-tree", report.tree, "value.txt");
  const [metadata] = valueLine.split("\t");
  const [mode, , blob] = metadata.split(/\s+/);
  const firstIndex = path.join(fx.root, ".git", "factory-first-index");
  const gitWithIndex = (...args) =>
    execFileSync("git", args, {
      cwd: fx.worktree,
      env: { ...env, GIT_INDEX_FILE: firstIndex },
      encoding: "utf8",
    }).trim();
  fs.rmSync(firstIndex, { force: true });
  gitWithIndex("read-tree", report.head);
  gitWithIndex(
    "update-index",
    "--add",
    "--cacheinfo",
    `${mode},${blob},value.txt`,
  );
  const firstTree = gitWithIndex("write-tree");
  const first = git(
    fx.worktree,
    "-c",
    "user.name=Factory Fixture",
    "-c",
    "user.email=factory-fixture@example.invalid",
    "commit-tree",
    firstTree,
    "-p",
    report.head,
    "-m",
    "feat: add the fixture value",
  );
  const second = git(
    fx.worktree,
    "-c",
    "user.name=Factory Fixture",
    "-c",
    "user.email=factory-fixture@example.invalid",
    "commit-tree",
    report.tree,
    "-p",
    first,
    "-m",
    "test: add the reviewed fixture companion",
    "-m",
    `Local-Validation: v1 ${report.tree}`,
  );
  git(fx.worktree, "update-ref", `refs/heads/factory/${fx.id}`, second);
  const checked = JSON.parse(
    ok(cli(fx.worktree, "verify-commit", fx.id, second)),
  );
  assert.equal(checked.form, "delivery-chain");
  assert.equal(checked.receipt, true);
  assert.deepEqual(
    checked.commits.map((commit) => commit.tree),
    [firstTree, report.tree],
  );
  ok(cli(fx.root, "publication", fx.id, "committed", second));
  const state = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.deepEqual(
    state.publication.commits.map((commit) => commit.sha),
    [first, second],
  );
  fs.rmSync(firstIndex, { force: true });
});

test("publication rejects intermediate commits with content outside the reviewed final tree", (t) => {
  const fx = initialize(fixture(t));
  const candidate = approve(fx);
  fs.writeFileSync(path.join(fx.worktree, "unreviewed.txt"), "not reviewed\n");
  git(fx.worktree, "add", "unreviewed.txt");
  const unreviewedTree = git(fx.worktree, "write-tree");
  const first = git(
    fx.worktree,
    "-c",
    "user.name=Factory Fixture",
    "-c",
    "user.email=factory-fixture@example.invalid",
    "commit-tree",
    unreviewedTree,
    "-p",
    candidate.head,
    "-m",
    "intermediate commit",
    "-m",
    `Local-Validation: v1 ${unreviewedTree}`,
  );
  fs.rmSync(path.join(fx.worktree, "unreviewed.txt"));
  git(fx.worktree, "read-tree", candidate.tree);
  const second = git(
    fx.worktree,
    "-c",
    "user.name=Factory Fixture",
    "-c",
    "user.email=factory-fixture@example.invalid",
    "commit-tree",
    candidate.tree,
    "-p",
    first,
    "-m",
    "final reviewed commit",
    "-m",
    `Local-Validation: v1 ${candidate.tree}`,
  );
  git(fx.worktree, "update-ref", `refs/heads/factory/${fx.id}`, second);
  rejects(
    cli(fx.worktree, "verify-commit", fx.id, second),
    /unreviewed content/,
  );
});

test("publication verifies receipt, exact remote SHAs, captured post-push gate, and integration lock", (t) => {
  const fx = initialize(fixture(t));
  const candidate = approve(fx);
  const commit = commitCandidate(fx, candidate);
  ok(cli(fx.root, "publication", fx.id, "committed", commit));
  ok(cli(fx.root, "publication", fx.id, "committed", commit));
  git(fx.worktree, "push", "-q", "origin", `refs/heads/factory/${fx.id}`);
  ok(cli(fx.root, "publication", fx.id, "pushed", commit));
  const gate = capture(fx, "gate", "post-push", "npm", ["run", "check:all"]);
  assert.equal(gate.exitCode, 0);
  ok(cli(fx.root, "publication", fx.id, "validated", commit));
  const lock = JSON.parse(ok(cli(fx.root, "lock", fx.id, String(process.pid))));
  git(fx.worktree, "push", "-q", "origin", `${commit}:refs/heads/main`);
  ok(cli(fx.root, "publication", fx.id, "integrated", commit, lock.nonce));
  rejects(cli(fx.root, "cleanup", fx.id), /unlock before cleanup/);
  ok(cli(fx.root, "unlock", fx.id, lock.nonce, String(process.pid)));
  const state = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.equal(state.status, "approved");
  assert.equal(state.publication.stage, "integrated");
  assert.equal(state.publication.integratedSha, commit);
  assert.deepEqual(
    state.publication.history
      .filter(
        (event) => event.event === "result" && event.outcome === "verified",
      )
      .map((event) => event.stage)
      .filter((stage, index, stages) => stages.indexOf(stage) === index),
    ["committed", "pushed", "validated", "integrated"],
  );
  const terminalState = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  const terminalStateText = fs.readFileSync(
    path.join(fx.root, ".git/factory/runs", fx.id, "state.json"),
    "utf8",
  );
  for (const [command, args] of [
    ["invalidate", [fx.id, "attempt to invalidate integrated delivery"]],
    ["block", [fx.id, "attempt to block integrated delivery"]],
    ["resume", [fx.id, "attempt to resume integrated delivery"]],
  ]) {
    rejects(
      cli(fx.root, command, ...args),
      /integrated publication is terminal/i,
    );
    assert.equal(
      fs.readFileSync(
        path.join(fx.root, ".git/factory/runs", fx.id, "state.json"),
        "utf8",
      ),
      terminalStateText,
      `${command} must not rewrite integrated publication state`,
    );
  }
  assert.equal(terminalState.publication.stage, "integrated");

  ok(cli(fx.root, "cleanup", fx.id));
  const cleaned = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.equal(cleaned.status, "completed");
  assert.equal(cleaned.prepared, false);
  assert.equal(cleaned.cleanup.worktreeRemoved, true);
  assert.equal(cleaned.cleanup.branchDeleted, true);
  assert.equal(cleaned.cleanup.integratedSha, commit);
  assert.equal(cleaned.cleanup.branch, `factory/${fx.id}`);
  assert.ok(!fs.existsSync(fx.worktree));
  assert.notEqual(
    spawnSync("git", ["rev-parse", "--verify", `refs/heads/factory/${fx.id}`], {
      cwd: fx.root,
      env,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).status,
    0,
  );
  assert.ok(
    fs.existsSync(path.join(fx.root, ".git/factory/runs", fx.id, "state.json")),
  );
  ok(cli(fx.root, "cleanup", fx.id));
  rejects(cli(fx.root, "prepare", fx.id), /cleaned up/);
});

test("validated publication judges the newest post-push capture instead of an older passing one", async (t) => {
  const fx = initialize(fixture(t));
  const candidate = approve(fx);
  const commit = commitCandidate(fx, candidate);
  ok(cli(fx.root, "publication", fx.id, "committed", commit));
  git(fx.worktree, "push", "-q", "origin", `refs/heads/factory/${fx.id}`);
  ok(cli(fx.root, "publication", fx.id, "pushed", commit));

  const passing = capture(fx, "gate", "post-push", "npm", ["run", "check:all"]);
  assert.equal(passing.exitCode, 0);
  await new Promise((resolve) => setTimeout(resolve, 10));
  const failing = cliWithEnv(
    fx.root,
    { FIXTURE_CHECK_FAIL: "1" },
    "capture",
    fx.id,
    "gate",
    "post-push",
    "--",
    "npm",
    "run",
    "check:all",
  );
  const failingCapture = JSON.parse(ok(failing));
  assert.notEqual(failingCapture.exitCode, 0);
  assert.ok(
    Date.parse(failingCapture.completedAt) > Date.parse(passing.completedAt),
  );
  rejects(
    cli(fx.root, "publication", fx.id, "validated", commit),
    /newest post-push|zero-warning.*post-push|post-push.*zero-warning/,
  );

  await new Promise((resolve) => setTimeout(resolve, 10));
  const refreshed = capture(fx, "gate", "post-push", "npm", [
    "run",
    "check:all",
  ]);
  assert.equal(refreshed.exitCode, 0);
  ok(cli(fx.root, "publication", fx.id, "validated", commit));
  const state = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.equal(state.publication.stage, "validated");
});

test("configured hosted checks require exact-SHA evidence while not-configured remains explicit", (t) => {
  const spec = plan();
  spec.publication.hostedChecks = {
    state: "required",
    required: ["CI"],
    evidence: {
      path: "README.md",
      establishes:
        "The fixture explicitly configures one required hosted CI check.",
    },
  };
  const fx = initialize(fixture(t), spec);
  const candidate = approve(fx);
  const commit = commitCandidate(fx, candidate);
  ok(cli(fx.root, "publication", fx.id, "committed", commit));
  git(fx.worktree, "push", "-q", "origin", `refs/heads/factory/${fx.id}`);
  ok(cli(fx.root, "publication", fx.id, "pushed", commit));
  capture(fx, "gate", "post-push", "npm", ["run", "check:all"]);
  rejects(
    cli(fx.root, "publication", fx.id, "validated", commit),
    /checks.json evidence/,
  );
  const evidence = {
    sha: commit,
    source: "https://ci.example.invalid/runs/fixture-1",
    observedAt: "2026-01-01T00:02:00.000Z",
    checks: [
      {
        name: "CI",
        sha: commit,
        state: "success",
        url: "https://ci.example.invalid/runs/fixture-1/checks/ci",
      },
    ],
  };
  const evidenceFile = reportPath(fx, "hosted-checks.json", evidence);
  ok(cli(fx.root, "publication", fx.id, "validated", commit, evidenceFile));
  const state = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.equal(state.publication.hostedChecks.state, "reported-passed");
  assert.deepEqual(state.publication.hostedChecks.required, ["CI"]);
});

test("failed validated attempts retain immutable hosted reports and accept a refreshed observation", (t) => {
  const spec = plan();
  spec.publication.hostedChecks = {
    state: "required",
    required: ["CI"],
    evidence: {
      path: "README.md",
      establishes:
        "The fixture explicitly configures one required hosted CI check.",
    },
  };
  const fx = initialize(fixture(t), spec);
  const candidate = approve(fx);
  const commit = commitCandidate(fx, candidate);
  ok(cli(fx.root, "publication", fx.id, "committed", commit));
  git(fx.worktree, "push", "-q", "origin", `refs/heads/factory/${fx.id}`);
  ok(cli(fx.root, "publication", fx.id, "pushed", commit));
  const checks = (observedAt) => ({
    sha: commit,
    source: "https://ci.example.invalid/runs/refreshed-check",
    observedAt,
    checks: [
      {
        name: "CI",
        sha: commit,
        state: "success",
        url: "https://ci.example.invalid/runs/refreshed-check/ci",
      },
    ],
  });
  const firstReport = reportPath(
    fx,
    "hosted-checks-first.json",
    checks("2026-01-01T00:02:00.000Z"),
  );
  rejects(
    cli(fx.root, "publication", fx.id, "validated", commit, firstReport),
    /post-push check:all/,
  );
  capture(fx, "gate", "post-push", "npm", ["run", "check:all"]);
  const refreshedReport = reportPath(
    fx,
    "hosted-checks-refreshed.json",
    checks("2026-01-01T00:03:00.000Z"),
  );
  ok(cli(fx.root, "publication", fx.id, "validated", commit, refreshedReport));
  const state = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.equal(state.publication.stage, "validated");
  assert.equal(state.publication.hostedChecks.state, "reported-passed");
  assert.match(
    state.publication.hostedChecks.evidence,
    /hosted-checks-.*-[a-f0-9]{64}\.json$/,
  );
  assert.ok(
    state.publication.history.some(
      (event) => event.stage === "validated" && event.outcome === "failed",
    ),
  );
  assert.equal(
    fs
      .readdirSync(
        path.join(fx.root, ".git/factory/runs", fx.id, "artifacts/publication"),
      )
      .filter((name) => name.startsWith(`hosted-checks-${commit}-`)).length,
    2,
  );
});

test("hosted-check evidence publishes atomically across SIGKILL and retry", (t) => {
  const spec = plan();
  spec.publication.hostedChecks = {
    state: "required",
    required: ["CI"],
    evidence: {
      path: "README.md",
      establishes:
        "The fixture explicitly configures one required hosted CI check.",
    },
  };
  const fx = initialize(fixture(t), spec);
  const candidate = approve(fx);
  const commit = commitCandidate(fx, candidate);
  ok(cli(fx.root, "publication", fx.id, "committed", commit));
  git(fx.worktree, "push", "-q", "origin", `refs/heads/factory/${fx.id}`);
  ok(cli(fx.root, "publication", fx.id, "pushed", commit));
  const evidence = {
    sha: commit,
    source: "https://ci.example.invalid/runs/atomic-evidence",
    observedAt: "2026-01-01T00:05:00.000Z",
    checks: [
      {
        name: "CI",
        sha: commit,
        state: "success",
        url: "https://ci.example.invalid/runs/atomic-evidence/ci",
      },
    ],
  };
  const evidenceFile = reportPath(fx, "hosted-checks-atomic.json", evidence);
  const preload = path.join(fx.inputs, "kill-hosted-evidence-write.mjs");
  fs.writeFileSync(
    preload,
    `import fs from 'node:fs';\nconst write = fs.writeFileSync;\nfs.writeFileSync = (file, data, ...args) => { const target = String(file); if (target.includes('/artifacts/publication/hosted-checks-')) { write(file, Buffer.from(String(data)).subarray(0, 12), ...args); process.kill(process.pid, 'SIGKILL'); } return write(file, data, ...args); };\n`,
  );
  const crashed = cliWithEnv(
    fx.root,
    { NODE_OPTIONS: `--import=${pathToFileURL(preload).href}` },
    "publication",
    fx.id,
    "validated",
    commit,
    evidenceFile,
  );
  assert.equal(crashed.signal, "SIGKILL", crashed.stderr);

  const publicationDir = path.join(
    fx.root,
    ".git/factory/runs",
    fx.id,
    "artifacts/publication",
  );
  const interrupted = fs
    .readdirSync(publicationDir)
    .filter((name) => name.startsWith(`hosted-checks-${commit}-`));
  assert.ok(
    interrupted.length >= 1,
    "interruption evidence should be retained",
  );
  assert.ok(
    interrupted.every((name) => name.endsWith(".tmp")),
    `no final immutable artifact may be exposed before its atomic link: ${interrupted.join(", ")}`,
  );

  const lockPath = path.join(
    fx.root,
    ".git/factory/runs",
    fx.id,
    "command-lock",
  );
  const owner = JSON.parse(fs.readFileSync(lockPath, "utf8"));
  ok(
    cli(
      fx.root,
      "recover-lock",
      fx.id,
      owner.nonce,
      "Confirmed the killed hosted-evidence writer stopped and preserved its partial temp",
    ),
  );

  capture(fx, "gate", "post-push", "npm", ["run", "check:all"]);
  ok(cli(fx.root, "publication", fx.id, "validated", commit, evidenceFile));
  ok(cli(fx.root, "publication", fx.id, "validated", commit, evidenceFile));

  const files = fs
    .readdirSync(publicationDir)
    .filter((name) => name.startsWith(`hosted-checks-${commit}-`));
  const finals = files.filter((name) => name.endsWith(".json"));
  const temps = files.filter((name) => name.endsWith(".tmp"));
  assert.equal(finals.length, 1);
  assert.equal(
    fs.readFileSync(path.join(publicationDir, finals[0]), "utf8"),
    `${JSON.stringify(evidence, null, 2)}\n`,
  );
  assert.ok(temps.length >= 1, "the interrupted temp remains as evidence");
});

test("publication result-save crash reconciles by rechecking an already-pushed ref", (t) => {
  const fx = initialize(fixture(t));
  const candidate = approve(fx);
  const commit = commitCandidate(fx, candidate);
  ok(cli(fx.root, "publication", fx.id, "committed", commit));
  git(fx.worktree, "push", "-q", "origin", `refs/heads/factory/${fx.id}`);
  const preload = path.join(fx.inputs, "kill-after-publication-result.mjs");
  fs.writeFileSync(
    preload,
    `import fs from 'node:fs';\nconst rename = fs.renameSync; let stateWrites = 0; fs.renameSync = (from, to) => { if (String(to).endsWith('/state.json')) { stateWrites += 1; const result = rename(from, to); if (stateWrites === 2) process.kill(process.pid, 'SIGKILL'); return result; } return rename(from, to); };\n`,
  );
  const crashed = cliWithEnv(
    fx.root,
    { NODE_OPTIONS: `--import=${pathToFileURL(preload).href}` },
    "publication",
    fx.id,
    "pushed",
    commit,
  );
  assert.equal(crashed.signal, "SIGKILL");
  const owner = JSON.parse(
    fs.readFileSync(
      path.join(fx.root, ".git/factory/runs", fx.id, "command-lock"),
      "utf8",
    ),
  );
  ok(
    cli(
      fx.root,
      "recover-lock",
      fx.id,
      owner.nonce,
      "Confirmed the result save landed and checked the exact remote branch SHA",
    ),
  );
  ok(cli(fx.root, "publication", fx.id, "pushed", commit));
  const state = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.equal(state.publication.stage, "pushed");
  assert.equal(state.publication.pushedSha, commit);
  assert.equal(
    state.publication.history.filter(
      (event) =>
        event.event === "result" &&
        event.stage === "pushed" &&
        event.outcome === "verified",
    ).length,
    2,
  );
  assert.ok(
    state.publication.history.some(
      (event) =>
        event.event === "result" &&
        event.stage === "pushed" &&
        event.idempotent,
    ),
  );
  assert.equal(
    git(fx.root, "ls-remote", "origin", `refs/heads/factory/${fx.id}`).split(
      /\s+/,
    )[0],
    commit,
  );
});

test("publication rejects missing receipt and remote main races without force updates", (t) => {
  const fx = initialize(fixture(t));
  const candidate = approve(fx);
  const commit = commitCandidate(fx, candidate, { receipt: false });
  rejects(
    cli(fx.root, "publication", fx.id, "committed", commit),
    /Local-Validation receipt/,
  );

  // Replace only this fixture candidate with a receipt-bearing commit for the race case.
  const committed = commitCandidate(fx, candidate);
  ok(cli(fx.root, "publication", fx.id, "committed", committed));
  git(fx.worktree, "push", "-q", "origin", `refs/heads/factory/${fx.id}`);
  ok(cli(fx.root, "publication", fx.id, "pushed", committed));
  capture(fx, "gate", "post-push", "npm", ["run", "check:all"]);
  ok(cli(fx.root, "publication", fx.id, "validated", committed));

  fs.writeFileSync(path.join(fx.root, "race.txt"), "advanced main\n");
  git(fx.root, "add", "race.txt");
  const racedTree = git(fx.root, "write-tree");
  const racedMain = git(
    fx.root,
    "-c",
    "user.name=Factory Fixture",
    "-c",
    "user.email=factory-fixture@example.invalid",
    "commit-tree",
    racedTree,
    "-p",
    git(fx.root, "rev-parse", "main"),
    "-m",
    "fixture main race",
  );
  git(fx.root, "update-ref", "refs/heads/main", racedMain);
  git(fx.root, "push", "-q", "origin", "main");
  const lock = JSON.parse(ok(cli(fx.root, "lock", fx.id, String(process.pid))));
  const nonFastForward = spawnSync(
    "git",
    ["push", "origin", `${committed}:refs/heads/main`],
    {
      cwd: fx.worktree,
      env,
      encoding: "utf8",
    },
  );
  assert.notEqual(
    nonFastForward.status,
    0,
    "the fixture uses a normal non-force push",
  );
  rejects(
    cli(fx.root, "publication", fx.id, "integrated", committed, lock.nonce),
    /[Rr]emote target SHA|does not match/,
  );
  ok(cli(fx.root, "unlock", fx.id, lock.nonce, String(process.pid)));
});

test("idempotent pushed verification rechecks a concurrently advanced run ref", (t) => {
  const fx = initialize(fixture(t));
  const candidate = approve(fx);
  const commit = commitCandidate(fx, candidate);
  ok(cli(fx.root, "publication", fx.id, "committed", commit));
  git(fx.worktree, "push", "-q", "origin", `refs/heads/factory/${fx.id}`);
  ok(cli(fx.root, "publication", fx.id, "pushed", commit));

  const extraPath = path.join(fx.root, "concurrent.txt");
  fs.writeFileSync(extraPath, "concurrent run writer\n");
  const blob = execFileSync("git", ["hash-object", "-w", "--stdin"], {
    cwd: fx.root,
    env,
    input: "concurrent run writer\n",
    encoding: "utf8",
  }).trim();
  const entries = gitRaw(fx.root, "ls-tree", commit)
    .trim()
    .split("\n")
    .filter(Boolean);
  entries.push(`100644 blob ${blob}\tconcurrent.txt`);
  entries.sort((left, right) =>
    left.split("\t")[1].localeCompare(right.split("\t")[1]),
  );
  const tree = execFileSync("git", ["mktree"], {
    cwd: fx.root,
    env,
    input: `${entries.join("\n")}\n`,
    encoding: "utf8",
  }).trim();
  const concurrent = git(
    fx.root,
    "-c",
    "user.name=Factory Fixture",
    "-c",
    "user.email=factory-fixture@example.invalid",
    "commit-tree",
    tree,
    "-p",
    commit,
    "-m",
    "concurrent remote branch advance",
  );
  git(
    fx.root,
    "push",
    "-q",
    "origin",
    `${concurrent}:refs/heads/factory/${fx.id}`,
  );
  rejects(
    cli(fx.root, "publication", fx.id, "pushed", commit),
    /Remote run branch SHA does not match/,
  );
  assert.equal(
    git(fx.root, "ls-remote", "origin", `refs/heads/factory/${fx.id}`).split(
      /\s+/,
    )[0],
    concurrent,
  );
});

test("invalidate archives publication approval separately while retaining its history", (t) => {
  const fx = initialize(fixture(t));
  const candidate = approve(fx);
  const commit = commitCandidate(fx, candidate);
  ok(cli(fx.root, "publication", fx.id, "committed", commit));
  ok(cli(fx.root, "invalidate", fx.id, "Candidate needs a new review round"));
  const state = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.equal(state.status, "building");
  assert.equal(state.publication.stage, "unpublished");
  assert.ok(
    state.publication.history.some((event) => event.stage === "committed"),
  );
});

test("recover-lock requires a dead same-host owner and preserves a recovery record", (t) => {
  const fx = initialize(fixture(t));
  const lock = path.join(fx.root, ".git/factory/runs", fx.id, "command-lock");
  fs.writeFileSync(
    lock,
    JSON.stringify({
      runId: fx.id,
      nonce: "dead-owner-nonce",
      host: os.hostname(),
      pid: 99999999,
      operation: "candidate",
      acquiredAt: new Date().toISOString(),
    }),
  );
  ok(
    cli(
      fx.root,
      "recover-lock",
      fx.id,
      "dead-owner-nonce",
      "Confirmed the process is dead and operation effects match fixture refs",
    ),
  );
  assert.equal(fs.existsSync(lock), false);
  const recoveryDir = path.join(
    fx.root,
    ".git/factory/runs",
    fx.id,
    "artifacts/recovery",
  );
  assert.equal(fs.readdirSync(recoveryDir).length, 1);

  fs.writeFileSync(
    lock,
    JSON.stringify({
      runId: fx.id,
      nonce: "live-owner-nonce",
      host: os.hostname(),
      pid: process.pid,
      operation: "candidate",
    }),
  );
  rejects(
    cli(
      fx.root,
      "recover-lock",
      fx.id,
      "live-owner-nonce",
      "Cannot prove live owner stopped",
    ),
    /still active|live/,
  );
  assert.equal(fs.existsSync(lock), true);
  fs.rmSync(lock);
  const integrationLock = path.join(fx.root, ".git/factory/global-lock");
  const stateFile = path.join(
    fx.root,
    ".git/factory/runs",
    fx.id,
    "state.json",
  );
  const activeState = JSON.parse(fs.readFileSync(stateFile, "utf8"));
  activeState.activePublication = {
    id: "integrating-operation",
    stage: "integrated",
    nonce: "publication-operation-nonce",
  };
  fs.writeFileSync(stateFile, JSON.stringify(activeState));
  fs.writeFileSync(
    integrationLock,
    JSON.stringify({
      runId: fx.id,
      kind: "coordinator-lease",
      host: os.hostname(),
      pid: 99999998,
      pidRole: "explicit-coordinator-owner",
      commandPid: 99999999,
      operation: "main-integration",
      nonce: "live-integration-nonce",
    }),
  );
  rejects(
    cli(
      fx.root,
      "recover-lock",
      fx.id,
      "live-integration-nonce",
      "Cannot prove integration lease is abandoned",
    ),
    /[Ii]ntegrated publication is active|coordinator lease.*manual recovery/,
  );
  assert.equal(fs.existsSync(integrationLock), true);
  activeState.activePublication = null;
  fs.writeFileSync(stateFile, JSON.stringify(activeState));
  rejects(
    cli(
      fx.root,
      "recover-lock",
      fx.id,
      "live-integration-nonce",
      "Coordinator process identity is no longer available",
    ),
    /Coordinator-lease locks cannot be automatically recovered.*manual recovery/,
  );
  assert.equal(fs.existsSync(integrationLock), true);
});

test("read-only status remains available while recovery guard excludes new mutations", (t) => {
  const fx = initialize(fixture(t));
  const runDirectory = path.join(fx.root, ".git/factory/runs", fx.id);
  const runLock = path.join(runDirectory, "command-lock");
  const nonce = "race-recovery-nonce";
  fs.writeFileSync(
    runLock,
    JSON.stringify({
      runId: fx.id,
      nonce,
      host: os.hostname(),
      pid: 99999997,
      operation: "capture",
    }),
  );
  const probeFile = path.join(fx.inputs, "recovery-race-probe.json");
  const preload = path.join(fx.inputs, "probe-recovery-guard.mjs");
  fs.writeFileSync(
    preload,
    `import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; const rename = fs.renameSync; let checked = false; fs.renameSync = (from, to) => { const result = rename(from, to); if (!checked && String(to).endsWith('.recovered-${nonce}')) { checked = true; const status = spawnSync(process.execPath, [${JSON.stringify(factory)}, 'status', ${JSON.stringify(fx.id)}], { cwd: ${JSON.stringify(fx.root)}, env: process.env, encoding: 'utf8' }); const mutation = spawnSync(process.execPath, [${JSON.stringify(factory)}, 'block', ${JSON.stringify(fx.id)}, 'probe during recovery guard'], { cwd: ${JSON.stringify(fx.root)}, env: process.env, encoding: 'utf8' }); fs.writeFileSync(${JSON.stringify(probeFile)}, JSON.stringify({ status: status.status, stdout: status.stdout, stderr: status.stderr, mutationStatus: mutation.status, mutationStderr: mutation.stderr })); } return result; };\n`,
  );
  ok(
    cliWithEnv(
      fx.root,
      { NODE_OPTIONS: `--import=${pathToFileURL(preload).href}` },
      "recover-lock",
      fx.id,
      nonce,
      "Confirmed stale capture owner stopped and effects were inspected",
    ),
  );
  const probe = JSON.parse(fs.readFileSync(probeFile, "utf8"));
  assert.equal(probe.status, 0, probe.stderr);
  assert.equal(JSON.parse(probe.stdout).id, fx.id);
  assert.notEqual(probe.mutationStatus, 0);
  assert.match(probe.mutationStderr, /recovery guard/);
  assert.equal(fs.existsSync(runLock), false);
  assert.equal(JSON.parse(ok(cli(fx.root, "status", fx.id))).id, fx.id);
});

test("normal commands diagnose a recovery guard without adopting or mutating it", (t) => {
  const fx = initialize(fixture(t));
  const { guard, runLock, runDirectory } = recoveryPaths(fx);
  const stateFile = path.join(runDirectory, "state.json");
  const guardOwner = (overrides = {}) => ({
    runId: fx.id,
    kind: "run-recovery-guard",
    host: os.hostname(),
    pid: 99999990,
    operation: "recover-lock",
    nonce: "normal-command-guard-nonce",
    targetNonce: "normal-command-target-nonce",
    acquiredAt: new Date().toISOString(),
    ...overrides,
  });
  const writeGuard = (value) => {
    fs.writeFileSync(guard, `${JSON.stringify(value, null, 2)}\n`);
    return fs.readFileSync(guard, "utf8");
  };
  const block = () =>
    cli(fx.root, "block", fx.id, "mutation must wait for recovery");
  const stateBefore = fs.readFileSync(stateFile, "utf8");

  // A valid same-host guard with a dead primary and optional command PID names the
  // recovery target and offers the supported retry, not the malformed-state procedure.
  let raw = writeGuard(guardOwner());
  let result = block();
  assert.notEqual(result.status, 0);
  assertNoControlSequences(result.stderr);
  assert.match(result.stderr, /interrupted recovery guard/);
  assert.match(result.stderr, /guard nonce "normal-command-guard-nonce"/);
  assert.match(result.stderr, /target nonce "normal-command-target-nonce"/);
  assert.match(
    result.stderr,
    new RegExp(
      `recover-lock ${fx.id} normal-command-target-nonce "<recovery reason>"`,
    ),
  );
  assert.match(result.stderr, /#interrupted-lock-recovery/);
  assert.doesNotMatch(
    result.stderr,
    /malformed or unsafe run-command-lock manual recovery procedure/,
  );
  assert.equal(fs.readFileSync(guard, "utf8"), raw);
  assert.equal(fs.existsSync(runLock), false);

  raw = writeGuard(guardOwner({ commandPid: 99999989 }));
  result = block();
  assert.notEqual(result.status, 0);
  assertNoControlSequences(result.stderr);
  assert.match(result.stderr, /interrupted recovery guard/);
  assert.match(result.stderr, /owner PID and command PID are dead/);
  assert.match(
    result.stderr,
    new RegExp(
      `recover-lock ${fx.id} normal-command-target-nonce "<recovery reason>"`,
    ),
  );
  assert.equal(fs.readFileSync(guard, "utf8"), raw);
  assert.equal(fs.existsSync(runLock), false);

  raw = writeGuard(guardOwner({ commandPid: process.pid }));
  result = block();
  assert.notEqual(result.status, 0);
  assertNoControlSequences(result.stderr);
  assert.match(result.stderr, /recorded recovery owner is still live/);
  assert.match(result.stderr, new RegExp(`command PID ${process.pid}`));
  assert.match(result.stderr, /guard nonce "normal-command-guard-nonce"/);
  assert.match(result.stderr, /target nonce "normal-command-target-nonce"/);
  assert.doesNotMatch(result.stderr, new RegExp(`recover-lock ${fx.id} `));
  assert.equal(fs.readFileSync(guard, "utf8"), raw);
  assert.equal(fs.existsSync(runLock), false);

  raw = writeGuard(guardOwner({ host: "remote-host.invalid" }));
  result = block();
  assert.notEqual(result.status, 0);
  assertNoControlSequences(result.stderr);
  assert.match(result.stderr, /belongs to another host/);
  assert.match(result.stderr, /guard nonce "normal-command-guard-nonce"/);
  assert.match(result.stderr, /target nonce "normal-command-target-nonce"/);
  assert.doesNotMatch(result.stderr, new RegExp(`recover-lock ${fx.id} `));
  assert.equal(fs.readFileSync(guard, "utf8"), raw);
  assert.equal(fs.existsSync(runLock), false);

  raw = writeGuard(guardOwner({ targetNonce: "unsafe target/../nonce" }));
  result = block();
  assert.notEqual(result.status, 0);
  assertNoControlSequences(result.stderr);
  assert.match(result.stderr, /target nonce is not a safe recovery token/);
  assert.doesNotMatch(result.stderr, new RegExp(`recover-lock ${fx.id} `));
  assert.equal(fs.readFileSync(guard, "utf8"), raw);
  assert.equal(fs.existsSync(runLock), false);

  raw = "{not-json\n";
  fs.writeFileSync(guard, raw);
  result = block();
  assert.notEqual(result.status, 0);
  assertNoControlSequences(result.stderr);
  assert.match(result.stderr, /owner metadata is unavailable/);
  assert.match(
    result.stderr,
    /malformed or unsafe run-command-lock manual recovery procedure/,
  );
  assert.doesNotMatch(result.stderr, new RegExp(`recover-lock ${fx.id} `));
  assert.equal(fs.readFileSync(guard, "utf8"), raw);
  assert.equal(fs.existsSync(runLock), false);

  assert.equal(fs.readFileSync(stateFile, "utf8"), stateBefore);
  assert.equal(fs.existsSync(guard), true);
});

test("recover-lock resumes after SIGKILL at guard, intent, move, and result boundaries", (t) => {
  for (const point of [
    "after-guard",
    "after-intent",
    "after-move",
    "after-result",
  ]) {
    const fx = initialize(fixture(t));
    const runDirectory = path.join(fx.root, ".git/factory/runs", fx.id);
    const runLock = path.join(runDirectory, "command-lock");
    const nonce = `recovery-${point}-nonce`;
    fs.writeFileSync(
      runLock,
      JSON.stringify({
        runId: fx.id,
        nonce,
        host: os.hostname(),
        pid: 99999992,
        operation: "candidate",
      }),
    );
    const preload = path.join(fx.inputs, `kill-recovery-${point}.mjs`);
    fs.writeFileSync(
      preload,
      `import fs from 'node:fs';\nconst point = ${JSON.stringify(point)}; let journalWrites = 0; const link = fs.linkSync; fs.linkSync = (from, to) => { const result = link(from, to); if (point === 'after-guard' && String(to).endsWith('/recovery-lock')) process.kill(process.pid, 'SIGKILL'); return result; }; const rename = fs.renameSync; fs.renameSync = (from, to) => { const result = rename(from, to); const target = String(to); if (target.endsWith('/lock-${nonce}.json')) { journalWrites += 1; if ((point === 'after-intent' && journalWrites === 1) || (point === 'after-result' && journalWrites === 2)) process.kill(process.pid, 'SIGKILL'); } if (point === 'after-move' && target.endsWith('.recovered-${nonce}')) process.kill(process.pid, 'SIGKILL'); return result; };\n`,
    );
    const crashed = cliWithEnv(
      fx.root,
      { NODE_OPTIONS: `--import=${pathToFileURL(preload).href}` },
      "recover-lock",
      fx.id,
      nonce,
      `Confirmed dead owner and injected ${point} recovery interruption`,
    );
    assert.equal(crashed.signal, "SIGKILL", `${point}: ${crashed.stderr}`);
    const guardPath = path.join(runDirectory, "recovery-lock");
    assert.equal(fs.existsSync(guardPath), true);
    const guard = JSON.parse(fs.readFileSync(guardPath, "utf8"));
    assert.equal(guard.targetNonce, nonce);
    assert.equal(JSON.parse(ok(cli(fx.root, "status", fx.id))).id, fx.id);
    rejects(
      cli(fx.root, "block", fx.id, "mutation must wait for recovery guard"),
      /recovery guard/,
    );
    ok(
      cli(
        fx.root,
        "recover-lock",
        fx.id,
        nonce,
        `Confirmed recovery guard owner stopped and reconciled ${point} artifacts`,
      ),
    );
    const journal = JSON.parse(
      fs.readFileSync(
        path.join(runDirectory, "artifacts/recovery", `lock-${nonce}.json`),
        "utf8",
      ),
    );
    assert.equal(journal.status, "recovered");
    assert.equal(fs.existsSync(guardPath), false);
    assert.equal(fs.existsSync(runLock), false);
    assert.equal(fs.existsSync(`${runLock}.recovered-${nonce}`), false);
    assert.equal(JSON.parse(ok(cli(fx.root, "status", fx.id))).id, fx.id);
  }
});

test("recover-lock never adopts a live recovery guard", (t) => {
  const fx = initialize(fixture(t));
  const runDirectory = path.join(fx.root, ".git/factory/runs", fx.id);
  const nonce = "blocked-by-live-guard";
  fs.writeFileSync(
    path.join(runDirectory, "command-lock"),
    JSON.stringify({
      runId: fx.id,
      nonce,
      host: os.hostname(),
      pid: 99999991,
      operation: "candidate",
    }),
  );
  fs.writeFileSync(
    path.join(runDirectory, "recovery-lock"),
    JSON.stringify({
      runId: fx.id,
      kind: "run-recovery-guard",
      host: os.hostname(),
      pid: process.pid,
      operation: "recover-lock",
      nonce: "live-guard-nonce",
      targetNonce: nonce,
    }),
  );
  rejects(
    cli(
      fx.root,
      "recover-lock",
      fx.id,
      nonce,
      "Do not steal a live recovery barrier",
    ),
    /[Rr]ecovery guard.*live|already has a recovery guard/,
  );
  assert.equal(fs.existsSync(path.join(runDirectory, "command-lock")), true);
});

test("recover-lock rejects a live optional guard commandPid without adopting or removing artifacts", (t) => {
  const fx = initialize(fixture(t));
  const { runLock, guard, recoveryDirectory } = recoveryPaths(fx);
  const nonce = "guard-command-live-nonce";
  const targetRaw = JSON.stringify(runLockOwner(fx, nonce));
  fs.writeFileSync(runLock, targetRaw);
  const guardOwner = {
    runId: fx.id,
    kind: "run-recovery-guard",
    host: os.hostname(),
    pid: 99999990,
    commandPid: process.pid,
    operation: "recover-lock",
    nonce: "guard-command-live",
    targetNonce: nonce,
    acquiredAt: new Date().toISOString(),
  };
  fs.writeFileSync(guard, JSON.stringify(guardOwner, null, 2));
  const adoptionGuardRaw = fs.readFileSync(guard, "utf8");
  rejects(
    cli(
      fx.root,
      "recover-lock",
      fx.id,
      nonce,
      "A live guard command PID must block adoption",
    ),
    /guard.*live|command PID/i,
  );
  assert.equal(fs.readFileSync(guard, "utf8"), adoptionGuardRaw);
  assert.equal(fs.readFileSync(runLock, "utf8"), targetRaw);
  assert.equal(fs.existsSync(recoveryDirectory), false);

  fs.rmSync(guard);
  fs.rmSync(runLock);
  const completedNonce = "completed-guard-command-live-nonce";
  const journalPath = path.join(
    recoveryDirectory,
    `lock-${completedNonce}.json`,
  );
  fs.mkdirSync(recoveryDirectory, { recursive: true });
  writeJson(journalPath, {
    runId: fx.id,
    nonce: completedNonce,
    status: "recovered",
    recoveredAt: new Date().toISOString(),
  });
  const completedJournalRaw = fs.readFileSync(journalPath, "utf8");
  const completedGuardRaw = JSON.stringify(
    {
      ...guardOwner,
      nonce: "completed-guard-command-live",
      targetNonce: completedNonce,
    },
    null,
    2,
  );
  fs.writeFileSync(guard, completedGuardRaw);
  rejects(
    cli(
      fx.root,
      "recover-lock",
      fx.id,
      completedNonce,
      "A live guard command PID must block completed-journal cleanup",
    ),
    /guard.*live|command PID/i,
  );
  assert.equal(fs.readFileSync(guard, "utf8"), completedGuardRaw);
  assert.equal(fs.readFileSync(journalPath, "utf8"), completedJournalRaw);
  assert.equal(fs.existsSync(runLock), false);
});

test("recover-lock rejects malformed recovery guards without adopting or removing them", (t) => {
  const fx = initialize(fixture(t));
  const runDirectory = path.join(fx.root, ".git/factory/runs", fx.id);
  const guardPath = path.join(runDirectory, "recovery-lock");
  const journalDirectory = path.join(runDirectory, "artifacts/recovery");
  const guard = (overrides) => ({
    runId: fx.id,
    kind: "run-recovery-guard",
    host: os.hostname(),
    pid: 99999990,
    operation: "recover-lock",
    nonce: "fixture-guard-nonce",
    targetNonce: "fixture-recovery-nonce",
    acquiredAt: new Date().toISOString(),
    ...overrides,
  });
  const malformed = [
    { pid: undefined },
    { pid: null },
    { pid: "99999990" },
    { pid: 0 },
    { pid: -1 },
    { commandPid: 0 },
    { commandPid: -1 },
    { commandPid: "99999990" },
    { commandPid: null },
    { operation: "candidate" },
    { kind: "coordinator-lease" },
    { targetNonce: "different-target" },
    { host: "other-host.invalid" },
  ];

  const completedNonce = "completed-recovery-nonce";
  fs.mkdirSync(journalDirectory, { recursive: true });
  writeJson(path.join(journalDirectory, `lock-${completedNonce}.json`), {
    runId: fx.id,
    nonce: completedNonce,
    status: "recovered",
    recoveredAt: new Date().toISOString(),
  });
  for (const overrides of malformed) {
    fs.writeFileSync(
      guardPath,
      JSON.stringify(
        guard({ targetNonce: completedNonce, ...overrides }),
        null,
        2,
      ),
    );
    rejects(
      cli(
        fx.root,
        "recover-lock",
        fx.id,
        completedNonce,
        "Malformed completion guard must stay for manual recovery",
      ),
      /guard|manual|inspection|identity|PID/i,
    );
    assert.equal(
      fs.existsSync(guardPath),
      true,
      `completion guard preserved for ${JSON.stringify(overrides)}`,
    );
  }
  fs.rmSync(guardPath);

  const adoptionNonce = "adoption-recovery-nonce";
  const runLock = path.join(runDirectory, "command-lock");
  for (const overrides of malformed) {
    fs.writeFileSync(
      runLock,
      JSON.stringify({
        runId: fx.id,
        nonce: adoptionNonce,
        host: os.hostname(),
        pid: 99999989,
        operation: "candidate",
      }),
    );
    fs.writeFileSync(
      guardPath,
      JSON.stringify(
        guard({ targetNonce: adoptionNonce, ...overrides }),
        null,
        2,
      ),
    );
    rejects(
      cli(
        fx.root,
        "recover-lock",
        fx.id,
        adoptionNonce,
        "Malformed adoption guard must stay for manual recovery",
      ),
      /guard|manual|inspection|identity|PID/i,
    );
    assert.equal(
      fs.existsSync(guardPath),
      true,
      `adoption guard preserved for ${JSON.stringify(overrides)}`,
    );
    assert.equal(fs.existsSync(runLock), true);
  }
});

test("recover-lock rejects unsafe nonce tokens before recovery paths are used", (t) => {
  const fx = initialize(fixture(t));
  const runDirectory = path.join(fx.root, ".git/factory/runs", fx.id);
  const runLock = path.join(runDirectory, "command-lock");
  const recoveryDirectory = path.join(runDirectory, "artifacts/recovery");
  const escapedRunArtifact = path.join(
    runDirectory,
    "artifacts",
    "escaped-marker.json",
  );
  const escapedSibling = path.join(
    fx.root,
    ".git/factory/runs",
    "escaped-marker",
  );
  const unsafeNonces = [
    "slash/child",
    "x/../../escaped-marker",
    "meta;ignored",
    "meta$(ignored)",
    "meta`ignored`",
    "line\nbreak",
  ];
  for (const nonce of unsafeNonces) {
    const owner = {
      runId: fx.id,
      nonce,
      host: os.hostname(),
      pid: 99999979,
      operation: "candidate",
    };
    const raw = JSON.stringify(owner);
    fs.writeFileSync(runLock, raw);
    rejects(
      cli(
        fx.root,
        "recover-lock",
        fx.id,
        nonce,
        "Unsafe nonce must not reach recovery paths",
      ),
      /Invalid lock recovery nonce/,
    );
    assert.equal(fs.readFileSync(runLock, "utf8"), raw);
    assert.equal(fs.existsSync(recoveryDirectory), false);
    assert.equal(fs.existsSync(escapedRunArtifact), false);
    assert.equal(fs.existsSync(escapedSibling), false);
    assert.equal(
      fs
        .readdirSync(runDirectory)
        .some((name) => name.startsWith("command-lock.recovered-")),
      false,
    );
  }
});

test("recover-lock rejects malformed target and archive owners before creating recovery state", (t) => {
  const fx = initialize(fixture(t));
  const { runLock, guard, recoveryDirectory } = recoveryPaths(fx);
  const nonce = "malformed-owner-nonce";
  const archive = `${runLock}.recovered-${nonce}`;
  const variants = [
    { pid: 0 },
    { pid: -1 },
    { pid: 1.5 },
    { pid: "99999999" },
    { pid: null },
    { operation: {} },
    { operation: "" },
    { commandPid: 0 },
    { commandPid: -2 },
    { commandPid: "99999998" },
    { commandPid: null },
    { host: "" },
    { nonce: "different-owner-nonce" },
  ];

  for (const variant of variants) {
    const raw = JSON.stringify(runLockOwner(fx, nonce, variant));
    fs.writeFileSync(runLock, raw);
    const result = cli(
      fx.root,
      "recover-lock",
      fx.id,
      nonce,
      "Reject malformed target owner without any mutation",
    );
    rejects(
      result,
      /malformed|preserv|manual|identity|operation|PID|host|nonce/i,
    );
    assert.equal(
      fs.readFileSync(runLock, "utf8"),
      raw,
      `target bytes preserved for ${JSON.stringify(variant)}`,
    );
    assert.equal(fs.existsSync(guard), false);
    assert.equal(fs.existsSync(recoveryDirectory), false);
    assert.equal(fs.existsSync(archive), false);
    fs.rmSync(runLock);
  }

  const archiveNonce = "archive-owner-nonce";
  const archivePath = `${runLock}.recovered-${archiveNonce}`;
  for (const variant of variants) {
    const raw = JSON.stringify(
      runLockOwner(fx, archiveNonce, {
        ...variant,
        ...(Object.hasOwn(variant, "nonce")
          ? { nonce: "different-owner-nonce" }
          : {}),
      }),
    );
    fs.writeFileSync(archivePath, raw);
    const result = cli(
      fx.root,
      "recover-lock",
      fx.id,
      archiveNonce,
      "Reject malformed archive owner without consuming it",
    );
    rejects(
      result,
      /malformed|preserv|manual|identity|operation|PID|host|nonce/i,
    );
    assert.equal(
      fs.readFileSync(archivePath, "utf8"),
      raw,
      `archive bytes preserved for ${JSON.stringify(variant)}`,
    );
    assert.equal(fs.existsSync(runLock), false);
    assert.equal(fs.existsSync(guard), false);
    assert.equal(fs.existsSync(recoveryDirectory), false);
    fs.rmSync(archivePath);
  }

  const targetRaw = JSON.stringify(runLockOwner(fx, "coexisting-nonce"));
  const archiveRaw = JSON.stringify(
    runLockOwner(fx, "coexisting-nonce", { pid: 0 }),
  );
  fs.writeFileSync(runLock, targetRaw);
  fs.writeFileSync(`${runLock}.recovered-coexisting-nonce`, archiveRaw);
  rejects(
    cli(
      fx.root,
      "recover-lock",
      fx.id,
      "coexisting-nonce",
      "A malformed coexisting archive must block recovery",
    ),
    /archive|malformed|preserv|manual/i,
  );
  assert.equal(fs.readFileSync(runLock, "utf8"), targetRaw);
  assert.equal(
    fs.readFileSync(`${runLock}.recovered-coexisting-nonce`, "utf8"),
    archiveRaw,
  );
  assert.equal(fs.existsSync(guard), false);
  assert.equal(fs.existsSync(recoveryDirectory), false);

  const differingTargetRaw = JSON.stringify(
    runLockOwner(fx, "differing-archive-nonce"),
  );
  const differingArchiveRaw = JSON.stringify(
    runLockOwner(fx, "differing-archive-nonce", {
      runId: "00000000-0000-4000-8000-000000000000",
    }),
  );
  fs.writeFileSync(runLock, differingTargetRaw);
  fs.writeFileSync(
    `${runLock}.recovered-differing-archive-nonce`,
    differingArchiveRaw,
  );
  rejects(
    cli(
      fx.root,
      "recover-lock",
      fx.id,
      "differing-archive-nonce",
      "A differing coexisting archive must block recovery",
    ),
    /archive|run ID|malformed|preserv/i,
  );
  assert.equal(fs.readFileSync(runLock, "utf8"), differingTargetRaw);
  assert.equal(
    fs.readFileSync(`${runLock}.recovered-differing-archive-nonce`, "utf8"),
    differingArchiveRaw,
  );
  assert.equal(fs.existsSync(guard), false);
  assert.equal(fs.existsSync(recoveryDirectory), false);
});

test("recover-lock validates archive owners before adoption and deletion", (t) => {
  const fx = initialize(fixture(t));
  const { runLock, guard, recoveryDirectory } = recoveryPaths(fx);
  const nonce = "archive-only-nonce";
  const archive = `${runLock}.recovered-${nonce}`;

  fs.writeFileSync(
    archive,
    JSON.stringify(
      runLockOwner(fx, nonce, {
        operation: "capture",
        commandPid: 99999998,
      }),
    ),
  );
  ok(
    cli(
      fx.root,
      "recover-lock",
      fx.id,
      nonce,
      "Validated dead same-host archive owner and reconciled effects",
    ),
  );
  assert.equal(fs.existsSync(archive), false);
  assert.equal(fs.existsSync(guard), false);
  const journal = JSON.parse(
    fs.readFileSync(path.join(recoveryDirectory, `lock-${nonce}.json`), "utf8"),
  );
  assert.equal(journal.status, "recovered");
  assert.equal(journal.owner.commandPid, 99999998);

  const liveNonce = "archive-live-command-nonce";
  const liveArchive = `${runLock}.recovered-${liveNonce}`;
  const liveRaw = JSON.stringify(
    runLockOwner(fx, liveNonce, { commandPid: process.pid }),
  );
  fs.writeFileSync(liveArchive, liveRaw);
  rejects(
    cli(
      fx.root,
      "recover-lock",
      fx.id,
      liveNonce,
      "A live archive command PID must block recovery",
    ),
    /live|command PID/i,
  );
  assert.equal(fs.readFileSync(liveArchive, "utf8"), liveRaw);
  assert.equal(fs.existsSync(guard), false);
  assert.equal(
    fs.existsSync(path.join(recoveryDirectory, `lock-${liveNonce}.json`)),
    false,
  );
});

test("completed recovery journal validates a coexisting archive before deletion", (t) => {
  const fx = initialize(fixture(t));
  const { runLock, guard, recoveryDirectory } = recoveryPaths(fx);
  const nonce = "completed-coexist-nonce";
  const archive = `${runLock}.recovered-${nonce}`;
  const journalPath = path.join(recoveryDirectory, `lock-${nonce}.json`);
  fs.mkdirSync(recoveryDirectory, { recursive: true });
  writeJson(journalPath, {
    runId: fx.id,
    nonce,
    status: "recovered",
    recoveredAt: new Date().toISOString(),
  });

  const targetRaw = JSON.stringify(runLockOwner(fx, nonce));
  const archiveRaw = JSON.stringify(runLockOwner(fx, nonce, { operation: {} }));
  fs.writeFileSync(runLock, targetRaw);
  fs.writeFileSync(archive, archiveRaw);
  rejects(
    cli(
      fx.root,
      "recover-lock",
      fx.id,
      nonce,
      "A malformed archive must survive the completed-journal branch",
    ),
    /archive|malformed|preserv|manual|operation/i,
  );
  assert.equal(fs.readFileSync(runLock, "utf8"), targetRaw);
  assert.equal(fs.readFileSync(archive, "utf8"), archiveRaw);
  assert.equal(
    fs.readFileSync(journalPath, "utf8").includes('"recovered"'),
    true,
  );
  assert.equal(fs.existsSync(guard), false);
  fs.rmSync(archive);
  fs.rmSync(runLock);

  const validNonce = "completed-coexist-valid-nonce";
  const validArchive = `${runLock}.recovered-${validNonce}`;
  const validJournal = path.join(recoveryDirectory, `lock-${validNonce}.json`);
  const validTarget = runLockOwner(fx, validNonce, { operation: "capture" });
  const validArchiveOwner = runLockOwner(fx, validNonce, {
    operation: "candidate",
  });
  const validTargetRaw = JSON.stringify(validTarget);
  writeJson(validJournal, {
    runId: fx.id,
    nonce: validNonce,
    status: "recovered",
    recoveredAt: new Date().toISOString(),
  });
  fs.writeFileSync(runLock, validTargetRaw);
  fs.writeFileSync(validArchive, JSON.stringify(validArchiveOwner));
  ok(
    cli(
      fx.root,
      "recover-lock",
      fx.id,
      validNonce,
      "Validated a complete coexisting archive and target before consuming them",
    ),
  );
  assert.equal(
    fs.existsSync(runLock),
    false,
    "a verified stale target must not survive a successful recovery",
  );
  assert.equal(fs.existsSync(validArchive), false);
  assert.equal(fs.existsSync(guard), false);
  const completedJournal = JSON.parse(fs.readFileSync(validJournal, "utf8"));
  assert.equal(completedJournal.status, "recovered");
  assert.deepEqual(completedJournal.owner, validTarget);
  assert.equal(completedJournal.operation, "capture");
  ok(
    cli(
      fx.root,
      "block",
      fx.id,
      "Mutation after completed-journal target/archive recovery",
    ),
  );

  const targetOnlyNonce = "completed-target-only-nonce";
  const targetOnlyJournal = path.join(
    recoveryDirectory,
    `lock-${targetOnlyNonce}.json`,
  );
  const targetOnlyOwner = runLockOwner(fx, targetOnlyNonce, {
    operation: "capture",
  });
  writeJson(targetOnlyJournal, {
    runId: fx.id,
    nonce: targetOnlyNonce,
    status: "recovered",
    recoveredAt: new Date().toISOString(),
  });
  fs.writeFileSync(runLock, JSON.stringify(targetOnlyOwner));
  ok(
    cli(
      fx.root,
      "recover-lock",
      fx.id,
      targetOnlyNonce,
      "Consume a verified target left by a completed recovery journal",
    ),
  );
  assert.equal(fs.existsSync(runLock), false);
  assert.equal(fs.existsSync(guard), false);
  const targetOnlyJournalValue = JSON.parse(
    fs.readFileSync(targetOnlyJournal, "utf8"),
  );
  assert.deepEqual(targetOnlyJournalValue.owner, targetOnlyOwner);
  assert.equal(targetOnlyJournalValue.operation, "capture");

  const archiveOnlyNonce = "completed-archive-only-nonce";
  const archiveOnlyArchive = `${runLock}.recovered-${archiveOnlyNonce}`;
  const archiveOnlyJournal = path.join(
    recoveryDirectory,
    `lock-${archiveOnlyNonce}.json`,
  );
  const archiveOnlyOwner = runLockOwner(fx, archiveOnlyNonce, {
    operation: "candidate",
  });
  writeJson(archiveOnlyJournal, {
    runId: fx.id,
    nonce: archiveOnlyNonce,
    status: "recovered",
    recoveredAt: new Date().toISOString(),
  });
  fs.writeFileSync(archiveOnlyArchive, JSON.stringify(archiveOnlyOwner));
  ok(
    cli(
      fx.root,
      "recover-lock",
      fx.id,
      archiveOnlyNonce,
      "Consume a verified archive left by a completed recovery journal",
    ),
  );
  assert.equal(fs.existsSync(archiveOnlyArchive), false);
  assert.equal(fs.existsSync(guard), false);
  const archiveOnlyJournalValue = JSON.parse(
    fs.readFileSync(archiveOnlyJournal, "utf8"),
  );
  assert.deepEqual(archiveOnlyJournalValue.owner, archiveOnlyOwner);

  const repeatedJournalBefore = fs.readFileSync(archiveOnlyJournal, "utf8");
  ok(
    cli(
      fx.root,
      "recover-lock",
      fx.id,
      archiveOnlyNonce,
      "Repeated completed-journal recovery retry",
    ),
  );
  assert.equal(
    fs.readFileSync(archiveOnlyJournal, "utf8"),
    repeatedJournalBefore,
  );
  assert.equal(fs.existsSync(runLock), false);
  assert.equal(fs.existsSync(archiveOnlyArchive), false);
  assert.equal(fs.existsSync(guard), false);
  ok(
    cli(
      fx.root,
      "resume",
      fx.id,
      "Mutation after repeated completed-journal recovery retry",
    ),
  );
});

test("run-lock conflict guidance suppresses executable recovery for malformed owners", (t) => {
  const fx = initialize(fixture(t));
  const { runLock } = recoveryPaths(fx);
  const variants = [
    { pid: 0 },
    { pid: -1 },
    { pid: 1.5 },
    { pid: "99999999" },
    { operation: {} },
    { operation: "" },
    { commandPid: 0 },
    { commandPid: -2 },
    { commandPid: "99999998" },
    { commandPid: null },
    { host: "" },
  ];

  for (const variant of variants) {
    const owner = runLockOwner(fx, "guidance-strict-nonce", variant);
    const raw = JSON.stringify(owner);
    fs.writeFileSync(runLock, raw);
    const result = cli(
      fx.root,
      "block",
      fx.id,
      "probe malformed owner guidance",
    );
    rejects(result, /locked by host/);
    assert.equal(
      result.stderr.includes(`recover-lock ${fx.id} ${owner.nonce}`),
      false,
      `no executable guidance for ${JSON.stringify(variant)}`,
    );
    assert.match(result.stderr, /no executable recovery command is suggested/);
    assert.match(result.stderr, /malformed or unsafe run-command-lock/);
    assert.ok(result.stderr.includes(runLock));
    assert.match(
      result.stderr,
      /artifacts\.md#malformed-or-unsafe-run-command-lock/,
    );
    assert.equal(fs.readFileSync(runLock, "utf8"), raw);
  }
});

test("recovery diagnostics sanitize control sequences and preserve exact lock bytes", (t) => {
  const fx = initialize(fixture(t));
  const { runLock, guard, recoveryDirectory } = recoveryPaths(fx);
  const hostileOperation = "capture\u001b[31m\n\u0085\u202e\u2066";

  fs.writeFileSync(
    runLock,
    JSON.stringify(
      runLockOwner(fx, "control-live-nonce", {
        pid: process.pid,
        operation: hostileOperation,
      }),
    ),
  );
  const liveRaw = fs.readFileSync(runLock, "utf8");
  const live = cli(
    fx.root,
    "recover-lock",
    fx.id,
    "control-live-nonce",
    "Live owner must stop before recovery",
  );
  rejects(live, /live|active/);
  assertNoControlSequences(live.stderr);
  assert.equal(fs.readFileSync(runLock, "utf8"), liveRaw);
  assert.equal(fs.existsSync(guard), false);
  assert.equal(fs.existsSync(recoveryDirectory), false);

  const conflictRaw = JSON.stringify(
    runLockOwner(fx, "control-conflict-nonce", {
      pid: process.pid,
      operation: hostileOperation,
    }),
  );
  fs.writeFileSync(runLock, conflictRaw);
  const conflict = cli(fx.root, "block", fx.id, "probe hostile operation");
  rejects(conflict, /locked by host/);
  assertNoControlSequences(conflict.stderr);
  assert.match(conflict.stderr, /manual/);
  assert.equal(fs.readFileSync(runLock, "utf8"), conflictRaw);

  const malformedRaw = `not owner JSON \u001b[31m\n\u0085\u202e`;
  fs.writeFileSync(runLock, malformedRaw);
  const malformed = cli(
    fx.root,
    "block",
    fx.id,
    "probe malformed owner parser context",
  );
  rejects(malformed, /owner metadata is unavailable/);
  assertNoControlSequences(malformed.stderr);
  assert.match(malformed.stderr, /safe automated recovery is not possible/);
  assert.equal(fs.readFileSync(runLock, "utf8"), malformedRaw);

  const deadNonce = "control-dead-nonce";
  const hostileKey = "\u202e";
  const deadRaw = JSON.stringify(
    runLockOwner(fx, deadNonce, {
      operation: hostileOperation,
      [hostileKey]: "nested",
    }),
  );
  fs.writeFileSync(runLock, deadRaw);
  const recovered = cli(
    fx.root,
    "recover-lock",
    fx.id,
    deadNonce,
    "Dead owner with hostile metadata still preserves exact journal bytes",
  );
  ok(recovered);
  assertNoControlSequences(recovered.stdout);
  assertNoControlSequences(recovered.stderr);
  const journal = JSON.parse(
    fs.readFileSync(
      path.join(recoveryDirectory, `lock-${deadNonce}.json`),
      "utf8",
    ),
  );
  assert.equal(journal.owner.operation, hostileOperation);
  assert.equal(journal.owner[hostileKey], "nested");
  assert.equal(fs.existsSync(runLock), false);
  assert.equal(fs.existsSync(`${runLock}.recovered-${deadNonce}`), false);
});

test("recover-lock names malformed targets, archives, guards, journals and global leases with the correct manual section", (t) => {
  const fx = initialize(fixture(t));
  const { runLock, guard, recoveryDirectory } = recoveryPaths(fx);
  const nonce = "malformed-read-nonce";
  const archive = `${runLock}.recovered-${nonce}`;
  const journal = path.join(recoveryDirectory, `lock-${nonce}.json`);
  const manualSection = /artifacts\.md#malformed-or-unsafe-run-command-lock/;
  const coordinatorSection =
    /artifacts\.md#exceptional-dead-coordinator-lease-recovery/;

  const targetRaw = `{invalid target JSON \u001b[31m\u0085`;
  fs.writeFileSync(runLock, targetRaw);
  let result = cli(
    fx.root,
    "recover-lock",
    fx.id,
    nonce,
    "Malformed target bytes must be preserved",
  );
  rejects(result, /Could not inspect|invalid JSON/i);
  assert.ok(result.stderr.includes(runLock));
  assert.match(result.stderr, manualSection);
  assertNoControlSequences(result.stderr);
  assert.equal(fs.readFileSync(runLock, "utf8"), targetRaw);
  assert.equal(fs.existsSync(guard), false);
  assert.equal(fs.existsSync(recoveryDirectory), false);
  fs.rmSync(runLock);

  const archiveRaw = `{invalid archive JSON`;
  fs.writeFileSync(archive, archiveRaw);
  result = cli(
    fx.root,
    "recover-lock",
    fx.id,
    nonce,
    "Malformed archive bytes must be preserved",
  );
  rejects(result, /Could not inspect|invalid JSON/i);
  assert.ok(result.stderr.includes(archive));
  assert.match(result.stderr, manualSection);
  assert.equal(fs.readFileSync(archive, "utf8"), archiveRaw);
  assert.equal(fs.existsSync(guard), false);
  assert.equal(fs.existsSync(recoveryDirectory), false);
  fs.rmSync(archive);

  const targetOwnerRaw = JSON.stringify(runLockOwner(fx, nonce));
  const guardRaw = `{invalid guard JSON \u001b[31m`;
  fs.writeFileSync(runLock, targetOwnerRaw);
  fs.writeFileSync(guard, guardRaw);
  result = cli(
    fx.root,
    "recover-lock",
    fx.id,
    nonce,
    "Malformed guard bytes must be preserved",
  );
  rejects(result, /Could not inspect|guard|invalid JSON/i);
  assert.ok(result.stderr.includes(guard));
  assert.match(result.stderr, manualSection);
  assertNoControlSequences(result.stderr);
  assert.equal(fs.readFileSync(guard, "utf8"), guardRaw);
  assert.equal(fs.readFileSync(runLock, "utf8"), targetOwnerRaw);
  assert.equal(fs.existsSync(recoveryDirectory), false);
  fs.rmSync(guard);
  fs.rmSync(runLock);

  fs.mkdirSync(recoveryDirectory, { recursive: true });
  const journalRaw = `{invalid journal JSON \u001b[31m`;
  fs.writeFileSync(journal, journalRaw);
  fs.writeFileSync(runLock, targetOwnerRaw);
  result = cli(
    fx.root,
    "recover-lock",
    fx.id,
    nonce,
    "Malformed journal bytes must be preserved",
  );
  rejects(result, /Could not read|journal|invalid JSON/i);
  assert.ok(result.stderr.includes(journal));
  assert.match(result.stderr, manualSection);
  assertNoControlSequences(result.stderr);
  assert.equal(fs.readFileSync(journal, "utf8"), journalRaw);
  assert.equal(fs.readFileSync(runLock, "utf8"), targetOwnerRaw);
  assert.equal(fs.existsSync(guard), false);
  fs.rmSync(journal);

  const mismatchedJournalRaw = `${JSON.stringify(
    {
      runId: "00000000-0000-4000-8000-000000000000",
      nonce,
      status: "recovered",
    },
    null,
    2,
  )}\n`;
  fs.writeFileSync(journal, mismatchedJournalRaw);
  result = cli(
    fx.root,
    "recover-lock",
    fx.id,
    nonce,
    "A mismatched journal identity must name its exact path",
  );
  rejects(result, /identity does not match/i);
  assert.ok(result.stderr.includes(journal));
  assert.match(result.stderr, manualSection);
  assert.equal(fs.readFileSync(journal, "utf8"), mismatchedJournalRaw);
  assert.equal(fs.readFileSync(runLock, "utf8"), targetOwnerRaw);
  assert.equal(fs.existsSync(guard), false);
  fs.rmSync(journal);
  fs.rmSync(runLock);
  fs.rmSync(recoveryDirectory, { recursive: true });

  const globalLock = path.join(fx.root, ".git/factory/global-lock");
  const globalRaw = `{invalid lease JSON \u001b[31m`;
  fs.writeFileSync(globalLock, globalRaw);
  result = cli(
    fx.root,
    "recover-lock",
    fx.id,
    nonce,
    "A malformed global lease must point at the coordinator procedure",
  );
  rejects(result, /Could not inspect|invalid JSON/i);
  assert.ok(result.stderr.includes(globalLock));
  assert.match(result.stderr, coordinatorSection);
  assertNoControlSequences(result.stderr);
  assert.equal(fs.readFileSync(globalLock, "utf8"), globalRaw);
  assert.equal(fs.existsSync(guard), false);
  assert.equal(fs.existsSync(recoveryDirectory), false);
  fs.rmSync(globalLock);
});

test("recover-lock names guard-race and disappeared-under-guard paths with manual guidance", (t) => {
  const fx = initialize(fixture(t));
  const { runLock, guard, recoveryDirectory } = recoveryPaths(fx);
  const nonce = "guard-race-nonce";
  fs.writeFileSync(runLock, JSON.stringify(runLockOwner(fx, nonce)));
  const racedGuard = `${JSON.stringify(
    {
      runId: fx.id,
      kind: "run-recovery-guard",
      host: os.hostname(),
      pid: 99999988,
      operation: "recover-lock",
      nonce: "raced-guard-nonce",
      targetNonce: nonce,
    },
    null,
    2,
  )}\n`;
  const racePreload = path.join(fx.inputs, "inject-guard-race.mjs");
  fs.writeFileSync(
    racePreload,
    `import fs from 'node:fs';\nconst link = fs.linkSync; let injected = false; fs.linkSync = (from, to) => { if (!injected && String(to).endsWith('/recovery-lock')) { injected = true; fs.writeFileSync(to, ${JSON.stringify(racedGuard)}); } return link(from, to); };\n`,
  );
  let result = cliWithEnv(
    fx.root,
    { NODE_OPTIONS: `--import=${pathToFileURL(racePreload).href}` },
    "recover-lock",
    fx.id,
    nonce,
    "A concurrent guard must block recovery with its path",
  );
  rejects(result, /appeared concurrently|recovery guard/i);
  assert.ok(result.stderr.includes(guard));
  assert.match(
    result.stderr,
    /artifacts\.md#malformed-or-unsafe-run-command-lock/,
  );
  assert.equal(fs.readFileSync(guard, "utf8"), racedGuard);
  assert.equal(fs.existsSync(runLock), true);
  assert.equal(fs.existsSync(recoveryDirectory), false);

  const disappeared = initialize(fixture(t));
  const disappearedPaths = recoveryPaths(disappeared);
  const disappearedNonce = "disappeared-under-guard-nonce";
  const disappearedArchive = `${disappearedPaths.runLock}.recovered-${disappearedNonce}`;
  fs.writeFileSync(
    disappearedPaths.runLock,
    JSON.stringify(runLockOwner(disappeared, disappearedNonce)),
  );
  const disappearancePreload = path.join(
    disappeared.inputs,
    "remove-under-guard.mjs",
  );
  fs.writeFileSync(
    disappearancePreload,
    `import fs from 'node:fs';\nconst link = fs.linkSync; let removed = false; fs.linkSync = (from, to) => { const result = link(from, to); if (!removed && String(to).endsWith('/recovery-lock')) { removed = true; fs.rmSync(${JSON.stringify(disappearedPaths.runLock)}); } return result; };\n`,
  );
  result = cliWithEnv(
    disappeared.root,
    { NODE_OPTIONS: `--import=${pathToFileURL(disappearancePreload).href}` },
    "recover-lock",
    disappeared.id,
    disappearedNonce,
    "Artifacts disappearing under the guard must name exact paths",
  );
  rejects(result, /disappeared under the recovery guard/i);
  assert.ok(result.stderr.includes(disappearedPaths.runLock));
  assert.ok(result.stderr.includes(disappearedArchive));
  assert.match(
    result.stderr,
    /artifacts\.md#malformed-or-unsafe-run-command-lock/,
  );
  assert.equal(fs.existsSync(disappearedPaths.guard), false);
  assert.equal(
    fs.existsSync(
      path.join(
        disappearedPaths.recoveryDirectory,
        `lock-${disappearedNonce}.json`,
      ),
    ),
    false,
  );
});

test("lock errors identify the integration lock path and manual recovery", (t) => {
  const fx = initialize(fixture(t));
  const lockPath = path.join(fx.root, ".git/factory/global-lock");
  fs.writeFileSync(
    lockPath,
    JSON.stringify({
      runId: fx.id,
      kind: "coordinator-lease",
      host: os.hostname(),
      pid: process.pid,
      pidRole: "explicit-coordinator-owner",
      commandPid: 99999999,
      operation: "main-integration",
      nonce: "held-integration-nonce",
    }),
  );
  const held = cli(fx.root, "lock", fx.id, String(process.pid));
  rejects(held, /Factory integration lock/);
  assert.ok(
    held.stderr.includes(lockPath),
    `lock error should name ${lockPath}: ${held.stderr}`,
  );
  assert.match(held.stderr, /manual recovery/i);

  const recovery = cli(
    fx.root,
    "recover-lock",
    fx.id,
    "held-integration-nonce",
    "Coordinator lease owner identity is not established",
  );
  rejects(
    recovery,
    /Coordinator-lease locks cannot be automatically recovered/,
  );
  assert.ok(
    recovery.stderr.includes(lockPath),
    `recovery error should name ${lockPath}: ${recovery.stderr}`,
  );
  assert.match(recovery.stderr, /manual recovery/i);
  assert.equal(fs.existsSync(lockPath), true);
});

test("capture runs outside the run lock and safely abandons an orphan only after both processes stop", async (t) => {
  const spec = plan();
  spec.tasks[0].testPlan.args = [
    "-e",
    "const fs = require('node:fs'); fs.writeFileSync('child.pid', String(process.pid)); process.stdout.write('partial stdout\\n'); process.stderr.write('partial stderr\\n'); setTimeout(() => {}, 60000)",
  ];
  const fx = initialize(fixture(t), spec);
  const child = spawn(
    process.execPath,
    [
      factory,
      "capture",
      fx.id,
      "T-VALUE",
      "red",
      "--",
      "node",
      ...spec.tasks[0].testPlan.args,
    ],
    { cwd: fx.root, env, stdio: ["ignore", "pipe", "pipe"] },
  );
  let active;
  t.after(() => {
    if (child.exitCode === null && child.signalCode === null)
      child.kill("SIGKILL");
    if (active?.processGroupId) {
      try {
        process.kill(-active.processGroupId, "SIGKILL");
      } catch (error) {
        if (error.code !== "ESRCH") throw error;
      }
    }
  });
  const stateFile = path.join(
    fx.root,
    ".git/factory/runs",
    fx.id,
    "state.json",
  );
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const state = JSON.parse(fs.readFileSync(stateFile, "utf8"));
    if (state.activeCapture?.childPid) {
      active = state.activeCapture;
      break;
    }
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
  assert.ok(active, "capture should persist its executable PID");
  const status = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.equal(status.activeCapture.childPid, active.childPid);
  child.kill("SIGKILL");
  await new Promise((resolve) => child.once("exit", resolve));
  try {
    process.kill(-active.processGroupId, "SIGKILL");
  } catch (error) {
    if (error.code !== "ESRCH") throw error;
  }
  await new Promise((resolve) => setTimeout(resolve, 100));
  const partialCopyPreload = path.join(fx.inputs, "partial-copy.mjs");
  fs.writeFileSync(
    partialCopyPreload,
    `import fs from 'node:fs';\nconst copy = fs.copyFileSync; const write = fs.writeFileSync; fs.copyFileSync = (source, destination, ...args) => { if (String(destination).includes('capture-${active.id}.stdout.orphan')) { write(destination, 'partial orphan'); throw Object.assign(new Error('fixture partial copy failure'), { code: 'EIO' }); } return copy(source, destination, ...args); };\n`,
  );
  const failedCopy = cliWithEnv(
    fx.root,
    { NODE_OPTIONS: `--import=${pathToFileURL(partialCopyPreload).href}` },
    "recover-capture",
    fx.id,
    active.id,
    active.nonce,
    "Confirmed the child process group stopped before preserving partial output",
  );
  assert.notEqual(failedCopy.status, 0);
  const recoveryDir = path.join(
    fx.root,
    ".git/factory/runs",
    fx.id,
    "artifacts/recovery",
  );
  assert.equal(
    fs.existsSync(path.join(recoveryDir, `capture-${active.id}.stdout.orphan`)),
    false,
    "partial temp copies must never appear at the final artifact path",
  );
  assert.equal(
    fs
      .readdirSync(recoveryDir)
      .some(
        (name) =>
          name.startsWith(`capture-${active.id}.stdout.orphan.`) &&
          name.endsWith(".tmp"),
      ),
    false,
    "exclusive partial temp copies must be removed without touching unrelated files",
  );

  const killBeforeManifest = path.join(fx.inputs, "kill-before-manifest.mjs");
  fs.writeFileSync(
    killBeforeManifest,
    `import fs from 'node:fs';\nconst rename = fs.renameSync; fs.renameSync = (from, to) => { if (String(to).endsWith('/capture-${active.id}.json')) process.kill(process.pid, 'SIGKILL'); return rename(from, to); };\n`,
  );
  const interruptedManifest = cliWithEnv(
    fx.root,
    { NODE_OPTIONS: `--import=${pathToFileURL(killBeforeManifest).href}` },
    "recover-capture",
    fx.id,
    active.id,
    active.nonce,
    "Confirmed capture group stopped; recovery output copies completed",
  );
  assert.equal(interruptedManifest.signal, "SIGKILL");
  const lockOwner = JSON.parse(
    fs.readFileSync(
      path.join(fx.root, ".git/factory/runs", fx.id, "command-lock"),
      "utf8",
    ),
  );
  ok(
    cli(
      fx.root,
      "recover-lock",
      fx.id,
      lockOwner.nonce,
      "Confirmed recovery process stopped after output copies and before manifest rename",
    ),
  );
  ok(
    cli(
      fx.root,
      "recover-capture",
      fx.id,
      active.id,
      active.nonce,
      "Confirmed the capture process group stopped; reconciled already-copied outputs",
    ),
  );
  const final = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.equal(final.activeCapture, null);
  assert.ok(final.history.some((event) => event.type === "capture-abandoned"));
  assert.ok(
    fs.existsSync(
      path.join(
        fx.root,
        ".git/factory/runs",
        fx.id,
        "artifacts/recovery",
        `capture-${active.id}.json`,
      ),
    ),
  );
});

test("recover-capture revokes an unclaimed launch across intent and pre-PID-save crashes", async (t) => {
  for (const point of ["after-intent", "before-pid-save"]) {
    const spec = plan();
    spec.tasks[0].testPlan.args = [
      "-e",
      "const fs = require('node:fs'); fs.writeFileSync('child.pid', String(process.pid)); setTimeout(() => fs.writeFileSync('late-marker.txt', 'ran'), 700)",
    ];
    const fx = initialize(fixture(t), spec);
    const preload = path.join(fx.inputs, `kill-capture-${point}.mjs`);
    fs.writeFileSync(
      preload,
      `import fs from 'node:fs';\nconst rename = fs.renameSync; let stateWrites = 0; fs.renameSync = (from, to) => { if (String(to).endsWith('/state.json')) { stateWrites += 1; if (${JSON.stringify(point)} === 'before-pid-save' && stateWrites === 2) process.kill(process.pid, 'SIGKILL'); const result = rename(from, to); if (${JSON.stringify(point)} === 'after-intent' && stateWrites === 1) process.kill(process.pid, 'SIGKILL'); return result; } return rename(from, to); };\n`,
    );
    const crashed = cliWithEnv(
      fx.root,
      { NODE_OPTIONS: `--import=${pathToFileURL(preload).href}` },
      "capture",
      fx.id,
      "T-VALUE",
      "red",
      "--",
      "node",
      ...spec.tasks[0].testPlan.args,
    );
    assert.equal(crashed.signal, "SIGKILL");
    const stateFile = path.join(
      fx.root,
      ".git/factory/runs",
      fx.id,
      "state.json",
    );
    const state = JSON.parse(fs.readFileSync(stateFile, "utf8"));
    const active = state.activeCapture;
    assert.ok(active);
    assert.equal(
      active.childPid,
      null,
      "fault is before child PID persistence",
    );

    // If the launch worker claimed its atomic permit, stop only its recorded group.
    if (active.launchClaimFile && fs.existsSync(active.launchClaimFile)) {
      try {
        const claim = JSON.parse(
          fs.readFileSync(active.launchClaimFile, "utf8"),
        );
        if (claim.processGroupId)
          process.kill(-claim.processGroupId, "SIGKILL");
      } catch (error) {
        if (error.code !== "ESRCH" && !(error instanceof SyntaxError))
          throw error;
      }
    }
    const childPidFile = path.join(fx.worktree, "child.pid");
    for (
      let attempt = 0;
      attempt < 10 && !fs.existsSync(childPidFile);
      attempt += 1
    )
      await new Promise((resolve) => setTimeout(resolve, 20));
    if (fs.existsSync(childPidFile)) {
      const childPid = Number(fs.readFileSync(childPidFile, "utf8"));
      try {
        process.kill(childPid, "SIGKILL");
      } catch (error) {
        if (error.code !== "ESRCH") throw error;
      }
    }
    const lockOwner = JSON.parse(
      fs.readFileSync(
        path.join(fx.root, ".git/factory/runs", fx.id, "command-lock"),
        "utf8",
      ),
    );
    ok(
      cli(
        fx.root,
        "recover-lock",
        fx.id,
        lockOwner.nonce,
        "Confirmed capture owner exited at the launch handshake fault point",
      ),
    );
    ok(
      cli(
        fx.root,
        "recover-capture",
        fx.id,
        active.id,
        active.nonce,
        "Revoked an unclaimed launcher or confirmed its claimed process group stopped",
      ),
    );
    await new Promise((resolve) => setTimeout(resolve, 850));
    assert.equal(
      fs.existsSync(path.join(fx.worktree, "late-marker.txt")),
      false,
      "a worker starting after recovery must observe the revoked launch permit",
    );
    assert.equal(
      JSON.parse(ok(cli(fx.root, "status", fx.id))).activeCapture,
      null,
    );
  }
});

test("launch-permit barrier prevents a delayed worker from starting after parent recovery", async (t) => {
  const fx = fixture(t);
  const captureId = randomUUID();
  const nonce = randomUUID();
  const claimFile = path.join(fx.inputs, `${captureId}.claim`);
  const markerFile = path.join(fx.root, "must-not-run.txt");
  const stdoutFile = path.join(fx.inputs, `${captureId}.stdout`);
  const stderrFile = path.join(fx.inputs, `${captureId}.stderr`);
  const resultFile = path.join(fx.inputs, `${captureId}.result.json`);
  const launchFile = path.join(fx.inputs, `${captureId}.launch.json`);
  writeJson(launchFile, {
    command: "node",
    args: [
      "-e",
      `require('node:fs').writeFileSync(${JSON.stringify(markerFile)}, 'ran')`,
    ],
    cwd: fx.root,
    claimFile,
    resultFile,
    stdoutFile,
    stderrFile,
    nonce,
  });
  const barrierFile = path.join(fx.inputs, "before-claim.ready");
  const releaseFile = path.join(fx.inputs, "before-claim.release");
  const moduleUrl = pathToFileURL(
    path.join(
      projectRoot,
      ".agents/skills/development-factory/scripts/capture.mjs",
    ),
  ).href;
  const workerScript = `import fs from 'node:fs'; import { runCaptureWorker } from ${JSON.stringify(moduleUrl)}; const [, launchFile, barrierFile, releaseFile] = process.argv; const exitCode = await runCaptureWorker(launchFile, { beforeClaim: async () => { fs.writeFileSync(barrierFile, 'ready'); while (!fs.existsSync(releaseFile)) await new Promise((resolve) => setTimeout(resolve, 10)); } }); process.exitCode = exitCode;`;
  const worker = spawn(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      workerScript,
      launchFile,
      barrierFile,
      releaseFile,
    ],
    { cwd: fx.root, env, stdio: "ignore" },
  );
  t.after(() => {
    if (worker.exitCode === null && worker.signalCode === null)
      worker.kill("SIGKILL");
  });
  for (
    let attempt = 0;
    attempt < 150 && !fs.existsSync(barrierFile);
    attempt += 1
  )
    await new Promise((resolve) => setTimeout(resolve, 10));
  assert.equal(
    fs.existsSync(barrierFile),
    true,
    "worker must stop immediately before its atomic claim",
  );
  revokeCaptureLaunch(
    claimFile,
    nonce,
    "Fixture parent confirmed its owner process ended before claim",
  );
  fs.writeFileSync(releaseFile, "release\n");
  const exit = await new Promise((resolve) => worker.once("exit", resolve));
  assert.equal(
    exit,
    125,
    "revoked worker exits without invoking the requested command",
  );
  assert.equal(fs.existsSync(markerFile), false);
  assert.equal(
    JSON.parse(fs.readFileSync(claimFile, "utf8")).status,
    "revoked",
  );
});

test("recover-capture refuses a claimed live worker process group without terminating it", async (t) => {
  const fx = initialize(fixture(t));
  const captureId = randomUUID();
  const nonce = randomUUID();
  const runDirectory = path.join(fx.root, ".git/factory/runs", fx.id);
  const captureDirectory = path.join(runDirectory, "artifacts/captures");
  fs.mkdirSync(captureDirectory, { recursive: true });
  const claimFile = path.join(
    captureDirectory,
    `${captureId}.launch-claim.json`,
  );
  const launchFile = path.join(fx.inputs, `${captureId}.launch.json`);
  const stdoutFile = path.join(captureDirectory, `.${captureId}.stdout.part`);
  const stderrFile = path.join(captureDirectory, `.${captureId}.stderr.part`);
  const resultFile = path.join(
    captureDirectory,
    `${captureId}.worker-result.json`,
  );
  writeJson(launchFile, {
    command: "node",
    args: ["-e", "setInterval(() => {}, 1000)"],
    cwd: fx.worktree,
    claimFile,
    resultFile,
    stdoutFile,
    stderrFile,
    nonce,
  });
  const moduleUrl = pathToFileURL(
    path.join(
      projectRoot,
      ".agents/skills/development-factory/scripts/capture.mjs",
    ),
  ).href;
  const workerScript = `import { runCaptureWorker } from ${JSON.stringify(moduleUrl)}; process.exitCode = await runCaptureWorker(process.argv[1]);`;
  const worker = spawn(
    process.execPath,
    ["--input-type=module", "-e", workerScript, launchFile],
    { cwd: fx.root, env, stdio: "ignore", detached: true },
  );
  t.after(() => {
    if (worker.pid) {
      try {
        process.kill(-worker.pid, "SIGKILL");
      } catch (error) {
        if (error.code !== "ESRCH") throw error;
      }
    }
  });
  for (
    let attempt = 0;
    attempt < 150 && !fs.existsSync(claimFile);
    attempt += 1
  )
    await new Promise((resolve) => setTimeout(resolve, 10));
  assert.equal(
    fs.existsSync(claimFile),
    true,
    "worker must claim before command start",
  );
  const claim = JSON.parse(fs.readFileSync(claimFile, "utf8"));
  assert.equal(claim.status, "claimed");
  const stateFile = path.join(runDirectory, "state.json");
  const state = JSON.parse(fs.readFileSync(stateFile, "utf8"));
  state.activeCapture = {
    id: captureId,
    nonce,
    host: os.hostname(),
    pid: 99999996,
    childPid: null,
    processGroupId: null,
    launchClaimFile: claimFile,
    launchFile,
    workerResultFile: resultFile,
    temporaryStdout: stdoutFile,
    temporaryStderr: stderrFile,
    cwd: fx.worktree,
    target: "T-VALUE",
    phase: "red",
    command: "node",
    args: ["-e", "setInterval(() => {}, 1000)"],
    before: {
      tree: git(fx.worktree, "write-tree"),
      head: git(fx.worktree, "rev-parse", "HEAD"),
    },
  };
  fs.writeFileSync(stateFile, JSON.stringify(state));
  rejects(
    cli(
      fx.root,
      "recover-capture",
      fx.id,
      captureId,
      nonce,
      "Do not stop a live claimed process",
    ),
    /worker or its process group is still active/,
  );
  assert.doesNotThrow(() => process.kill(-claim.processGroupId, 0));

  process.kill(-claim.processGroupId, "SIGKILL");
  await new Promise((resolve) => worker.once("exit", resolve));
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      process.kill(-claim.processGroupId, 0);
      await new Promise((resolve) => setTimeout(resolve, 20));
    } catch (error) {
      if (error.code === "ESRCH") break;
      throw error;
    }
  }
  ok(
    cli(
      fx.root,
      "recover-capture",
      fx.id,
      captureId,
      nonce,
      "Worker process group was killed after verifying the live-group refusal",
    ),
  );
  assert.equal(
    JSON.parse(ok(cli(fx.root, "status", fx.id))).activeCapture,
    null,
  );
});

test("onStarted lock contention kills the entire capture group and never records a helper failure as task evidence", async (t) => {
  const spec = plan();
  spec.tasks[0].testPlan.args = [
    "-e",
    "const fs = require('node:fs'); const { spawn } = require('node:child_process'); const descendant = spawn(process.execPath, ['-e', 'setTimeout(() => {}, 60000)'], { stdio: 'ignore' }); fs.writeFileSync('descendant.pid', String(descendant.pid)); setTimeout(() => {}, 60000)",
  ];
  const fx = initialize(fixture(t), spec);
  const preload = path.join(fx.inputs, "contend-on-started-lock.mjs");
  fs.writeFileSync(
    preload,
    `import fs from 'node:fs'; let inserted = false; const remove = fs.rmSync; fs.rmSync = (target, ...args) => { const result = remove(target, ...args); if (!inserted && String(target).endsWith('/command-lock')) { inserted = true; fs.writeFileSync(target, JSON.stringify({ runId: process.env.FACTORY_TEST_RUN_ID, nonce: 'fixture-contention', host: process.env.FACTORY_TEST_HOST, pid: Number(process.env.FACTORY_TEST_OWNER_PID), operation: 'fixture capture contention' })); } return result; };\n`,
  );
  const result = cliWithEnv(
    fx.root,
    {
      FACTORY_TEST_RUN_ID: fx.id,
      FACTORY_TEST_HOST: os.hostname(),
      FACTORY_TEST_OWNER_PID: String(process.pid),
      NODE_OPTIONS: `--import=${pathToFileURL(preload).href}`,
    },
    "capture",
    fx.id,
    "T-VALUE",
    "red",
    "--",
    "node",
    ...spec.tasks[0].testPlan.args,
  );
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /fixture capture contention/);
  const state = JSON.parse(
    fs.readFileSync(
      path.join(fx.root, ".git/factory/runs", fx.id, "state.json"),
      "utf8",
    ),
  );
  assert.ok(
    state.activeCapture,
    "failed launch must remain explicitly recoverable",
  );
  assert.equal(state.captureProgress["T-VALUE"], undefined);
  assert.equal(
    fs.existsSync(
      path.join(
        fx.root,
        ".git/factory/runs",
        fx.id,
        "artifacts/captures",
        `${state.activeCapture.id}.json`,
      ),
    ),
    false,
    "launcher lock failure must not become a consumed RED capture",
  );
  const descendantPidFile = path.join(fx.worktree, "descendant.pid");
  if (fs.existsSync(descendantPidFile)) {
    const descendantPid = Number(fs.readFileSync(descendantPidFile, "utf8"));
    try {
      process.kill(descendantPid, 0);
      assert.fail(
        "capture process group should have terminated its descendant",
      );
    } catch (error) {
      assert.equal(error.code, "ESRCH");
    }
  }
  fs.rmSync(path.join(fx.root, ".git/factory/runs", fx.id, "command-lock"));
  ok(
    cli(
      fx.root,
      "recover-capture",
      fx.id,
      state.activeCapture.id,
      state.activeCapture.nonce,
      "Confirmed lock contention rejected the launch and the capture process group is stopped",
    ),
  );
  assert.equal(
    JSON.parse(ok(cli(fx.root, "status", fx.id))).activeCapture,
    null,
  );
});

test("recover-capture revokes a launch before PID persistence so a late launcher cannot run the command", async (t) => {
  for (const point of ["before-spawn", "before-pid-save"]) {
    const spec = plan();
    spec.tasks[0].testPlan.args = [
      "-e",
      "const fs = require('node:fs'); fs.writeFileSync('child.pid', String(process.pid)); setTimeout(() => fs.writeFileSync('late-marker.txt', 'ran'), 700)",
    ];
    const fx = initialize(fixture(t), spec);
    const preload = path.join(fx.inputs, `kill-capture-${point}.mjs`);
    fs.writeFileSync(
      preload,
      `import fs from 'node:fs';\nconst rename = fs.renameSync; let stateWrites = 0; fs.renameSync = (from, to) => { if (String(to).endsWith('/state.json')) { stateWrites += 1; if (${JSON.stringify(point)} === 'before-pid-save' && stateWrites === 2) process.kill(process.pid, 'SIGKILL'); const result = rename(from, to); if (${JSON.stringify(point)} === 'before-spawn' && stateWrites === 1) process.kill(process.pid, 'SIGKILL'); return result; } return rename(from, to); };\n`,
    );
    const crashed = cliWithEnv(
      fx.root,
      { NODE_OPTIONS: `--import=${pathToFileURL(preload).href}` },
      "capture",
      fx.id,
      "T-VALUE",
      "red",
      "--",
      "node",
      ...spec.tasks[0].testPlan.args,
    );
    assert.equal(crashed.signal, "SIGKILL");
    const stateFile = path.join(
      fx.root,
      ".git/factory/runs",
      fx.id,
      "state.json",
    );
    const state = JSON.parse(fs.readFileSync(stateFile, "utf8"));
    const active = state.activeCapture;
    assert.ok(active);
    assert.equal(
      active.childPid,
      null,
      "fault is before child PID persistence",
    );

    // A worker that claimed the permit may have started. Stop only its explicitly
    // recorded process group; if no claim exists, recovery itself revokes the permit.
    if (active.launchClaimFile && fs.existsSync(active.launchClaimFile)) {
      try {
        const claim = JSON.parse(
          fs.readFileSync(active.launchClaimFile, "utf8"),
        );
        if (claim.processGroupId)
          process.kill(-claim.processGroupId, "SIGKILL");
      } catch (error) {
        if (error.code !== "ESRCH" && !(error instanceof SyntaxError))
          throw error;
      }
    }
    const childPidFile = path.join(fx.worktree, "child.pid");
    for (
      let attempt = 0;
      attempt < 10 && !fs.existsSync(childPidFile);
      attempt += 1
    )
      await new Promise((resolve) => setTimeout(resolve, 20));
    if (fs.existsSync(childPidFile)) {
      const childPid = Number(fs.readFileSync(childPidFile, "utf8"));
      try {
        process.kill(childPid, "SIGKILL");
      } catch (error) {
        if (error.code !== "ESRCH") throw error;
      }
    }
    const lockOwner = JSON.parse(
      fs.readFileSync(
        path.join(fx.root, ".git/factory/runs", fx.id, "command-lock"),
        "utf8",
      ),
    );
    ok(
      cli(
        fx.root,
        "recover-lock",
        fx.id,
        lockOwner.nonce,
        "Confirmed capture owner exited at the launch handshake fault point",
      ),
    );
    ok(
      cli(
        fx.root,
        "recover-capture",
        fx.id,
        active.id,
        active.nonce,
        "Revoked an unclaimed launcher or confirmed the recorded worker process group stopped",
      ),
    );
    const marker = path.join(fx.worktree, "late-marker.txt");
    assert.equal(fs.existsSync(marker), false);
    await new Promise((resolve) => setTimeout(resolve, 850));
    assert.equal(
      fs.existsSync(marker),
      false,
      "a launcher starting after recovery must observe the revoked permit",
    );
    assert.equal(
      JSON.parse(ok(cli(fx.root, "status", fx.id))).activeCapture,
      null,
    );
  }
});

test("helper Git commands ignore inherited repository selectors", (t) => {
  const fx = fixture(t);
  const id = JSON.parse(ok(cli(fx.root, "init", fx.inputFile, "git-env"))).id;
  const result = cliWithEnv(
    fx.root,
    { GIT_DIR: path.join(fx.root, ".git/nonexistent"), GIT_WORK_TREE: "/" },
    "status",
    id,
  );
  assert.equal(JSON.parse(ok(result)).id, id);
});

function launch(root, ...args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [factory, ...args], {
      cwd: root,
      env,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8").on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.setEncoding("utf8").on("data", (chunk) => {
      stderr += chunk;
    });
    child.on("error", reject);
    child.on("close", (status) => resolve({ status, stdout, stderr }));
  });
}

test("duplicate lock attempts serialize and only the matching nonce can unlock", async (t) => {
  const fx = fixture(t);
  const first = JSON.parse(
    ok(cli(fx.root, "init", fx.inputFile, "lock-one")),
  ).id;
  const second = JSON.parse(
    ok(cli(fx.root, "init", fx.inputFile, "lock-two")),
  ).id;
  const results = await Promise.all([
    launch(fx.root, "lock", first, String(process.pid)),
    launch(fx.root, "lock", second, String(process.pid)),
  ]);
  const winners = results.filter((result) => result.status === 0);
  const losers = results.filter((result) => result.status !== 0);
  assert.equal(winners.length, 1, JSON.stringify(results));
  assert.equal(losers.length, 1, JSON.stringify(results));
  assert.match(losers[0].stderr, /integration lock is held/);
  const owner = JSON.parse(winners[0].stdout);
  rejects(
    cli(fx.root, "unlock", owner.runId, "wrong-nonce", String(process.pid)),
    /nonce does not match/,
  );
  ok(cli(fx.root, "unlock", owner.runId, owner.nonce, String(process.pid)));
  assert.equal(
    fs.existsSync(path.join(fx.root, ".git/factory/global-lock")),
    false,
  );
});

test("run-lock conflicts report owner, nonce, safe state path, and guarded recovery guidance", (t) => {
  const fx = initialize(fixture(t));
  const lock = path.join(fx.root, ".git/factory/runs", fx.id, "command-lock");
  const owner = {
    runId: fx.id,
    nonce: "known-conflict-nonce",
    host: os.hostname(),
    pid: process.pid,
    operation: "capture",
    acquiredAt: new Date().toISOString(),
  };
  fs.writeFileSync(lock, JSON.stringify(owner));
  const result = cli(fx.root, "block", fx.id, "probe lock-conflict guidance");
  rejects(result, /locked by host/);
  for (const detail of [
    os.hostname(),
    String(process.pid),
    "capture",
    owner.nonce,
    path.join(fx.root, ".git/factory/runs", fx.id, "state.json"),
    `recover-lock ${fx.id} ${owner.nonce}`,
    "manual recovery",
  ])
    assert.ok(
      result.stderr.includes(detail),
      `lock guidance should include ${detail}`,
    );
  assert.equal(fs.readFileSync(lock, "utf8"), JSON.stringify(owner));

  const unknown = fixture(t);
  const unknownId = JSON.parse(
    ok(cli(unknown.root, "init", unknown.inputFile, "unknown-lock")),
  ).id;
  const unknownLock = path.join(
    unknown.root,
    ".git/factory/runs",
    unknownId,
    "command-lock",
  );
  fs.writeFileSync(unknownLock, "not owner JSON");
  const unknownResult = cli(
    unknown.root,
    "block",
    unknownId,
    "probe unknown lock owner",
  );
  rejects(unknownResult, /owner metadata is unavailable/);
  assert.match(unknownResult.stderr, /safe automated recovery is not possible/);
  assert.match(unknownResult.stderr, /state\.json/);
  assert.equal(fs.readFileSync(unknownLock, "utf8"), "not owner JSON");
});

test("run-lock conflicts do not emit executable guidance for malformed owner nonces", (t) => {
  const fx = initialize(fixture(t));
  const lock = path.join(fx.root, ".git/factory/runs", fx.id, "command-lock");
  const owner = {
    runId: fx.id,
    nonce: "unsafe;touch escaped-marker",
    host: os.hostname(),
    pid: process.pid,
    operation: "capture\nForge next line",
    acquiredAt: new Date().toISOString(),
  };
  const raw = JSON.stringify(owner);
  fs.writeFileSync(lock, raw);
  const result = cli(fx.root, "block", fx.id, "probe malformed nonce guidance");
  rejects(result, /locked by host/);
  assert.equal(
    result.stderr.includes(`recover-lock ${fx.id} ${owner.nonce}`),
    false,
  );
  assert.doesNotMatch(result.stderr, /\nForge next line/);
  assert.match(result.stderr, /no executable recovery command is suggested/);
  assert.match(result.stderr, /manual recovery/);
  assert.equal(fs.readFileSync(lock, "utf8"), raw);
});

test("status reads the last atomic state snapshot while a command lock is held", (t) => {
  const fx = initialize(fixture(t));
  const lock = path.join(fx.root, ".git/factory/runs", fx.id, "command-lock");
  const owner = {
    runId: fx.id,
    nonce: "read-only-status-lock",
    host: os.hostname(),
    pid: process.pid,
    operation: "slow-review-submission",
  };
  fs.writeFileSync(lock, JSON.stringify(owner));
  const status = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.equal(status.id, fx.id);
  assert.equal(status.status, "building");
  assert.deepEqual(JSON.parse(fs.readFileSync(lock, "utf8")), owner);
});

test("integration lock requires an explicit live coordinator PID distinct from its helper PID", (t) => {
  const fx = initialize(fixture(t));
  rejects(cli(fx.root, "lock", fx.id), /coordinator PID|coordinator-pid/);
  const lease = JSON.parse(
    ok(cli(fx.root, "lock", fx.id, String(process.pid))),
  );
  const owner = JSON.parse(
    fs.readFileSync(path.join(fx.root, ".git/factory/global-lock"), "utf8"),
  );
  assert.equal(owner.pid, process.pid);
  assert.equal(owner.pidRole, "explicit-coordinator-owner");
  assert.equal(owner.commandPid === owner.pid, false);
  assert.equal(owner.kind, "coordinator-lease");
  ok(cli(fx.root, "unlock", fx.id, lease.nonce, String(process.pid)));
});

test("factory help documents remote inspection and exact stage-specific publication syntax", () => {
  const result = spawnSync(process.execPath, [factory, "help"], {
    cwd: projectRoot,
    env,
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
  assert.doesNotMatch(result.stdout, /local Git only/i);
  for (const usage of [
    "metrics <id>",
    "publication <id> committed <full-sha>",
    "publication <id> pushed <full-sha>",
    "publication <id> validated <full-sha> [hosted-checks.json]",
    "publication <id> integrated <full-sha> <lock-nonce>",
    "cleanup <id>",
    "lock <id> <coordinator-pid>",
  ])
    assert.ok(result.stdout.includes(usage), `help should include ${usage}`);
  assert.match(result.stdout, /committed.*pushed.*validated.*integrated/s);
  assert.match(result.stdout, /normal non-force .*push/i);
  assert.match(
    result.stdout,
    /never commits, pushes or merges delivery content/i,
  );
  assert.match(result.stdout, /read-only remote inspection/i);
  assert.match(result.stdout, /one or more hook-validated[\s\S]*final tree/i);
  assert.match(result.stdout, /default repair budget is two/i);
  assert.match(
    result.stdout,
    /inherits[\s\S]*environment variables except `GIT_\*`/i,
  );
  assert.match(
    result.stdout,
    /task `paths`[\s\S]*not machine-enforced.*reviewers/i,
  );
});

test("blocked decisions require explicit resume and preserve round history", (t) => {
  const fx = initialize(fixture(t));
  const candidate = submitCandidate(fx);
  submitAllReviews(fx, candidate);
  ok(decide(fx, candidate, "blocked"));
  let state = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.equal(state.status, "blocked");
  assert.equal(state.round, 1);
  ok(
    cli(
      fx.root,
      "resume",
      fx.id,
      "The missing review capability is now available",
    ),
  );
  state = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.equal(state.status, "building");
  assert.equal(state.round, 2);
  assert.equal(state.candidate, null);
  assert.ok(
    state.history.some(
      (event) => event.type === "review" && event.role === "security",
    ),
  );
  assert.ok(state.history.some((event) => event.type === "resume"));
});

test("index flags cannot hide working files from candidate or baseline checks", (t) => {
  for (const flag of ["--assume-unchanged", "--skip-worktree"]) {
    const fx = initialize(fixture(t));
    const candidate = stageCandidate(fx);
    git(fx.worktree, "update-index", flag, "README.md");
    fs.appendFileSync(path.join(fx.worktree, "README.md"), "hidden change\n");
    assert.equal(git(fx.worktree, "diff", "--", "README.md"), "");
    rejects(
      cli(
        fx.root,
        "candidate",
        fx.id,
        reportPath(fx, "hidden-index-candidate.json", candidate),
      ),
      /index flags/,
    );

    const baseline = fixture(t);
    const id = JSON.parse(
      ok(cli(baseline.root, "init", baseline.inputFile, "hidden-baseline")),
    ).id;
    git(baseline.root, "update-index", flag, "README.md");
    fs.appendFileSync(
      path.join(baseline.root, "README.md"),
      "hidden baseline\n",
    );
    rejects(cli(baseline.root, "prepare", id), /index flags/);
  }
});

test("missing worktrees retain readable state and support explicit branch reattachment", (t) => {
  const fx = initialize(fixture(t));
  fs.rmSync(fx.worktree, { recursive: true });
  const state = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.match(state.worktreeError, /worktree is missing/);
  rejects(cli(fx.root, "prepare", fx.id), /worktree is missing/);
  // Only this fixture's lost registration is removed; the unpublished branch survives.
  git(fx.root, "worktree", "remove", fx.worktree);
  git(fx.root, "worktree", "add", fx.worktree, `factory/${fx.id}`);
  ok(cli(fx.root, "prepare", fx.id));
  assert.equal(git(fx.worktree, "rev-parse", "HEAD"), state.baseHead);
});

test("owner-write failures remove only the lock created by that command", (t) => {
  const fx = fixture(t);
  const id = JSON.parse(
    ok(cli(fx.root, "init", fx.inputFile, "lock-write")),
  ).id;
  for (const lock of ["command-lock", "global-lock"]) {
    const preload = path.join(fx.inputs, `fail-${lock}.mjs`);
    fs.writeFileSync(
      preload,
      `import fs from 'node:fs';\nconst write = fs.writeFileSync;\nfs.writeFileSync = (file, ...args) => { if (String(file).includes('/${lock}.creating-')) throw Object.assign(new Error('fixture owner-write failure'), {code: 'EIO'}); return write(file, ...args); };\n`,
    );
    rejects(
      cliWithEnv(
        fx.root,
        { NODE_OPTIONS: `--import=${pathToFileURL(preload).href}` },
        "lock",
        id,
        String(process.pid),
      ),
      /owner-write failure/,
    );
    const root = path.join(fx.root, ".git/factory");
    assert.equal(
      fs.existsSync(path.join(root, "runs", id, "command-lock")),
      false,
    );
    assert.equal(fs.existsSync(path.join(root, "global-lock")), false);
    const owner = JSON.parse(ok(cli(fx.root, "lock", id, String(process.pid))));
    ok(cli(fx.root, "unlock", id, owner.nonce, String(process.pid)));
  }
});

test("atomic lock publication crashes before/after linking never expose an ownerless lock", (t) => {
  for (const point of ["before", "after"]) {
    const fx = fixture(t);
    const id = JSON.parse(
      ok(cli(fx.root, "init", fx.inputFile, "atomic-lock")),
    ).id;
    const preload = path.join(fx.inputs, `kill-link-${point}.mjs`);
    fs.writeFileSync(
      preload,
      `import fs from 'node:fs';\nconst link = fs.linkSync; fs.linkSync = (from, to) => { if (String(to).endsWith('/command-lock')) { if (${JSON.stringify(point)} === 'before') process.kill(process.pid, 'SIGKILL'); const result = link(from, to); if (${JSON.stringify(point)} === 'after') process.kill(process.pid, 'SIGKILL'); return result; } return link(from, to); };\n`,
    );
    const crashed = cliWithEnv(
      fx.root,
      { NODE_OPTIONS: `--import=${pathToFileURL(preload).href}` },
      "block",
      id,
      "Fixture mutation interrupted before acquiring its command lock",
    );
    assert.equal(crashed.signal, "SIGKILL");
    const lockPath = path.join(
      fx.root,
      ".git/factory/runs",
      id,
      "command-lock",
    );
    if (point === "before") {
      assert.equal(fs.existsSync(lockPath), false);
      const orphanedOwnerTemps = fs
        .readdirSync(path.dirname(lockPath))
        .filter((name) => name.startsWith("command-lock.creating-"));
      assert.equal(orphanedOwnerTemps.length, 1);
      assert.doesNotThrow(() =>
        JSON.parse(
          fs.readFileSync(
            path.join(path.dirname(lockPath), orphanedOwnerTemps[0]),
            "utf8",
          ),
        ),
      );
    } else {
      const owner = JSON.parse(fs.readFileSync(lockPath, "utf8"));
      ok(
        cli(
          fx.root,
          "recover-lock",
          id,
          owner.nonce,
          "Confirmed atomic link completed before the block operation could mutate state",
        ),
      );
      assert.equal(fs.existsSync(lockPath), false);
    }
    const recovered = JSON.parse(ok(cli(fx.root, "status", id)));
    assert.equal(recovered.id, id);
    assert.equal(recovered.status, "building");
  }
});

test("candidate state-write crashes are recoverable before/after the atomic replace without duplicate transitions", (t) => {
  for (const point of ["before", "after"]) {
    const fx = initialize(fixture(t));
    const candidate = stageCandidate(fx);
    const report = reportPath(fx, `crash-${point}-candidate.json`, candidate);
    const preload = path.join(fx.inputs, `kill-state-${point}.mjs`);
    fs.writeFileSync(
      preload,
      `import fs from 'node:fs';\nconst rename = fs.renameSync;\nfs.renameSync = (from, to) => { if (String(to).endsWith('/state.json')) { if (${JSON.stringify(point)} === 'before') process.kill(process.pid, 'SIGKILL'); const result = rename(from, to); if (${JSON.stringify(point)} === 'after') process.kill(process.pid, 'SIGKILL'); return result; } return rename(from, to); };\n`,
    );
    const crashed = cliWithEnv(
      fx.root,
      { NODE_OPTIONS: `--import=${pathToFileURL(preload).href}` },
      "candidate",
      fx.id,
      report,
    );
    assert.equal(crashed.signal, "SIGKILL");
    const owner = JSON.parse(
      fs.readFileSync(
        path.join(fx.root, ".git/factory/runs", fx.id, "command-lock"),
        "utf8",
      ),
    );
    ok(
      cli(
        fx.root,
        "recover-lock",
        fx.id,
        owner.nonce,
        `Confirmed ${point} state-write outcome and inspected the run branch`,
      ),
    );
    const stateFile = path.join(
      fx.root,
      ".git/factory/runs",
      fx.id,
      "state.json",
    );
    const afterRecovery = JSON.parse(fs.readFileSync(stateFile, "utf8"));
    if (point === "before") {
      assert.equal(afterRecovery.status, "building");
      ok(cli(fx.root, "candidate", fx.id, report));
    } else {
      assert.equal(afterRecovery.status, "reviewing");
      rejects(
        cli(fx.root, "candidate", fx.id, report),
        /Cannot submit a candidate while run status is reviewing/,
      );
    }
    const finalState = JSON.parse(fs.readFileSync(stateFile, "utf8"));
    assert.equal(
      finalState.history.filter((event) => event.type === "candidate").length,
      1,
    );
  }
});

test("delivery parents and pending merge identity must match the reviewed snapshot", (t) => {
  const fx = initialize(fixture(t));
  const candidate = submitCandidate(fx);
  submitAllReviews(fx, candidate);
  ok(decide(fx, candidate));
  const other = git(
    fx.worktree,
    "commit-tree",
    candidate.tree,
    "-p",
    candidate.head,
    "-m",
    "fixture other parent",
  );
  const merge = git(
    fx.worktree,
    "commit-tree",
    candidate.tree,
    "-p",
    candidate.head,
    "-p",
    other,
    "-m",
    "fixture merge",
  );
  git(fx.worktree, "update-ref", `refs/heads/factory/${fx.id}`, merge);
  rejects(cli(fx.root, "verify-commit", fx.id, merge), /parents.*reviewed/);

  // Recreate a pending merge before freezing the next round, without changing its tree.
  git(fx.worktree, "update-ref", `refs/heads/factory/${fx.id}`, candidate.head);
  ok(cli(fx.root, "invalidate", fx.id, "Review pending main merge"));
  const mergeHeadFile = git(
    fx.worktree,
    "rev-parse",
    "--git-path",
    "MERGE_HEAD",
  );
  fs.writeFileSync(mergeHeadFile, `${other}\n`);
  const refreshed = submitCandidate(fx);
  fs.writeFileSync(mergeHeadFile, `${candidate.head}\n`);
  rejects(
    submitReview(fx, refreshed, "security").result,
    /merge heads changed/,
  );
  fs.writeFileSync(mergeHeadFile, `${other}\n`);
  submitAllReviews(fx, refreshed);
  ok(decide(fx, refreshed));
  git(fx.worktree, "update-ref", `refs/heads/factory/${fx.id}`, merge);
  fs.unlinkSync(mergeHeadFile);
  assert.equal(
    JSON.parse(ok(cli(fx.root, "verify-commit", fx.id, merge))).form,
    "delivery-commit",
  );
});

test("artifact templates carry the required candidate, review and blocked-decision fields", (t) => {
  function fill(name, values) {
    const template = JSON.parse(
      fs.readFileSync(
        path.join(
          projectRoot,
          ".agents/skills/development-factory/templates",
          `${name}.json`,
        ),
        "utf8",
      ),
    );
    return Object.fromEntries(
      Object.entries(template).map(([key, value]) => [
        key,
        Object.hasOwn(values, key) ? values[key] : value,
      ]),
    );
  }
  const fx = initialize(fixture(t));
  const candidate = fill("candidate", stageCandidate(fx));
  ok(
    cli(
      fx.root,
      "candidate",
      fx.id,
      reportPath(fx, "template-candidate.json", candidate),
    ),
  );
  for (const role of ["security", "ux", "ui", "consistency"]) {
    if (role === "consistency" && candidate.round !== fx.gateCapture?.round)
      fx.gateCapture = capture(fx, "gate", "check", "npm", [
        "run",
        "check:all",
      ]);
    const report = fill("review", reviewReport(fx, candidate, role));
    ok(
      cli(
        fx.root,
        "review",
        fx.id,
        role,
        reportPath(fx, `template-${role}.json`, report),
      ),
    );
  }
  const decision = fill("decision", approverReport(fx, candidate, "blocked"));
  ok(
    cli(
      fx.root,
      "decide",
      fx.id,
      reportPath(fx, "template-decision.json", decision),
    ),
  );
  assert.equal(JSON.parse(ok(cli(fx.root, "status", fx.id))).status, "blocked");
});

test("strict specification and capture templates use configured models and immutable capture references", () => {
  const templates = path.join(
    projectRoot,
    ".agents/skills/development-factory/templates",
  );
  const openCode = JSON.parse(
    fs.readFileSync(path.join(projectRoot, ".opencode/opencode.json"), "utf8"),
  );
  const spec = JSON.parse(
    fs.readFileSync(path.join(templates, "spec.json"), "utf8"),
  );
  const candidate = JSON.parse(
    fs.readFileSync(path.join(templates, "candidate.json"), "utf8"),
  );
  const captureTemplate = JSON.parse(
    fs.readFileSync(path.join(templates, "capture.json"), "utf8"),
  );
  assert.equal(spec.schemaVersion, 1);
  assert.deepEqual(spec.models, {
    specWriter: openCode.agents["factory-spec-writer"].model,
    builder: openCode.agents["factory-builder"].model,
    security: openCode.agents["factory-security"].model,
    ux: openCode.agents["factory-ux"].model,
    ui: openCode.agents["factory-ui"].model,
    consistency: openCode.agents["factory-consistency"].model,
    approver: openCode.agents["factory-approver"].model,
  });
  assert.equal(spec.publication.hostedChecks.state, "not-configured");
  assert.ok(candidate.tasks[0].red.captureId);
  assert.ok(candidate.tasks[0].green.captureId);
  assert.ok(candidate.tasks[0].verificationCaptureId);
  assert.ok(captureTemplate.sha256);
  assert.ok(captureTemplate.stdoutSha256);
  assert.ok(captureTemplate.stderrSha256);
  assert.ok(Object.hasOwn(captureTemplate.before, "branch"));
  assert.ok(Object.hasOwn(captureTemplate.before, "mergeHeads"));
  assert.ok(Object.hasOwn(captureTemplate.after, "branch"));
  assert.ok(Object.hasOwn(captureTemplate.after, "mergeHeads"));
});

test("repair lifecycle requires all four current votes and retains the rejected round evidence", (t) => {
  const fx = initialize(fixture(t));
  const first = submitCandidate(fx);
  submitAllReviews(fx, first, {
    security: {
      override: {
        verdict: "revise",
        findings: [
          {
            severity: "medium",
            description: "The fixture needs an explicit input boundary note.",
            path: "README.md",
            location: "fixture baseline",
            reproduction:
              "Read the baseline: the accepted input boundary is absent.",
            expectedCorrection:
              "Document that only fixture-local input is accepted.",
          },
        ],
      },
    },
  });
  const firstRoundSessions = JSON.parse(
    ok(cli(fx.root, "status", fx.id)),
  ).reviews;
  rejects(decide(fx, first), /negative verdict/);
  ok(decide(fx, first, "revise"));
  const directory = path.join(fx.root, ".git/factory/runs", fx.id);
  const rejectedReport = path.join(
    directory,
    "artifacts/round-1/security.json",
  );
  const retained = fs.readFileSync(rejectedReport, "utf8");
  fs.appendFileSync(
    path.join(fx.worktree, "README.md"),
    "Only fixture-local input is accepted.\n",
  );
  git(fx.worktree, "add", "README.md");
  const repaired = submitCandidate(fx);
  assert.equal(repaired.round, 2);
  assert.notEqual(repaired.tree, first.tree);
  ensureGateCapture(fx, repaired);
  for (const role of ["security", "ux", "ui", "consistency"]) {
    rejects(decide(fx, repaired), new RegExp(`missing ${role} review`));
    ok(
      submitReview(fx, repaired, role, {
        session: firstRoundSessions[role].sessionId,
      }).result,
    );
  }
  ok(decide(fx, repaired));
  assert.equal(
    JSON.parse(ok(cli(fx.worktree, "assert-approved", fx.id))).tree,
    repaired.tree,
  );
  const state = JSON.parse(ok(cli(fx.worktree, "status", fx.id)));
  const archived = state.history.find(
    (event) => event.type === "round-archived",
  );
  assert.equal(archived.reviews.security.verdict, "revise");
  assert.equal(archived.decision.verdict, "revise");
  assert.equal(fs.readFileSync(rejectedReport, "utf8"), retained);
  for (const role of ["security", "ux", "ui", "consistency"]) {
    assert.equal(state.reviews[role].round, 2);
    assert.equal(state.reviews[role].tree, repaired.tree);
  }
});

test("approval restart recovers a saved decision without losing evidence or granting duplicate authority", (t) => {
  const fx = initialize(fixture(t));
  const candidate = submitCandidate(fx);
  submitAllReviews(fx, candidate);
  const directory = path.join(fx.root, ".git/factory/runs", fx.id);
  const checkRecordPath = `artifacts/captures/${candidate.tasks[0].verificationCaptureId}.json`;
  const checkRecord = JSON.parse(
    fs.readFileSync(path.join(directory, checkRecordPath), "utf8"),
  );
  const evidencePaths = [
    "artifacts/spec-v1.json",
    ...["security", "ux", "ui", "consistency"].map(
      (role) => `artifacts/round-1/${role}.json`,
    ),
    checkRecordPath,
    checkRecord.stdoutPath,
    checkRecord.stderrPath,
  ];
  const retained = evidencePaths.map((file) =>
    fs.readFileSync(path.join(directory, file), "utf8"),
  );
  const preload = path.join(fx.inputs, "kill-after-approval-save.mjs");
  fs.writeFileSync(
    preload,
    `import fs from 'node:fs'; const rename = fs.renameSync; fs.renameSync = (from, to) => { const result = rename(from, to); if (String(to).endsWith('/state.json')) process.kill(process.pid, 'SIGKILL'); return result; };\n`,
  );
  const report = reportPath(
    fx,
    "restart-approval.json",
    approverReport(fx, candidate),
  );
  const crashed = cliWithEnv(
    fx.root,
    {
      NODE_OPTIONS: `--import=${pathToFileURL(preload).href}`,
    },
    "decide",
    fx.id,
    report,
  );
  assert.equal(crashed.signal, "SIGKILL");
  const saved = JSON.parse(ok(cli(fx.worktree, "status", fx.id)));
  assert.equal(saved.status, "approved");
  fs.writeFileSync(
    fx.inputFile,
    "A later unrelated request must not replace the retained input.\n",
  );
  assert.equal(
    fs.readFileSync(path.join(directory, saved.input), "utf8"),
    "Build the requested fixture behavior.\n",
  );
  const owner = JSON.parse(
    fs.readFileSync(path.join(directory, "command-lock"), "utf8"),
  );
  ok(
    cli(
      fx.worktree,
      "recover-lock",
      fx.id,
      owner.nonce,
      "Confirmed approval save landed and the deciding process exited",
    ),
  );
  assert.equal(
    JSON.parse(ok(cli(fx.worktree, "assert-approved", fx.id))).approved,
    true,
  );
  rejects(
    cli(fx.worktree, "decide", fx.id, report),
    /candidate under review is required/,
  );
  const recovered = JSON.parse(ok(cli(fx.root, "status", fx.id)));
  assert.deepEqual(recovered.candidate, saved.candidate);
  assert.deepEqual(recovered.reviews, saved.reviews);
  assert.deepEqual(recovered.decision, saved.decision);
  assert.equal(
    recovered.history.filter((event) => event.type === "decision").length,
    1,
  );
  evidencePaths.forEach((file, index) =>
    assert.equal(
      fs.readFileSync(path.join(directory, file), "utf8"),
      retained[index],
    ),
  );
  // A fresh coordinator reconstructs authority from CLI state and retained files,
  // rather than reusing the builder's in-memory candidate or spec.
  const restarted = {
    id: recovered.id,
    root: recovered.repository,
    worktree: recovered.worktree,
    spec: recovered.spec,
  };
  const recoveredCandidate = recovered.candidate.report;
  assert.equal(specHash(restarted.spec), recoveredCandidate.specHash);
  const recoveredCheck = JSON.parse(
    fs.readFileSync(
      path.join(
        directory,
        `artifacts/captures/${recoveredCandidate.tasks[0].verificationCaptureId}.json`,
      ),
      "utf8",
    ),
  );
  assert.equal(recoveredCheck.before.tree, recoveredCandidate.tree);
  assert.equal(recoveredCheck.after.tree, recoveredCandidate.tree);
  assert.equal(recoveredCheck.exitCode, 0);
  const commit = commitCandidate(restarted, recoveredCandidate);
  ok(cli(restarted.worktree, "publication", restarted.id, "committed", commit));
});

test("competing validated runs serialize integration and refuse the losing stale main", async (t) => {
  const base = fixture(t);
  const first = initialize(base);
  const second = initialize(base);
  // Distinct source changes guarantee divergent commits regardless of commit timestamps.
  fs.appendFileSync(
    path.join(second.worktree, "README.md"),
    "Second run context.\n",
  );
  git(second.worktree, "add", "README.md");
  const runs = [first, second];
  const commits = runs.map((fx) => {
    const candidate = approve(fx);
    const commit = commitCandidate(fx, candidate);
    ok(cli(fx.root, "publication", fx.id, "committed", commit));
    git(fx.worktree, "push", "-q", "origin", `refs/heads/factory/${fx.id}`);
    ok(cli(fx.root, "publication", fx.id, "pushed", commit));
    capture(fx, "gate", "post-push", "npm", ["run", "check:all"]);
    ok(cli(fx.root, "publication", fx.id, "validated", commit));
    return commit;
  });
  assert.notEqual(commits[0], commits[1]);
  const attempts = await Promise.all(
    runs.map((fx) => launch(fx.worktree, "lock", fx.id, String(process.pid))),
  );
  assert.equal(attempts.filter((result) => result.status === 0).length, 1);
  const winnerIndex = attempts.findIndex((result) => result.status === 0);
  const loserIndex = 1 - winnerIndex;
  rejects(attempts[loserIndex], /integration lock is held/);
  const winner = runs[winnerIndex];
  const loser = runs[loserIndex];
  const lease = JSON.parse(ok(attempts[winnerIndex]));
  git(
    winner.worktree,
    "push",
    "-q",
    "origin",
    `${commits[winnerIndex]}:refs/heads/main`,
  );
  ok(
    cli(
      winner.root,
      "publication",
      winner.id,
      "integrated",
      commits[winnerIndex],
      lease.nonce,
    ),
  );
  ok(cli(winner.root, "unlock", winner.id, lease.nonce, String(process.pid)));
  const nextLease = JSON.parse(
    ok(cli(loser.worktree, "lock", loser.id, String(process.pid))),
  );
  const stalePush = spawnSync(
    "git",
    ["push", "origin", `${commits[loserIndex]}:refs/heads/main`],
    { cwd: loser.worktree, env, encoding: "utf8" },
  );
  assert.notEqual(stalePush.status, 0);
  rejects(
    cli(
      loser.root,
      "publication",
      loser.id,
      "integrated",
      commits[loserIndex],
      nextLease.nonce,
    ),
    /Remote target SHA.*main race/,
  );
  ok(cli(loser.root, "unlock", loser.id, nextLease.nonce, String(process.pid)));
  const lost = JSON.parse(ok(cli(loser.root, "status", loser.id)));
  assert.equal(lost.publication.stage, "validated");
  assert.equal(lost.publication.integratedSha, null);
  assert.ok(
    lost.publication.history.some(
      (event) => event.stage === "integrated" && event.outcome === "failed",
    ),
  );
  assert.equal(
    git(base.root, "ls-remote", "origin", "refs/heads/main").split(/\s+/)[0],
    commits[winnerIndex],
  );
  ok(
    cli(
      loser.root,
      "invalidate",
      loser.id,
      "Refresh against the winning run before new review",
    ),
  );
  rejects(
    cli(loser.root, "publication", loser.id, "committed", commits[loserIndex]),
    /approval/,
  );
  assert.equal(
    JSON.parse(ok(cli(winner.root, "status", winner.id))).publication.stage,
    "integrated",
  );
});

test("init stores copied prompt input with private file permissions regardless of source mode", (t) => {
  const fx = fixture(t);
  fs.chmodSync(fx.inputFile, 0o644);
  assert.equal(fs.statSync(fx.inputFile).mode & 0o777, 0o644);
  const initialized = JSON.parse(
    ok(cli(fx.root, "init", fx.inputFile, "private-input")),
  );
  const state = JSON.parse(fs.readFileSync(initialized.state, "utf8"));
  const copiedInput = path.join(path.dirname(initialized.state), state.input);
  assert.equal(fs.statSync(copiedInput).mode & 0o777, 0o600);
  assert.equal(fs.statSync(fx.inputFile).mode & 0o777, 0o644);
});
