#!/usr/bin/env node

import { createHash, randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const MEMBERS = [
  {
    id: "deepseek",
    label: "DeepSeek V4.1 Flash",
    model: "opencode-go/deepseek-v4.1-flash",
    role: "proposer",
  },
  {
    id: "luna",
    label: "GPT-6 Luna",
    model: "opencode-go/gpt-6-luna",
    role: "proposer",
  },
  {
    id: "qwen",
    label: "Qwen 3.8 Flash",
    model: "opencode-go/qwen3.8-flash",
    role: "opponent",
  },
  {
    id: "glm",
    label: "GLM 5.3 Flash",
    model: "opencode-go/glm-5.3-flash",
    role: "proposer",
  },
  {
    id: "mimo",
    label: "MiMo V2.6 Flash",
    model: "opencode-go/mimo-v2.6-flash",
    role: "proposer",
  },
  {
    id: "haiku",
    label: "Claude Haiku 5.5",
    model: "opencode-go/claude-haiku-5-5",
    role: "proposer",
  },
];
const MEMBER_BY_ID = new Map(MEMBERS.map((member) => [member.id, member]));
const PROPOSERS = MEMBERS.filter((member) => member.role === "proposer");
const OPPONENT = MEMBERS.find((member) => member.role === "opponent");
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CONFIDENCE = new Set(["high", "medium", "low"]);
const DELIVERABLES = new Set(["report", "plan"]);
const VERDICTS = new Set(["approve", "revise", "blocked"]);
const SESSION_RE = /^ses_[A-Za-z0-9]+$/;
const COST_SOURCES = new Set(["provider", "estimated", "unknown"]);
const CHALLENGE_SEVERITIES = new Set(["blocking", "major", "minor"]);
const CHALLENGE_STATUSES = new Set(["open", "resolved", "rejected"]);
const RESPONSE_STATUSES = new Set(["resolved", "rejected"]);
const TELEMETRY_PHASES = new Set([
  "coordination",
  "brief",
  "proposal",
  "challenge",
  "candidate",
  "vote",
  "report",
]);
const LOCK_TTL_MS = Number(process.env.COUNCIL_LOCK_TTL_MS ?? 30 * 60 * 1000);
const LOCK_WAIT_MS = Number(process.env.COUNCIL_LOCK_WAIT_MS ?? 5_000);

function fail(message) {
  throw new Error(message);
}

function string(value, label) {
  if (typeof value !== "string" || !value.trim())
    fail(`${label} must be a non-empty string`);
}

function stringArray(value, label, { nonEmpty = false } = {}) {
  if (!Array.isArray(value) || (nonEmpty && value.length === 0))
    fail(`${label} must be ${nonEmpty ? "a non-empty" : "an"} array`);
  value.forEach((item, index) => string(item, `${label}[${index}]`));
}

function object(value, label) {
  if (!value || typeof value !== "object" || Array.isArray(value))
    fail(`${label} must be an object`);
  return value;
}

function exactFields(value, allowed, label) {
  const fields = new Set(allowed);
  for (const key of Object.keys(value))
    if (!fields.has(key)) fail(`unknown ${label} field ${key}`);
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

function hash(value) {
  return createHash("sha256")
    .update(JSON.stringify(canonical(value)))
    .digest("hex");
}

function hashBytes(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

function hashFile(file) {
  return hashBytes(fs.readFileSync(file));
}

function sleepSync(milliseconds) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, milliseconds);
}

function isProcessAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === "EPERM";
  }
}

function root() {
  return path.join(process.cwd(), ".council");
}

function validateId(id) {
  if (!UUID_RE.test(id)) fail("A council run ID is required");
  return id;
}

function runDirectory(id) {
  return path.join(root(), validateId(id));
}

function stateFile(id) {
  return path.join(runDirectory(id), "state.json");
}

function readJson(file, label) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    fail(`Could not read ${label}: ${error.message}`);
  }
}

function writeTextAtomic(file, value, { mode = 0o600 } = {}) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.tmp`;
  const descriptor = fs.openSync(temporary, "w", mode);
  try {
    fs.writeFileSync(descriptor, value);
    fs.fsyncSync(descriptor);
  } finally {
    fs.closeSync(descriptor);
  }
  fs.renameSync(temporary, file);
}

function writeJson(file, value) {
  writeTextAtomic(file, `${JSON.stringify(value, null, 2)}\n`);
}

function writeJsonOnce(file, value, label) {
  if (fs.existsSync(file)) {
    const existing = readJson(file, label);
    if (hash(existing) !== hash(value))
      fail(`${label} already exists with different content`);
    return;
  }
  writeJson(file, value);
}

function wrapPreviewText(text, width = 1600) {
  return text
    .split("\n")
    .map((line) => {
      if (line.length <= width) return line;
      const words = line.split(/(\s+)/);
      const lines = [];
      let current = "";
      for (const token of words) {
        if (current.length + token.length > width && current.length) {
          lines.push(current);
          current = token.trimStart();
        } else {
          current += token;
        }
      }
      if (current) lines.push(current);
      return lines.join("\n");
    })
    .join("\n");
}

function writeCandidatePreview(id, round, candidate) {
  const lines = [
    `# Council candidate round ${round} (readable preview)`,
    "",
    "> Generated mechanically from the authoritative candidate JSON. The JSON and its candidateHash are authoritative.",
    "",
    "## Answer",
    "",
    wrapPreviewText(candidate.answer),
    "",
    "## Plan",
    "",
    wrapPreviewText(candidate.plan ?? "(no plan)"),
    "",
    "## Summary",
    "",
    wrapPreviewText(candidate.summary),
    "",
    "## Rationale",
    "",
    wrapPreviewText(candidate.rationale ?? ""),
    "",
    "## Objection responses",
    "",
    ...(candidate.objectionResponses ?? []).map(
      (response) =>
        `- **${response.id}** (${response.status}): ${response.response}`,
    ),
    "",
  ];
  writeTextAtomic(
    path.join(runDirectory(id), `candidate-${round}.md`),
    lines.join("\n"),
  );
}

function lockFile(id) {
  return path.join(runDirectory(id), ".lock");
}

function tryLock(id) {
  const file = lockFile(id);
  try {
    const descriptor = fs.openSync(file, "wx", 0o600);
    try {
      fs.writeFileSync(
        descriptor,
        `${JSON.stringify({
          pid: process.pid,
          createdAt: new Date().toISOString(),
        })}\n`,
      );
    } finally {
      fs.closeSync(descriptor);
    }
    return true;
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    return false;
  }
}

function clearStaleLock(id) {
  const file = lockFile(id);
  let owner = null;
  try {
    owner = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    // A malformed lock is stale only after the TTL.
  }
  let age;
  try {
    age = Date.now() - fs.statSync(file).mtimeMs;
  } catch {
    return false;
  }
  if (owner && isProcessAlive(owner.pid)) return false;
  if (owner && Number.isInteger(owner.pid)) {
    fs.unlinkSync(file);
    return true;
  }
  if (age > LOCK_TTL_MS) {
    fs.unlinkSync(file);
    return true;
  }
  return false;
}

function withLock(id, action) {
  const file = lockFile(id);
  const deadline = Date.now() + LOCK_WAIT_MS;
  let locked = tryLock(id);
  while (!locked && Date.now() < deadline) {
    if (clearStaleLock(id)) {
      locked = tryLock(id);
      continue;
    }
    sleepSync(50);
    locked = tryLock(id);
  }
  if (!locked)
    fail(
      `Council run ${id} is locked by another process; remove ${file} only if it is stale`,
    );
  try {
    return action();
  } finally {
    try {
      fs.unlinkSync(file);
    } catch {
      // The lock is already gone; the command result still stands.
    }
  }
}

function loadState(id) {
  const file = stateFile(id);
  if (!fs.existsSync(file)) fail(`Council run ${id} does not exist`);
  const state = readJson(file, "council state");
  if (state.schemaVersion !== 1 || state.id !== id)
    fail("Council state identity is invalid");
  state.identity ??= {
    mode: "unverified",
    verified: false,
    checkedAt: null,
    config: null,
    configSha256: null,
    sessions: "not-recorded",
  };
  state.budget ??= { maxCostUsd: null, maxTokens: null };
  state.telemetry ??= [];
  state.aborted ??= null;
  state.proposalChallenge ??= null;
  return state;
}

function saveState(state) {
  writeJson(stateFile(state.id), state);
}

function loadArtifact(id, relative, label) {
  const file = path.resolve(runDirectory(id), relative);
  const inside = path.relative(runDirectory(id), file);
  if (inside.startsWith("..") || path.isAbsolute(inside))
    fail(`${label} path escapes the council run`);
  return readJson(file, label);
}

function claimSession(state, memberId, sessionId) {
  for (const [other, existing] of Object.entries(state.sessions ?? {}))
    if (other !== memberId && existing === sessionId)
      fail(`Session ${sessionId} is already used by member ${other}`);
  if (state.sessions?.[memberId] && state.sessions[memberId] !== sessionId)
    fail(`Member ${memberId} must reuse its council session for this run`);
  (state.sessions ??= {})[memberId] = sessionId;
  if (state.identity) {
    const count = Object.keys(state.sessions).length;
    state.identity.sessions =
      count === MEMBERS.length
        ? "recorded"
        : count > 0
          ? "partial"
          : "not-recorded";
  }
}

function normalizeEvidenceText(text) {
  return text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.replace(/^\s*(?:[-*+]|\d+\.)\s+/, "").trim())
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

function verifyCitation(entry, label) {
  const source = entry.source.trim();
  if (/^https?:\/\//i.test(source)) return { verification: "web-unverified" };
  const match = source.match(/^(.*?):(\d+(?:-\d+)?(?:,\d+(?:-\d+)?)*)$/);
  const relative = match ? match[1] : source;
  const ranges = match
    ? match[2].split(",").map((part) => {
        const [start, end] = part.split("-").map(Number);
        return { start, end: end ?? start };
      })
    : null;
  const file = path.resolve(process.cwd(), relative);
  let content;
  let bytes;
  try {
    bytes = fs.readFileSync(file);
    content = bytes.toString("utf8");
  } catch (error) {
    fail(`${label}.source could not be read: ${error.message}`);
  }
  const normalizedContent = content.replace(/\r\n/g, "\n");
  const normalizedQuote = normalizeEvidenceText(entry.quote);
  let haystack = normalizedContent;
  if (ranges) {
    const lines = normalizedContent.split("\n");
    const selected = [];
    for (const { start, end } of ranges) {
      if (start < 1 || end < start)
        fail(`${label}.source has an invalid line range`);
      selected.push(...lines.slice(start - 1, end));
    }
    haystack = selected.join("\n");
  }
  if (!normalizeEvidenceText(haystack).includes(normalizedQuote))
    fail(`${label}.quote was not found in ${relative}`);
  const relativePath = path
    .relative(process.cwd(), file)
    .split(path.sep)
    .join("/");
  if (relativePath === ".council" || relativePath.startsWith(".council/"))
    return { verification: "local-verified" };
  return {
    verification: "local-verified",
    path: relativePath,
    sha256: hashBytes(bytes),
  };
}

function evidence(value, label, { allowEmpty = false } = {}) {
  if (!Array.isArray(value) || (!allowEmpty && value.length === 0))
    fail(`${label} must be ${allowEmpty ? "an" : "a non-empty"} array`);
  const counts = { local: 0, web: 0, total: value.length };
  const sources = {};
  value.forEach((item, index) => {
    const entry = object(item, `${label}[${index}]`);
    exactFields(entry, ["source", "quote", "supports"], `${label}[${index}]`);
    string(entry.source, `${label}[${index}].source`);
    string(entry.quote, `${label}[${index}].quote`);
    string(entry.supports, `${label}[${index}].supports`);
    const verification = verifyCitation(entry, `${label}[${index}]`);
    if (verification.verification === "local-verified") {
      counts.local += 1;
      sources[verification.path] = verification.sha256;
    } else {
      counts.web += 1;
    }
  });
  return { counts, sources };
}

function concerns(value) {
  if (!Array.isArray(value)) fail("concerns must be an array");
  value.forEach((item, index) => {
    const entry = object(item, `concerns[${index}]`);
    exactFields(
      entry,
      ["id", "description", "requiredChange"],
      `concerns[${index}]`,
    );
    string(entry.id, `concerns[${index}].id`);
    string(entry.description, `concerns[${index}].description`);
    string(entry.requiredChange, `concerns[${index}].requiredChange`);
  });
}

function commandInit(inputFile, slug, maxRoundsInput) {
  if (!SLUG_RE.test(slug)) fail("Slug must be lowercase kebab-case");
  const maxRounds =
    maxRoundsInput === undefined ? 4 : Number.parseInt(maxRoundsInput, 10);
  if (!Number.isInteger(maxRounds) || maxRounds < 1 || maxRounds > 10)
    fail("max-rounds must be an integer between 1 and 10");
  let input;
  try {
    input = fs.readFileSync(path.resolve(inputFile));
  } catch (error) {
    fail(`Could not read input: ${error.message}`);
  }
  const id = randomUUID();
  const directory = runDirectory(id);
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(path.join(directory, "input.md"), input, { mode: 0o600 });
  const state = {
    schemaVersion: 1,
    id,
    slug,
    createdAt: new Date().toISOString(),
    maxRounds,
    status: "intake",
    input: {
      path: "input.md",
      sha256: hashBytes(input),
      bytes: input.length,
    },
    members: MEMBERS,
    sessions: {},
    identity: {
      mode: "unverified",
      verified: false,
      checkedAt: null,
      config: null,
      configSha256: null,
      sessions: "not-recorded",
    },
    budget: { maxCostUsd: null, maxTokens: null },
    telemetry: [],
    brief: null,
    proposals: {},
    proposalChallenge: null,
    rounds: [],
    aborted: null,
    final: null,
  };
  saveState(state);
  console.log(JSON.stringify({ id, runDir: directory, maxRounds }, null, 2));
}

function configPath() {
  return path.join(process.cwd(), ".opencode/opencode.json");
}

function harnessDbPath() {
  return (
    process.env.COUNCIL_HARNESS_DB ??
    path.join(process.env.HOME ?? "", ".local/share/opencode/opencode.db")
  );
}

function verifyHarnessSessions(state, { require = false } = {}) {
  const sessionIds = Object.values(state.sessions ?? {});
  if (sessionIds.length === 0)
    return { status: "not-recorded", checkedAt: null, sessions: [] };
  const dbPath = harnessDbPath();
  if (!fs.existsSync(dbPath)) {
    if (require) fail(`Harness session database not found: ${dbPath}`);
    return {
      status: "unavailable",
      checkedAt: new Date().toISOString(),
      db: dbPath,
      sessions: [],
    };
  }
  let db;
  try {
    db = new DatabaseSync(dbPath, { readOnly: true });
  } catch (error) {
    if (require)
      fail(`Could not open harness session database: ${error.message}`);
    return {
      status: "unavailable",
      checkedAt: new Date().toISOString(),
      db: dbPath,
      error: error.message,
      sessions: [],
    };
  }
  try {
    const placeholders = sessionIds.map(() => "?").join(",");
    const rows = db
      .prepare(
        `select id, agent, model from session_v2 where id in (${placeholders})`,
      )
      .all(...sessionIds);
    const byId = new Map(rows.map((row) => [row.id, row]));
    const checked = [];
    for (const member of MEMBERS) {
      const sessionId = state.sessions[member.id];
      if (!sessionId) {
        if (require) fail(`Harness session missing for ${member.id}`);
        checked.push({ member: member.id, status: "missing" });
        continue;
      }
      const row = byId.get(sessionId);
      if (!row) {
        if (require)
          fail(`Harness session ${sessionId} not found for ${member.id}`);
        checked.push({ member: member.id, status: "missing" });
        continue;
      }
      if (row.agent !== `council-member-${member.id}`)
        fail(
          `Session ${sessionId} belongs to ${row.agent}, not council-member-${member.id}`,
        );
      let model;
      try {
        model = JSON.parse(row.model);
      } catch {
        fail(`Harness model metadata for ${sessionId} is invalid`);
      }
      if (model.providerID !== "opencode-go" || model.id !== member.model)
        fail(
          `Session ${sessionId} model ${model.providerID}/${model.id} does not match ${member.model}`,
        );
      checked.push({
        member: member.id,
        status: "verified",
        agent: row.agent,
        model: model.id,
      });
    }
    if (require && checked.some((entry) => entry.status !== "verified"))
      fail("Harness identity verification is incomplete");
    return {
      status: checked.every((entry) => entry.status === "verified")
        ? "verified"
        : "partial",
      checkedAt: new Date().toISOString(),
      db: path.relative(process.cwd(), dbPath),
      sessions: checked,
    };
  } finally {
    db.close();
  }
}

function assertPermission(agent, agentId, action, resource, effect) {
  const rules = Array.isArray(agent.permissions) ? agent.permissions : [];
  const found = rules.some(
    (rule) =>
      rule.action === action &&
      rule.resource === resource &&
      rule.effect === effect,
  );
  if (!found)
    fail(
      `Council config for ${agentId} must declare ${action} ${resource} -> ${effect}`,
    );
}

function commandPreflight(id) {
  const state = loadState(id);
  if (
    state.status === "consensus" ||
    state.status === "finalized" ||
    state.status === "no-consensus"
  )
    fail(`Preflight is not available in status ${state.status}`);
  if (JSON.stringify(state.members) !== JSON.stringify(MEMBERS))
    fail("Council state roster does not match the fixed roster");
  const file = configPath();
  if (!fs.existsSync(file))
    fail(`OpenCode config not found at ${path.relative(process.cwd(), file)}`);
  const config = object(readJson(file, "OpenCode config"), "OpenCode config");
  const agents = object(config.agents, "OpenCode config agents");
  const expectedAgents = [
    {
      id: "council-coordinator",
      mode: "primary",
      model: "opencode-go/deepseek-v4.1-flash#max",
    },
    {
      id: "council-redactor",
      mode: "subagent",
      model: "opencode-go/gpt-6-luna#xhigh",
    },
    ...MEMBERS.map((member) => ({
      id: `council-member-${member.id}`,
      mode: "subagent",
      model: member.model,
    })),
  ];
  for (const expected of expectedAgents) {
    const agent = object(agents[expected.id], `agent ${expected.id}`);
    if (agent.mode !== expected.mode)
      fail(`Agent ${expected.id} must use mode ${expected.mode}`);
    if (agent.model !== expected.model)
      fail(`Agent ${expected.id} must use model ${expected.model}`);
  }
  const coordinator = agents["council-coordinator"];
  assertPermission(coordinator, "council-coordinator", "edit", "*", "deny");
  assertPermission(
    coordinator,
    "council-coordinator",
    "edit",
    ".council/**",
    "allow",
  );
  assertPermission(coordinator, "council-coordinator", "shell", "*", "deny");
  assertPermission(
    coordinator,
    "council-coordinator",
    "shell",
    "node scripts/council.mjs *",
    "allow",
  );
  assertPermission(coordinator, "council-coordinator", "subagent", "*", "deny");
  assertPermission(
    coordinator,
    "council-coordinator",
    "subagent",
    "council-redactor",
    "allow",
  );
  assertPermission(
    coordinator,
    "council-coordinator",
    "subagent",
    "council-member-*",
    "allow",
  );
  assertPermission(
    coordinator,
    "council-coordinator",
    "browser_*",
    "*",
    "deny",
  );
  assertPermission(coordinator, "council-coordinator", "webfetch", "*", "deny");
  assertPermission(
    coordinator,
    "council-coordinator",
    "websearch",
    "*",
    "deny",
  );
  assertPermission(
    coordinator,
    "council-coordinator",
    "external_directory",
    "*",
    "deny",
  );
  assertPermission(
    coordinator,
    "council-coordinator",
    "opencode_*",
    "*",
    "deny",
  );
  assertPermission(coordinator, "council-coordinator", "read", "*.env", "deny");
  for (const member of MEMBERS) {
    const agent = agents[`council-member-${member.id}`];
    assertPermission(agent, `council-member-${member.id}`, "edit", "*", "deny");
    assertPermission(
      agent,
      `council-member-${member.id}`,
      "shell",
      "*",
      "deny",
    );
    assertPermission(
      agent,
      `council-member-${member.id}`,
      "subagent",
      "*",
      "deny",
    );
    assertPermission(
      agent,
      `council-member-${member.id}`,
      "browser_*",
      "*",
      "deny",
    );
    assertPermission(
      agent,
      `council-member-${member.id}`,
      "external_directory",
      "*",
      "deny",
    );
    assertPermission(
      agent,
      `council-member-${member.id}`,
      "opencode_*",
      "*",
      "deny",
    );
    assertPermission(
      agent,
      `council-member-${member.id}`,
      "read",
      "*.env",
      "deny",
    );
  }
  assertPermission(
    agents["council-redactor"],
    "council-redactor",
    "edit",
    "*",
    "deny",
  );
  assertPermission(
    agents["council-redactor"],
    "council-redactor",
    "shell",
    "*",
    "deny",
  );
  assertPermission(
    agents["council-redactor"],
    "council-redactor",
    "external_directory",
    "*",
    "deny",
  );
  assertPermission(
    agents["council-redactor"],
    "council-redactor",
    "opencode_*",
    "*",
    "deny",
  );
  assertPermission(
    agents["council-redactor"],
    "council-redactor",
    "read",
    "*.env",
    "deny",
  );
  assertPermission(
    agents["council-redactor"],
    "council-redactor",
    "subagent",
    "*",
    "deny",
  );
  assertPermission(
    agents["council-redactor"],
    "council-redactor",
    "browser_*",
    "*",
    "deny",
  );
  assertPermission(
    agents["council-redactor"],
    "council-redactor",
    "webfetch",
    "*",
    "deny",
  );
  assertPermission(
    agents["council-redactor"],
    "council-redactor",
    "websearch",
    "*",
    "deny",
  );
  const command = object(config.commands?.council, "OpenCode council command");
  if (command.agent !== "council-coordinator")
    fail("OpenCode council command must target council-coordinator");
  if (command.model !== coordinator.model)
    fail("OpenCode council command must use the coordinator model");
  const sessionIds = Object.values(state.sessions);
  if (sessionIds.length > 0) {
    for (const sessionId of sessionIds)
      if (!SESSION_RE.test(sessionId))
        fail(`Session ${sessionId} must match ${SESSION_RE}`);
    if (new Set(sessionIds).size !== sessionIds.length)
      fail("Preflight requires six unique member sessions");
    if (sessionIds.length !== MEMBERS.length)
      fail("Preflight requires all six member sessions or none");
  }
  const harness = verifyHarnessSessions(state);
  state.identity = {
    mode: "configured",
    verified: false,
    checkedAt: new Date().toISOString(),
    config: path.relative(process.cwd(), file),
    configSha256: hashFile(file),
    helperSha256: hashFile(fileURLToPath(import.meta.url)),
    sessions: sessionIds.length > 0 ? "recorded" : "not-recorded",
    harness,
  };
  saveState(state);
  console.log(
    JSON.stringify(
      {
        status: state.status,
        identity: state.identity,
        members: MEMBERS.length,
        sessions: sessionIds.length,
      },
      null,
      2,
    ),
  );
}

function commandBudget(id, file) {
  const state = loadState(id);
  if (
    !new Set(["intake", "briefed", "proposing", "proposed"]).has(state.status)
  )
    fail(
      `Budget requires a pre-voting status, current status is ${state.status}`,
    );
  const budget = object(readJson(path.resolve(file), "budget"), "budget");
  exactFields(budget, ["maxCostUsd", "maxTokens"], "budget");
  for (const key of ["maxCostUsd", "maxTokens"]) {
    const value = budget[key];
    if (value === null) continue;
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0)
      fail(`budget.${key} must be a non-negative number or null`);
  }
  if (budget.maxCostUsd === null && budget.maxTokens === null)
    fail("Budget must set maxCostUsd or maxTokens");
  state.budget = {
    maxCostUsd: budget.maxCostUsd,
    maxTokens: budget.maxTokens,
  };
  saveState(state);
  console.log(JSON.stringify({ budget: state.budget }, null, 2));
}

function telemetryTotals(state) {
  const totals = {
    calls: state.telemetry.length,
    inputTokens: 0,
    outputTokens: 0,
    totalTokens: 0,
    costUsd: 0,
    costSources: new Set(),
  };
  for (const entry of state.telemetry) {
    totals.inputTokens += entry.inputTokens;
    totals.outputTokens += entry.outputTokens;
    totals.totalTokens += entry.inputTokens + entry.outputTokens;
    totals.costUsd += entry.costUsd;
    totals.costSources.add(entry.costSource);
  }
  const budget = state.budget;
  const costExceeded =
    budget.maxCostUsd !== null && totals.costUsd > budget.maxCostUsd;
  const tokensExceeded =
    budget.maxTokens !== null && totals.totalTokens > budget.maxTokens;
  return {
    ...totals,
    costSources: [...totals.costSources],
    budget,
    exceeded: { cost: costExceeded, tokens: tokensExceeded },
  };
}

function commandTelemetry(id, file) {
  const state = loadState(id);
  if (state.status === "finalized")
    fail("Telemetry cannot be recorded after finalization");
  const entry = object(readJson(path.resolve(file), "telemetry"), "telemetry");
  exactFields(
    entry,
    [
      "phase",
      "member",
      "startedAt",
      "finishedAt",
      "latencyMs",
      "inputTokens",
      "outputTokens",
      "costUsd",
      "costSource",
    ],
    "telemetry",
  );
  if (!TELEMETRY_PHASES.has(entry.phase)) fail("telemetry.phase is invalid");
  string(entry.member, "telemetry.member");
  if (
    ![
      "coordinator",
      "redactor",
      ...MEMBERS.map((member) => member.id),
    ].includes(entry.member)
  )
    fail("telemetry.member must be coordinator, redactor or a council member");
  const startedAt = Date.parse(entry.startedAt);
  const finishedAt = Date.parse(entry.finishedAt);
  if (!Number.isFinite(startedAt) || !Number.isFinite(finishedAt))
    fail("telemetry.startedAt and finishedAt must be ISO timestamps");
  if (finishedAt < startedAt)
    fail("telemetry.finishedAt must not precede startedAt");
  if (
    !Number.isInteger(entry.latencyMs) ||
    entry.latencyMs < 0 ||
    !Number.isInteger(entry.inputTokens) ||
    entry.inputTokens < 0 ||
    !Number.isInteger(entry.outputTokens) ||
    entry.outputTokens < 0
  )
    fail("telemetry latency and token counts must be non-negative integers");
  if (
    typeof entry.costUsd !== "number" ||
    !Number.isFinite(entry.costUsd) ||
    entry.costUsd < 0
  )
    fail("telemetry.costUsd must be a non-negative number");
  if (!COST_SOURCES.has(entry.costSource))
    fail("telemetry.costSource must be provider, estimated or unknown");
  state.telemetry.push({
    ...entry,
    recordedAt: new Date().toISOString(),
  });
  const totals = telemetryTotals(state);
  saveState(state);
  console.log(
    JSON.stringify(
      {
        recorded: entry,
        totals,
      },
      null,
      2,
    ),
  );
}

function writeNoConsensusRecord(id, state, reason, previousStatus) {
  const at = new Date().toISOString();
  const lines = [
    "# Council no-consensus record",
    "",
    `- Run: \`${state.id}\``,
    `- Slug: \`${state.slug}\``,
    `- Previous status: \`${previousStatus}\``,
    `- Reason: ${reason}`,
    `- Aborted at: ${at}`,
    "",
    "This record documents an unfinished or non-unanimous deliberation. It is not a decision.",
    "",
    "## Rounds",
    "",
  ];
  if (state.rounds.length === 0) {
    lines.push("No candidate rounds were recorded.", "");
  } else {
    lines.push(
      "| Round | Candidate hash | Status | Votes |",
      "| --- | --- | --- | --- |",
    );
    for (const round of state.rounds) {
      lines.push(
        `| ${round.round} | \`${round.candidateHash}\` | ${round.status} | ${
          Object.entries(round.votes)
            .map(([member, vote]) => `${member}=${vote.verdict}`)
            .join(", ") || "none"
        } |`,
      );
    }
    lines.push("");
  }
  lines.push(
    `Proposals recorded: ${Object.keys(state.proposals).length}/${PROPOSERS.length}.`,
    "",
    "## Opponent challenges",
    "",
  );
  if (
    !state.proposalChallenge &&
    state.rounds.every((round) => !round.challenge)
  ) {
    lines.push("No opponent challenges were recorded.", "");
  } else {
    if (state.proposalChallenge) {
      lines.push(`- Proposal challenge: \`${state.proposalChallenge.sha256}\``);
    }
    for (const round of state.rounds) {
      if (round.challenge)
        lines.push(
          `- Round ${round.round} challenge: \`${round.challenge.sha256}\``,
        );
    }
    lines.push("");
  }
  const relative = "no-consensus.md";
  const text = `${lines.join("\n")}\n`;
  writeTextAtomic(path.join(runDirectory(id), relative), text);
  state.aborted = {
    at,
    reason,
    previousStatus,
    report: {
      path: relative,
      sha256: hashBytes(Buffer.from(text)),
    },
  };
}

function commandAbort(id, reasonInput) {
  const state = loadState(id);
  const allowed = new Set([
    "intake",
    "briefed",
    "proposing",
    "challenging",
    "proposed",
    "voting",
    "revising",
  ]);
  const canCloseExistingNoConsensus =
    state.status === "no-consensus" && !state.aborted?.report;
  if (!allowed.has(state.status) && !canCloseExistingNoConsensus)
    fail(`Abort is not available in status ${state.status}`);
  const reason = (reasonInput ?? "operator abort").trim();
  if (!reason) fail("Abort reason must be non-empty");
  const previousStatus = state.status;
  const latest = state.rounds.at(-1);
  if (latest && latest.status !== "approved") latest.status = "no-consensus";
  state.status = "no-consensus";
  writeNoConsensusRecord(id, state, reason, previousStatus);
  saveState(state);
  console.log(
    JSON.stringify(
      {
        id,
        status: state.status,
        previousStatus,
        report: path.join(runDirectory(id), "no-consensus.md"),
      },
      null,
      2,
    ),
  );
}

function commandBrief(id, file) {
  const state = loadState(id);
  if (state.status !== "intake")
    fail(`Brief requires intake status, current status is ${state.status}`);
  if (!state.identity?.checkedAt) fail("Brief requires a recorded preflight");
  const brief = object(readJson(path.resolve(file), "brief"), "brief");
  exactFields(
    brief,
    [
      "normalizedRequest",
      "objective",
      "audience",
      "deliverable",
      "scope",
      "nonGoals",
      "constraints",
      "successCriteria",
      "assumptions",
      "researchQuestions",
      "evidencePaths",
      "outputFormat",
      "blockingQuestions",
    ],
    "brief",
  );
  string(brief.normalizedRequest, "brief.normalizedRequest");
  string(brief.objective, "brief.objective");
  string(brief.audience, "brief.audience");
  if (!DELIVERABLES.has(brief.deliverable))
    fail("brief.deliverable must be report or plan");
  stringArray(brief.scope, "brief.scope", { nonEmpty: true });
  stringArray(brief.nonGoals, "brief.nonGoals");
  stringArray(brief.constraints, "brief.constraints");
  stringArray(brief.successCriteria, "brief.successCriteria", {
    nonEmpty: true,
  });
  stringArray(brief.assumptions, "brief.assumptions");
  stringArray(brief.researchQuestions, "brief.researchQuestions");
  stringArray(brief.evidencePaths, "brief.evidencePaths");
  string(brief.outputFormat, "brief.outputFormat");
  if (
    !Array.isArray(brief.blockingQuestions) ||
    brief.blockingQuestions.length !== 0
  )
    fail(
      "brief.blockingQuestions must be empty before the council can proceed",
    );
  writeJson(path.join(runDirectory(id), "brief.json"), brief);
  state.brief = {
    path: "brief.json",
    sha256: hash(brief),
    deliverable: brief.deliverable,
  };
  state.status = "briefed";
  saveState(state);
  console.log(JSON.stringify({ briefHash: state.brief.sha256 }, null, 2));
}

function commandProposal(id, memberId, file) {
  const state = loadState(id);
  if (!new Set(["briefed", "proposing"]).has(state.status))
    fail(
      `Proposals require briefed/proposing status, current status is ${state.status}`,
    );
  const member = MEMBER_BY_ID.get(memberId);
  if (!member) fail(`Unknown council member ${memberId}`);
  if (member.role !== "proposer")
    fail(`Member ${memberId} is the opponent; record a challenge instead`);
  if (state.proposals[memberId])
    fail(`Proposal for ${memberId} already recorded`);
  const proposal = object(readJson(path.resolve(file), "proposal"), "proposal");
  exactFields(
    proposal,
    [
      "memberId",
      "model",
      "sessionId",
      "briefHash",
      "answer",
      "plan",
      "rationale",
      "evidence",
      "assumptions",
      "risks",
      "openQuestions",
      "confidence",
    ],
    "proposal",
  );
  if (proposal.memberId !== memberId) fail("Proposal memberId does not match");
  if (proposal.model !== member.model)
    fail("Proposal model does not match the roster");
  string(proposal.sessionId, "proposal.sessionId");
  if (proposal.briefHash !== state.brief.sha256)
    fail("Proposal briefHash does not match the recorded brief");
  string(proposal.answer, "proposal.answer");
  string(proposal.rationale, "proposal.rationale");
  if (proposal.plan !== undefined) string(proposal.plan, "proposal.plan");
  if (state.brief.deliverable === "plan" && proposal.plan === undefined)
    fail("Proposal plan is required for a plan deliverable");
  const evidenceResult = evidence(proposal.evidence, "proposal.evidence");
  stringArray(proposal.assumptions, "proposal.assumptions");
  stringArray(proposal.risks, "proposal.risks");
  stringArray(proposal.openQuestions, "proposal.openQuestions");
  if (!CONFIDENCE.has(proposal.confidence))
    fail("proposal.confidence must be high, medium or low");
  claimSession(state, memberId, proposal.sessionId);
  const relative = `proposals/${memberId}.json`;
  writeJsonOnce(
    path.join(runDirectory(id), relative),
    proposal,
    `proposal ${memberId}`,
  );
  state.proposals[memberId] = {
    path: relative,
    sha256: hash(proposal),
    evidence: evidenceResult.counts,
    sources: evidenceResult.sources,
  };
  const proposalCount = Object.keys(state.proposals).length;
  state.status =
    proposalCount === PROPOSERS.length ? "challenging" : "proposing";
  saveState(state);
  console.log(
    JSON.stringify(
      {
        proposals: proposalCount,
        total: PROPOSERS.length,
        status: state.status,
      },
      null,
      2,
    ),
  );
}

function objections(value, label) {
  if (!Array.isArray(value)) fail(`${label} must be an array`);
  const ids = new Set();
  value.forEach((item, index) => {
    const entry = object(item, `${label}[${index}]`);
    exactFields(
      entry,
      [
        "id",
        "target",
        "severity",
        "description",
        "evidence",
        "requiredChange",
        "status",
        "resolution",
      ],
      `${label}[${index}]`,
    );
    string(entry.id, `${label}[${index}].id`);
    string(entry.target, `${label}[${index}].target`);
    string(entry.description, `${label}[${index}].description`);
    string(entry.requiredChange, `${label}[${index}].requiredChange`);
    if (!CHALLENGE_SEVERITIES.has(entry.severity))
      fail(`${label}[${index}].severity is invalid`);
    if (!CHALLENGE_STATUSES.has(entry.status))
      fail(`${label}[${index}].status is invalid`);
    if (entry.resolution !== undefined)
      string(entry.resolution, `${label}[${index}].resolution`);
    if (
      entry.status !== "open" &&
      (entry.resolution === undefined || !entry.resolution.trim())
    )
      fail(`${label}[${index}].resolution is required when not open`);
    if (ids.has(entry.id)) fail(`${label} has duplicate id ${entry.id}`);
    ids.add(entry.id);
    evidence(entry.evidence, `${label}[${index}].evidence`);
  });
  return value.length;
}

function openBlocking(challenge) {
  return challenge.objections.filter(
    (objection) =>
      objection.severity === "blocking" && objection.status === "open",
  );
}

function objectionResponses(value, label, challenge) {
  const expected = new Set(
    challenge.objections.map((objection) => objection.id),
  );
  if (value === undefined) {
    if (expected.size === 0) return [];
    fail(`${label} is required for ${expected.size} objections`);
  }
  if (!Array.isArray(value)) fail(`${label} must be an array`);
  const seen = new Set();
  const responses = value.map((item, index) => {
    const entry = object(item, `${label}[${index}]`);
    exactFields(entry, ["id", "response", "status"], `${label}[${index}]`);
    string(entry.id, `${label}[${index}].id`);
    string(entry.response, `${label}[${index}].response`);
    if (!RESPONSE_STATUSES.has(entry.status))
      fail(`${label}[${index}].status must be resolved or rejected`);
    if (!expected.has(entry.id))
      fail(`${label}[${index}] does not match a previous objection`);
    if (seen.has(entry.id)) fail(`${label} has duplicate id ${entry.id}`);
    seen.add(entry.id);
    return entry;
  });
  if (seen.size !== expected.size)
    fail(`${label} must respond to every previous objection`);
  return responses;
}

function commandChallenge(id, roundInput, file) {
  const state = loadState(id);
  const round = Number.parseInt(roundInput, 10);
  if (!Number.isInteger(round) || round < 0 || round > state.maxRounds)
    fail(`Challenge round must be between 0 and ${state.maxRounds}`);
  if (state.status !== "challenging")
    fail(
      `Challenge requires challenging status, current status is ${state.status}`,
    );
  const challenge = object(
    readJson(path.resolve(file), "challenge"),
    "challenge",
  );
  exactFields(
    challenge,
    [
      "memberId",
      "model",
      "sessionId",
      "briefHash",
      "round",
      "candidateHash",
      "summary",
      "objections",
      "confidence",
    ],
    "challenge",
  );
  if (challenge.memberId !== OPPONENT.id)
    fail(`Challenge memberId must be the opponent ${OPPONENT.id}`);
  if (challenge.model !== OPPONENT.model)
    fail("Challenge model does not match the opponent roster");
  string(challenge.sessionId, "challenge.sessionId");
  if (challenge.briefHash !== state.brief.sha256)
    fail("Challenge briefHash does not match the recorded brief");
  if (challenge.round !== round)
    fail("Challenge round does not match its argument");
  if (!CONFIDENCE.has(challenge.confidence))
    fail("challenge.confidence must be high, medium or low");
  string(challenge.summary, "challenge.summary");
  objections(challenge.objections, "challenge.objections");
  let relative;
  let current = null;
  if (round === 0) {
    if (state.proposalChallenge)
      fail("The proposal challenge is already recorded");
    if (Object.keys(state.proposals).length !== PROPOSERS.length)
      fail("The proposal challenge requires all five proposers");
    if (challenge.candidateHash !== null)
      fail("The proposal challenge candidateHash must be null");
    relative = "challenge-0.json";
  } else {
    current = state.rounds.at(-1);
    if (!current || current.round !== round)
      fail(`Round ${round} is not the current candidate`);
    if (current.challenge)
      fail(`Challenge for round ${round} already recorded`);
    if (challenge.candidateHash !== current.candidateHash)
      fail("Challenge candidateHash does not match the current candidate");
    let priorChallenge = null;
    if (round === 1 && state.proposalChallenge) {
      priorChallenge = loadArtifact(
        id,
        state.proposalChallenge.path,
        "proposal challenge",
      );
    } else if (round > 1) {
      const previous = state.rounds.find((entry) => entry.round === round - 1);
      if (previous?.challenge)
        priorChallenge = loadArtifact(
          id,
          previous.challenge.path,
          "previous challenge",
        );
    }
    for (const prior of priorChallenge?.objections ?? []) {
      if (!challenge.objections.some((objection) => objection.id === prior.id))
        fail(`Challenge must carry forward prior objection ${prior.id}`);
    }
    relative = `rounds/${round}/challenge.json`;
  }
  claimSession(state, OPPONENT.id, challenge.sessionId);
  const challengeHash = hash(challenge);
  writeJsonOnce(
    path.join(runDirectory(id), relative),
    challenge,
    `challenge round ${round}`,
  );
  if (round === 0) {
    state.proposalChallenge = {
      path: relative,
      sha256: challengeHash,
    };
    state.status = "proposed";
  } else {
    current.challenge = {
      path: relative,
      sha256: challengeHash,
    };
    current.status = "voting";
    state.status = "voting";
  }
  saveState(state);
  console.log(
    JSON.stringify(
      {
        round,
        challengeHash,
        objections: challenge.objections.length,
        status: state.status,
      },
      null,
      2,
    ),
  );
}

function commandCandidate(id, roundInput, file) {
  const state = loadState(id);
  const round = Number.parseInt(roundInput, 10);
  if (!Number.isInteger(round) || round < 1 || round > state.maxRounds)
    fail(`Round must be between 1 and ${state.maxRounds}`);
  let previousChallenge;
  if (round === 1) {
    if (state.status !== "proposed")
      fail(
        "Round 1 candidate requires five proposals and the opponent challenge",
      );
    if (!state.proposalChallenge)
      fail("Round 1 candidate requires the opponent challenge");
    previousChallenge = loadArtifact(
      id,
      state.proposalChallenge.path,
      "proposal challenge",
    );
  } else {
    if (state.status !== "revising")
      fail("A later candidate requires revising status");
    const previous = state.rounds.at(-1);
    if (!previous || previous.round !== round - 1)
      fail("Candidate rounds must be sequential");
    if (Object.keys(previous.votes).length !== MEMBERS.length)
      fail("The previous round must have all six votes");
    if (previous.status === "approved")
      fail("The previous round already has unanimous approval");
    if (!previous.challenge)
      fail("The previous round requires the opponent challenge");
    previousChallenge = loadArtifact(
      id,
      previous.challenge.path,
      "round challenge",
    );
  }
  const candidate = object(
    readJson(path.resolve(file), "candidate"),
    "candidate",
  );
  exactFields(
    candidate,
    [
      "briefHash",
      "answer",
      "summary",
      "plan",
      "rationale",
      "objectionResponses",
    ],
    "candidate",
  );
  if (candidate.briefHash !== state.brief.sha256)
    fail("Candidate briefHash does not match the recorded brief");
  string(candidate.answer, "candidate.answer");
  string(candidate.summary, "candidate.summary");
  if (candidate.rationale !== undefined)
    string(candidate.rationale, "candidate.rationale");
  if (candidate.plan !== undefined) string(candidate.plan, "candidate.plan");
  if (state.brief.deliverable === "plan" && candidate.plan === undefined)
    fail("Candidate plan is required for a plan deliverable");
  const responses = objectionResponses(
    candidate.objectionResponses,
    "candidate.objectionResponses",
    previousChallenge,
  );
  const candidateHash = hash({
    briefHash: candidate.briefHash,
    answer: candidate.answer,
    plan: candidate.plan ?? null,
  });
  const record = {
    round,
    candidateHash,
    briefHash: candidate.briefHash,
    answer: candidate.answer,
    summary: candidate.summary,
    plan: candidate.plan ?? null,
    rationale: candidate.rationale ?? null,
    objectionResponses: responses,
    createdAt: new Date().toISOString(),
  };
  const relative = `candidate-${round}.json`;
  const candidateFile = path.join(runDirectory(id), relative);
  if (fs.existsSync(candidateFile)) {
    const existing = readJson(candidateFile, `candidate round ${round}`);
    if (existing.candidateHash !== candidateHash)
      fail(`Candidate round ${round} already exists with a different hash`);
  } else {
    writeJson(candidateFile, record);
  }
  writeCandidatePreview(id, round, record);
  state.rounds.push({
    round,
    candidateHash,
    path: relative,
    votes: {},
    status: "challenging",
    challenge: null,
  });
  state.status = "challenging";
  saveState(state);
  console.log(
    JSON.stringify(
      {
        round,
        candidateHash,
        status: state.status,
        objectionsToAnswer: previousChallenge.objections.length,
      },
      null,
      2,
    ),
  );
}

function commandVote(id, roundInput, memberId, file) {
  const state = loadState(id);
  if (state.status !== "voting")
    fail(`Voting requires voting status, current status is ${state.status}`);
  const round = Number.parseInt(roundInput, 10);
  const current = state.rounds.find((entry) => entry.round === round);
  if (!current) fail(`Round ${round} does not exist`);
  if (current.round !== state.rounds.at(-1).round)
    fail("Only the current round can receive votes");
  const member = MEMBER_BY_ID.get(memberId);
  if (!member) fail(`Unknown council member ${memberId}`);
  if (current.votes[memberId]) fail(`Vote for ${memberId} already recorded`);
  const vote = object(readJson(path.resolve(file), "vote"), "vote");
  exactFields(
    vote,
    [
      "memberId",
      "model",
      "sessionId",
      "candidateHash",
      "challengeHash",
      "verdict",
      "rationale",
      "evidence",
      "concerns",
      "confidence",
    ],
    "vote",
  );
  if (vote.memberId !== memberId) fail("Vote memberId does not match");
  if (vote.model !== member.model) fail("Vote model does not match the roster");
  string(vote.sessionId, "vote.sessionId");
  if (vote.candidateHash !== current.candidateHash)
    fail("Vote candidateHash does not match the current candidate");
  let challenge = null;
  if (member.role === "opponent") {
    if (!current.challenge)
      fail("The opponent vote requires a recorded challenge");
    challenge = loadArtifact(
      id,
      current.challenge.path,
      `challenge round ${round}`,
    );
    if (hash(challenge) !== current.challenge.sha256)
      fail("Recorded challenge hash does not match its artifact");
    if (vote.challengeHash !== current.challenge.sha256)
      fail("Opponent vote challengeHash does not match the challenge");
    if (vote.verdict === "approve" && openBlocking(challenge).length > 0)
      fail("The opponent cannot approve with open blocking objections");
  } else if (vote.challengeHash !== undefined) {
    fail("Only the opponent may bind a challengeHash in a vote");
  }
  if (!VERDICTS.has(vote.verdict))
    fail("vote.verdict must be approve, revise or blocked");
  string(vote.rationale, "vote.rationale");
  if (!CONFIDENCE.has(vote.confidence))
    fail("vote.confidence must be high, medium or low");
  const evidenceResult = evidence(vote.evidence, "vote.evidence", {
    allowEmpty: vote.verdict === "blocked",
  });
  concerns(vote.concerns);
  if (vote.verdict === "approve" && vote.concerns.length)
    fail("An approving vote cannot contain concerns");
  if (vote.verdict === "revise" && vote.concerns.length === 0)
    fail("A revise vote needs at least one concern");
  claimSession(state, memberId, vote.sessionId);
  const relative = `rounds/${round}/votes/${memberId}.json`;
  writeJsonOnce(
    path.join(runDirectory(id), relative),
    vote,
    `vote ${round}/${memberId}`,
  );
  current.votes[memberId] = {
    path: relative,
    sha256: hash(vote),
    verdict: vote.verdict,
    evidence: evidenceResult.counts,
    sources: evidenceResult.sources,
  };
  const votes = Object.values(current.votes);
  if (votes.length === MEMBERS.length) {
    let approved = votes.every((entry) => entry.verdict === "approve");
    if (approved) {
      if (!current.challenge) approved = false;
      else {
        const finalChallenge = loadArtifact(
          id,
          current.challenge.path,
          `challenge round ${round}`,
        );
        approved = openBlocking(finalChallenge).length === 0;
      }
    }
    current.status = approved
      ? "approved"
      : round >= state.maxRounds
        ? "no-consensus"
        : "revising";
    state.status = approved
      ? "consensus"
      : round >= state.maxRounds
        ? "no-consensus"
        : "revising";
    if (state.status === "no-consensus")
      writeNoConsensusRecord(
        id,
        state,
        "round budget exhausted without unanimity",
        "voting",
      );
  }
  saveState(state);
  const counts = { approve: 0, revise: 0, blocked: 0 };
  for (const entry of Object.values(current.votes)) counts[entry.verdict] += 1;
  console.log(
    JSON.stringify(
      {
        round,
        votes: Object.keys(current.votes).length,
        total: MEMBERS.length,
        ...counts,
        status: state.status,
        consensus: state.status === "consensus",
      },
      null,
      2,
    ),
  );
}

function commandStatus(id) {
  const state = loadState(id);
  console.log(
    JSON.stringify(
      {
        id: state.id,
        slug: state.slug,
        status: state.status,
        maxRounds: state.maxRounds,
        briefHash: state.brief?.sha256 ?? null,
        identity: state.identity,
        budget: state.budget,
        telemetry: telemetryTotals(state),
        aborted: state.aborted,
        proposals: Object.keys(state.proposals),
        proposalChallenge: state.proposalChallenge,
        rounds: state.rounds.map((round) => ({
          round: round.round,
          candidateHash: round.candidateHash,
          status: round.status,
          challenge: round.challenge,
          votes: Object.fromEntries(
            Object.entries(round.votes).map(([member, vote]) => [
              member,
              vote.verdict,
            ]),
          ),
        })),
        final: state.final,
      },
      null,
      2,
    ),
  );
}

function verifyRecordedSources(record, label) {
  for (const [relative, digest] of Object.entries(record.sources ?? {})) {
    if (relative === ".council" || relative.startsWith(".council/")) continue;
    const file = path.resolve(process.cwd(), relative);
    if (!fs.existsSync(file))
      fail(`${label} cited source is missing: ${relative}`);
    if (hashFile(file) !== digest)
      fail(`${label} cited source changed: ${relative}`);
  }
}

function verifyRecordedArtifacts(id, state) {
  if (!state.brief) fail("Council state has no recorded brief");
  const inputFile = path.resolve(runDirectory(id), state.input.path);
  const inputInside = path.relative(runDirectory(id), inputFile);
  if (inputInside.startsWith("..") || path.isAbsolute(inputInside))
    fail("Recorded input path escapes the council run");
  const input = fs.readFileSync(inputFile);
  if (input.length !== state.input.bytes)
    fail("Recorded input length does not match its artifact");
  if (hashBytes(input) !== state.input.sha256)
    fail("Recorded input hash does not match its artifact");
  const brief = loadArtifact(id, state.brief.path, "brief");
  if (hash(brief) !== state.brief.sha256)
    fail("Recorded brief hash does not match its artifact");
  const proposals = {};
  for (const [memberId, record] of Object.entries(state.proposals)) {
    const artifact = loadArtifact(id, record.path, `proposal ${memberId}`);
    const digest = hash(artifact);
    if (digest !== record.sha256)
      fail(`Recorded proposal hash does not match ${memberId}`);
    verifyRecordedSources(record, `Proposal ${memberId}`);
    proposals[memberId] = {
      path: record.path,
      sha256: digest,
      evidence: record.evidence ?? null,
      sources: record.sources ?? {},
    };
  }
  let proposalChallenge = null;
  if (state.proposalChallenge) {
    const artifact = loadArtifact(
      id,
      state.proposalChallenge.path,
      "proposal challenge",
    );
    const digest = hash(artifact);
    if (digest !== state.proposalChallenge.sha256)
      fail("Recorded proposal challenge hash does not match its artifact");
    proposalChallenge = {
      path: state.proposalChallenge.path,
      sha256: digest,
      objections: artifact.objections.length,
      openBlocking: openBlocking(artifact).length,
    };
  }
  const rounds = [];
  for (const round of state.rounds) {
    const candidate = loadArtifact(
      id,
      round.path,
      `candidate round ${round.round}`,
    );
    const candidateDigest = hash({
      briefHash: candidate.briefHash,
      answer: candidate.answer,
      plan: candidate.plan ?? null,
    });
    if (candidateDigest !== round.candidateHash)
      fail(`Recorded candidate hash does not match round ${round.round}`);
    if (candidate.briefHash !== state.brief.sha256)
      fail(`Candidate brief hash does not match round ${round.round}`);
    let challenge = null;
    if (round.challenge) {
      const artifact = loadArtifact(
        id,
        round.challenge.path,
        `challenge round ${round.round}`,
      );
      const digest = hash(artifact);
      if (digest !== round.challenge.sha256)
        fail(`Recorded challenge hash does not match round ${round.round}`);
      if (artifact.candidateHash !== round.candidateHash)
        fail(`Challenge candidate hash does not match round ${round.round}`);
      challenge = {
        path: round.challenge.path,
        sha256: digest,
        objections: artifact.objections.length,
        openBlocking: openBlocking(artifact).length,
      };
    }
    const votes = {};
    for (const [memberId, record] of Object.entries(round.votes)) {
      const vote = loadArtifact(
        id,
        record.path,
        `vote ${round.round}/${memberId}`,
      );
      const digest = hash(vote);
      if (digest !== record.sha256)
        fail(`Recorded vote hash does not match ${round.round}/${memberId}`);
      verifyRecordedSources(record, `Vote ${round.round}/${memberId}`);
      if (vote.candidateHash !== round.candidateHash)
        fail(`Vote ${round.round}/${memberId} does not match its candidate`);
      if (memberId === OPPONENT.id) {
        if (!challenge || vote.challengeHash !== challenge.sha256)
          fail(
            `Opponent vote does not bind the round ${round.round} challenge`,
          );
      } else if (vote.challengeHash !== undefined) {
        fail(`Proposer ${memberId} must not bind a challengeHash`);
      }
      votes[memberId] = {
        path: record.path,
        sha256: digest,
        verdict: record.verdict,
        evidence: record.evidence ?? null,
        sources: record.sources ?? {},
      };
    }
    rounds.push({
      round: round.round,
      candidateHash: round.candidateHash,
      path: round.path,
      sha256: hash(candidate),
      challenge,
      votes,
    });
  }
  return {
    brief: { path: state.brief.path, sha256: state.brief.sha256 },
    proposals,
    proposalChallenge,
    rounds,
  };
}

function verifyReportContract(state, latest, report, candidate) {
  if (!report.includes(candidate.answer.trim()))
    fail("Report must contain the approved answer verbatim");
  if (!report.includes(latest.candidateHash))
    fail("Report must contain the candidate hash");
  if (!report.includes(state.brief.sha256))
    fail("Report must contain the brief hash");
  if (
    !new RegExp(`(?:round|ronda)\\s*:?\\s*${latest.round}\\b`, "i").test(report)
  )
    fail("Report must contain the approved round");
  if (!/(?:opponent|opositor)/i.test(report))
    fail("Report must identify the opponent challenge");
  for (const member of MEMBERS) {
    const sessionId = state.sessions[member.id];
    if (!sessionId) fail(`Report is missing the session for ${member.id}`);
    if (!report.includes(member.label))
      fail(`Report is missing the member label for ${member.id}`);
    if (!report.includes(member.model))
      fail(`Report is missing the model for ${member.id}`);
    if (!report.includes(sessionId))
      fail(`Report is missing the session for ${member.id}`);
  }
  if (candidate.plan && !report.includes("plan.md"))
    fail("Report must include the plan path");
}

function buildManifest(state, latest, verified, report, plan, totals) {
  const candidate = loadArtifact(state.id, latest.path, "candidate");
  const manifest = {
    schemaVersion: 1,
    run: {
      id: state.id,
      slug: state.slug,
      createdAt: state.createdAt,
      finalizedAt: new Date().toISOString(),
      status: "finalized",
      identity: state.identity,
      budget: state.budget,
      telemetry: totals,
    },
    input: state.input,
    brief: verified.brief,
    proposals: verified.proposals,
    proposalChallenge: verified.proposalChallenge,
    rounds: verified.rounds,
    candidate: {
      round: latest.round,
      candidateHash: latest.candidateHash,
      path: latest.path,
      sha256: hash(candidate),
    },
    report: {
      path: "report.md",
      sha256: hashBytes(Buffer.from(report)),
    },
    plan: plan
      ? { path: "plan.md", sha256: hashBytes(Buffer.from(plan)) }
      : null,
    config: state.identity.config
      ? { path: state.identity.config, sha256: state.identity.configSha256 }
      : null,
    helper: {
      path: "scripts/council.mjs",
      sha256: hashFile(fileURLToPath(import.meta.url)),
    },
  };
  return manifest;
}

function commandFinalize(id, reportFile, planFile) {
  const state = loadState(id);
  if (state.status !== "consensus")
    fail(
      `Finalize requires consensus status, current status is ${state.status}`,
    );
  if (!state.identity?.checkedAt)
    fail("Finalize requires a recorded preflight");
  if (state.identity.config) {
    const config = path.resolve(process.cwd(), state.identity.config);
    if (
      !fs.existsSync(config) ||
      hashFile(config) !== state.identity.configSha256
    )
      fail("Council config changed since preflight");
  }
  if (!state.identity.helperSha256)
    fail("Finalize requires the preflight helper hash");
  if (hashFile(fileURLToPath(import.meta.url)) !== state.identity.helperSha256)
    fail("Council helper changed since preflight");
  state.identity.harness = verifyHarnessSessions(state, {
    require: process.env.COUNCIL_REQUIRE_HARNESS === "1",
  });
  const latest = state.rounds.at(-1);
  if (!latest || latest.status !== "approved")
    fail("Finalize requires an approved current round");
  if (!state.proposalChallenge)
    fail("Finalize requires the proposal challenge");
  if (!latest.challenge)
    fail("Finalize requires the opponent challenge for the approved round");
  const finalChallenge = loadArtifact(
    id,
    latest.challenge.path,
    "final challenge",
  );
  if (openBlocking(finalChallenge).length > 0)
    fail("Unresolved blocking objections prevent finalization");
  const sessionIds = Object.values(state.sessions);
  if (sessionIds.length !== MEMBERS.length)
    fail("Finalize requires six recorded member sessions");
  if (new Set(sessionIds).size !== sessionIds.length)
    fail("Finalize requires unique member sessions");
  for (const sessionId of sessionIds)
    if (!SESSION_RE.test(sessionId))
      fail(`Finalize requires sessions matching ${SESSION_RE}`);
  if (Object.keys(state.proposals).length !== PROPOSERS.length)
    fail("Finalize requires five recorded proposals");
  if (Object.keys(latest.votes).length !== MEMBERS.length)
    fail("Finalize requires six votes in the approved round");
  const verified = verifyRecordedArtifacts(id, state);
  const candidate = loadArtifact(id, latest.path, "candidate");
  let report;
  try {
    report = fs.readFileSync(path.resolve(reportFile), "utf8");
  } catch (error) {
    fail(`Could not read report: ${error.message}`);
  }
  verifyReportContract(state, latest, report, candidate);
  let plan = null;
  if (candidate.plan) {
    if (!planFile) fail("Plan file is required for the approved plan");
    try {
      plan = fs.readFileSync(path.resolve(planFile), "utf8");
    } catch (error) {
      fail(`Could not read plan: ${error.message}`);
    }
    if (!plan.includes(candidate.plan.trim()))
      fail("Plan file must contain the approved plan verbatim");
  } else if (planFile) {
    fail("A plan file was supplied but the approved candidate has no plan");
  }
  const totals = telemetryTotals(state);
  if (state.budget.maxCostUsd !== null || state.budget.maxTokens !== null) {
    if (state.telemetry.length === 0)
      fail("A budgeted run requires telemetry before finalization");
    if (totals.exceeded.cost) fail("Council cost budget exceeded");
    if (totals.exceeded.tokens) fail("Council token budget exceeded");
  }
  const reportPath = path.join(runDirectory(id), "report.md");
  writeTextAtomic(reportPath, report);
  let planPath = null;
  if (plan) {
    planPath = path.join(runDirectory(id), "plan.md");
    writeTextAtomic(planPath, plan);
  }
  const manifest = buildManifest(state, latest, verified, report, plan, totals);
  const manifestText = `${JSON.stringify(manifest, null, 2)}\n`;
  const manifestPath = path.join(runDirectory(id), "final.json");
  writeTextAtomic(manifestPath, manifestText);
  state.final = {
    candidateHash: latest.candidateHash,
    round: latest.round,
    report: {
      path: "report.md",
      sha256: hashBytes(Buffer.from(report)),
    },
    plan: plan
      ? { path: "plan.md", sha256: hashBytes(Buffer.from(plan)) }
      : null,
    manifest: {
      path: "final.json",
      sha256: hashBytes(Buffer.from(manifestText)),
    },
    finalizedAt: manifest.run.finalizedAt,
  };
  state.status = "finalized";
  saveState(state);
  console.log(
    JSON.stringify(
      {
        id,
        status: state.status,
        candidateHash: latest.candidateHash,
        report: reportPath,
        plan: planPath,
        manifest: path.join(runDirectory(id), "final.json"),
        telemetry: totals,
      },
      null,
      2,
    ),
  );
}

const HELP = `Council helper (local deterministic consensus records; never invokes models, edits source, commits or pushes)

  node scripts/council.mjs init <input-file> <slug> [max-rounds]
  node scripts/council.mjs preflight <id>
  node scripts/council.mjs budget <id> <budget.json>
  node scripts/council.mjs telemetry <id> <telemetry.json>
  node scripts/council.mjs brief <id> <brief.json>
  node scripts/council.mjs proposal <id> <member-id> <proposal.json>
  node scripts/council.mjs challenge <id> <round> <challenge.json>
  node scripts/council.mjs candidate <id> <round> <candidate.json>
  node scripts/council.mjs vote <id> <round> <member-id> <vote.json>
  node scripts/council.mjs abort <id> [reason]
  node scripts/council.mjs status <id>
  node scripts/council.mjs finalize <id> <report.md> [plan.md]
  node scripts/council.mjs help

The five proposers are deepseek, luna, glm, mimo and haiku; qwen is the opponent.
A run is consensus only when all six approve the same candidate hash and the opponent
has no open blocking objections. Max rounds default to 4; exhaustion or abort records
no-consensus without producing a decision. Preflight validates the configured agents,
records config/helper hashes and cross-checks available harness sessions. Finalize rejects
a helper/config change and revalidates recorded hashes, report metadata and the optional
plan; set COUNCIL_REQUIRE_HARNESS=1 to require all six sessions to match local harness
metadata. Candidate JSON also gets a readable candidate-<round>.md preview. Mutating
commands serialize through a per-run lock. Artifacts live in the ignored .council/<id>/
directory.`;

function main(args) {
  const [command, ...rest] = args;
  switch (command) {
    case "help":
    case "--help":
    case "-h":
    case undefined:
      console.log(HELP);
      return;
    case "init":
      if (rest.length < 2 || rest.length > 3)
        fail("Usage: init <input-file> <slug> [max-rounds]");
      return commandInit(rest[0], rest[1], rest[2]);
    case "preflight":
      if (rest.length !== 1) fail("Usage: preflight <id>");
      return withLock(rest[0], () => commandPreflight(rest[0]));
    case "budget":
      if (rest.length !== 2) fail("Usage: budget <id> <budget.json>");
      return withLock(rest[0], () => commandBudget(rest[0], rest[1]));
    case "telemetry":
      if (rest.length !== 2) fail("Usage: telemetry <id> <telemetry.json>");
      return withLock(rest[0], () => commandTelemetry(rest[0], rest[1]));
    case "brief":
      if (rest.length !== 2) fail("Usage: brief <id> <brief.json>");
      return withLock(rest[0], () => commandBrief(rest[0], rest[1]));
    case "proposal":
      if (rest.length !== 3)
        fail("Usage: proposal <id> <member-id> <proposal.json>");
      return withLock(rest[0], () =>
        commandProposal(rest[0], rest[1], rest[2]),
      );
    case "challenge":
      if (rest.length !== 3)
        fail("Usage: challenge <id> <round> <challenge.json>");
      return withLock(rest[0], () =>
        commandChallenge(rest[0], rest[1], rest[2]),
      );
    case "candidate":
      if (rest.length !== 3)
        fail("Usage: candidate <id> <round> <candidate.json>");
      return withLock(rest[0], () =>
        commandCandidate(rest[0], rest[1], rest[2]),
      );
    case "vote":
      if (rest.length !== 4)
        fail("Usage: vote <id> <round> <member-id> <vote.json>");
      return withLock(rest[0], () =>
        commandVote(rest[0], rest[1], rest[2], rest[3]),
      );
    case "abort":
      if (rest.length < 1 || rest.length > 2)
        fail("Usage: abort <id> [reason]");
      return withLock(rest[0], () => commandAbort(rest[0], rest[1]));
    case "status":
      if (rest.length !== 1) fail("Usage: status <id>");
      return commandStatus(rest[0]);
    case "finalize":
      if (rest.length < 2 || rest.length > 3)
        fail("Usage: finalize <id> <report.md> [plan.md]");
      return withLock(rest[0], () =>
        commandFinalize(rest[0], rest[1], rest[2]),
      );
    default:
      fail(`Unknown command ${command}\n\n${HELP}`);
  }
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(`Council: ${error.message}`);
  process.exitCode = 1;
}
