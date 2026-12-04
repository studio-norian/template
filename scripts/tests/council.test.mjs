import assert from "node:assert/strict";
import { test } from "node:test";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const council = path.join(projectRoot, "scripts/council.mjs");
const members = [
  ["deepseek", "opencode-go/deepseek-v4.1-flash"],
  ["luna", "opencode-go/gpt-6-luna"],
  ["qwen", "opencode-go/qwen3.8-flash"],
  ["glm", "opencode-go/glm-5.3-flash"],
  ["mimo", "opencode-go/mimo-v2.6-flash"],
  ["haiku", "opencode-go/claude-haiku-5-5"],
];
const labels = {
  deepseek: "DeepSeek V4.1 Flash",
  luna: "GPT-6 Luna",
  qwen: "Qwen 3.8 Flash",
  glm: "GLM 5.3 Flash",
  mimo: "MiMo V2.6 Flash",
  haiku: "Claude Haiku 5.5",
};
const session = (memberId) => `ses_${memberId}Council`;
const opponent = members.find(([memberId]) => memberId === "qwen");
const proposers = members.filter(([memberId]) => memberId !== "qwen");

function fixture(t) {
  const directory = path.join(
    projectRoot,
    "node_modules/.cache/council-fixtures",
  );
  fs.mkdirSync(directory, { recursive: true });
  const root = fs.mkdtempSync(path.join(directory, "case-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.writeFileSync(
    path.join(root, "input.md"),
    "Decide the fixture question.\n",
  );
  return root;
}

function copyConfig(root) {
  const source = path.join(projectRoot, ".opencode/opencode.json");
  const target = path.join(root, ".opencode/opencode.json");
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(source, target);
}

function run(root, ...args) {
  return spawnSync(process.execPath, [council, ...args], {
    cwd: root,
    encoding: "utf8",
    timeout: 20_000,
  });
}

function runWithEnv(root, env, ...args) {
  return spawnSync(process.execPath, [council, ...args], {
    cwd: root,
    encoding: "utf8",
    timeout: 20_000,
    env: { ...process.env, ...env },
  });
}

function ok(root, ...args) {
  const result = run(root, ...args);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  return JSON.parse(result.stdout);
}

function spawnRun(root, ...args) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [council, ...args], { cwd: root });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.on("close", (code) => resolve({ code, stdout, stderr }));
  });
}

function writeJson(root, file, value) {
  fs.writeFileSync(
    path.join(root, file),
    `${JSON.stringify(value, null, 2)}\n`,
  );
}

function brief(deliverable = "report") {
  return {
    normalizedRequest: "Decide the fixture question with evidence.",
    objective: "Choose the fixture approach.",
    audience: "Project maintainers",
    deliverable,
    scope: ["The fixture decision"],
    nonGoals: ["Implementation"],
    constraints: ["Read-only council", "Cite evidence"],
    successCriteria: ["All six members approve the same candidate"],
    assumptions: [],
    researchQuestions: ["Which approach is correct?"],
    evidencePaths: ["input.md"],
    outputFormat: "Markdown report with rationale and residual risks",
    blockingQuestions: [],
  };
}

function proposal(
  memberId,
  model,
  briefHash,
  {
    plan,
    evidenceSource = "input.md",
    evidenceQuote = "Decide the fixture question.",
  } = {},
) {
  return {
    memberId,
    model,
    sessionId: session(memberId),
    briefHash,
    answer: "Use the evidence-backed fixture approach.",
    ...(plan === undefined ? {} : { plan }),
    rationale: "The cited input supports the approach.",
    evidence: [
      {
        source: evidenceSource,
        quote: evidenceQuote,
        supports: "The council must decide the fixture question.",
      },
    ],
    assumptions: [],
    risks: [],
    openQuestions: [],
    confidence: "high",
  };
}

function candidate(briefHash, answer, { plan, objectionResponses = [] } = {}) {
  return {
    briefHash,
    answer,
    ...(plan === undefined ? {} : { plan }),
    summary: "A single evidence-backed fixture decision.",
    rationale: "The council proposals converge on this decision.",
    objectionResponses,
  };
}

function challenge(briefHash, round, candidateHash, objections = []) {
  return {
    memberId: opponent[0],
    model: opponent[1],
    sessionId: session(opponent[0]),
    briefHash,
    round,
    candidateHash,
    summary: "Adversarial review of the fixture.",
    objections,
    confidence: "high",
  };
}

function recordChallenge(
  root,
  id,
  briefHash,
  round,
  candidateHash,
  objections = [],
) {
  writeJson(
    root,
    `challenge-${round}.json`,
    challenge(briefHash, round, candidateHash, objections),
  );
  return ok(root, "challenge", id, String(round), `challenge-${round}.json`);
}

function vote(
  memberId,
  model,
  candidateHash,
  verdict = "approve",
  {
    challengeHash,
    evidenceSource = "input.md",
    evidenceQuote = "Decide the fixture question.",
  } = {},
) {
  return {
    memberId,
    model,
    sessionId: session(memberId),
    candidateHash,
    ...(memberId === "qwen" ? { challengeHash } : {}),
    verdict,
    rationale:
      verdict === "approve"
        ? "The candidate addresses the fixture question with evidence."
        : "The candidate needs one more evidence note.",
    evidence: [
      {
        source: evidenceSource,
        quote: evidenceQuote,
        supports: "The fixture question is the decision target.",
      },
    ],
    concerns:
      verdict === "approve"
        ? []
        : [
            {
              id: "C-1",
              description: "Add the evidence note.",
              requiredChange: "Mention the cited input explicitly.",
            },
          ],
    confidence: "high",
  };
}

function reportFor(briefHash, candidateHash, answer) {
  const rows = members
    .map(
      ([memberId, model]) =>
        `| ${labels[memberId]} (\`${memberId}\`) | \`${model}\` | \`${session(memberId)}\` |`,
    )
    .join("\n");
  return `# Council report

- Brief hash: \`${briefHash}\`
- Candidate hash: \`${candidateHash}\`
- Round: 1
- Opponent challenge: recorded in the run manifest.

## Approved answer

${answer}

## Votes

| Member | Model | Session |
| --- | --- | --- |
${rows}

## Plan

\`.council/fixture/plan.md\` when the brief requires a plan.
`;
}

function createBriefedRun(t, { deliverable = "report", maxRounds = 4 } = {}) {
  const root = fixture(t);
  copyConfig(root);
  const initialized = ok(
    root,
    "init",
    "input.md",
    "fixture-council",
    String(maxRounds),
  );
  ok(root, "preflight", initialized.id);
  const briefValue = brief(deliverable);
  writeJson(root, "brief.json", briefValue);
  const briefResult = ok(root, "brief", initialized.id, "brief.json");
  return { root, id: initialized.id, briefHash: briefResult.briefHash };
}

function createRun(t, { deliverable = "report", maxRounds = 4 } = {}) {
  const { root, id, briefHash } = createBriefedRun(t, {
    deliverable,
    maxRounds,
  });
  for (const [memberId, model] of proposers) {
    const value = proposal(memberId, model, briefHash, {
      plan: deliverable === "plan" ? "1. Execute the fixture plan." : undefined,
    });
    writeJson(root, `proposal-${memberId}.json`, value);
    ok(root, "proposal", id, memberId, `proposal-${memberId}.json`);
  }
  recordChallenge(root, id, briefHash, 0, null);
  return { root, id, briefHash };
}

function castVotes(
  root,
  id,
  round,
  candidateHash,
  {
    dissenter = null,
    challengeHash,
    evidenceSource = "input.md",
    evidenceQuote = "Decide the fixture question.",
  } = {},
) {
  for (const [memberId, model] of members) {
    const value = vote(
      memberId,
      model,
      candidateHash,
      memberId === dissenter ? "revise" : "approve",
      { challengeHash, evidenceSource, evidenceQuote },
    );
    writeJson(root, `vote-${round}-${memberId}.json`, value);
    ok(
      root,
      "vote",
      id,
      String(round),
      memberId,
      `vote-${round}-${memberId}.json`,
    );
  }
}

test("council reaches deterministic consensus and finalizes an approved report", (t) => {
  const { root, id, briefHash } = createRun(t);
  const answer = "Use the evidence-backed fixture approach.";
  writeJson(root, "candidate.json", candidate(briefHash, answer));
  const result = ok(root, "candidate", id, "1", "candidate.json");
  const preview = path.join(root, ".council", id, "candidate-1.md");
  assert.ok(fs.existsSync(preview));
  assert.match(fs.readFileSync(preview, "utf8"), /Use the evidence-backed/);
  const challengeResult = recordChallenge(
    root,
    id,
    briefHash,
    1,
    result.candidateHash,
  );
  castVotes(root, id, 1, result.candidateHash, {
    challengeHash: challengeResult.challengeHash,
  });
  assert.equal(ok(root, "status", id).status, "consensus");
  const report = reportFor(briefHash, result.candidateHash, answer);
  fs.writeFileSync(path.join(root, "report.md"), report);
  const finalized = ok(root, "finalize", id, "report.md");
  assert.equal(finalized.status, "finalized");
  assert.equal(finalized.candidateHash, result.candidateHash);
  assert.ok(fs.existsSync(finalized.report));
  assert.equal(finalized.plan, null);
  assert.ok(fs.existsSync(finalized.manifest));
  const manifest = JSON.parse(fs.readFileSync(finalized.manifest, "utf8"));
  assert.equal(manifest.candidate.candidateHash, result.candidateHash);
  assert.equal(manifest.run.identity.mode, "configured");
  assert.equal(manifest.rounds.length, 1);
  assert.deepEqual(
    Object.keys(manifest.proposals).sort(),
    proposers.map(([memberId]) => memberId).sort(),
  );
  assert.equal(manifest.proposalChallenge.objections, 0);
  assert.equal(manifest.rounds[0].challenge.objections, 0);
  const state = JSON.parse(
    fs.readFileSync(path.join(root, ".council", id, "state.json"), "utf8"),
  );
  const manifestHash = createHash("sha256")
    .update(fs.readFileSync(finalized.manifest))
    .digest("hex");
  assert.equal(state.final.manifest.sha256, manifestHash);
  assert.equal(state.identity.sessions, "recorded");
  assert.match(state.identity.helperSha256, /^[a-f0-9]{64}$/);
  const reportHash = createHash("sha256")
    .update(fs.readFileSync(finalized.report))
    .digest("hex");
  assert.equal(state.final.report.sha256, reportHash);
});

test("council retains an approved plan and requires it to contain the candidate plan", (t) => {
  const { root, id, briefHash } = createRun(t, { deliverable: "plan" });
  const answer = "Use the evidence-backed fixture approach.";
  const plan = "1. Execute the approved fixture plan.";
  writeJson(root, "candidate.json", candidate(briefHash, answer, { plan }));
  const result = ok(root, "candidate", id, "1", "candidate.json");
  const challengeResult = recordChallenge(
    root,
    id,
    briefHash,
    1,
    result.candidateHash,
  );
  castVotes(root, id, 1, result.candidateHash, {
    challengeHash: challengeResult.challengeHash,
  });
  const report = reportFor(briefHash, result.candidateHash, answer);
  fs.writeFileSync(path.join(root, "report.md"), report);
  const missingPlan = run(root, "finalize", id, "report.md");
  assert.notEqual(missingPlan.status, 0);
  assert.match(missingPlan.stderr, /plan file is required/i);
  fs.writeFileSync(path.join(root, "plan.md"), `# Plan\n\n${plan}\n`);
  const finalized = ok(root, "finalize", id, "report.md", "plan.md");
  assert.ok(fs.existsSync(finalized.plan));
  assert.match(fs.readFileSync(finalized.plan, "utf8"), /Execute the approved/);
});

test("council revises a candidate after dissent and reaches consensus in a later round", (t) => {
  const { root, id, briefHash } = createRun(t, { maxRounds: 2 });
  const first = candidate(briefHash, "Use the first fixture approach.");
  writeJson(root, "candidate-1.json", first);
  const firstResult = ok(root, "candidate", id, "1", "candidate-1.json");
  const firstChallenge = recordChallenge(
    root,
    id,
    briefHash,
    1,
    firstResult.candidateHash,
  );
  castVotes(root, id, 1, firstResult.candidateHash, {
    dissenter: "deepseek",
    challengeHash: firstChallenge.challengeHash,
  });
  assert.equal(ok(root, "status", id).status, "revising");
  const second = candidate(
    briefHash,
    "Use the revised evidence-backed fixture approach.",
  );
  writeJson(root, "candidate-2.json", second);
  const secondResult = ok(root, "candidate", id, "2", "candidate-2.json");
  const secondChallenge = recordChallenge(
    root,
    id,
    briefHash,
    2,
    secondResult.candidateHash,
  );
  castVotes(root, id, 2, secondResult.candidateHash, {
    challengeHash: secondChallenge.challengeHash,
  });
  assert.equal(ok(root, "status", id).status, "consensus");
});

test("council records no consensus at the round budget instead of manufacturing a decision", (t) => {
  const { root, id, briefHash } = createRun(t, { maxRounds: 1 });
  writeJson(
    root,
    "candidate.json",
    candidate(briefHash, "Use the fixture approach."),
  );
  const result = ok(root, "candidate", id, "1", "candidate.json");
  const challengeResult = recordChallenge(
    root,
    id,
    briefHash,
    1,
    result.candidateHash,
  );
  castVotes(root, id, 1, result.candidateHash, {
    dissenter: "deepseek",
    challengeHash: challengeResult.challengeHash,
  });
  assert.equal(ok(root, "status", id).status, "no-consensus");
  const noConsensus = path.join(root, ".council", id, "no-consensus.md");
  assert.ok(fs.existsSync(noConsensus));
  assert.match(fs.readFileSync(noConsensus, "utf8"), /not a decision/i);
  fs.writeFileSync(path.join(root, "report.md"), "# No consensus\n");
  const finalized = run(root, "finalize", id, "report.md");
  assert.notEqual(finalized.status, 0);
  assert.match(finalized.stderr, /requires consensus status/i);
});

test("council rejects model substitution, duplicate sessions and stale candidate hashes", (t) => {
  const { root, id, briefHash } = createRun(t);
  writeJson(
    root,
    "candidate.json",
    candidate(briefHash, "Use the fixture approach."),
  );
  const result = ok(root, "candidate", id, "1", "candidate.json");
  recordChallenge(root, id, briefHash, 1, result.candidateHash);
  const substituted = vote(
    "deepseek",
    "opencode-go/gpt-6-luna",
    result.candidateHash,
  );
  writeJson(root, "bad-model.json", substituted);
  const modelResult = run(root, "vote", id, "1", "deepseek", "bad-model.json");
  assert.notEqual(modelResult.status, 0);
  assert.match(modelResult.stderr, /model does not match/i);
  const stale = vote("deepseek", "opencode-go/deepseek-v4.1-flash", "stale");
  writeJson(root, "stale.json", stale);
  const staleResult = run(root, "vote", id, "1", "deepseek", "stale.json");
  assert.notEqual(staleResult.status, 0);
  assert.match(staleResult.stderr, /candidateHash/i);
  const duplicateSession = {
    ...vote(
      "deepseek",
      "opencode-go/deepseek-v4.1-flash",
      result.candidateHash,
    ),
    sessionId: session("luna"),
  };
  writeJson(root, "duplicate-session.json", duplicateSession);
  const sessionResult = run(
    root,
    "vote",
    id,
    "1",
    "deepseek",
    "duplicate-session.json",
  );
  assert.notEqual(sessionResult.status, 0);
  assert.match(sessionResult.stderr, /already used/i);
});

test("council requires the redactor to answer every proposal objection", (t) => {
  const { root, id, briefHash } = createBriefedRun(t);
  for (const [memberId, model] of proposers) {
    writeJson(
      root,
      `proposal-${memberId}.json`,
      proposal(memberId, model, briefHash),
    );
    ok(root, "proposal", id, memberId, `proposal-${memberId}.json`);
  }
  recordChallenge(root, id, briefHash, 0, null, [
    {
      id: "OBJ-1",
      target: "proposal:deepseek",
      severity: "blocking",
      description: "The proposal omits a required distinction.",
      evidence: [
        {
          source: "input.md",
          quote: "Decide the fixture question.",
          supports: "The fixture requires a decision.",
        },
      ],
      requiredChange: "Add the missing distinction.",
      status: "open",
    },
  ]);
  writeJson(root, "candidate.json", candidate(briefHash, "Use the fixture."));
  const missing = run(root, "candidate", id, "1", "candidate.json");
  assert.notEqual(missing.status, 0);
  assert.match(missing.stderr, /must respond to every previous objection/i);
  writeJson(
    root,
    "candidate-with-response.json",
    candidate(briefHash, "Use the fixture.", {
      objectionResponses: [
        {
          id: "OBJ-1",
          response: "The missing distinction is now explicit.",
          status: "resolved",
        },
      ],
    }),
  );
  const accepted = ok(
    root,
    "candidate",
    id,
    "1",
    "candidate-with-response.json",
  );
  assert.ok(accepted.candidateHash);
  writeJson(
    root,
    "challenge-missing-prior.json",
    challenge(briefHash, 1, accepted.candidateHash),
  );
  const missingPrior = run(
    root,
    "challenge",
    id,
    "1",
    "challenge-missing-prior.json",
  );
  assert.notEqual(missingPrior.status, 0);
  assert.match(missingPrior.stderr, /carry forward prior objection/i);
  writeJson(
    root,
    "challenge-resolved.json",
    challenge(briefHash, 1, accepted.candidateHash, [
      {
        id: "OBJ-1",
        target: "candidate answer",
        severity: "blocking",
        description: "The proposal omitted a required distinction.",
        evidence: [
          {
            source: "input.md",
            quote: "Decide the fixture question.",
            supports: "The fixture requires a decision.",
          },
        ],
        requiredChange: "Add the missing distinction.",
        status: "resolved",
        resolution: "The candidate now makes the distinction explicit.",
      },
    ]),
  );
  const carried = ok(root, "challenge", id, "1", "challenge-resolved.json");
  assert.equal(carried.objections, 1);
});

test("council prevents the opponent from approving with an open blocking objection", (t) => {
  const { root, id, briefHash } = createRun(t);
  const answer = "Use the evidence-backed fixture approach.";
  writeJson(root, "candidate.json", candidate(briefHash, answer));
  const result = ok(root, "candidate", id, "1", "candidate.json");
  const challengeResult = recordChallenge(
    root,
    id,
    briefHash,
    1,
    result.candidateHash,
    [
      {
        id: "OBJ-1",
        target: "candidate answer",
        severity: "blocking",
        description: "The candidate omits a required distinction.",
        evidence: [
          {
            source: "input.md",
            quote: "Decide the fixture question.",
            supports: "The fixture requires a decision.",
          },
        ],
        requiredChange: "Add the missing distinction.",
        status: "open",
      },
    ],
  );
  writeJson(
    root,
    "opponent-approve.json",
    vote("qwen", "opencode-go/qwen3.8-flash", result.candidateHash, "approve", {
      challengeHash: challengeResult.challengeHash,
    }),
  );
  const rejected = run(root, "vote", id, "1", "qwen", "opponent-approve.json");
  assert.notEqual(rejected.status, 0);
  assert.match(rejected.stderr, /cannot approve with open blocking/i);
});

test("council rejects a proposal from the opponent", (t) => {
  const { root, id, briefHash } = createBriefedRun(t);
  writeJson(
    root,
    "opponent-proposal.json",
    proposal("qwen", opponent[1], briefHash),
  );
  const result = run(root, "proposal", id, "qwen", "opponent-proposal.json");
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /opponent; record a challenge/i);
});

test("council rejects a local quote that is absent from its source", (t) => {
  const { root, id, briefHash } = createBriefedRun(t);
  const value = proposal("deepseek", members[0][1], briefHash);
  value.evidence[0].quote = "This quote is not in the fixture input.";
  writeJson(root, "bad-evidence.json", value);
  const result = run(root, "proposal", id, "deepseek", "bad-evidence.json");
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /quote was not found/i);
});

test("council preflight rejects a session outside the harness format", (t) => {
  const { root, id, briefHash } = createBriefedRun(t);
  const value = proposal("deepseek", members[0][1], briefHash);
  value.sessionId = "not-a-harness-session";
  writeJson(root, "bad-session.json", value);
  ok(root, "proposal", id, "deepseek", "bad-session.json");
  const result = run(root, "preflight", id);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /must match/i);
});

test("council abort records a no-consensus artifact and refuses finalization", (t) => {
  const { root, id } = createRun(t);
  const aborted = ok(root, "abort", id, "operator stopped the fixture run");
  assert.equal(aborted.status, "no-consensus");
  const report = path.join(root, ".council", id, "no-consensus.md");
  assert.ok(fs.existsSync(report));
  assert.match(fs.readFileSync(report, "utf8"), /not a decision/i);
  assert.equal(ok(root, "status", id).status, "no-consensus");
  const finalized = run(root, "finalize", id, "report.md");
  assert.notEqual(finalized.status, 0);
  assert.match(finalized.stderr, /requires consensus status/i);
});

test("council finalize rejects a tampered candidate artifact", (t) => {
  const { root, id, briefHash } = createRun(t);
  const answer = "Use the evidence-backed fixture approach.";
  writeJson(root, "candidate.json", candidate(briefHash, answer));
  const result = ok(root, "candidate", id, "1", "candidate.json");
  const challengeResult = recordChallenge(
    root,
    id,
    briefHash,
    1,
    result.candidateHash,
  );
  castVotes(root, id, 1, result.candidateHash, {
    challengeHash: challengeResult.challengeHash,
  });
  const candidateFile = path.join(root, ".council", id, "candidate-1.json");
  const record = JSON.parse(fs.readFileSync(candidateFile, "utf8"));
  record.answer = `${record.answer} tampered`;
  fs.writeFileSync(candidateFile, `${JSON.stringify(record, null, 2)}\n`);
  const report = reportFor(briefHash, result.candidateHash, answer);
  fs.writeFileSync(path.join(root, "report.md"), report);
  const finalized = run(root, "finalize", id, "report.md");
  assert.notEqual(finalized.status, 0);
  assert.match(finalized.stderr, /candidate hash does not match/i);
});

test("council clears a stale lock owned by a dead process", (t) => {
  const { root, id } = createBriefedRun(t);
  const lock = path.join(root, ".council", id, ".lock");
  fs.writeFileSync(
    lock,
    `${JSON.stringify({
      pid: 999999,
      createdAt: new Date(0).toISOString(),
    })}\n`,
  );
  writeJson(root, "budget.json", { maxCostUsd: 1, maxTokens: null });
  const result = ok(root, "budget", id, "budget.json");
  assert.equal(result.budget.maxCostUsd, 1);
  assert.equal(fs.existsSync(lock), false);
});

test("council serializes concurrent proposal writers through its run lock", async (t) => {
  const { root, id, briefHash } = createBriefedRun(t);
  writeJson(
    root,
    "proposal-deepseek.json",
    proposal("deepseek", members[0][1], briefHash),
  );
  writeJson(
    root,
    "proposal-luna.json",
    proposal("luna", members[1][1], briefHash),
  );
  const [first, second] = await Promise.all([
    spawnRun(root, "proposal", id, "deepseek", "proposal-deepseek.json"),
    spawnRun(root, "proposal", id, "luna", "proposal-luna.json"),
  ]);
  assert.equal(first.code, 0, first.stderr);
  assert.equal(second.code, 0, second.stderr);
  const state = JSON.parse(
    fs.readFileSync(path.join(root, ".council", id, "state.json"), "utf8"),
  );
  assert.deepEqual(Object.keys(state.proposals).sort(), ["deepseek", "luna"]);
});

test("council preflight rejects a weakened coordinator shell allowlist", (t) => {
  const { root, id } = createBriefedRun(t);
  const configFile = path.join(root, ".opencode", "opencode.json");
  const config = JSON.parse(fs.readFileSync(configFile, "utf8"));
  config.agents["council-coordinator"].permissions = config.agents[
    "council-coordinator"
  ].permissions.filter(
    (rule) =>
      !(
        rule.action === "shell" &&
        rule.resource === "node scripts/council.mjs *"
      ),
  );
  fs.writeFileSync(configFile, `${JSON.stringify(config, null, 2)}\n`);
  const result = run(root, "preflight", id);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /must declare shell/i);
});

test("council finalize rejects a report without the required vote metadata", (t) => {
  const { root, id, briefHash } = createRun(t);
  const answer = "Use the evidence-backed fixture approach.";
  writeJson(root, "candidate.json", candidate(briefHash, answer));
  const result = ok(root, "candidate", id, "1", "candidate.json");
  const challengeResult = recordChallenge(
    root,
    id,
    briefHash,
    1,
    result.candidateHash,
  );
  castVotes(root, id, 1, result.candidateHash, {
    challengeHash: challengeResult.challengeHash,
  });
  const incomplete = `# Council report\n\n- Brief hash: \`${briefHash}\`\n- Candidate hash: \`${result.candidateHash}\`\n- Round: 1\n- Opponent challenge: recorded in the run manifest.\n\n## Approved answer\n\n${answer}\n`;
  fs.writeFileSync(path.join(root, "report.md"), incomplete);
  const finalized = run(root, "finalize", id, "report.md");
  assert.notEqual(finalized.status, 0);
  assert.match(finalized.stderr, /missing the member label|missing the model/i);
});

test("council finalize rejects a cited source changed after voting", (t) => {
  const { root, id, briefHash } = createBriefedRun(t);
  fs.writeFileSync(
    path.join(root, "evidence.md"),
    "Stable fixture evidence.\n",
  );
  for (const [memberId, model] of proposers) {
    writeJson(
      root,
      `proposal-${memberId}.json`,
      proposal(memberId, model, briefHash, {
        evidenceSource: "evidence.md",
        evidenceQuote: "Stable fixture evidence.",
      }),
    );
    ok(root, "proposal", id, memberId, `proposal-${memberId}.json`);
  }
  recordChallenge(root, id, briefHash, 0, null);
  const answer = "Use the evidence-backed fixture approach.";
  writeJson(root, "candidate.json", candidate(briefHash, answer));
  const result = ok(root, "candidate", id, "1", "candidate.json");
  const challengeResult = recordChallenge(
    root,
    id,
    briefHash,
    1,
    result.candidateHash,
  );
  castVotes(root, id, 1, result.candidateHash, {
    challengeHash: challengeResult.challengeHash,
    evidenceSource: "evidence.md",
    evidenceQuote: "Stable fixture evidence.",
  });
  fs.writeFileSync(path.join(root, "evidence.md"), "Changed evidence.\n");
  const report = reportFor(briefHash, result.candidateHash, answer);
  fs.writeFileSync(path.join(root, "report.md"), report);
  const finalized = run(root, "finalize", id, "report.md");
  assert.notEqual(finalized.status, 0);
  assert.match(finalized.stderr, /cited source changed/i);
});

test("council does not freeze mutable state.json citations as external sources", (t) => {
  const { root, id, briefHash } = createBriefedRun(t);
  for (const [memberId, model] of proposers) {
    writeJson(
      root,
      `proposal-${memberId}.json`,
      proposal(memberId, model, briefHash, {
        evidenceSource: `.council/${id}/state.json`,
        evidenceQuote: '"maxRounds": 4,',
      }),
    );
    ok(root, "proposal", id, memberId, `proposal-${memberId}.json`);
  }
  recordChallenge(root, id, briefHash, 0, null);
  const answer = "Use the evidence-backed fixture approach.";
  writeJson(root, "candidate.json", candidate(briefHash, answer));
  const result = ok(root, "candidate", id, "1", "candidate.json");
  const challengeResult = recordChallenge(
    root,
    id,
    briefHash,
    1,
    result.candidateHash,
  );
  castVotes(root, id, 1, result.candidateHash, {
    challengeHash: challengeResult.challengeHash,
    evidenceSource: `.council/${id}/state.json`,
    evidenceQuote: '"maxRounds": 4,',
  });
  const report = reportFor(briefHash, result.candidateHash, answer);
  fs.writeFileSync(path.join(root, "report.md"), report);
  const finalized = ok(root, "finalize", id, "report.md");
  assert.equal(finalized.status, "finalized");
});

test("council finalize rejects a helper hash that changed after preflight", (t) => {
  const { root, id, briefHash } = createRun(t);
  const answer = "Use the evidence-backed fixture approach.";
  writeJson(root, "candidate.json", candidate(briefHash, answer));
  const result = ok(root, "candidate", id, "1", "candidate.json");
  const challengeResult = recordChallenge(
    root,
    id,
    briefHash,
    1,
    result.candidateHash,
  );
  castVotes(root, id, 1, result.candidateHash, {
    challengeHash: challengeResult.challengeHash,
  });
  const statePath = path.join(root, ".council", id, "state.json");
  const state = JSON.parse(fs.readFileSync(statePath, "utf8"));
  state.identity.helperSha256 = "0".repeat(64);
  fs.writeFileSync(statePath, `${JSON.stringify(state, null, 2)}\n`);
  const report = reportFor(briefHash, result.candidateHash, answer);
  fs.writeFileSync(path.join(root, "report.md"), report);
  const finalized = run(root, "finalize", id, "report.md");
  assert.notEqual(finalized.status, 0);
  assert.match(finalized.stderr, /helper changed since preflight/i);
});

test("council can require harness-verified session identity", (t) => {
  const { root, id, briefHash } = createRun(t);
  const answer = "Use the evidence-backed fixture approach.";
  writeJson(root, "candidate.json", candidate(briefHash, answer));
  const result = ok(root, "candidate", id, "1", "candidate.json");
  const challengeResult = recordChallenge(
    root,
    id,
    briefHash,
    1,
    result.candidateHash,
  );
  castVotes(root, id, 1, result.candidateHash, {
    challengeHash: challengeResult.challengeHash,
  });
  const report = reportFor(briefHash, result.candidateHash, answer);
  fs.writeFileSync(path.join(root, "report.md"), report);
  const finalized = runWithEnv(
    root,
    { COUNCIL_REQUIRE_HARNESS: "1" },
    "finalize",
    id,
    "report.md",
  );
  assert.notEqual(finalized.status, 0);
  assert.match(finalized.stderr, /Harness session|harness/i);
});

test("council records telemetry and blocks an over-budget finalization", (t) => {
  const { root, id, briefHash } = createRun(t);
  writeJson(root, "budget.json", {
    maxCostUsd: 0.01,
    maxTokens: null,
  });
  ok(root, "budget", id, "budget.json");
  const answer = "Use the evidence-backed fixture approach.";
  writeJson(root, "candidate.json", candidate(briefHash, answer));
  const result = ok(root, "candidate", id, "1", "candidate.json");
  const challengeResult = recordChallenge(
    root,
    id,
    briefHash,
    1,
    result.candidateHash,
  );
  castVotes(root, id, 1, result.candidateHash, {
    challengeHash: challengeResult.challengeHash,
  });
  writeJson(root, "telemetry.json", {
    phase: "vote",
    member: "deepseek",
    startedAt: "2026-01-01T00:00:00.000Z",
    finishedAt: "2026-01-01T00:00:01.000Z",
    latencyMs: 1000,
    inputTokens: 100,
    outputTokens: 100,
    costUsd: 0.02,
    costSource: "estimated",
  });
  ok(root, "telemetry", id, "telemetry.json");
  const report = reportFor(briefHash, result.candidateHash, answer);
  fs.writeFileSync(path.join(root, "report.md"), report);
  const finalized = run(root, "finalize", id, "report.md");
  assert.notEqual(finalized.status, 0);
  assert.match(finalized.stderr, /cost budget exceeded/i);
});
