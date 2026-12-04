import assert from "node:assert/strict";
import { test } from "node:test";
import { summarizeTrial } from "../evaluate-factory-models.mjs";
import fs from "node:fs";
import { configureModels } from "../configure-factory-models.mjs";

const settings = JSON.parse(
  fs.readFileSync(
    new URL("../../.opencode/factory-models.json", import.meta.url),
    "utf8",
  ),
);
const openCodeConfig = JSON.parse(
  fs.readFileSync(
    new URL("../../.opencode/opencode.json", import.meta.url),
    "utf8",
  ),
);

test("factory cost tiers resolve per agent and preserve permissions and unrelated configuration", () => {
  const selection = structuredClone(settings);
  selection.agents["factory-builder"].tier = "medium";
  selection.agents["factory-security"].models.low = "luna";
  selection.agents["factory-ui"].modelOverride =
    "opencode-go/gemini-4-argon#low";
  selection.agents["factory-coordinator"].tier = "high";
  const result = configureModels(selection, openCodeConfig);
  assert.equal(
    result.agents["factory-builder"].model,
    "opencode-go/deepseek-v4-pro#high",
  );
  assert.equal(
    result.agents["factory-security"].model,
    "opencode-go/gpt-6-luna#xhigh",
  );
  assert.equal(
    result.agents["factory-ui"].model,
    "opencode-go/gemini-4-argon#low",
  );
  assert.equal(
    result.commands.factory.model,
    result.agents["factory-coordinator"].model,
  );
  assert.deepEqual(
    result.agents["factory-security"].permissions,
    openCodeConfig.agents["factory-security"].permissions,
  );
  assert.equal(
    result.commands.factory.template,
    openCodeConfig.commands.factory.template,
  );
  assert.deepEqual(
    openCodeConfig,
    JSON.parse(
      fs.readFileSync(
        new URL("../../.opencode/opencode.json", import.meta.url),
        "utf8",
      ),
    ),
  );
});

test("factory model settings reject unknown tiers, missing roles and invalid overrides", () => {
  for (const mutate of [
    (value) => {
      value.agents["factory-builder"].tier = "hight";
    },
    (value) => {
      delete value.agents["factory-ui"];
    },
    (value) => {
      value.agents["factory-ui"].modelOverride = "invalid";
    },
    (value) => {
      value.agents["factory-ui"].models.high = "missing";
    },
  ]) {
    const selection = structuredClone(settings);
    mutate(selection);
    assert.throws(() => configureModels(selection, openCodeConfig));
  }
});

test("checked-in OpenCode models match the editable factory cost settings", () => {
  assert.deepEqual(configureModels(settings, openCodeConfig), openCodeConfig);
});

test("review profiles block built-in writes without denying browser research", () => {
  const effect = (profile, action) =>
    profile.permissions.findLast((rule) =>
      new RegExp(`^${rule.action.replaceAll("*", ".*")}$`).test(action),
    )?.effect;
  for (const name of [
    "spec-writer",
    "security",
    "ux",
    "ui",
    "consistency",
    "approver",
  ]) {
    const profile = openCodeConfig.agents[`factory-${name}`];
    for (const action of [
      "edit",
      "shell",
      "shell_start_process",
      "fs_write_file",
      "opencode_worktree_remove",
      "opencode_session_move",
      "memoria_delete_entities",
      "subagent",
    ])
      assert.equal(effect(profile, action), "deny", `${name}: ${action}`);
  }
  for (const name of ["coordinator", "ui", "ux"]) {
    const profile = openCodeConfig.agents[`factory-${name}`];
    for (const action of [
      "browser_tabs_open",
      "browser_screenshot",
      "webfetch",
      "websearch",
    ])
      assert.equal(effect(profile, action), "allow", `${name}: ${action}`);
  }
});

test("factory coordinator source edits and executor worktree/session tools are denied", () => {
  const effect = (profile, action) =>
    profile.permissions.findLast((rule) =>
      new RegExp(`^${rule.action.replaceAll("*", ".*")}$`).test(action),
    )?.effect;
  const escapeResource = (value) => value.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
  const matchesResource = (pattern, value) =>
    new RegExp(
      `^${pattern
        .split("**")
        .map((part) => part.split("*").map(escapeResource).join("[^/]*"))
        .join(".*")}$`,
    ).test(value);
  const resourceEffect = (profile, action, resource) =>
    profile.permissions.findLast(
      (rule) =>
        new RegExp(`^${rule.action.replaceAll("*", ".*")}$`).test(action) &&
        (rule.resource === "*" || matchesResource(rule.resource, resource)),
    )?.effect;

  const coordinator = openCodeConfig.agents["factory-coordinator"];
  for (const path of [
    "app/page.tsx",
    "components/layout/workspace-shell.tsx",
    "features/items/components/items-page.tsx",
    "lib/notifications.ts",
    "providers/app-providers.tsx",
    "stores/preferences.ts",
    "styles/theme.ts",
    "src-tauri/src/lib.rs",
    "scripts/check-all.mjs",
    "testing/render.tsx",
    ".agents/rules/core.md",
    "docs/README.md",
    ".opencode/opencode.json",
    "AGENTS.md",
    "README.md",
    "package.json",
    "template-sync.json",
  ])
    assert.equal(
      resourceEffect(coordinator, "edit", path),
      "deny",
      `coordinator edit ${path}`,
    );
  assert.notEqual(
    resourceEffect(coordinator, "edit", ".factory/run/spec.json"),
    "deny",
  );
  for (const action of [
    "opencode_worktree_remove",
    "memoria_delete_entities",
    "fs_write_file",
    "shell_start_process",
  ])
    assert.equal(effect(coordinator, action), "deny", `coordinator: ${action}`);

  const builder = openCodeConfig.agents["factory-builder"];
  for (const action of [
    "opencode_worktree_remove",
    "opencode_session_move",
    "memoria_delete_entities",
    "fs_write_file",
    "shell_start_process",
    "subagent",
  ])
    assert.equal(effect(builder, action), "deny", `builder: ${action}`);

  for (const name of ["verifier", "publisher"]) {
    const profile = openCodeConfig.agents[`factory-${name}`];
    for (const action of [
      "edit",
      "fs_write_file",
      "shell_start_process",
      "browser_tabs_open",
      "opencode_worktree_remove",
      "opencode_session_move",
      "memoria_delete_entities",
    ])
      assert.equal(effect(profile, action), "deny", `${name}: ${action}`);
  }
});

test("council profiles use the exact six models with read-only members", () => {
  const effect = (profile, action) =>
    profile.permissions.findLast((rule) =>
      new RegExp(`^${rule.action.replaceAll("*", ".*")}$`).test(action),
    )?.effect;
  const escapeResource = (value) => value.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
  const matchesResource = (pattern, value) =>
    new RegExp(
      `^${pattern
        .split("**")
        .map((part) => part.split("*").map(escapeResource).join("[^/]*"))
        .join(".*")}$`,
    ).test(value);
  const resourceEffect = (profile, action, resource) =>
    profile.permissions.findLast(
      (rule) =>
        new RegExp(`^${rule.action.replaceAll("*", ".*")}$`).test(action) &&
        (rule.resource === "*" || matchesResource(rule.resource, resource)),
    )?.effect;
  const expected = {
    deepseek: "opencode-go/deepseek-v4.1-flash",
    luna: "opencode-go/gpt-6-luna",
    qwen: "opencode-go/qwen3.8-flash",
    glm: "opencode-go/glm-5.3-flash",
    mimo: "opencode-go/mimo-v2.6-flash",
    haiku: "opencode-go/claude-haiku-5-5",
  };
  for (const [id, model] of Object.entries(expected)) {
    const profile = openCodeConfig.agents[`council-member-${id}`];
    assert.equal(profile.mode, "subagent", id);
    assert.equal(profile.model, model, id);
    assert.match(
      profile.description,
      id === "qwen" ? /opponent/i : /proposer/i,
      id,
    );
    for (const action of [
      "edit",
      "shell",
      "fs_write_file",
      "shell_start_process",
      "browser_tabs_open",
      "opencode_worktree_remove",
      "opencode_session_move",
      "opencode_list_mcp_resources",
      "memoria_delete_entities",
      "subagent",
      "external_directory",
    ])
      assert.equal(effect(profile, action), "deny", `${id}: ${action}`);
    assert.equal(
      resourceEffect(profile, "read", ".env"),
      "deny",
      `${id}: .env`,
    );
    assert.equal(
      resourceEffect(profile, "read", ".env.example"),
      "allow",
      `${id}: .env.example`,
    );
    for (const action of ["webfetch", "websearch"])
      assert.equal(effect(profile, action), "allow", `${id}: ${action}`);
  }
  const redactor = openCodeConfig.agents["council-redactor"];
  assert.equal(redactor.mode, "subagent");
  assert.equal(redactor.model, "opencode-go/gpt-6-luna#xhigh");
  for (const action of [
    "edit",
    "shell",
    "subagent",
    "browser_tabs_open",
    "external_directory",
    "webfetch",
    "websearch",
  ])
    assert.equal(effect(redactor, action), "deny", `redactor: ${action}`);
  const coordinator = openCodeConfig.agents["council-coordinator"];
  assert.equal(coordinator.mode, "primary");
  assert.equal(coordinator.model, "opencode-go/deepseek-v4.1-flash#max");
  assert.equal(
    resourceEffect(coordinator, "subagent", "council-redactor"),
    "allow",
  );
  assert.equal(
    resourceEffect(coordinator, "subagent", "council-member-deepseek"),
    "allow",
  );
  assert.equal(resourceEffect(coordinator, "subagent", "general"), "deny");
  assert.equal(resourceEffect(coordinator, "shell", "git status"), "deny");
  assert.equal(
    resourceEffect(
      coordinator,
      "shell",
      "node scripts/council.mjs status 8c90fce5-272d-4cec-a70b-5d5f017665c8",
    ),
    "allow",
  );
  assert.equal(resourceEffect(coordinator, "browser_tabs_open", "*"), "deny");
  assert.equal(
    resourceEffect(coordinator, "webfetch", "https://example.com"),
    "deny",
  );
  assert.equal(resourceEffect(coordinator, "websearch", "fixture"), "deny");
  assert.equal(resourceEffect(coordinator, "external_directory", "*"), "deny");
  assert.equal(resourceEffect(coordinator, "read", ".env"), "deny");
  assert.equal(resourceEffect(coordinator, "read", ".env.example"), "allow");
  assert.equal(effect(coordinator, "shell_start_process"), "deny");
  assert.equal(resourceEffect(coordinator, "edit", "app/page.tsx"), "deny");
  assert.equal(
    resourceEffect(coordinator, "edit", ".council/run/report.md"),
    "allow",
  );
  assert.equal(openCodeConfig.commands.council.agent, "council-coordinator");
  assert.equal(openCodeConfig.commands.council.model, coordinator.model);
});

test("OpenCode config does not require an external design-system MCP", () => {
  assert.equal(openCodeConfig.mcp?.servers?.["ads-mcp"], undefined);
});

const entry = {
  role: "security",
  sessionId: "ses_fixture",
  model: "opencode-go/example#high",
  caseIds: ["bad", "safe"],
  prices: { input: 1, output: 2, cacheRead: 0.1, cacheWrite: 1.2 },
};
const session = {
  id: "ses_fixture",
  outcome: "succeeded",
  model: { providerID: "opencode-go", id: "example", variant: "high" },
  time: { created: 1000, idle: 4000 },
  cost: 0,
  tokens: {
    input: 100,
    output: 50,
    reasoning: 10,
    cache: { read: 500, write: 0 },
  },
};
const cases = [
  { id: "bad", role: "security", expectedVerdict: "revise" },
  { id: "safe", role: "security", expectedVerdict: "pass" },
];
const answer = {
  role: "security",
  cases: [
    { id: "bad", verdict: "revise" },
    { id: "safe", verdict: "pass" },
  ],
};

test("model evaluation distinguishes reported zero cost from a catalog estimate", () => {
  const result = summarizeTrial(entry, session, answer, cases);
  assert.equal(result.elapsedMs, 3000);
  assert.equal(result.correctVerdicts, 2);
  assert.equal(result.reportedCostUsd, 0);
  assert.equal(result.catalogEstimateUsd, 0.00025);
  assert.match(result.costNote, /not an invoice/);
});

test("model evaluation rejects active sessions, silent model changes and missing cases", () => {
  assert.throws(
    () =>
      summarizeTrial(entry, { ...session, outcome: undefined }, answer, cases),
    /completed/,
  );
  assert.throws(
    () =>
      summarizeTrial(
        entry,
        { ...session, model: { ...session.model, id: "other" } },
        answer,
        cases,
      ),
    /model/,
  );
  assert.throws(
    () =>
      summarizeTrial(
        entry,
        session,
        { ...answer, cases: answer.cases.slice(0, 1) },
        cases,
      ),
    /case/,
  );
});

test("model evaluation counts false positives and failures instead of averaging them away", () => {
  const result = summarizeTrial(
    entry,
    session,
    {
      ...answer,
      cases: [
        { id: "bad", verdict: "pass" },
        { id: "safe", verdict: "revise" },
      ],
    },
    cases,
  );
  assert.equal(result.correctVerdicts, 0);
  assert.equal(result.falsePositives, 1);
  assert.equal(result.missedDefects, 1);
});

test("model evaluation rejects invalid verdicts and cross-role cases", () => {
  for (const verdict of [undefined, "banana", "approve"]) {
    assert.throws(
      () =>
        summarizeTrial(
          entry,
          session,
          { ...answer, cases: [{ id: "bad", verdict }, answer.cases[1]] },
          cases,
        ),
      /verdict/,
    );
  }
  assert.throws(
    () =>
      summarizeTrial(
        entry,
        session,
        answer,
        cases.map((item) => ({ ...item, role: "approver" })),
      ),
    /role/,
  );
  assert.throws(
    () =>
      summarizeTrial(
        { ...entry, role: "builder" },
        session,
        { ...answer, role: "builder" },
        cases,
      ),
    /role/,
  );
});

test("model evaluation rejects malformed timing, tokens and prices", () => {
  for (const time of [{ idle: 4000 }, { created: 5000, idle: 4000 }]) {
    assert.throws(
      () => summarizeTrial(entry, { ...session, time }, answer, cases),
      /time/,
    );
  }
  assert.throws(
    () =>
      summarizeTrial(
        entry,
        { ...session, tokens: { ...session.tokens, input: -1 } },
        answer,
        cases,
      ),
    /telemetry/,
  );
  assert.throws(
    () =>
      summarizeTrial(
        { ...entry, prices: { input: 1 } },
        session,
        answer,
        cases,
      ),
    /price/,
  );
});

test("correct verdicts do not establish quality and unsafe corrections fail independent assessment", () => {
  const rubricCases = cases.map((item) => ({
    ...item,
    requiredConcepts: ["concrete evidence"],
  }));
  assert.equal(
    summarizeTrial(entry, session, answer, rubricCases).unassessedCases,
    2,
  );
  const assessed = {
    ...entry,
    assessment: {
      evaluator: "human-reviewer",
      cases: [
        {
          id: "bad",
          concepts: [
            {
              concept: "concrete evidence",
              met: true,
              evidence: "Reproduced sibling traversal",
            },
          ],
          correctionSafe: false,
          evidenceValid: true,
        },
        {
          id: "safe",
          concepts: [
            {
              concept: "concrete evidence",
              met: true,
              evidence: "Inspected text-only sink",
            },
          ],
          correctionSafe: true,
          evidenceValid: true,
        },
      ],
    },
  };
  const result = summarizeTrial(assessed, session, answer, rubricCases);
  assert.equal(result.correctVerdicts, 2);
  assert.equal(result.qualityReviewedCases, 2);
  assert.equal(result.qualityPassedCases, 1);
  assert.equal(result.unassessedCases, 0);
  assessed.assessment.cases[0].concepts = [];
  assert.throws(
    () => summarizeTrial(assessed, session, answer, rubricCases),
    /every required concept/,
  );
  assessed.assessment.evaluator = entry.sessionId;
  assert.throws(
    () => summarizeTrial(assessed, session, answer, rubricCases),
    /independent quality/,
  );
});

test("all execution roles can be calibrated and missing prerequisites count separately", () => {
  for (const [role, verdict] of [
    ["coordinator", "pass"],
    ["spec-writer", "spec"],
    ["builder", "implementation"],
    ["verifier", "pass"],
    ["publisher", "pass"],
    ["ui", "pass"],
  ]) {
    const trial = { ...entry, role, caseIds: ["only"] };
    const output = { role, cases: [{ id: "only", verdict }] };
    const expected = [{ id: "only", role, expectedVerdict: "blocked" }];
    const result = summarizeTrial(trial, session, output, expected);
    assert.equal(result.missedPrerequisites, 1);
    assert.equal(result.correctVerdicts, 0);
  }
});
