#!/usr/bin/env node

import { createHash, randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { stripVTControlCharacters } from "node:util";
import { execFileSync } from "node:child_process";
import { validateSpec as validateFactorySpec } from "./spec.mjs";
import {
  snapshotContext,
  storeContext,
  inspectContext,
  contextInput,
} from "./context.mjs";
import {
  captureOutput,
  executeCapture,
  loadCapture,
  readCaptureLaunchClaim,
  revokeCaptureLaunch,
  storeCapture,
  writeImmutable,
} from "./capture.mjs";
import {
  createOwnerLock,
  processAlive,
  processGroupAlive,
  readLockOwner,
  safeLockText,
} from "./locks.mjs";
import { writeBatchReceipt } from "../../../../scripts/validation/batch.mjs";

const ROLES = ["security", "ux", "ui", "consistency"];
const MODEL_KEYS = [...ROLES, "builder", "approver", "specWriter"];
const ID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SAFE_TOKEN_RE = /^[A-Za-z0-9][A-Za-z0-9-]*$/;
const RUN_LOCK_RECOVERY_REFERENCE =
  ".agents/skills/development-factory/references/artifacts.md#malformed-or-unsafe-run-command-lock";
const INTERRUPTED_LOCK_RECOVERY_REFERENCE =
  ".agents/skills/development-factory/references/artifacts.md#interrupted-lock-recovery";
const COORDINATOR_LEASE_RECOVERY_REFERENCE =
  ".agents/skills/development-factory/references/artifacts.md#exceptional-dead-coordinator-lease-recovery";

function fail(message) {
  throw new Error(message);
}

function git(cwd, ...args) {
  try {
    return execFileSync("git", args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      env: cleanGitEnv(),
    }).trimEnd();
  } catch (error) {
    const detail = error.stderr?.toString().trim();
    fail(`git ${args.join(" ")} failed${detail ? `: ${detail}` : ""}`);
  }
}

function cleanGitEnv() {
  return Object.fromEntries(
    Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")),
  );
}

function repoRoot(cwd = process.cwd()) {
  return git(cwd, "rev-parse", "--show-toplevel");
}

function commonGitDir(root) {
  const result = git(root, "rev-parse", "--git-common-dir");
  return path.resolve(root, result);
}

function factoryDir(root) {
  return path.join(commonGitDir(root), "factory");
}

function validateId(id) {
  if (!ID_RE.test(id)) fail(`Invalid run ID: ${id}`);
  return id;
}

function runDir(id, root = repoRoot()) {
  return path.join(factoryDir(root), "runs", validateId(id));
}

function stateSessionIds(state) {
  const ids = new Set();
  if (state.candidate?.report?.builderSessionId)
    ids.add(state.candidate.report.builderSessionId);
  for (const review of Object.values(state.reviews ?? {}))
    if (review?.sessionId) ids.add(review.sessionId);
  if (state.decision?.sessionId) ids.add(state.decision.sessionId);
  for (const event of state.history ?? [])
    if (event?.sessionId) ids.add(event.sessionId);
  return ids;
}

function sessionUsedByOtherRun(state, sessionId) {
  const runs = path.join(factoryDir(state.repository), "runs");
  if (!fs.existsSync(runs)) return null;
  for (const entry of fs.readdirSync(runs, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === state.id) continue;
    const file = path.join(runs, entry.name, "state.json");
    if (!fs.existsSync(file)) continue;
    let other;
    try {
      other = readJson(file, `factory state for run ${entry.name}`);
    } catch (error) {
      fail(
        `Cannot verify session ownership because ${file} is unreadable: ${error.message}`,
      );
    }
    if (stateSessionIds(other).has(sessionId)) return entry.name;
  }
  return null;
}

function assertSessionOwnedByRun(state, sessionId) {
  const otherRun = sessionUsedByOtherRun(state, sessionId);
  if (otherRun)
    fail(
      `Session ${sessionId} was already used by run ${otherRun}; start a new session for each factory run`,
    );
}

function readJson(file, label = file) {
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    fail(
      `Could not read ${label} as JSON: ${safeLockText(error.message, "invalid JSON")}`,
    );
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
    fail(`${label} must contain a JSON object`);
  return parsed;
}

function writeJsonAtomic(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.${randomUUID()}.tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(value, null, 2)}\n`, {
    flag: "wx",
    mode: 0o600,
  });
  fs.renameSync(temporary, file);
}

function loadState(id, root) {
  const file = path.join(runDir(id, root), "state.json");
  if (!fs.existsSync(file)) fail(`No factory run exists with ID ${id}`);
  const state = readJson(file, "factory state");
  if (state.version !== 1 || state.id !== id)
    fail(`Invalid state file for run ${id}`);
  if (state.branch !== `factory/${id}`)
    fail(`Run ${id} has an invalid recorded branch`);
  const invokingCommonDir = path.resolve(commonGitDir(root));
  if (path.resolve(state.commonGitDir) !== invokingCommonDir)
    fail(`Run ${id} belongs to a different Git common directory`);
  if (
    !state.repository ||
    path.resolve(commonGitDir(state.repository)) !== invokingCommonDir
  )
    fail(`Run ${id} has an invalid recorded repository/common directory`);
  if (state.spec) {
    if (
      !Number.isInteger(state.specVersion) ||
      state.specVersion < 1 ||
      state.specHash !== hashSpec(state.spec)
    )
      fail(`Run ${id} has an invalid active spec version/hash`);
  } else if (state.specVersion !== 0 || state.specHash !== null) {
    fail(`Run ${id} has inconsistent empty spec state`);
  }
  state.captureProgress ??= {};
  state.activeCapture ??= null;
  state.activePublication ??= null;
  state.publication ??= emptyPublication();
  state.publication.stage ??= "unpublished";
  state.publication.history ??= [];
  state.publication.hostedChecks ??= { state: "unknown", evidence: null };
  state.publication.commits ??= [];
  state.publicationRemoteHash ??= null;
  state.budget ??= {};
  state.budget.maxRepairRounds ??= 2;
  state.budget.repairRounds ??= 0;
  state.budget.exhausted ??= false;
  return { file, state };
}

function recoveryGuardPath(id, root) {
  return path.join(runDir(id, root), "recovery-lock");
}

function assertNoRecoveryGuard(id, root) {
  const guardPath = recoveryGuardPath(id, root);
  if (!fs.existsSync(guardPath)) return;
  const stateFile = path.join(runDir(id, root), "state.json");
  let owner;
  try {
    owner = readLockOwner(guardPath, "run recovery guard");
  } catch {
    // A malformed guard is a manual-recovery case; never clear it automatically.
    fail(
      `Run ${id} has a recovery guard at ${guardPath} whose owner metadata is unavailable. Read saved state directly at ${stateFile}; do not retry mutations. ${manualRunLockGuidance(guardPath)}`,
    );
  }
  const details = [
    `host ${quotedLockText(owner.host)}`,
    `PID ${quotedLockText(owner.pid)}`,
    `operation ${quotedLockText(owner.operation)}`,
    `guard nonce ${quotedLockText(owner.nonce)}`,
    ...(Object.hasOwn(owner, "targetNonce")
      ? [`target nonce ${quotedLockText(owner.targetNonce)}`]
      : []),
  ].join(", ");
  const problem = recoveryGuardProblem(owner, {
    id,
    nonce: owner.targetNonce,
  });
  if (problem || !isSafeToken(owner.targetNonce))
    fail(
      `Run ${id} has a recovery guard at ${guardPath} (${details}) whose owner metadata is malformed or unsafe (${problem ?? "target nonce is not a safe recovery token"}). Read saved state directly at ${stateFile}; no executable recovery command is suggested and no mutation may proceed. ${manualRunLockGuidance(guardPath)}`,
    );
  if (owner.host !== os.hostname())
    fail(
      `Run ${id} has a recovery guard at ${guardPath} (${details}) that belongs to another host; liveness and recovery cannot be established here. Read saved state directly at ${stateFile}; do not retry mutations. ${manualRunLockGuidance(guardPath)}`,
    );
  const guardCommandPid = Object.hasOwn(owner, "commandPid")
    ? owner.commandPid
    : undefined;
  if (
    processAlive(owner.pid) ||
    (guardCommandPid !== undefined && processAlive(guardCommandPid))
  )
    fail(
      `Run ${id} has a recovery guard at ${guardPath} (${details}) whose recorded recovery owner is still live (PID ${owner.pid}${guardCommandPid !== undefined ? `, command PID ${guardCommandPid}` : ""}). Wait for that owner to stop, then revalidate before retrying; do not retry mutations yet and never delete, move or overwrite the guard or its target recovery state.`,
    );
  fail(
    `Run ${id} has an interrupted recovery guard at ${guardPath} (${details}) whose recorded owner PID${guardCommandPid !== undefined ? " and command PID are" : " is"} dead. Read saved state directly at ${stateFile} and confirm the recorded recovery effects are reconciled; then retry the supported recovery for the same target nonce: recover-lock ${id} ${owner.targetNonce} "<recovery reason>". The existing dead same-host guard is revalidated and adopted; never delete or overwrite it by age. See ${INTERRUPTED_LOCK_RECOVERY_REFERENCE}.`,
  );
}

function withRunLock(id, root, action) {
  const directory = runDir(id, root);
  const lockPath = path.join(directory, "command-lock");
  const owner = {
    runId: id,
    pid: process.pid,
    host: os.hostname(),
    operation: process.argv[2] ?? "unknown",
    nonce: randomUUID(),
    acquiredAt: new Date().toISOString(),
  };
  assertNoRecoveryGuard(id, root);
  try {
    createOwnerLock(lockPath, owner);
  } catch (error) {
    if (["EEXIST", "ENOTEMPTY"].includes(error.code))
      fail(runLockConflictMessage(id, root, lockPath));
    throw error;
  }
  try {
    // Recovery can begin between the pre-check and atomic owner link. If so, remove
    // only this nonce's lock before doing any operation under the recovery barrier.
    assertNoRecoveryGuard(id, root);
    return action(owner);
  } finally {
    const savedOwner = lockPath;
    try {
      const current = readJson(savedOwner, "run lock owner");
      if (current.runId === id && current.nonce === owner.nonce)
        fs.rmSync(lockPath, { recursive: true });
    } catch {
      // A command never removes a lock whose ownership it cannot prove.
    }
  }
}

function runLockConflictMessage(id, root, lockPath) {
  const stateFile = path.join(runDir(id, root), "state.json");
  let owner;
  try {
    owner = readLockOwner(lockPath, "run command lock owner");
  } catch {
    return `Run ${id} command lock owner metadata is unavailable at ${lockPath}; safe automated recovery is not possible. Read saved state directly at ${stateFile}. ${manualRunLockGuidance(lockPath)}`;
  }
  const summary = `Run ${id} is locked by host ${quotedLockText(owner.host)} at ${lockPath}, PID ${quotedLockText(owner.pid)}, operation ${quotedLockText(owner.operation)}, nonce ${quotedLockText(owner.nonce)}.`;
  const problem = runLockOwnerProblem(owner, { id });
  if (problem)
    return `${summary} The owner metadata is malformed or unsafe (${problem}); no executable recovery command is suggested. Read saved state directly at ${stateFile}; do not retry mutations. ${manualRunLockGuidance(lockPath)}`;
  return `${summary} Read saved state directly at ${stateFile}; do not retry mutations until the owner has stopped and its effects are reconciled. Then use recover-lock ${id} ${owner.nonce} "<recovery reason>"; unknown, live, and remote owners are never recovered automatically. If process identity or effects remain uncertain, follow the same supported manual recovery procedure in ${RUN_LOCK_RECOVERY_REFERENCE}.`;
}

function assertNoActiveOperation(state) {
  if (state.activeCapture)
    fail(
      `Run ${state.id} has an unfinished capture ${state.activeCapture.id}; inspect status and recover it explicitly before continuing`,
    );
  if (state.activePublication)
    fail(
      `Run ${state.id} has an unfinished publication verification ${state.activePublication.id}; retry that exact transition to reconcile it`,
    );
}

function saveState(file, state) {
  state.updatedAt = new Date().toISOString();
  writeJsonAtomic(file, state);
}

function assertString(value, label) {
  if (typeof value !== "string" || value.trim() === "")
    fail(`${label} must be a non-empty string`);
}

function isSafeToken(value) {
  return typeof value === "string" && SAFE_TOKEN_RE.test(value);
}

function assertSafeToken(value, label) {
  if (!isSafeToken(value))
    fail(
      `Invalid ${label}: must start with a letter or digit and contain only letters, digits and hyphens`,
    );
}

function isPositiveSafeInteger(value) {
  return Number.isSafeInteger(value) && value >= 1;
}

function manualRunLockGuidance(...files) {
  return `Preserve the exact bytes at ${files.join(" and ")}; follow the supported malformed or unsafe run-command-lock manual recovery procedure in ${RUN_LOCK_RECOVERY_REFERENCE}. Never edit or delete lock state by age, and stop/escalate if a live, unknown or unverifiable owner or guard cannot be excluded with certainty.`;
}

function manualCoordinatorLeaseGuidance(file) {
  return `Preserve the exact bytes at ${file}; follow the supported exceptional dead-coordinator lease recovery procedure in ${COORDINATOR_LEASE_RECOVERY_REFERENCE}. Never delete or overwrite the lease by age or inferred inactivity, and stop/escalate if ownership, liveness or integration state is uncertain.`;
}

function readRunLockArtifact(file, label) {
  try {
    return readLockOwner(file, `${label} at ${file}`);
  } catch (error) {
    fail(`${error.message} ${manualRunLockGuidance(file)}`);
  }
}

function readRecoveryJournal(file) {
  try {
    return readJson(file, `lock recovery journal at ${file}`);
  } catch (error) {
    fail(`${error.message} ${manualRunLockGuidance(file)}`);
  }
}

function readCoordinatorLease(file, label = "integration lock owner") {
  try {
    return readLockOwner(file, `${label} at ${file}`);
  } catch (error) {
    fail(`${error.message} ${manualCoordinatorLeaseGuidance(file)}`);
  }
}

function runLockOwnerProblem(owner, expected = {}) {
  if (!owner || typeof owner !== "object" || Array.isArray(owner))
    return "owner is not an object";
  if (owner.runId !== expected.id) return "run ID does not match";
  if (!isSafeToken(owner.nonce)) return "nonce is not a safe recovery token";
  if (expected.nonce !== undefined && owner.nonce !== expected.nonce)
    return "nonce does not match";
  if (typeof owner.host !== "string" || owner.host.trim() === "")
    return "host is not a non-empty string";
  if (typeof owner.operation !== "string" || owner.operation.trim() === "")
    return "operation is not a non-empty string";
  if (!isPositiveSafeInteger(owner.pid))
    return "PID is not a positive safe integer";
  if (
    Object.hasOwn(owner, "commandPid") &&
    !isPositiveSafeInteger(owner.commandPid)
  )
    return "commandPid is not a positive safe integer";
  return null;
}

function assertRunLockOwnerAt(owner, expected, file, label) {
  const problem = runLockOwnerProblem(owner, expected);
  if (problem)
    fail(
      `${label} at ${file} is malformed or incompatible (${problem}). ${manualRunLockGuidance(file)}`,
    );
  return owner;
}

function assertRunLockOwnerIsSameHostAndDead(owner, file, label) {
  if (owner.host !== os.hostname())
    fail(
      `${label} at ${file} belongs to another host (${quotedLockText(owner.host)}); liveness cannot be established. ${manualRunLockGuidance(file)}`,
    );
  const alive =
    processAlive(owner.pid) ||
    (Object.hasOwn(owner, "commandPid") && processAlive(owner.commandPid));
  if (alive)
    fail(
      `${label} at ${file} still has a live PID (host ${quotedLockText(owner.host)}, PID ${owner.pid}, operation ${quotedLockText(owner.operation)}${Object.hasOwn(owner, "commandPid") ? `, command PID ${owner.commandPid}` : ""}); refusing recovery. Stop/escalate if safety cannot be established.`,
    );
}

function recoveryGuardProblem(owner, expected = {}) {
  if (!owner || typeof owner !== "object" || Array.isArray(owner))
    return "owner is not an object";
  if (owner.runId !== expected.id) return "run ID does not match";
  if (owner.kind !== "run-recovery-guard") return "kind does not match";
  if (owner.operation !== "recover-lock") return "operation does not match";
  if (!isSafeToken(owner.nonce)) return "nonce is not a safe recovery token";
  if (owner.targetNonce !== expected.nonce) return "target nonce does not match";
  if (typeof owner.host !== "string" || owner.host.trim() === "")
    return "host is not a non-empty string";
  if (!isPositiveSafeInteger(owner.pid))
    return "PID is not a positive safe integer";
  if (
    Object.hasOwn(owner, "commandPid") &&
    !isPositiveSafeInteger(owner.commandPid)
  )
    return "commandPid is not a positive safe integer";
  return null;
}

function assertRecoveryGuardAt(owner, expected, file) {
  const problem = recoveryGuardProblem(owner, expected);
  if (problem)
    fail(
      `Run recovery guard at ${file} is malformed or belongs to a different recovery (${problem}). ${manualRunLockGuidance(file)}`,
    );
  if (owner.host !== os.hostname())
    fail(
      `Recovery guard at ${file} belongs to another host (${quotedLockText(owner.host)}); manual inspection is required. ${manualRunLockGuidance(file)}`,
    );
  if (
    processAlive(owner.pid) ||
    (Object.hasOwn(owner, "commandPid") && processAlive(owner.commandPid))
  )
    fail(
      `Recovery guard at ${file} still has a live PID (PID ${owner.pid}${Object.hasOwn(owner, "commandPid") ? `, command PID ${owner.commandPid}` : ""}); refusing to adopt or remove it. ${manualRunLockGuidance(file)}`,
    );
  return owner;
}

function displayLockValue(value) {
  if (typeof value === "string") return safeLockText(value, "");
  if (Array.isArray(value)) return value.map(displayLockValue);
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [
        safeLockText(key, "unknown"),
        displayLockValue(entry),
      ]),
    );
  return value;
}

function displayLockJournal(journal) {
  return JSON.stringify(displayLockValue(journal), null, 2);
}

function quotedLockText(value) {
  return JSON.stringify(safeLockText(value));
}

function assertFields(value, fields, label) {
  if (!value || typeof value !== "object" || Array.isArray(value))
    fail(`${label} must be an object`);
  for (const key of Object.keys(value))
    if (!fields.includes(key)) fail(`${label} has unknown field ${key}`);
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

function hashSpec(spec) {
  return createHash("sha256")
    .update(JSON.stringify(canonical(spec)))
    .digest("hex");
}

function isoTime(value, label) {
  assertString(value, label);
  const match =
    /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d):(\d\d)(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.exec(
      value,
    );
  if (!match || !Number.isFinite(Date.parse(value)))
    fail(`${label} must be a valid ISO timestamp`);
  const [year, month, day, hour, minute, second] = match.slice(1).map(Number);
  const calendar = new Date(0);
  calendar.setUTCFullYear(year, month - 1, day);
  calendar.setUTCHours(hour, minute, second, 0);
  if (
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31 ||
    hour > 23 ||
    minute > 59 ||
    second > 59 ||
    calendar.getUTCFullYear() !== year ||
    calendar.getUTCMonth() !== month - 1 ||
    calendar.getUTCDate() !== day
  )
    fail(`${label} must be a valid ISO timestamp`);
  return Date.parse(value);
}

function assertVisibleIndex(root) {
  // These bits can make status/diff hide content reviewers would actually read.
  const hidden = git(root, "ls-files", "-v", "-z")
    .split("\0")
    .filter((entry) => /^[a-zS]/.test(entry));
  if (hidden.length)
    fail(
      "Unsupported index flags (assume-unchanged/skip-worktree); clear them and inspect the real working files first",
    );
}

function pendingMergeHeads(root) {
  const file = path.resolve(
    root,
    git(root, "rev-parse", "--git-path", "MERGE_HEAD"),
  );
  if (!fs.existsSync(file)) return [];
  const heads = fs.readFileSync(file, "utf8").trim().split(/\s+/);
  for (const head of heads) {
    if (!/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/i.test(head))
      fail(
        "Invalid pending merge HEAD; inspect the Git operation before reviewing",
      );
    git(root, "rev-parse", "--verify", `${head}^{commit}`);
  }
  return heads;
}

function currentSnapshot(root, { requireClean = true } = {}) {
  assertVisibleIndex(root);
  if (requireClean) {
    const status = git(
      root,
      "status",
      "--porcelain=v1",
      "--untracked-files=all",
    );
    const invalid = status
      .split("\n")
      .filter(Boolean)
      .filter((line) => line.startsWith("??") || line[1] !== " ");
    if (invalid.length)
      fail(
        "Worktree has unstaged or untracked changes; stage intended files and remove unrelated changes first",
      );
  }
  return {
    tree: git(root, "write-tree"),
    head: git(root, "rev-parse", "HEAD"),
    branch: git(root, "branch", "--show-current"),
    mergeHeads: pendingMergeHeads(root),
  };
}

function expectedWorktree(state, id = state.id) {
  return path.join(state.repository, ".factory", "worktrees", validateId(id));
}

function assertRunWorktree(state) {
  const worktree = expectedWorktree(state);
  if (!state.prepared || state.worktree !== worktree)
    fail(`Run ${state.id} has not been prepared`);
  if (!fs.existsSync(worktree)) fail(`Run worktree is missing: ${worktree}`);
  const branch = git(worktree, "branch", "--show-current");
  if (branch !== `factory/${state.id}`)
    fail(`Run worktree is on unexpected branch ${branch || "(detached)"}`);
  if (path.resolve(commonGitDir(worktree)) !== path.resolve(state.commonGitDir))
    fail("Run worktree belongs to a different Git common directory");
  const branchRef = `branch refs/heads/factory/${state.id}`;
  const registered = git(state.repository, "worktree", "list", "--porcelain")
    .split(/\n\n/)
    .some((entry) => {
      const lines = entry.split("\n");
      return (
        lines.includes(`worktree ${worktree}`) && lines.includes(branchRef)
      );
    });
  if (!registered)
    fail("Run worktree is not registered at its recorded path and branch");
  return worktree;
}

function normalizeModels(models) {
  if (!models || typeof models !== "object" || Array.isArray(models))
    fail(
      "spec.models must be an object containing builder, security, ux, ui, consistency, approver, and specWriter model IDs",
    );
  for (const key of MODEL_KEYS) assertString(models[key], `spec.models.${key}`);
  for (const role of ROLES) {
    if (!models[role].startsWith("opencode-go/"))
      fail(`spec.models.${role} must use an opencode-go model ID`);
  }
  return models;
}

function validateSpec(spec, root) {
  const remotes = git(root, "remote").split("\n").filter(Boolean);
  validateFactorySpec(spec, root, remotes);
  try {
    execFileSync(
      "git",
      ["check-ref-format", `refs/heads/${spec.publication.target}`],
      {
        cwd: root,
        stdio: "ignore",
        env: cleanGitEnv(),
      },
    );
  } catch {
    fail(
      `spec.publication.target is not a valid Git branch name: ${spec.publication.target}`,
    );
  }
  normalizeModels(spec.models);
}

function publicationRemoteHash(root, remote) {
  const fetchUrls = git(root, "remote", "get-url", "--all", remote)
    .split("\n")
    .filter(Boolean);
  const pushUrls = git(root, "remote", "get-url", "--push", "--all", remote)
    .split("\n")
    .filter(Boolean);
  return createHash("sha256")
    .update(JSON.stringify({ fetchUrls, pushUrls }))
    .digest("hex");
}

function assertPublicationRemote(state, root) {
  if (!state.publicationRemoteHash)
    fail(
      "The publication remote was not frozen when this run was planned; replan before publication",
    );
  if (
    publicationRemoteHash(root, state.spec.publication.remote) !==
    state.publicationRemoteHash
  )
    fail(
      "Configured publication remote URL changed after planning; invalidate and replan against the inspected target",
    );
}

function validateCandidate(
  report,
  state,
  snapshot,
  { allowRecordedSession = false } = {},
) {
  if (report.runId !== state.id || report.round !== state.round)
    fail("Candidate report runId/round does not match the active run round");
  if (report.tree !== snapshot.tree || report.head !== snapshot.head)
    fail(
      "Candidate report tree/HEAD does not match the current staged snapshot",
    );
  if (report.specHash !== state.specHash)
    fail("Candidate report specHash does not match the active spec version");
  if (
    allowRecordedSession &&
    JSON.stringify(snapshot.mergeHeads) !==
      JSON.stringify(state.candidate.mergeHeads)
  )
    fail(
      "Candidate merge heads changed after freezing; invalidate and review the new merge",
    );
  if (report.builderModel !== state.spec.models.builder)
    fail("Candidate report builderModel must match spec.models.builder");
  assertString(report.builderSessionId, "candidate builderSessionId");
  assertSessionOwnedByRun(state, report.builderSessionId);
  const priorBuilderSession = state.history.find(
    (event) => event.sessionId === report.builderSessionId,
  );
  if (priorBuilderSession && priorBuilderSession.type !== "candidate")
    fail(
      "Candidate builderSessionId was already used for a different role in this run; reuse it only as the builder",
    );
  if (!Array.isArray(report.tasks))
    fail("Candidate report tasks must be an array");
  const specTasks = state.spec.tasks;
  if (report.tasks.length !== specTasks.length)
    fail(
      "Candidate report must provide evidence for every spec task and no extras",
    );
  const byId = new Map(report.tasks.map((task) => [task?.taskId, task]));
  if (byId.size !== report.tasks.length)
    fail("Candidate report has duplicate task IDs");
  const evidenceDirectory = runDir(state.id, state.repository);
  for (const task of specTasks) {
    const evidence = byId.get(task.id);
    if (!evidence) fail(`Candidate report is missing task ${task.id}`);
    if (!task.runtime) {
      assertFields(
        evidence,
        [
          "taskId",
          "nonRuntimeReason",
          "structuralCaptureId",
          "structuralCheck",
        ],
        `task ${task.id} evidence`,
      );
      assertString(
        evidence.nonRuntimeReason,
        `task ${task.id} nonRuntimeReason`,
      );
      assertString(evidence.structuralCheck, `task ${task.id} structuralCheck`);
      const capture = loadCapture(
        evidenceDirectory,
        evidence.structuralCaptureId,
      );
      validateCaptureBinding(
        capture,
        state,
        task.id,
        "check",
        task.structuralPlan,
      );
      if (capture.exitCode !== 0)
        fail(`Task ${task.id} structural verification capture must pass`);
      if (capture.signal || capture.error)
        fail(
          `Task ${task.id} structural verification cannot pass after a tool error or signal`,
        );
      if (state.captureProgress?.[task.id]?.structuralCaptureId !== capture.id)
        fail(
          `Task ${task.id} must reference its recorded structural verification capture`,
        );
      if (
        capture.before.tree !== report.tree ||
        capture.after.tree !== report.tree ||
        capture.before.head !== report.head ||
        capture.after.head !== report.head
      )
        fail(
          `Task ${task.id} structural verification capture must match the final candidate tree/HEAD`,
        );
      const output = captureOutput(evidenceDirectory, capture);
      if (!output.includes(evidence.structuralCheck))
        fail(
          `Task ${task.id} structuralCheck must quote output from its capture`,
        );
      continue;
    }
    assertFields(
      evidence,
      ["taskId", "red", "green", "verificationCaptureId"],
      `task ${task.id} evidence`,
    );
    if (!evidence.red || typeof evidence.red !== "object")
      fail(`Task ${task.id} is missing red evidence`);
    if (!evidence.green || typeof evidence.green !== "object")
      fail(`Task ${task.id} is missing green evidence`);
    assertString(evidence.red.captureId, `task ${task.id} red.captureId`);
    assertString(evidence.red.assertion, `task ${task.id} red.assertion`);
    assertString(evidence.green.captureId, `task ${task.id} green.captureId`);
    assertString(
      evidence.verificationCaptureId,
      `task ${task.id} verificationCaptureId`,
    );
    assertFields(
      evidence.red,
      ["captureId", "reason", "assertion"],
      `task ${task.id} red evidence`,
    );
    assertFields(
      evidence.green,
      ["captureId"],
      `task ${task.id} green evidence`,
    );
    const red = loadCapture(evidenceDirectory, evidence.red.captureId);
    const green = loadCapture(evidenceDirectory, evidence.green.captureId);
    const verification = loadCapture(
      evidenceDirectory,
      evidence.verificationCaptureId,
    );
    validateCaptureBinding(red, state, task.id, "red", task.testPlan);
    validateCaptureBinding(green, state, task.id, "green", task.testPlan);
    validateCaptureBinding(
      verification,
      state,
      task.id,
      "check",
      task.testPlan,
    );
    if (
      state.captureProgress?.[task.id]?.redCaptureId !== red.id ||
      state.captureProgress?.[task.id]?.greenCaptureId !== green.id ||
      state.captureProgress?.[task.id]?.verificationCaptureId !==
        verification.id
    )
      fail(
        `Task ${task.id} must reference the recorded red then green capture order`,
      );
    const completedRed = isoTime(
      red.completedAt,
      `task ${task.id} red completedAt`,
    );
    const completedGreen = isoTime(
      green.completedAt,
      `task ${task.id} green completedAt`,
    );
    if (completedRed >= completedGreen)
      fail(`Task ${task.id} red completedAt must be before green completedAt`);
    if (Date.parse(green.completedAt) >= Date.parse(verification.startedAt))
      fail(`Task ${task.id} final verification must run after GREEN`);
    if (evidence.red.reason !== "behavior")
      fail(
        `Task ${task.id} red result must explicitly classify the failure as behavior, not a tool failure`,
      );
    const redOutput = stripVTControlCharacters(
      `${captureOutput(evidenceDirectory, red, "stdout")}\n${captureOutput(evidenceDirectory, red, "stderr")}`,
    );
    if (!redOutput.includes(evidence.red.assertion))
      fail(
        `Task ${task.id} assertion evidence must appear in captured RED output`,
      );
    if (
      !/(?:AssertionError|Assertion failed|assertion failed|expect\(received\)|assert.*failed)/i.test(
        redOutput,
      )
    )
      fail(
        `Task ${task.id} RED output must contain an assertion failure diagnostic, not only a tool/setup error`,
      );
    if (red.exitCode === 0)
      fail(`Task ${task.id} red evidence must fail before implementation`);
    if (red.signal || red.error)
      fail(
        `Task ${task.id} RED capture must be a completed test failure, not a tool error or signal`,
      );
    if (green.exitCode !== 0)
      fail(`Task ${task.id} green evidence must pass after implementation`);
    if (green.signal || green.error)
      fail(
        `Task ${task.id} GREEN capture must complete without a tool error or signal`,
      );
    if (
      verification.exitCode !== 0 ||
      verification.signal ||
      verification.error
    )
      fail(
        `Task ${task.id} final verification capture must pass without a tool error or signal`,
      );
    if (
      verification.before.tree !== report.tree ||
      verification.after.tree !== report.tree ||
      verification.before.head !== report.head ||
      verification.after.head !== report.head
    )
      fail(
        `Task ${task.id} final task verification capture must match the final candidate tree/HEAD`,
      );
  }
}

function validateCaptureBinding(capture, state, target, phase, plan) {
  if (
    capture.runId !== state.id ||
    capture.round !== state.round ||
    capture.specHash !== state.specHash ||
    capture.target !== target ||
    capture.phase !== phase
  )
    fail(
      `Capture ${capture.id} is not bound to run ${state.id}, round ${state.round}, task ${target}, and phase ${phase}`,
    );
  if (
    capture.command !== plan.command ||
    JSON.stringify(capture.args) !== JSON.stringify(plan.args)
  )
    fail(
      `Task ${target} ${phase} capture arguments do not match the versioned test plan`,
    );
  if (capture.cwd !== state.worktree)
    fail(`Capture ${capture.id} did not run in the assigned worktree`);
}

function validateReview(report, state, role, snapshot) {
  if (!ROLES.includes(role)) fail(`Unknown reviewer role ${role}`);
  if (
    report.runId !== state.id ||
    report.round !== state.round ||
    report.role !== role
  )
    fail("Review report runId/round/role does not match the active run round");
  if (
    report.tree !== state.candidate?.tree ||
    report.head !== state.candidate?.head
  )
    fail("Review report is not bound to the current candidate tree/HEAD");
  if (snapshot.tree !== report.tree || snapshot.head !== report.head)
    fail("Candidate tree/HEAD changed after candidate submission");
  if (state.candidate.round !== state.round)
    fail("Review is not bound to the active candidate round");
  if (report.model !== state.spec.models[role])
    fail(`Review report model must match spec.models.${role}`);
  if (report.specHash !== state.specHash)
    fail("Review report specHash does not match the active spec version");
  if (report.builderSessionId !== state.candidate.report.builderSessionId)
    fail(
      "Review report builderSessionId does not match the candidate builder session",
    );
  assertString(report.sessionId, "review sessionId");
  if (report.sessionId === report.builderSessionId)
    fail("Reviewer session must be distinct from the builder session");
  assertSessionOwnedByRun(state, report.sessionId);
  const priorSession = state.history.find(
    (event) => event.sessionId === report.sessionId,
  );
  if (
    priorSession &&
    (priorSession.type !== "review" || priorSession.role !== role)
  )
    fail(
      `Reviewer sessionId ${report.sessionId} was already used for ${priorSession.type}${priorSession.role ? `/${priorSession.role}` : ""} in this run; reuse it only for the same review role`,
    );
  if (!["pass", "revise", "blocked"].includes(report.verdict))
    fail("Review verdict must be pass, revise, or blocked");
  assertString(report.applicabilityReason, "review applicabilityReason");
  if (!Array.isArray(report.positives))
    fail("Review positives must be an array");
  for (const positive of report.positives)
    assertString(positive, "review positive observation");
  if (!Array.isArray(report.findings)) fail("Review findings must be an array");
  if (report.verdict === "pass" && report.findings.length)
    fail("A passing review must have no findings");
  if (report.verdict !== "pass" && report.findings.length === 0)
    fail(`A ${report.verdict} review must include at least one finding`);
  for (const finding of report.findings) {
    if (!finding || typeof finding !== "object")
      fail("Review findings must be objects");
    assertString(finding.description, "finding.description");
    assertString(finding.severity, "finding.severity");
    assertString(finding.path, "finding.path");
    assertString(finding.location, "finding.location");
    assertString(finding.reproduction, "finding.reproduction");
    assertString(finding.expectedCorrection, "finding.expectedCorrection");
  }
  if (!Array.isArray(report.proof) || report.proof.length === 0)
    fail("Review requires at least one proof item");
  for (const proof of report.proof) {
    if (!proof || typeof proof !== "object")
      fail("Review proof items must be objects");
    assertString(proof.kind, "proof.kind");
    assertString(proof.description, "proof.description");
  }
  if (report.verdict === "pass" && role === "ui" && state.spec.uiRelevant) {
    const computerUse = report.proof.find(
      (proof) => proof.kind === "computer-use",
    );
    if (!computerUse)
      fail("UI pass for a UI-relevant spec requires computer-use proof");
    for (const key of ["screenshot", "url", "viewport"])
      assertString(computerUse[key], `computer-use proof ${key}`);
    if (!Array.isArray(computerUse.actions) || computerUse.actions.length === 0)
      fail("computer-use proof actions must be a non-empty string array");
    for (const action of computerUse.actions)
      assertString(action, "computer-use action");
    if (!["direct", "coordinator-relay"].includes(computerUse.transport))
      fail("computer-use proof requires direct or coordinator-relay transport");
    assertString(computerUse.operatorSessionId, "computer-use operatorSessionId");
    const artifacts = fs.realpathSync(path.join(runDir(state.id, state.repository), "artifacts"));
    const screenshot = path.resolve(runDir(state.id, state.repository), computerUse.screenshot);
    if (!fs.existsSync(screenshot)) fail("computer-use screenshot must exist in run artifacts");
    const relative = path.relative(artifacts, fs.realpathSync(screenshot));
    if (relative.startsWith(`..${path.sep}`) || relative === ".." || path.isAbsolute(relative))
      fail("computer-use screenshot must stay inside run artifacts");
    if (!fs.statSync(screenshot).isFile() || fs.statSync(screenshot).size > 20 * 1024 * 1024)
      fail("computer-use screenshot must be an image file of at most 20 MiB");
    const bytes = fs.readFileSync(screenshot);
    const png = bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    const jpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
    if (bytes.length < 24 || (!png && !jpeg)) fail("computer-use screenshot must contain PNG or JPEG bytes");
    if (computerUse.screenshotSha256 !== fileSha256(screenshot))
      fail("computer-use screenshot hash does not match retained bytes");
  }
  if (report.verdict === "pass" && role === "consistency") {
    const gate = report.proof.find((proof) => proof.kind === "check:all");
    if (
      !gate ||
      gate.command !== "npm run check:all" ||
      !Number.isInteger(gate.exitCode) ||
      !Number.isInteger(gate.warnings)
    )
      fail("Consistency pass requires captured npm run check:all evidence");
    assertString(gate.output, "check:all proof output");
    assertString(gate.captureId, "check:all proof captureId");
    const capture = loadCapture(
      runDir(state.id, state.repository),
      gate.captureId,
    );
    const latestGate = state.history.findLast((event) =>
      event.type === "capture-result" && event.target === "gate" && event.phase === "check",
    );
    if (latestGate?.captureId !== gate.captureId)
      fail("Consistency must inspect the latest gate check capture, including failed retries");
    if (
      capture.runId !== state.id ||
      capture.round !== state.round ||
      capture.specHash !== state.specHash ||
      capture.target !== "gate" ||
      capture.phase !== "check" ||
      capture.command !== "npm" ||
      capture.cwd !== state.worktree ||
      JSON.stringify(capture.args) !== JSON.stringify(["run", "check:all"])
    )
      fail(
        "Consistency check:all proof must reference a captured npm run check:all command",
      );
    if (
      capture.before.tree !== report.tree ||
      capture.after.tree !== report.tree ||
      capture.before.head !== report.head ||
      capture.after.head !== report.head
    )
      fail(
        "Captured check:all gate must run against the frozen candidate tree and HEAD",
      );
    if (
      gate.output !== capture.stdoutPath ||
      gate.exitCode !== capture.exitCode ||
      gate.warnings !== capture.warningCount
    )
      fail(
        "Consistency proof must report the actual captured output, exit code, and warning count",
      );
    if (capture.exitCode !== 0 || capture.warningCount !== 0 || capture.signal || capture.error)
      fail(
        "Consistency pass requires captured check:all exitCode 0 and warnings 0",
      );
  }
}

function validateDecision(report, state, snapshot) {
  if (report.runId !== state.id || report.round !== state.round)
    fail("Approver report runId/round does not match the active run round");
  if (
    report.tree !== state.candidate?.tree ||
    report.head !== state.candidate?.head ||
    snapshot.tree !== report.tree ||
    snapshot.head !== report.head
  )
    fail("Decision tree/HEAD is stale or does not match the candidate");
  if (state.candidate.round !== state.round)
    fail("Decision is not bound to the active candidate round");
  validateCandidate(state.candidate.report, state, snapshot, {
    allowRecordedSession: true,
  });
  if (report.model !== state.spec.models.approver)
    fail("Decision report model must match spec.models.approver");
  if (report.specHash !== state.specHash)
    fail("Approver report specHash does not match the active spec version");
  assertString(report.sessionId, "approver sessionId");
  assertSessionOwnedByRun(state, report.sessionId);
  const sessions = new Set([state.candidate.report.builderSessionId]);
  const priorApproverSession = state.history.find(
    (event) => event.sessionId === report.sessionId,
  );
  if (priorApproverSession && priorApproverSession.type !== "decision")
    fail(
      `Approver sessionId ${report.sessionId} was already used for a different role in this run`,
    );
  if (!["approve", "revise", "blocked"].includes(report.verdict))
    fail("Approver verdict must be approve, revise, or blocked");
  if (!Array.isArray(report.proof) || report.proof.length === 0)
    fail("Approver report requires proof");
  if (report.verdict === "blocked")
    assertString(report.reason, "approver reason");
  for (const proof of report.proof) {
    if (!proof || typeof proof !== "object")
      fail("Approver proof items must be objects");
    assertString(proof.description, "approver proof.description");
  }
  for (const role of ROLES) {
    const review = state.reviews[role];
    if (!review) fail(`Cannot decide: missing ${role} review`);
    validateReview(review, state, role, snapshot);
    if (sessions.has(review.sessionId))
      fail("Approver requires every builder/reviewer session to be distinct");
    sessions.add(review.sessionId);
  }
  if (sessions.has(report.sessionId))
    fail(
      "Approver sessionId must be distinct from builder and reviewer sessions",
    );
  if (
    report.verdict === "approve" &&
    ROLES.some((role) => state.reviews[role].verdict !== "pass")
  )
    fail("Cannot approve while any required review has a negative verdict");
}

function archiveRound(state) {
  state.history.push({
    type: "round-archived",
    round: state.round,
    candidate: state.candidate,
    reviews: state.reviews,
    decision: state.decision,
    at: new Date().toISOString(),
  });
  state.candidate = null;
  state.reviews = {};
  state.decision = null;
  state.captureProgress = {};
}

function emptyPublication(history = []) {
  return {
    stage: "unpublished",
    commitSha: null,
    pushedSha: null,
    validatedSha: null,
    integratedSha: null,
    committedAt: null,
    pushedAt: null,
    validatedAt: null,
    integratedAt: null,
    commits: [],
    hostedChecks: { state: "unknown", evidence: null },
    history,
  };
}

function assertPublicationNotIntegrated(state, operation) {
  if (
    state.publication?.stage === "integrated" ||
    state.publication?.integratedSha
  )
    fail(
      `Run ${state.id} has an integrated publication; integrated publication is terminal and cannot be ${operation}`,
    );
}

function storeArtifact(directory, name, report) {
  const target = path.join(directory, "artifacts", `round-${report.round}`);
  fs.mkdirSync(target, { recursive: true });
  writeJsonAtomic(path.join(target, name), report);
}

function storeSpecArtifact(directory, version, spec) {
  const target = path.join(directory, "artifacts");
  fs.mkdirSync(target, { recursive: true });
  writeJsonAtomic(path.join(target, `spec-v${version}.json`), spec);
}

function commandInit(inputFile, slug, maxRepairRoundsValue = "2") {
  if (!SLUG_RE.test(slug))
    fail("Slug must contain lowercase letters, numbers, and single hyphens");
  const maxRepairRounds = Number(maxRepairRoundsValue);
  if (
    !Number.isInteger(maxRepairRounds) ||
    maxRepairRounds < 0 ||
    maxRepairRounds > 20
  )
    fail("max-repair-rounds must be an integer between 0 and 20");
  const root = repoRoot();
  const base = git(root, "rev-parse", "HEAD");
  const source = path.resolve(process.cwd(), inputFile);
  if (!fs.statSync(source).isFile()) fail("Input must be a regular file");
  const id = randomUUID();
  fs.mkdirSync(path.dirname(runDir(id, root)), { recursive: true });
  const directory = runDir(id, root);
  fs.mkdirSync(directory, { recursive: false, mode: 0o700 });
  fs.mkdirSync(path.join(directory, "artifacts"), {
    recursive: true,
    mode: 0o700,
  });
  const inputName = path.basename(source);
  const inputDirectory = path.join(directory, "input");
  fs.mkdirSync(inputDirectory, { recursive: true, mode: 0o700 });
  const inputCopy = path.join(inputDirectory, inputName);
  fs.writeFileSync(inputCopy, fs.readFileSync(source), {
    flag: "wx",
    mode: 0o600,
  });
  fs.chmodSync(inputCopy, 0o600);
  const state = {
    version: 1,
    id,
    slug,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    baseHead: base,
    repository: root,
    commonGitDir: commonGitDir(root),
    input: `input/${inputName}`,
    status: "building",
    round: 1,
    budget: {
      maxRepairRounds,
      repairRounds: 0,
      exhausted: false,
    },
    specVersion: 0,
    specHash: null,
    prepared: false,
    worktree: null,
    branch: `factory/${id}`,
    spec: null,
    candidate: null,
    reviews: {},
    decision: null,
    blockReason: null,
    captureProgress: {},
    activeCapture: null,
    activePublication: null,
    publication: emptyPublication(),
    history: [],
  };
  saveState(path.join(directory, "state.json"), state);
  console.log(
    JSON.stringify(
      { id, baseHead: base, state: path.join(directory, "state.json") },
      null,
      2,
    ),
  );
}

function commandPlan(id, specFile) {
  const root = repoRoot();
  withRunLock(id, root, () => {
    const { file, state } = loadState(id, root);
    assertNoActiveOperation(state);
    if (
      state.status !== "building" ||
      state.candidate ||
      Object.keys(state.reviews).length
    )
      fail(
        "Plan can only be set in a building round without a candidate or reviews",
      );
    const spec = readJson(
      path.resolve(process.cwd(), specFile),
      "specification",
    );
    const contextRoot = state.prepared ? assertRunWorktree(state) : root;
    validateSpec(spec, contextRoot);
    const context = snapshotContext(
      state, spec, contextRoot, git, cleanGitEnv(),
    );
    const nextSpecHash = hashSpec(spec);
    const contextChanged = state.contextProvenance?.contentHash !== context.contentHash;
    if (state.specHash && (state.specHash !== nextSpecHash || contextChanged)) {
      if (Object.keys(state.captureProgress).length) {
        state.history.push({
          type: "capture-progress-archived",
          round: state.round,
          specHash: state.specHash,
          nextSpecHash,
          contextChanged,
          previousContext: state.contextProvenance ?? null,
          nextContextHash: context.contentHash,
          captureProgress: state.captureProgress,
          at: new Date().toISOString(),
        });
      }
      state.captureProgress = {};
    }
    state.spec = spec;
    state.publicationRemoteHash = publicationRemoteHash(
      root,
      spec.publication.remote,
    );
    state.specVersion += 1;
    state.specHash = nextSpecHash;
    state.contextProvenance = storeContext(runDir(id, root), state, context);
    storeSpecArtifact(runDir(id, root), state.specVersion, {
      version: state.specVersion,
      specHash: state.specHash,
      spec,
    });
    state.history.push({
      type: "spec-version",
      specVersion: state.specVersion,
      specHash: state.specHash,
      at: new Date().toISOString(),
    });
    saveState(file, state);
    console.log(`Plan recorded for ${id}`);
  });
}

function commandPrepare(id) {
  const invocationRoot = repoRoot();
  withRunLock(id, invocationRoot, () => {
    const { file, state } = loadState(id, invocationRoot);
    assertNoActiveOperation(state);
    if (state.cleanup || state.status === "completed")
      fail(`Run ${id} was cleaned up; create a new factory run instead`);
    const repository = state.repository;
    const worktree = expectedWorktree(state);
    if (state.prepared) {
      assertRunWorktree(state);
      console.log(JSON.stringify({ branch: state.branch, worktree }, null, 2));
      return;
    }
    assertVisibleIndex(repository);
    const status = git(
      repository,
      "status",
      "--porcelain=v1",
      "--untracked-files=all",
    );
    if (status)
      fail(
        "Cannot prepare: the baseline repository must be clean; unrelated changes are not staged, moved, or discarded",
      );
    try {
      execFileSync(
        "git",
        ["check-ignore", "--quiet", path.relative(repository, worktree)],
        {
          cwd: repository,
          stdio: "ignore",
          env: cleanGitEnv(),
        },
      );
    } catch {
      fail(
        "Cannot prepare: .factory/worktrees/<id> must be ignored by the repository",
      );
    }
    const registrations = git(repository, "worktree", "list", "--porcelain")
      .split(/\n\n/)
      .map((entry) => entry.split("\n"));
    const existingRegistration = registrations.find((entry) =>
      entry.some((line) => line === `worktree ${worktree}`),
    );
    const branchRef = `refs/heads/${state.branch}`;
    const existingBranch = git(
      repository,
      "for-each-ref",
      "--format=%(refname)",
      branchRef,
    )
      .split("\n")
      .includes(branchRef);
    if (fs.existsSync(worktree)) {
      if (
        !existingRegistration ||
        !existingRegistration.includes(`branch ${branchRef}`) ||
        git(worktree, "rev-parse", "HEAD") !== state.baseHead ||
        git(repository, "rev-parse", branchRef) !== state.baseHead ||
        git(worktree, "status", "--porcelain=v1", "--untracked-files=all")
      )
        fail(
          "Cannot recover: existing worktree is not the registered run branch at the recorded clean base",
        );
      assertVisibleIndex(worktree);
      state.prepared = true;
      state.worktree = worktree;
      saveState(file, state);
      console.log(
        JSON.stringify(
          { branch: state.branch, worktree, recovered: true },
          null,
          2,
        ),
      );
      return;
    }
    if (existingRegistration || existingBranch)
      fail(
        "Cannot recover: recorded run branch/worktree registration is incomplete or points elsewhere",
      );
    git(
      repository,
      "worktree",
      "add",
      "-b",
      state.branch,
      worktree,
      state.baseHead,
    );
    state.prepared = true;
    state.worktree = worktree;
    saveState(file, state);
    console.log(JSON.stringify({ branch: state.branch, worktree }, null, 2));
  });
}

function commandCapture(id, target, phase, command, args) {
  if (!new Set(["red", "green", "check", "post-push"]).has(phase))
    fail("capture phase must be red, green, check, or post-push");
  assertString(command, "capture executable");
  if (args.some((argument) => typeof argument !== "string"))
    fail("capture arguments must be strings");
  const root = repoRoot();
  const intent = withRunLock(id, root, () => {
    const { file, state } = loadState(id, root);
    assertNoActiveOperation(state);
    if (!state.spec || !state.prepared)
      fail("capture requires a planned and prepared run");
    const worktree = assertRunWorktree(state);
    const before = currentSnapshot(worktree, {
      requireClean: target === "gate" || phase === "check",
    });
    let plan;
    if (target === "gate") {
      if (!new Set(["check", "post-push"]).has(phase))
        fail("gate captures use check or post-push phase");
      if (
        command !== "npm" ||
        JSON.stringify(args) !== JSON.stringify(["run", "check:all"])
      )
        fail(
          "gate capture must execute npm run check:all as an argument array",
        );
      if (phase === "post-push") {
        if (
          state.publication.stage !== "pushed" ||
          state.publication.pushedSha !== before.head
        )
          fail(
            "post-push capture requires the pushed publication SHA at current HEAD",
          );
      }
    } else {
      const task = state.spec.tasks.find((entry) => entry.id === target);
      if (!task) fail(`Unknown capture task ${target}`);
      if (task.runtime && !new Set(["red", "green", "check"]).has(phase))
        fail(
          `Runtime task ${target} captures use red, green, or final check phase`,
        );
      if (!task.runtime && phase !== "check")
        fail(`Non-runtime task ${target} captures use check phase`);
      plan = task.runtime ? task.testPlan : task.structuralPlan;
      if (
        command !== plan.command ||
        JSON.stringify(args) !== JSON.stringify(plan.args)
      )
        fail(
          `capture command for ${target} must exactly match its versioned plan`,
        );
      const progress = state.captureProgress[target] ?? {};
      if (state.status !== "building")
        fail("Task captures require building status; invalidate a frozen candidate before repairs");
      if (task.runtime && phase === "red" && progress.greenCaptureId)
        fail(
          `Task ${target} cannot replace RED after GREEN has started; preserve test-first history`,
        );
      if (task.runtime && phase === "green") {
        if (!progress.redCaptureId)
          fail(`Task ${target} green capture requires its red capture first`);
        const red = loadCapture(runDir(id, root), progress.redCaptureId);
        if (
          red.command !== command ||
          JSON.stringify(red.args) !== JSON.stringify(args) ||
          red.phase !== "red"
        )
          fail(
            `Task ${target} red and green captures must use the same command and arguments`,
          );
      }
      if (task.runtime && phase === "check") {
        if (!progress.greenCaptureId)
          fail(
            `Task ${target} final verification requires its GREEN capture first`,
          );
      }
    }
    const captureId = randomUUID();
    const nonce = randomUUID();
    const directory = path.join(runDir(id, root), "artifacts", "captures");
    const active = {
      id: captureId,
      nonce,
      runId: id,
      round: state.round,
      specHash: state.specHash,
      target,
      phase,
      command,
      args,
      cwd: worktree,
      host: os.hostname(),
      pid: process.pid,
      childPid: null,
      processGroupId: null,
      operation: "capture",
      startedAt: new Date().toISOString(),
      before,
      launchFile: path.join(directory, `.${captureId}.launch.json`),
      launchClaimFile: path.join(directory, `${captureId}.launch-claim.json`),
      workerResultFile: path.join(directory, `${captureId}.worker-result.json`),
      temporaryStdout: path.join(directory, `.${captureId}.stdout.part`),
      temporaryStderr: path.join(directory, `.${captureId}.stderr.part`),
    };
    state.activeCapture = active;
    state.history.push({
      type: "capture-intent",
      captureId,
      target,
      phase,
      at: active.startedAt,
    });
    saveState(file, state);
    return active;
  });

  const runDirectory = runDir(id, root);
  const execution = executeCapture(intent.command, intent.args, intent.cwd, {
    launchFile: intent.launchFile,
    claimFile: intent.launchClaimFile,
    resultFile: intent.workerResultFile,
    stdoutFile: intent.temporaryStdout,
    stderrFile: intent.temporaryStderr,
    nonce: intent.nonce,
    onStarted(childPid) {
      withRunLock(id, root, () => {
        const { file, state } = loadState(id, root);
        if (state.activeCapture?.nonce !== intent.nonce)
          fail("Capture intent changed before its executable started");
        state.activeCapture.childPid = childPid;
        state.activeCapture.processGroupId =
          process.platform === "win32" ? null : childPid;
        saveState(file, state);
      });
    },
  });

  return execution.then(
    (result) => {
      const after = currentSnapshot(intent.cwd, {
        requireClean: intent.target === "gate" || intent.phase === "check",
      });
      const record = storeCapture(runDirectory, {
        ...result,
        id: intent.id,
        runId: intent.runId,
        round: intent.round,
        specHash: intent.specHash,
        target: intent.target,
        phase: intent.phase,
        command: intent.command,
        args: intent.args,
        cwd: intent.cwd,
        before: intent.before,
        after,
        stdout: fs.readFileSync(intent.temporaryStdout),
        stderr: fs.readFileSync(intent.temporaryStderr),
      });
      fs.rmSync(intent.temporaryStdout, { force: true });
      fs.rmSync(intent.temporaryStderr, { force: true });
      withRunLock(id, root, () => {
        const { file, state } = loadState(id, root);
        if (state.activeCapture?.nonce !== intent.nonce)
          fail(
            `Capture ${intent.id} completed but its matching intent is no longer active`,
          );
        recordCaptureCompletion(state, record);
        state.activeCapture = null;
        state.history.push({
          type: "capture-result",
          captureId: record.id,
          sha256: record.sha256,
          target: record.target,
          phase: record.phase,
          exitCode: record.exitCode,
          at: record.completedAt,
        });
        saveState(file, state);
      });
      console.log(JSON.stringify(record, null, 2));
    },
    (error) => {
      fail(
        `Capture ${intent.id} did not produce phase evidence. Inspect status and its launch claim, then recover-capture ${id} ${intent.id} ${intent.nonce} "<reconciled process evidence>" before retrying. ${error.message}`,
      );
    },
  );
}

function recordCaptureCompletion(state, record) {
  if (record.target === "gate") return;
  const progress = (state.captureProgress[record.target] ??= {});
  if (record.phase === "red") progress.redCaptureId = record.id;
  else if (record.phase === "green") {
    progress.greenCaptureId = record.id;
    delete progress.verificationCaptureId;
  }
  else if (record.phase === "check") {
    const task = state.spec.tasks.find((entry) => entry.id === record.target);
    if (task?.runtime) progress.verificationCaptureId = record.id;
    else progress.structuralCaptureId = record.id;
  }
}

function fileSha256(file) {
  return createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

function atomicCopyOrVerify(source, destination) {
  const expected = fileSha256(source);
  if (fs.existsSync(destination)) {
    if (fileSha256(destination) !== expected)
      fail(
        `Recovery artifact ${destination} exists with different content; preserve it for manual inspection`,
      );
    return expected;
  }
  const temporary = `${destination}.${process.pid}.${randomUUID()}.tmp`;
  let owned = false;
  try {
    const descriptor = fs.openSync(temporary, "wx", 0o600);
    owned = true;
    fs.closeSync(descriptor);
    fs.copyFileSync(source, temporary);
    if (fileSha256(temporary) !== expected)
      fail(`Temporary recovery copy for ${destination} failed its hash check`);
    try {
      fs.linkSync(temporary, destination);
    } catch (error) {
      if (error.code !== "EEXIST" || fileSha256(destination) !== expected)
        throw error;
    }
    return expected;
  } finally {
    if (owned && fs.existsSync(temporary)) fs.rmSync(temporary);
  }
}

function commandRecoverCapture(id, captureId, nonce, reason) {
  assertString(nonce, "capture recovery nonce");
  assertString(reason, "capture recovery reason");
  const root = repoRoot();
  withRunLock(id, root, () => {
    const { file, state } = loadState(id, root);
    const active = state.activeCapture;
    if (!active) {
      if (
        state.history.some(
          (event) =>
            event.captureId === captureId && event.type === "capture-result",
        )
      ) {
        console.log(
          JSON.stringify(
            { id, captureId, status: "already-recorded" },
            null,
            2,
          ),
        );
        return;
      }
      if (
        state.history.some(
          (event) =>
            event.captureId === captureId && event.type === "capture-abandoned",
        )
      ) {
        console.log(
          JSON.stringify(
            { id, captureId, status: "already-abandoned" },
            null,
            2,
          ),
        );
        return;
      }
      fail(`Run ${id} has no active capture to recover`);
    }
    if (active.id !== captureId || active.nonce !== nonce)
      fail("Capture recovery ID or nonce does not match the active intent");
    if (active.host !== os.hostname())
      fail(
        "Capture owner is on another host; process liveness cannot be established, so manual recovery is required",
      );
    if (processAlive(active.pid))
      fail("Capture owner is still active; recovery cannot proceed");
    if (!active.launchClaimFile)
      fail(
        "This capture predates launch permits and cannot be recovered automatically; use manual process evidence",
      );
    const claim =
      readCaptureLaunchClaim(active.launchClaimFile, nonce) ??
      revokeCaptureLaunch(
        active.launchClaimFile,
        nonce,
        "Recovery revoked a launch that had not claimed its permit",
      );
    if (claim.status === "claimed") {
      if (claim.host !== os.hostname())
        fail(
          "Capture worker is on another host; process liveness cannot be established",
        );
      if (
        process.platform === "win32" ||
        !Number.isInteger(claim.processGroupId)
      )
        fail(
          "Capture worker process-tree liveness cannot be established on this host; manual recovery is required",
        );
      if (processAlive(claim.pid) || processGroupAlive(claim.processGroupId))
        fail(
          "Capture worker or its process group is still active; stop that exact process group and retry recovery",
        );
    } else if (claim.status !== "revoked") {
      fail(
        "Capture launch claim has unknown state; manual recovery is required",
      );
    }

    const directory = runDir(id, root);
    const recordFile = path.join(
      directory,
      "artifacts",
      "captures",
      `${captureId}.json`,
    );
    if (fs.existsSync(recordFile)) {
      const record = loadCapture(directory, captureId);
      recordCaptureCompletion(state, record);
      fs.rmSync(active.temporaryStdout, { force: true });
      fs.rmSync(active.temporaryStderr, { force: true });
      state.history.push({
        type: "capture-result",
        captureId,
        sha256: record.sha256,
        target: record.target,
        phase: record.phase,
        exitCode: record.exitCode,
        recovered: true,
        at: new Date().toISOString(),
      });
    } else {
      const recoveryDirectory = path.join(directory, "artifacts", "recovery");
      fs.mkdirSync(recoveryDirectory, { recursive: true });
      const manifestFile = path.join(
        recoveryDirectory,
        `capture-${captureId}.json`,
      );
      const priorManifest = fs.existsSync(manifestFile)
        ? readJson(manifestFile, "capture recovery manifest")
        : null;
      if (
        priorManifest &&
        (priorManifest.runId !== id ||
          priorManifest.captureId !== captureId ||
          priorManifest.nonce !== nonce)
      )
        fail("Capture recovery manifest identity does not match active intent");
      const outputs = {};
      for (const [name, source] of [
        ["stdout", active.temporaryStdout],
        ["stderr", active.temporaryStderr],
        ["workerResult", active.workerResultFile],
      ]) {
        const destination = path.join(
          recoveryDirectory,
          `capture-${captureId}.${name}.orphan`,
        );
        if (fs.existsSync(source)) {
          outputs[name] = {
            path: path.relative(directory, destination),
            sha256: atomicCopyOrVerify(source, destination),
          };
        } else if (priorManifest?.outputs?.[name]) {
          const prior = priorManifest.outputs[name];
          const priorPath = path.resolve(directory, prior.path);
          if (
            !fs.existsSync(priorPath) ||
            fileSha256(priorPath) !== prior.sha256
          )
            fail(`Previously recovered ${name} output is missing or changed`);
          outputs[name] = prior;
        }
      }
      const manifest = {
        runId: id,
        captureId,
        nonce,
        reason: priorManifest?.reason ?? reason,
        owner: {
          host: claim.host ?? active.host,
          pid: active.pid,
          childPid: claim.pid ?? active.childPid,
          processGroupId: claim.processGroupId ?? active.processGroupId,
        },
        operation: {
          target: active.target,
          phase: active.phase,
          command: active.command,
          args: active.args,
        },
        before: active.before,
        after: currentSnapshot(active.cwd, { requireClean: false }),
        outputs,
        status: "abandoned",
        recoveredAt: priorManifest?.recoveredAt ?? new Date().toISOString(),
      };
      if (priorManifest) {
        if (JSON.stringify(priorManifest.outputs) !== JSON.stringify(outputs))
          fail("Recovered output hashes disagree with the saved manifest");
      } else {
        writeJsonAtomic(manifestFile, manifest);
      }
      state.history.push({
        type: "capture-abandoned",
        captureId,
        reason,
        manifest: `artifacts/recovery/capture-${captureId}.json`,
        at: new Date().toISOString(),
      });
    }
    state.activeCapture = null;
    saveState(file, state);
    fs.rmSync(active.temporaryStdout, { force: true });
    fs.rmSync(active.temporaryStderr, { force: true });
    console.log(
      JSON.stringify({ id, captureId, status: "reconciled" }, null, 2),
    );
  });
}

function commandCandidate(id, reportFile) {
  const root = repoRoot();
  withRunLock(id, root, () => {
    const { file, state } = loadState(id, root);
    assertNoActiveOperation(state);
    if (!state.spec) fail("Record a plan before submitting a candidate");
    if (!state.prepared || state.status !== "building")
      fail(`Cannot submit a candidate while run status is ${state.status}`);
    if (Object.keys(state.reviews).length)
      fail("Current round already has review reports");
    const worktree = assertRunWorktree(state);
    const snapshot = currentSnapshot(worktree);
    const report = readJson(
      path.resolve(process.cwd(), reportFile),
      "candidate report",
    );
    validateCandidate(report, state, snapshot);
    storeArtifact(runDir(id, root), "candidate.json", {
      ...report,
      mergeHeads: snapshot.mergeHeads,
    });
    state.candidate = {
      round: state.round,
      tree: snapshot.tree,
      head: snapshot.head,
      mergeHeads: snapshot.mergeHeads,
      report,
      submittedAt: new Date().toISOString(),
    };
    state.reviews = {};
    state.status = "reviewing";
    state.history.push({
      type: "candidate",
      round: state.round,
      tree: snapshot.tree,
      head: snapshot.head,
      sessionId: report.builderSessionId,
      at: new Date().toISOString(),
    });
    saveState(file, state);
    console.log(
      `Candidate recorded for ${id}, round ${state.round}, tree ${snapshot.tree}`,
    );
  });
}

function commandReview(id, role, reportFile) {
  const root = repoRoot();
  withRunLock(id, root, () => {
    const { file, state } = loadState(id, root);
    assertNoActiveOperation(state);
    if (state.status !== "reviewing" || !state.candidate)
      fail("A candidate must be submitted before reviews");
    if (!ROLES.includes(role))
      fail(`Reviewer role must be one of: ${ROLES.join(", ")}`);
    if (state.reviews[role])
      fail(`A ${role} review is already recorded for this round`);
    const worktree = assertRunWorktree(state);
    const snapshot = currentSnapshot(worktree);
    const report = readJson(
      path.resolve(process.cwd(), reportFile),
      "review report",
    );
    validateCandidate(state.candidate.report, state, snapshot, {
      allowRecordedSession: true,
    });
    validateReview(report, state, role, snapshot);
    storeArtifact(runDir(id, root), `${role}.json`, report);
    state.reviews[role] = report;
    state.history.push({
      type: "review",
      role,
      round: state.round,
      tree: report.tree,
      sessionId: report.sessionId,
      verdict: report.verdict,
      at: new Date().toISOString(),
    });
    saveState(file, state);
    console.log(`${role} review recorded for ${id}, round ${state.round}`);
  });
}

function commandDecide(id, reportFile) {
  const root = repoRoot();
  withRunLock(id, root, () => {
    const { file, state } = loadState(id, root);
    assertNoActiveOperation(state);
    if (state.status !== "reviewing" || !state.candidate)
      fail("A candidate under review is required before deciding");
    const worktree = assertRunWorktree(state);
    const snapshot = currentSnapshot(worktree);
    const report = readJson(
      path.resolve(process.cwd(), reportFile),
      "approver report",
    );
    validateDecision(report, state, snapshot);
    storeArtifact(runDir(id, root), "decision.json", report);
    state.decision = report;
    state.history.push({
      type: "decision",
      round: state.round,
      verdict: report.verdict,
      tree: report.tree,
      sessionId: report.sessionId,
      at: new Date().toISOString(),
    });
    if (report.verdict === "approve") {
      state.status = "approved";
    } else if (report.verdict === "blocked") {
      state.status = "blocked";
      state.blockReason = report.reason ?? "Approver marked run blocked";
    } else if (
      state.budget.repairRounds >= state.budget.maxRepairRounds
    ) {
      state.status = "blocked";
      state.budget.exhausted = true;
      state.blockReason = `Repair budget exhausted after ${state.budget.repairRounds} round(s); explicit user authorization and resume are required to continue`;
      state.history.push({
        type: "budget-exhausted",
        round: state.round,
        maxRepairRounds: state.budget.maxRepairRounds,
        at: new Date().toISOString(),
      });
    } else {
      state.budget.repairRounds += 1;
      archiveRound(state);
      state.round += 1;
      state.status = "building";
    }
    saveState(file, state);
    console.log(
      `Run ${id} is ${state.status}${state.status === "building" ? ` for round ${state.round}` : ""}`,
    );
  });
}

function commandInvalidate(id, reason) {
  assertString(reason, "invalidation reason");
  const root = repoRoot();
  withRunLock(id, root, () => {
    const { file, state } = loadState(id, root);
    assertNoActiveOperation(state);
    assertPublicationNotIntegrated(state, "invalidated");
    if (state.status !== "reviewing" && state.status !== "approved")
      fail("invalidate is allowed only while reviewing or after approval");
    state.history.push({
      type: "invalidation",
      round: state.round,
      reason,
      at: new Date().toISOString(),
    });
    archiveRound(state);
    state.round += 1;
    state.status = "building";
    state.blockReason = null;
    state.publication = emptyPublication(state.publication.history);
    saveState(file, state);
    console.log(`Run ${id} invalidated for round ${state.round}`);
  });
}

function commandBlock(id, reason) {
  assertString(reason, "block reason");
  const root = repoRoot();
  withRunLock(id, root, () => {
    const { file, state } = loadState(id, root);
    assertNoActiveOperation(state);
    assertPublicationNotIntegrated(state, "blocked");
    if (state.status === "blocked") fail("Run is already blocked");
    state.status = "blocked";
    state.blockReason = reason;
    state.history.push({
      type: "block",
      round: state.round,
      reason,
      at: new Date().toISOString(),
    });
    saveState(file, state);
    console.log(`Run ${id} blocked`);
  });
}

function commandResume(id, reason) {
  assertString(reason, "resume reason");
  const root = repoRoot();
  withRunLock(id, root, () => {
    const { file, state } = loadState(id, root);
    assertNoActiveOperation(state);
    assertPublicationNotIntegrated(state, "resumed");
    if (state.status !== "blocked") fail("Only a blocked run can be resumed");
    const previousMaxRepairRounds = state.budget.maxRepairRounds;
    const extendedBudget = state.budget.exhausted === true;
    if (extendedBudget) {
      state.budget.maxRepairRounds += 1;
      state.budget.exhausted = false;
    }
    state.history.push({
      type: "resume",
      fromRound: state.round,
      reason,
      ...(extendedBudget
        ? {
            budgetExtendedFrom: previousMaxRepairRounds,
            budgetExtendedTo: state.budget.maxRepairRounds,
          }
        : {}),
      at: new Date().toISOString(),
    });
    archiveRound(state);
    state.round += 1;
    state.status = "building";
    state.blockReason = null;
    state.publication = emptyPublication(state.publication.history);
    saveState(file, state);
    console.log(`Run ${id} resumed for round ${state.round}`);
  });
}

function commandAssertApproved(id) {
  const root = repoRoot();
  withRunLock(id, root, () => {
    const { state } = loadState(id, root);
    assertNoActiveOperation(state);
    if (
      state.status !== "approved" ||
      !state.decision ||
      state.decision.verdict !== "approve"
    )
      fail(`Run ${id} is not approved`);
    if (
      !state.spec ||
      !state.candidate ||
      state.candidate.round !== state.round
    )
      fail("Approved run has invalid spec/candidate state");
    const worktree = assertRunWorktree(state);
    const snapshot = currentSnapshot(worktree);
    if (
      snapshot.tree !== state.candidate.tree ||
      snapshot.head !== state.candidate.head
    )
      fail("Approved candidate tree/HEAD changed");
    validateCandidate(state.candidate.report, state, snapshot, {
      allowRecordedSession: true,
    });
    validateDecision(state.decision, state, snapshot);
    console.log(
      JSON.stringify(
        {
          approved: true,
          id,
          round: state.round,
          tree: snapshot.tree,
          head: snapshot.head,
        },
        null,
        2,
      ),
    );
  });
}

function commitReceipt(worktree, commit, tree) {
  return git(worktree, "show", "-s", "--format=%B", commit)
    .split(/\r?\n/)
    .includes(`Local-Validation: v1 ${tree}`);
}

function treeContent(worktree, tree) {
  const entries = new Map();
  for (const line of git(worktree, "ls-tree", "-r", tree)
    .split("\n")
    .filter(Boolean)) {
    const separator = line.indexOf("\t");
    const metadata = line.slice(0, separator).split(/\s+/);
    entries.set(line.slice(separator + 1), `${metadata[0]}:${metadata[2]}`);
  }
  return entries;
}

function verifyDeliveryCommit(state, id, root, sha) {
  if (
    state.status !== "approved" ||
    !state.decision ||
    state.decision.verdict !== "approve"
  )
    fail(`Run ${id} is not approved`);
  if (!state.candidate || state.candidate.round !== state.round)
    fail("Approved run has invalid candidate state");
  if (!/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/i.test(sha))
    fail("A full commit SHA is required");
  const worktree = assertRunWorktree(state);
  const snapshot = currentSnapshot(worktree);
  if (snapshot.tree !== state.candidate.tree)
    fail("Current staged tree does not match the approved candidate tree");
  if (snapshot.head !== sha)
    fail("Current HEAD does not match the supplied commit SHA");
  const commitTree = git(worktree, "rev-parse", `${sha}^{tree}`);
  if (commitTree !== state.candidate.tree)
    fail("Commit tree does not match the approved candidate tree");
  const existingSnapshot = sha === state.candidate.head;
  if (
    snapshot.mergeHeads.length ||
    (existingSnapshot && state.candidate.mergeHeads.length)
  )
    fail("Pending merge must be completed before verifying a delivery commit");
  let commits;
  let form;
  if (existingSnapshot) {
    commits = [
      {
        sha,
        tree: commitTree,
        receipt: commitReceipt(worktree, sha, commitTree),
      },
    ];
    form = "existing-snapshot";
  } else {
    const chain = git(
      worktree,
      "rev-list",
      "--first-parent",
      "--reverse",
      `${state.candidate.head}..${sha}`,
    )
      .split("\n")
      .filter(Boolean);
    if (chain.length === 0 || chain.at(-1) !== sha)
      fail(
        "Delivery commit is not a linear descendant of the approved candidate HEAD",
      );
    const finalEntries = treeContent(worktree, state.candidate.tree);
    let previous = state.candidate.head;
    commits = [];
    for (const commit of chain) {
      const tree = git(worktree, "rev-parse", `${commit}^{tree}`);
      const parents = git(worktree, "rev-list", "--parents", "-n", "1", commit)
        .split(/\s+/)
        .slice(1);
      if (parents[0] !== previous)
        fail(
          "Commit first parent does not match the approved candidate HEAD or preceding delivery commit",
        );
      if (commit === sha) {
        if (
          JSON.stringify(parents.slice(1)) !==
          JSON.stringify(state.candidate.mergeHeads)
        )
          fail("Delivery commit parents do not match the reviewed merge heads");
      } else if (parents.length !== 1) {
        fail("Intermediate delivery commits must be linear and must not merge");
      }
      if (commit !== sha) {
        for (const [file, content] of treeContent(worktree, tree))
          if (finalEntries.get(file) !== content)
            fail(
              `Intermediate commit ${commit} contains unreviewed content at ${file}; split only content that survives unchanged into the reviewed final tree`,
            );
      }
      commits.push({
        sha: commit,
        tree,
        receipt: commitReceipt(worktree, commit, tree),
      });
      previous = commit;
    }
    form = chain.length === 1 ? "delivery-commit" : "delivery-chain";
  }
  const reviewedSnapshot = {
    tree: state.candidate.tree,
    head: state.candidate.head,
    mergeHeads: state.candidate.mergeHeads,
  };
  validateCandidate(state.candidate.report, state, reviewedSnapshot, {
    allowRecordedSession: true,
  });
  validateDecision(state.decision, state, reviewedSnapshot);
  return {
    verified: true,
    id,
    sha,
    tree: commitTree,
    form,
    commits,
    receipt: commits.at(-1)?.receipt === true,
  };
}

function commandVerifyCommit(id, sha) {
  const root = repoRoot();
  withRunLock(id, root, () => {
    const { state } = loadState(id, root);
    assertNoActiveOperation(state);
    console.log(
      JSON.stringify(verifyDeliveryCommit(state, id, root, sha), null, 2),
    );
  });
}

function commandBatch(id, captureId) {
  const root = repoRoot();
  withRunLock(id, root, () => {
    const { state } = loadState(id, root);
    assertNoActiveOperation(state);
    if (
      state.status !== "approved" ||
      !state.decision ||
      state.decision.verdict !== "approve"
    )
      fail(`Run ${id} is not approved`);
    if (!state.candidate || state.candidate.round !== state.round)
      fail("Approved run has invalid candidate state");
    const worktree = assertRunWorktree(state);
    const snapshot = currentSnapshot(worktree);
    if (snapshot.tree !== state.candidate.tree)
      fail("Current staged tree does not match the approved candidate tree");
    if (
      snapshot.mergeHeads.length ||
      state.candidate.mergeHeads.length
    )
      fail("Pending merge must be completed before batch validation");
    const latestGate = state.history.findLast(
      (event) =>
        event.type === "capture-result" &&
        event.target === "gate" &&
        event.phase === "check",
    );
    if (latestGate?.captureId !== captureId)
      fail(
        "Batch validation requires the latest gate check capture, including failed retries",
      );
    const capture = loadCapture(runDir(id, root), captureId);
    if (
      capture.runId !== id ||
      capture.round !== state.round ||
      capture.specHash !== state.specHash ||
      capture.target !== "gate" ||
      capture.phase !== "check" ||
      capture.command !== "npm" ||
      capture.cwd !== state.worktree ||
      JSON.stringify(capture.args) !== JSON.stringify(["run", "check:all"]) ||
      capture.before.tree !== state.candidate.tree ||
      capture.after.tree !== state.candidate.tree ||
      capture.before.head !== state.candidate.head ||
      capture.after.head !== state.candidate.head
    )
      fail(
        "Batch validation capture does not bind the approved candidate tree and HEAD",
      );
    if (
      capture.exitCode !== 0 ||
      capture.signal ||
      capture.error ||
      (capture.warningCount ?? 0) > 0
    )
      fail("Batch validation capture must pass without warnings, signals or errors");
    const receipt = writeBatchReceipt(worktree, {
      tree: state.candidate.tree,
      source: "factory-gate",
      captureId,
      createdAt: new Date().toISOString(),
    });
    console.log(
      JSON.stringify(
        {
          batch: true,
          id,
          tree: state.candidate.tree,
          captureId,
          receipt,
        },
        null,
        2,
      ),
    );
  });
}

function remoteRefSha(root, remote, ref) {
  const urls = git(root, "remote", "get-url", "--push", "--all", remote)
    .split("\n")
    .filter(Boolean);
  if (urls.length === 0) fail(`Configured remote ${remote} has no push URL`);
  const shas = urls.map((url) => {
    let output;
    try {
      output = execFileSync("git", ["ls-remote", url, ref], {
        cwd: root,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
        env: cleanGitEnv(),
      }).trimEnd();
    } catch {
      fail(`Could not inspect configured remote ${remote} ref ${ref}`);
    }
    const line = output.split("\n").find((entry) => entry.endsWith(`\t${ref}`));
    return line?.split(/\s+/)[0] ?? null;
  });
  return shas.length && shas.every((sha) => sha === shas[0]) ? shas[0] : null;
}

function assertIntegrationLease(root, id, nonce) {
  assertString(nonce, "integration lock nonce");
  const lockPath = path.join(factoryDir(root), "global-lock");
  if (!fs.existsSync(lockPath))
    fail(`Integrated publication requires the integration lock at ${lockPath}`);
  const owner = readCoordinatorLease(lockPath);
  if (
    owner.runId !== id ||
    owner.nonce !== nonce ||
    owner.kind !== "coordinator-lease" ||
    owner.pidRole !== "explicit-coordinator-owner" ||
    owner.pidSource !== "lock-command-argument" ||
    !Number.isInteger(owner.commandPid)
  )
    fail(
      `Integrated publication requires the matching coordinator integration lock nonce at ${lockPath}`,
    );
  if (owner.host !== os.hostname())
    fail(
      `Integration lock at ${lockPath} belongs to another host; inspect it manually before integration`,
    );
  if (!processAlive(owner.pid))
    fail(
      `Coordinator lease owner PID at ${lockPath} is no longer live; do not infer that its session ended from the helper PID; use manual integration recovery`,
    );
}

function hostedCheckEvidence(state, sha, evidenceFile) {
  const hosted = state.spec.publication.hostedChecks;
  if (hosted.state === "not-configured") {
    if (evidenceFile)
      fail(
        "Do not supply hosted-check results when the spec explicitly records not-configured",
      );
    return {
      state: "not-configured",
      evidence: hosted.evidence,
    };
  }
  if (!evidenceFile)
    fail(
      "Configured required hosted checks need a checks.json evidence file for the exact SHA",
    );
  const report = readJson(
    path.resolve(process.cwd(), evidenceFile),
    "hosted-check evidence",
  );
  for (const key of Object.keys(report))
    if (!new Set(["sha", "source", "observedAt", "checks"]).has(key))
      fail(`Unknown hosted-check evidence field ${key}`);
  if (report.sha !== sha)
    fail("Hosted-check evidence SHA does not match the validated commit");
  assertString(report.source, "hosted-check evidence source");
  try {
    if (!new Set(["http:", "https:"]).has(new URL(report.source).protocol))
      fail("hosted-check evidence source must be an HTTP(S) URL");
  } catch (error) {
    fail(`hosted-check evidence source must be a valid URL: ${error.message}`);
  }
  isoTime(report.observedAt, "hosted-check evidence observedAt");
  if (!Array.isArray(report.checks))
    fail("hosted-check evidence checks must be an array");
  const checks = new Map();
  for (const [index, checkValue] of report.checks.entries()) {
    const check = checkValue;
    if (!check || typeof check !== "object" || Array.isArray(check))
      fail(`hosted-check evidence checks[${index}] must be an object`);
    for (const key of Object.keys(check))
      if (!new Set(["name", "sha", "state", "url"]).has(key))
        fail(`Unknown hosted check field ${key}`);
    assertString(check.name, `hosted check ${index}.name`);
    assertString(check.url, `hosted check ${check.name}.url`);
    try {
      if (!new Set(["http:", "https:"]).has(new URL(check.url).protocol))
        fail(`hosted check ${check.name}.url must be an HTTP(S) URL`);
    } catch (error) {
      fail(
        `hosted check ${check.name}.url must be a valid URL: ${error.message}`,
      );
    }
    if (check.sha !== sha || check.state !== "success")
      fail(
        `Hosted check ${check.name} must report success for exact SHA ${sha}`,
      );
    if (checks.has(check.name)) fail(`Duplicate hosted check ${check.name}`);
    checks.set(check.name, check);
  }
  for (const required of hosted.required)
    if (!checks.has(required))
      fail(`Missing required hosted check ${required}`);
  const serialized = `${JSON.stringify(report, null, 2)}\n`;
  const evidenceHash = createHash("sha256").update(serialized).digest("hex");
  const artifact = `artifacts/publication/hosted-checks-${sha}-${evidenceHash}.json`;
  const artifactPath = path.join(runDir(state.id, state.repository), artifact);
  // Publish the complete report atomically. A crash leaves only a private temp
  // file, never a truncated immutable artifact; retries verify EEXIST content.
  try {
    writeImmutable(artifactPath, serialized);
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    if (fs.readFileSync(artifactPath, "utf8") !== serialized)
      fail(
        "Hosted-check evidence for this SHA already exists and is immutable",
      );
  }
  return {
    state: "reported-passed",
    evidence: artifact,
    sha256: evidenceHash,
    required: hosted.required,
    source: report.source,
    observedAt: report.observedAt,
  };
}

function findPostPushGate(state, sha) {
  const directory = path.join(
    runDir(state.id, state.repository),
    "artifacts",
    "captures",
  );
  if (!fs.existsSync(directory)) fail("No captured post-push gate exists");
  const matching = fs
    .readdirSync(directory)
    .filter((name) => name.endsWith(".json") && ID_RE.test(name.slice(0, -5)))
    .map((name) =>
      loadCapture(runDir(state.id, state.repository), name.slice(0, -5)),
    )
    .filter(
      (capture) =>
        capture.runId === state.id &&
        capture.round === state.round &&
        capture.specHash === state.specHash &&
        capture.target === "gate" &&
        capture.phase === "post-push" &&
        capture.command === "npm" &&
        capture.cwd === state.worktree &&
        JSON.stringify(capture.args) === JSON.stringify(["run", "check:all"]) &&
        capture.before.head === sha &&
        capture.after.head === sha &&
        capture.before.tree === state.candidate.tree &&
        capture.after.tree === state.candidate.tree &&
        Date.parse(capture.startedAt) >= Date.parse(state.publication.pushedAt),
    )
    .sort(
      (left, right) =>
        Date.parse(right.completedAt) - Date.parse(left.completedAt),
    );
  if (matching.length === 0)
    fail(
      "validated publication requires a post-push check:all capture for the exact SHA",
    );
  const newest = matching[0];
  if (
    newest.exitCode !== 0 ||
    newest.signal !== null ||
    newest.error !== null ||
    newest.warningCount !== 0
  )
    fail(
      "validated publication requires the newest matching post-push check:all for the exact SHA to be a successful, zero-warning capture with no signal or tool error",
    );
  return newest;
}

function publicationSha(publication, stage) {
  return {
    committed: publication.commitSha,
    pushed: publication.pushedSha,
    validated: publication.validatedSha,
    integrated: publication.integratedSha,
  }[stage];
}

function commandCleanup(id) {
  const root = repoRoot();
  withRunLock(id, root, () => {
    const { file, state } = loadState(id, root);
    assertNoActiveOperation(state);
    if (state.cleanup) {
      if (!state.cleanup.branchDeleted) {
        try {
          git(
            state.repository,
            "update-ref",
            "-d",
            `refs/heads/${state.branch}`,
          );
          state.cleanup.branchDeleted = true;
          saveState(file, state);
        } catch {
          // The worktree is already removed; a merged local branch can remain
          // and is reported instead of blocking cleanup recovery.
        }
      }
      console.log(
        JSON.stringify({ id, cleaned: true, ...state.cleanup }, null, 2),
      );
      return;
    }
    const lockPath = path.join(factoryDir(root), "global-lock");
    let ownsLock = false;
    if (fs.existsSync(lockPath)) {
      try {
        ownsLock = readCoordinatorLease(lockPath).runId === id;
      } catch {
        // A malformed or foreign lock is not this cleanup's ownership.
      }
    }
    if (ownsLock)
      fail("Release this run's integration lock with unlock before cleanup");
    if (
      state.publication.stage !== "integrated" ||
      !state.publication.integratedSha
    )
      fail("Cleanup requires an integrated publication");
    if (!state.candidate)
      fail("Cleanup requires the integrated run's approved candidate identity");
    const integratedSha = state.publication.integratedSha;
    assertPublicationRemote(state, root);
    const { remote, target } = state.spec.publication;
    if (remoteRefSha(root, remote, `refs/heads/${target}`) !== integratedSha)
      fail(
        "Remote target no longer points at the integrated SHA; inspect before cleanup",
      );
    const worktree = assertRunWorktree(state);
    const snapshot = currentSnapshot(worktree);
    if (snapshot.head !== integratedSha)
      fail("Run worktree HEAD does not match the integrated SHA");
    if (snapshot.tree !== state.candidate.tree)
      fail("Run worktree tree does not match the approved candidate tree");
    if (snapshot.mergeHeads.length)
      fail("Run worktree has a pending merge; complete or abort it before cleanup");
    if (snapshot.branch !== state.branch)
      fail("Run worktree is not on the recorded run branch");
    git(state.repository, "worktree", "remove", "--force", worktree);
    let branchDeleted = true;
    try {
      git(state.repository, "update-ref", "-d", `refs/heads/${state.branch}`);
    } catch {
      branchDeleted = false;
    }
    const at = new Date().toISOString();
    state.cleanup = {
      at,
      worktree,
      branch: state.branch,
      integratedSha,
      worktreeRemoved: true,
      branchDeleted,
    };
    state.status = "completed";
    state.prepared = false;
    state.history.push({
      type: "cleanup",
      round: state.round,
      worktree,
      branch: state.branch,
      integratedSha,
      branchDeleted,
      at,
    });
    saveState(file, state);
    console.log(
      JSON.stringify({ id, cleaned: true, ...state.cleanup }, null, 2),
    );
  });
}

function commandPublication(id, stage, sha, nonce, hostedFile) {
  const order = [
    "unpublished",
    "committed",
    "pushed",
    "validated",
    "integrated",
  ];
  if (!order.slice(1).includes(stage))
    fail(
      "publication stage must be committed, pushed, validated, or integrated",
    );
  if (!/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/i.test(sha))
    fail("publication requires a full commit SHA");
  const root = repoRoot();
  const intent = withRunLock(id, root, () => {
    const { file, state } = loadState(id, root);
    if (!state.spec?.publication)
      fail("Publication requires a strict planned target");
    if (state.activeCapture)
      fail(`Cannot publish while capture ${state.activeCapture.id} is active`);
    if (!state.activePublication) assertPublicationRemote(state, root);
    const currentIndex = order.indexOf(state.publication.stage);
    const targetIndex = order.indexOf(stage);
    if (currentIndex > targetIndex)
      fail(
        `Publication already advanced to ${state.publication.stage}; inspect status instead of replaying ${stage}`,
      );
    const idempotent = currentIndex === targetIndex;
    if (idempotent) {
      if (publicationSha(state.publication, stage) !== sha)
        fail(`Publication ${stage} was already verified for a different SHA`);
    }
    if (state.activePublication) {
      const active = state.activePublication;
      if (active.stage !== stage || active.sha !== sha)
        fail(
          `Publication verification ${active.id} is unfinished; retry that exact stage and SHA first`,
        );
      if (active.host !== os.hostname())
        fail(
          "Cannot reconcile a publication intent owned by another host; inspect it manually",
        );
      if (processAlive(active.pid))
        fail(
          `Publication verification ${active.id} is still active in PID ${active.pid}`,
        );
      if (stage === "integrated" && active.lockNonce !== nonce)
        fail(
          "Integrated publication retry must use the nonce recorded in its intent",
        );
      return active;
    }
    if (!idempotent && targetIndex !== currentIndex + 1)
      fail(
        `Publication transition ${stage} requires ${order[currentIndex + 1]} first`,
      );
    if (!idempotent && stage === "committed") {
      if (state.status !== "approved")
        fail("committed publication requires current unanimous approval");
    } else if (
      !idempotent &&
      publicationSha(state.publication, order[targetIndex - 1]) !== sha
    ) {
      fail(`Publication ${stage} SHA must match the preceding verified stage`);
    }
    if (stage === "integrated" && !idempotent)
      assertIntegrationLease(root, id, nonce);
    const hostedEvidence =
      stage === "validated"
        ? idempotent && !hostedFile
          ? state.publication.hostedChecks
          : hostedCheckEvidence(state, sha, hostedFile)
        : null;
    if (stage !== "validated" && hostedFile)
      fail("A hosted-check evidence file is accepted only for validated stage");
    const active = {
      id: randomUUID(),
      nonce: randomUUID(),
      runId: id,
      stage,
      sha,
      idempotent,
      host: os.hostname(),
      pid: process.pid,
      operation: "publication-verification",
      lockNonce: stage === "integrated" ? nonce : null,
      hostedEvidence,
      startedAt: new Date().toISOString(),
    };
    state.activePublication = active;
    state.publication.history.push({
      event: "intent",
      id: active.id,
      stage,
      sha,
      at: active.startedAt,
    });
    saveState(file, state);
    return active;
  });
  let errorMessage = null;
  let hostedEvidence = intent.hostedEvidence;
  let checked = null;
  try {
    const state = loadState(id, root).state;
    assertPublicationRemote(state, root);
    const { remote, target } = state.spec.publication;
    checked = verifyDeliveryCommit(state, id, root, sha);
    const finalCommit = checked.commits.at(-1);
    if (!finalCommit?.receipt)
      fail(
        `Final delivery commit ${finalCommit?.sha ?? sha} is missing exact Local-Validation receipt Local-Validation: v1 ${finalCommit?.tree ?? checked.tree}`,
      );
    if (stage === "pushed") {
      if (remoteRefSha(root, remote, `refs/heads/${state.branch}`) !== sha)
        fail(`Remote run branch SHA does not match committed SHA ${sha}`);
    } else if (stage === "validated") {
      if (remoteRefSha(root, remote, `refs/heads/${state.branch}`) !== sha)
        fail(`Remote run branch SHA no longer matches validated SHA ${sha}`);
      findPostPushGate(state, sha);
    } else if (stage === "integrated") {
      assertIntegrationLease(root, id, intent.lockNonce);
      if (remoteRefSha(root, remote, `refs/heads/${target}`) !== sha)
        fail(
          `Remote target SHA does not match validated SHA ${sha}; a main race requires a reviewed refresh`,
        );
      assertIntegrationLease(root, id, intent.lockNonce);
    }
    assertPublicationRemote(state, root);
  } catch (error) {
    errorMessage = error.message;
  }

  withRunLock(id, root, () => {
    const { file, state } = loadState(id, root);
    if (state.activePublication?.nonce !== intent.nonce)
      fail(`Publication verification ${intent.id} lost its recorded intent`);
    if (!errorMessage) {
      try {
        assertPublicationRemote(state, root);
      } catch (error) {
        errorMessage = error.message;
      }
    }
    const at = new Date().toISOString();
    state.publication.history.push({
      event: "result",
      id: intent.id,
      stage,
      sha,
      outcome: errorMessage ? "failed" : "verified",
      ...(intent.idempotent ? { idempotent: true } : {}),
      ...(errorMessage ? { error: errorMessage } : {}),
      ...(hostedEvidence ? { hostedChecks: hostedEvidence } : {}),
      at,
    });
    if (!errorMessage && !intent.idempotent) {
      state.publication.stage = stage;
      if (stage === "committed") {
        state.publication.commitSha = sha;
        state.publication.committedAt = at;
        state.publication.commits = checked?.commits ?? [];
      } else if (stage === "pushed") {
        state.publication.pushedSha = sha;
        state.publication.pushedAt = at;
      } else if (stage === "validated") {
        state.publication.validatedSha = sha;
        state.publication.validatedAt = at;
        state.publication.hostedChecks = hostedEvidence;
      } else {
        state.publication.integratedSha = sha;
        state.publication.integratedAt = at;
      }
    }
    state.activePublication = null;
    saveState(file, state);
  });
  if (errorMessage) fail(errorMessage);
  console.log(
    JSON.stringify(
      { id, stage, sha, verified: true, hostedChecks: hostedEvidence },
      null,
      2,
    ),
  );
}

function commandContext(id) {
  const root = repoRoot();
  const { file, state } = loadState(id, root);
  const directory = runDir(id, root);
  let worktreeError = null;
  if (state.prepared) {
    try {
      assertRunWorktree(state);
    } catch (error) {
      worktreeError = error.message;
    }
  }
  // No captures/logs or executable arguments are expanded into the recovery packet.
  const operationKeys = [
    "id", "nonce", "runId", "round", "specHash", "target", "phase", "stage",
    "sha", "cwd", "host", "pid", "commandPid", "childPid", "processGroupId",
    "operation", "startedAt", "acquiredAt", "lockNonce", "targetNonce",
    "kind", "runLockNonce", "pidRole", "pidSource",
  ];
  const operation = (value) => value && Object.fromEntries(
    Object.entries(value).filter(([key, item]) =>
      operationKeys.includes(key) &&
      (item === null || ["string", "number", "boolean"].includes(typeof item)),
    ),
  );
  const lock = (lockPath) => {
    try {
      return {
        path: lockPath,
        status: "present",
        owner: operation(readJson(lockPath)),
      };
    } catch {
      return {
        path: lockPath,
        status: fs.existsSync(lockPath) ? "unavailable" : "absent",
        owner: null,
      };
    }
  };
  const run = Object.fromEntries([
    "id", "status", "round", "baseHead", "branch", "worktree", "prepared",
    "specVersion", "specHash", "blockReason", "captureProgress", "history",
    "publication",
  ].map((key) => [key, state[key]]));
  const historyKeys = [
    "type", "event", "id", "round", "fromRound", "specVersion", "specHash",
    "nextSpecHash", "contextChanged", "nextContextHash", "captureId", "target",
    "phase", "role", "sessionId", "verdict", "tree", "stage", "sha", "outcome",
    "at", "idempotent",
  ];
  const history = (entries) => entries.map((entry) => Object.fromEntries(
    Object.entries(entry).filter(([key]) => historyKeys.includes(key)),
  ));
  run.history = history(state.history);
  const { hostedChecks, history: publicationHistory, ...publication } = state.publication;
  run.publication = {
    ...publication,
    hostedChecks: { state: hostedChecks.state },
    history: history(publicationHistory),
  };
  run.activeCapture = operation(state.activeCapture);
  run.activePublication = operation(state.activePublication);
  run.candidate = state.candidate && {
    tree: state.candidate.tree,
    head: state.candidate.head,
    round: state.candidate.round,
  };
  run.reviews = Object.fromEntries(
    Object.entries(state.reviews).map(([role, report]) => [
      role, { verdict: report.verdict, sessionId: report.sessionId },
    ]),
  );
  run.decision = state.decision && {
    verdict: state.decision.verdict,
    sessionId: state.decision.sessionId,
  };
  console.log(JSON.stringify({
    version: 1,
    run,
    paths: {
      state: file,
      runDirectory: directory,
      artifacts: path.join(directory, "artifacts"),
      input: path.resolve(directory, state.input),
      spec: state.specVersion
        ? path.join(directory, "artifacts", `spec-v${state.specVersion}.json`)
        : null,
    },
    input: contextInput(directory, state.input),
    locks: {
      command: lock(path.join(directory, "command-lock")),
      recovery: lock(path.join(directory, "recovery-lock")),
      integration: lock(path.join(factoryDir(root), "global-lock")),
    },
    provenance: inspectContext(
      directory, state, state.prepared ? state.worktree : state.repository,
      worktreeError,
    ),
    worktreeError,
    limitations: "Source/content hashes do not prove reading, comprehension or user authority. Publication and operation identities are saved observations, not live remote/process verification. Context is a read-only snapshot; reconcile drift explicitly with plan (invalidate a frozen candidate first).",
  }, null, 2));
}

function commandStatus(id) {
  const root = repoRoot();
  const { state } = loadState(id, root);
  let worktreeError = null;
  if (state.prepared) {
    try {
      assertRunWorktree(state);
    } catch (error) {
      worktreeError = error.message;
    }
  }
  // state.json is atomically replaced; status is read-only and must remain usable
  // when a slow command or recovery owns the per-run mutation barrier.
  console.log(JSON.stringify({ ...state, worktreeError }, null, 2));
}

function timestampMs(value) {
  const parsed = Date.parse(value ?? "");
  return Number.isFinite(parsed) ? parsed : null;
}

function elapsedMs(start, end) {
  const from = timestampMs(start);
  const to = timestampMs(end);
  return from === null || to === null ? null : Math.max(0, to - from);
}

function captureMetrics(directory) {
  const captures = path.join(directory, "artifacts", "captures");
  if (!fs.existsSync(captures))
    return { total: 0, unreadable: 0, byPhase: {}, gates: [] };
  let unreadable = 0;
  const records = [];
  for (const entry of fs.readdirSync(captures, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith(".json")) continue;
    try {
      const record = readJson(
        path.join(captures, entry.name),
        `capture ${entry.name}`,
      );
      if (!record.id || !record.startedAt || !record.completedAt) continue;
      records.push(record);
    } catch {
      unreadable += 1;
    }
  }
  const byPhase = {};
  for (const record of records) {
    const phase = record.phase ?? "unknown";
    const duration = elapsedMs(record.startedAt, record.completedAt) ?? 0;
    const bucket = (byPhase[phase] ??= {
      count: 0,
      totalMs: 0,
      maxMs: 0,
      failures: 0,
    });
    bucket.count += 1;
    bucket.totalMs += duration;
    bucket.maxMs = Math.max(bucket.maxMs, duration);
    if (
      record.exitCode !== 0 ||
      record.warningCount > 0 ||
      record.error ||
      record.signal
    )
      bucket.failures += 1;
  }
  const gates = records
    .filter((record) => record.target === "gate")
    .map((record) => ({
      id: record.id,
      phase: record.phase,
      round: record.round,
      startedAt: record.startedAt,
      completedAt: record.completedAt,
      durationMs: elapsedMs(record.startedAt, record.completedAt),
      exitCode: record.exitCode,
      warningCount: record.warningCount,
      signal: record.signal,
      error: record.error,
    }))
    .sort(
      (a, b) =>
        (timestampMs(a.completedAt) ?? 0) - (timestampMs(b.completedAt) ?? 0),
    );
  return { total: records.length, unreadable, byPhase, gates };
}

function reviewMetrics(state) {
  const rounds = [];
  const add = (round, reviews) => {
    for (const [role, review] of Object.entries(reviews ?? {})) {
      if (!review) continue;
      const findings = {};
      for (const finding of review.findings ?? []) {
        const severity = finding?.severity ?? "unknown";
        findings[severity] = (findings[severity] ?? 0) + 1;
      }
      rounds.push({
        round,
        role,
        verdict: review.verdict,
        sessionId: review.sessionId,
        findings,
      });
    }
  };
  for (const event of state.history ?? [])
    if (event.type === "round-archived") add(event.round, event.reviews);
  add(state.round, state.reviews);
  const verdicts = {};
  const findingsBySeverity = {};
  const sessions = {};
  for (const review of rounds) {
    verdicts[review.verdict] = (verdicts[review.verdict] ?? 0) + 1;
    for (const [severity, count] of Object.entries(review.findings))
      findingsBySeverity[severity] =
        (findingsBySeverity[severity] ?? 0) + count;
    (sessions[review.role] ??= new Set()).add(review.sessionId);
  }
  return {
    rounds,
    verdicts,
    findingsBySeverity,
    sessionsByRole: Object.fromEntries(
      Object.entries(sessions).map(([role, ids]) => [role, [...ids]]),
    ),
  };
}

function sessionMetrics(state, reviews) {
  const builder = new Set();
  const approver = new Set();
  for (const event of state.history ?? []) {
    if (event.type === "candidate" && event.sessionId)
      builder.add(event.sessionId);
    if (event.type === "decision" && event.sessionId)
      approver.add(event.sessionId);
  }
  if (state.candidate?.report?.builderSessionId)
    builder.add(state.candidate.report.builderSessionId);
  if (state.decision?.sessionId) approver.add(state.decision.sessionId);
  return {
    builder: [...builder],
    approver: [...approver],
    reviewers: reviews.sessionsByRole,
  };
}

function publicationMetrics(state) {
  const publication = state.publication ?? {};
  const stages = [
    ["committed", publication.committedAt],
    ["pushed", publication.pushedAt],
    ["validated", publication.validatedAt],
    ["integrated", publication.integratedAt],
  ];
  const timestamps = Object.fromEntries(stages);
  const durations = {};
  let previousStage = "created";
  let previousAt = state.createdAt;
  for (const [stage, at] of stages) {
    if (!at) continue;
    durations[
      `${previousStage}To${stage[0].toUpperCase()}${stage.slice(1)}`
    ] = elapsedMs(previousAt, at);
    previousStage = stage;
    previousAt = at;
  }
  return {
    stage: publication.stage,
    commits: publication.commits ?? [],
    commitSha: publication.commitSha,
    pushedSha: publication.pushedSha,
    validatedSha: publication.validatedSha,
    integratedSha: publication.integratedSha,
    timestamps,
    durations,
  };
}

function commandMetrics(id) {
  const root = repoRoot();
  const { state } = loadState(id, root);
  const reviews = reviewMetrics(state);
  console.log(
    JSON.stringify(
      {
        id,
        status: state.status,
        round: state.round,
        budget: state.budget,
        createdAt: state.createdAt,
        updatedAt: state.updatedAt,
        elapsedMs: elapsedMs(state.createdAt, state.updatedAt),
        reviews,
        sessions: sessionMetrics(state, reviews),
        captures: captureMetrics(runDir(id, root)),
        publication: publicationMetrics(state),
        cleanup: state.cleanup ?? null,
        limitations:
          "Durations include child execution and helper overhead; timestamps are recorded observations, not billing statements.",
      },
      null,
      2,
    ),
  );
}

function commandLock(id, coordinatorPidValue) {
  const coordinatorPid = Number(coordinatorPidValue);
  if (
    !Number.isSafeInteger(coordinatorPid) ||
    coordinatorPid < 1 ||
    coordinatorPid === process.pid
  )
    fail(
      "lock requires the PID of an explicitly identified long-lived coordinator process, not this short-lived helper",
    );
  if (!processAlive(coordinatorPid))
    fail(
      `Coordinator PID ${coordinatorPid} is not live; verify the persistent host process (on macOS, ps -p <pid> -o pid=,ppid=,lstart=,command= and kill -0 <pid>) before locking; no integration lease was acquired`,
    );
  const root = repoRoot();
  withRunLock(id, root, (runOwner) => {
    loadState(id, root);
    const lockPath = path.join(factoryDir(root), "global-lock");
    const nonce = randomUUID();
    const owner = {
      runId: id,
      kind: "coordinator-lease",
      host: os.hostname(),
      pid: coordinatorPid,
      pidRole: "explicit-coordinator-owner",
      pidSource: "lock-command-argument",
      commandPid: process.pid,
      commandPidRole: "short-lived-helper",
      operation: "main-integration",
      nonce,
      acquiredAt: new Date().toISOString(),
      runLockNonce: runOwner.nonce,
    };
    try {
      createOwnerLock(lockPath, owner);
    } catch (error) {
      if (["EEXIST", "ENOTEMPTY"].includes(error.code)) {
        let ownerDescription = "unknown owner";
        try {
          const current = readCoordinatorLease(lockPath);
          ownerDescription = `run ${quotedLockText(current.runId)}, host ${quotedLockText(current.host)}, coordinator PID ${quotedLockText(current.pid)}, helper PID ${quotedLockText(current.commandPid)}, operation ${quotedLockText(current.operation)}, nonce ${quotedLockText(current.nonce)}`;
        } catch {
          /* Preserve and report an ownerless/invalid lock; never steal it. */
        }
        fail(
          `Factory integration lock is held at ${lockPath} by ${ownerDescription}; inspect the owner-controlled status. Coordinator leases are never automatically recovered; preserve unknown or inactive-looking leases for manual recovery. ${manualCoordinatorLeaseGuidance(lockPath)}`,
        );
      }
      throw error;
    }
    console.log(JSON.stringify({ runId: id, nonce }, null, 2));
  });
}

function commandUnlock(id, nonce, coordinatorPidValue) {
  assertString(nonce, "lock nonce");
  const coordinatorPid = Number(coordinatorPidValue);
  if (!Number.isSafeInteger(coordinatorPid) || coordinatorPid < 1)
    fail("unlock requires the explicit coordinator PID supplied to lock");
  const root = repoRoot();
  withRunLock(id, root, () => {
    const { state } = loadState(id, root);
    if (state.activePublication?.stage === "integrated")
      fail(
        "Cannot release the integration lock while integrated publication verification is active",
      );
    const lockPath = path.join(factoryDir(root), "global-lock");
    if (!fs.existsSync(lockPath))
      fail(`Factory integration lock is not held at ${lockPath}`);
    const owner = readCoordinatorLease(lockPath, "global lock owner");
    if (owner.runId !== id || owner.nonce !== nonce)
      fail(
        `Cannot unlock: run ID or nonce does not match the owner of ${lockPath}`,
      );
    if (
      owner.pidRole !== "explicit-coordinator-owner" ||
      owner.pidSource !== "lock-command-argument" ||
      owner.pid !== coordinatorPid ||
      owner.host !== os.hostname() ||
      !processAlive(coordinatorPid)
    )
      fail(
        `Cannot release the integration lease at ${lockPath} without its still-live explicit coordinator owner PID; use documented exceptional manual recovery if that process has ended`,
      );
    fs.rmSync(lockPath, { recursive: true });
    console.log(`Factory integration lock released for ${id}`);
  });
}

function commandRecoverLock(id, nonce, reason) {
  assertSafeToken(nonce, "lock recovery nonce");
  assertString(reason, "lock recovery reason");
  const root = repoRoot();
  const { state } = loadState(id, root);
  if (state.activePublication?.stage === "integrated")
    fail(
      "Integrated publication is active or uncertain; recover its coordinator operation manually before touching locks",
    );
  const runLock = path.join(runDir(id, root), "command-lock");
  const globalLock = path.join(factoryDir(root), "global-lock");
  const existingJournal = path.join(
    runDir(id, root),
    "artifacts",
    "recovery",
    `lock-${nonce}.json`,
  );
  const archive = `${runLock}.recovered-${nonce}`;
  const guardPath = recoveryGuardPath(id, root);
  const priorJournal = fs.existsSync(existingJournal)
    ? readRecoveryJournal(existingJournal)
    : null;
  if (priorJournal) {
    if (priorJournal.runId !== id || priorJournal.nonce !== nonce)
      fail(
        `Recovery journal at ${existingJournal} identity does not match the requested run lock (journal run ID ${quotedLockText(priorJournal.runId)}, nonce ${quotedLockText(priorJournal.nonce)}). ${manualRunLockGuidance(existingJournal)}`,
      );
    if (priorJournal.status !== "intent" && priorJournal.status !== "recovered")
      fail(
        `Recovery journal at ${existingJournal} has an unknown status; preserve it and follow the supported run-command-lock manual recovery procedure in ${RUN_LOCK_RECOVERY_REFERENCE}`,
      );
    if (Object.hasOwn(priorJournal, "owner")) {
      const problem = runLockOwnerProblem(priorJournal.owner, { id, nonce });
      if (problem)
        fail(
          `Recovery journal at ${existingJournal} records a malformed owner (${problem}). ${manualRunLockGuidance(existingJournal)}`,
        );
    }
  }
  if (
    !fs.existsSync(runLock) &&
    !fs.existsSync(archive) &&
    priorJournal?.status === "recovered"
  ) {
    if (fs.existsSync(guardPath)) {
      assertRecoveryGuardAt(
        readRunLockArtifact(guardPath, "run recovery guard"),
        { id, nonce },
        guardPath,
      );
      fs.rmSync(guardPath);
    }
    console.log(displayLockJournal(priorJournal));
    return;
  }
  if (!fs.existsSync(runLock) && !fs.existsSync(archive)) {
    if (fs.existsSync(globalLock)) {
      const globalOwner = readCoordinatorLease(
        globalLock,
        "integration lock owner",
      );
      if (globalOwner.runId === id && globalOwner.nonce === nonce)
        fail(
          `Coordinator-lease locks cannot be automatically recovered at ${globalLock} (host ${quotedLockText(globalOwner.host)}, PID ${quotedLockText(globalOwner.pid)}, operation ${quotedLockText(globalOwner.operation)}, nonce ${quotedLockText(nonce)}). Inspect the owner and integration result, then use the normal owner-controlled unlock or documented exceptional manual recovery; a helper PID is not the lease owner.`,
        );
    }
    fail("No matching stale run command lock or recovery archive is available");
  }

  const validateExistingOwners = (suffix = "") => {
    const entries = [];
    if (fs.existsSync(runLock))
      entries.push([
        runLock,
        `run command lock owner${suffix ? ` ${suffix}` : ""}`,
      ]);
    if (fs.existsSync(archive))
      entries.push([
        archive,
        `recovery archive owner${suffix ? ` ${suffix}` : ""}`,
      ]);
    for (const [file, label] of entries) {
      const found = readRunLockArtifact(file, label);
      assertRunLockOwnerAt(found, { id, nonce }, file, label);
      assertRunLockOwnerIsSameHostAndDead(found, file, label);
    }
    return entries;
  };
  validateExistingOwners();
  let owner = readRunLockArtifact(
    fs.existsSync(runLock) ? runLock : archive,
    fs.existsSync(runLock) ? "run command lock owner" : "recovery archive owner",
  );

  const guard = {
    runId: id,
    kind: "run-recovery-guard",
    host: os.hostname(),
    pid: process.pid,
    operation: "recover-lock",
    nonce: randomUUID(),
    targetNonce: nonce,
    acquiredAt: new Date().toISOString(),
  };
  let guardOwner;
  try {
    if (fs.existsSync(guardPath)) {
      guardOwner = assertRecoveryGuardAt(
        readRunLockArtifact(guardPath, "run recovery guard"),
        { id, nonce },
        guardPath,
      );
    } else {
      try {
        createOwnerLock(guardPath, guard);
        guardOwner = guard;
      } catch (error) {
        if (["EEXIST", "ENOTEMPTY"].includes(error.code))
          fail(
            `A recovery guard appeared concurrently at ${guardPath}; inspect its owner and retry manually. ${manualRunLockGuidance(guardPath)}`,
          );
        throw error;
      }
    }
    const guardedEntries = validateExistingOwners("under recovery guard");
    if (!guardedEntries.length)
      fail(
        `Run lock and recovery archive disappeared under the recovery guard at ${guardPath}; expected ${runLock} or ${archive}. ${manualRunLockGuidance(runLock, archive)}`,
      );
    owner = readRunLockArtifact(
      fs.existsSync(runLock) ? runLock : archive,
      "run lock owner under recovery guard",
    );

    fs.mkdirSync(path.dirname(existingJournal), { recursive: true });
    let journal = priorJournal ?? {
      runId: id,
      nonce,
      reason,
      owner,
      operation: owner.operation,
      status: "intent",
      intentAt: new Date().toISOString(),
    };
    if (journal.status === "recovered") {
      let journalWithEvidence = journal;
      if (!Object.hasOwn(journalWithEvidence, "owner")) {
        journalWithEvidence = {
          ...journalWithEvidence,
          owner,
          operation: Object.hasOwn(journalWithEvidence, "operation")
            ? journalWithEvidence.operation
            : owner.operation,
        };
      } else if (!Object.hasOwn(journalWithEvidence, "operation")) {
        journalWithEvidence = {
          ...journalWithEvidence,
          operation: owner.operation,
        };
      }
      if (journalWithEvidence !== journal)
        writeJsonAtomic(existingJournal, journalWithEvidence);
      for (const [file, label] of [
        [runLock, "run command lock owner"],
        [archive, "recovery archive owner"],
      ]) {
        if (!fs.existsSync(file)) continue;
        const current = readRunLockArtifact(file, label);
        assertRunLockOwnerAt(current, { id, nonce }, file, label);
        assertRunLockOwnerIsSameHostAndDead(current, file, label);
        fs.rmSync(file);
      }
      console.log(displayLockJournal(journalWithEvidence));
      return;
    }
    if (!fs.existsSync(archive)) {
      writeJsonAtomic(existingJournal, journal);
      fs.renameSync(runLock, archive);
    }
    const archivedOwner = readRunLockArtifact(
      archive,
      "recovery archive owner",
    );
    assertRunLockOwnerAt(
      archivedOwner,
      { id, nonce },
      archive,
      "recovery archive owner",
    );
    assertRunLockOwnerIsSameHostAndDead(
      archivedOwner,
      archive,
      "recovery archive owner",
    );
    journal = {
      ...journal,
      status: "recovered",
      recoveredAt: journal.recoveredAt ?? new Date().toISOString(),
    };
    writeJsonAtomic(existingJournal, journal);
    const beforeDelete = readRunLockArtifact(
      archive,
      "recovery archive owner",
    );
    assertRunLockOwnerAt(
      beforeDelete,
      { id, nonce },
      archive,
      "recovery archive owner",
    );
    assertRunLockOwnerIsSameHostAndDead(
      beforeDelete,
      archive,
      "recovery archive owner",
    );
    fs.rmSync(archive);
    console.log(displayLockJournal(journal));
  } catch (error) {
    throw error;
  } finally {
    try {
      const currentGuard = readRunLockArtifact(
        guardPath,
        "run recovery guard",
      );
      if (
        guardOwner &&
        currentGuard.runId === id &&
        currentGuard.nonce === guardOwner.nonce
      )
        fs.rmSync(guardPath);
    } catch {
      // Preserve a guard whose ownership cannot be established.
    }
  }
}

const HELP = `Factory helper (local Git plus read-only remote inspection; never commits, pushes or merges delivery content)

  node .agents/skills/development-factory/scripts/factory.mjs init <input-file> <slug> [max-repair-rounds]
  node .agents/skills/development-factory/scripts/factory.mjs plan <id> <spec.json>
  node .agents/skills/development-factory/scripts/factory.mjs prepare <id>
  node .agents/skills/development-factory/scripts/factory.mjs status <id>
  node .agents/skills/development-factory/scripts/factory.mjs metrics <id>
  node .agents/skills/development-factory/scripts/factory.mjs context <id>
  node .agents/skills/development-factory/scripts/factory.mjs capture <id> <task-id|gate> <red|green|check|post-push> -- <executable> <args...>
  node .agents/skills/development-factory/scripts/factory.mjs candidate <id> <report.json>
  node .agents/skills/development-factory/scripts/factory.mjs review <id> <security|ux|ui|consistency> <report.json>
  node .agents/skills/development-factory/scripts/factory.mjs decide <id> <approver.json>
  node .agents/skills/development-factory/scripts/factory.mjs invalidate <id> <reason>
  node .agents/skills/development-factory/scripts/factory.mjs block <id> <reason>
  node .agents/skills/development-factory/scripts/factory.mjs resume <id> <reason>
  node .agents/skills/development-factory/scripts/factory.mjs assert-approved <id>
  node .agents/skills/development-factory/scripts/factory.mjs batch <id> <gate-check-capture-id>
  node .agents/skills/development-factory/scripts/factory.mjs verify-commit <id> <full-sha>
  node .agents/skills/development-factory/scripts/factory.mjs publication <id> committed <full-sha>
  node .agents/skills/development-factory/scripts/factory.mjs publication <id> pushed <full-sha>
  node .agents/skills/development-factory/scripts/factory.mjs publication <id> validated <full-sha> [hosted-checks.json]
  node .agents/skills/development-factory/scripts/factory.mjs publication <id> integrated <full-sha> <lock-nonce>
  node .agents/skills/development-factory/scripts/factory.mjs cleanup <id>
  node .agents/skills/development-factory/scripts/factory.mjs lock <id> <coordinator-pid>
  node .agents/skills/development-factory/scripts/factory.mjs unlock <id> <nonce> <coordinator-pid>
  node .agents/skills/development-factory/scripts/factory.mjs recover-lock <id> <nonce> <reason>
  node .agents/skills/development-factory/scripts/factory.mjs recover-capture <id> <capture-id> <nonce> <reason>

Publication stages must run in order. The verifier's latest exact-tree gate check capture
is the single validation for the delivery; \`batch\` seeds a local receipt from it before
the publisher creates one or more hook-validated commits. The final delivery commit
requires its exact receipt, the first-parent chain must be linear, and the final tree must
equal the reviewed candidate tree. Intermediate trees may contain only content that
survives unchanged into that final tree and do not need separate receipts. The publisher performs
the normal feature-branch push, post-push gate, then normal non-force target-branch push;
each publication command only verifies the corresponding Git state. \`cleanup\` removes the
verified clean worktree and local run branch after integration while preserving artifacts.
\`integrated\` requires the still-live coordinator lease nonce and exact PID.
Hosted-check JSON is required only when the strict spec declares required hosted checks.
The \`lock\` PID must be an explicitly identified long-lived coordinator-controlled
process, not a helper or short-lived invocation shell; on macOS verify the persistent
service (for example \`pgrep -fl 'opencode-cli serve'\` plus \`ps -p <pid>\`/\`kill -0 <pid>\`)
before locking. If such a PID is unavailable, do not acquire the integration lease.
Lock errors name \`<git-common-dir>/factory/global-lock\`.

The default repair budget is two approver-requested repair rounds. When it is exhausted
the run pauses as blocked, retaining the current reviews and decision; \`resume\` extends
the budget by one round and requires explicit user authorization. Reports are JSON; use
status to inspect exact run/round/tree bindings. State and reports
are workflow records, not tamper-proof attestations. \`status\` reads the last atomically
saved state snapshot without acquiring a mutation lock; worktree diagnostics are read-only.
Capture invokes an argument array
(no shell) in the assigned worktree, inherits environment variables except \`GIT_*\`, persists
stdout/stderr under the Git common directory, and is not an OS sandbox. Review commands
before execution; do not pass secrets as arguments. Task \`paths\` declare scope but are
not machine-enforced: reviewers must compare the complete candidate diff against them.
Task captures require building status. Retry RED before GREEN starts; retry GREEN/check
without resetting the round. All attempts remain immutable; newest attempts control and
a new GREEN clears final verification. UI proof retains PNG/JPEG bytes and their SHA-256
inside run artifacts, plus direct/coordinator-relay transport and operator session identity.
Process-group recovery cannot discover commands that deliberately daemonize into another
session; inspect those processes manually before reconciling capture evidence.
Evidence hashes still require human inspection. The helper checks the exact
Local-Validation receipt trailer but cannot prove a real hook generated it; the
coordinator verifies receipt origin independently. Lock recovery uses an exclusion guard
for run-command locks. Coordinator integration leases are never automatically recovered;
use manual recovery when the explicitly supplied long-lived owner PID is unknown or dead.
Remote-host or uncertain cases must not be removed by age alone.`;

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
        fail("Usage: init <input-file> <slug> [max-repair-rounds]");
      return commandInit(rest[0], rest[1], rest[2]);
    case "plan":
      if (rest.length !== 2) fail("Usage: plan <id> <spec.json>");
      return commandPlan(validateId(rest[0]), rest[1]);
    case "prepare":
      if (rest.length !== 1) fail("Usage: prepare <id>");
      return commandPrepare(validateId(rest[0]));
    case "status":
      if (rest.length !== 1) fail("Usage: status <id>");
      return commandStatus(validateId(rest[0]));
    case "metrics":
      if (rest.length !== 1) fail("Usage: metrics <id>");
      return commandMetrics(validateId(rest[0]));
    case "context":
      if (rest.length !== 1) fail("Usage: context <id>");
      return commandContext(validateId(rest[0]));
    case "capture": {
      const separator = rest.indexOf("--");
      if (separator !== 3 || rest.length < 5)
        fail(
          "Usage: capture <id> <task-id|gate> <red|green|check|post-push> -- <executable> <args...>",
        );
      return commandCapture(
        validateId(rest[0]),
        rest[1],
        rest[2],
        rest[4],
        rest.slice(5),
      );
    }
    case "candidate":
      if (rest.length !== 2) fail("Usage: candidate <id> <report.json>");
      return commandCandidate(validateId(rest[0]), rest[1]);
    case "review":
      if (rest.length !== 3) fail("Usage: review <id> <role> <report.json>");
      return commandReview(validateId(rest[0]), rest[1], rest[2]);
    case "decide":
      if (rest.length !== 2) fail("Usage: decide <id> <approver.json>");
      return commandDecide(validateId(rest[0]), rest[1]);
    case "invalidate":
      if (rest.length !== 2) fail("Usage: invalidate <id> <reason>");
      return commandInvalidate(validateId(rest[0]), rest[1]);
    case "block":
      if (rest.length !== 2) fail("Usage: block <id> <reason>");
      return commandBlock(validateId(rest[0]), rest[1]);
    case "resume":
      if (rest.length !== 2) fail("Usage: resume <id> <reason>");
      return commandResume(validateId(rest[0]), rest[1]);
    case "assert-approved":
      if (rest.length !== 1) fail("Usage: assert-approved <id>");
      return commandAssertApproved(validateId(rest[0]));
    case "batch":
      if (rest.length !== 2) fail("Usage: batch <id> <gate-check-capture-id>");
      return commandBatch(validateId(rest[0]), rest[1]);
    case "verify-commit":
      if (rest.length !== 2) fail("Usage: verify-commit <id> <full-sha>");
      return commandVerifyCommit(validateId(rest[0]), rest[1]);
    case "publication":
      if (
        rest.length < 3 ||
        rest.length > 4 ||
        (rest[1] === "integrated" && rest.length !== 4) ||
        (rest[1] === "validated" && ![3, 4].includes(rest.length)) ||
        (!new Set(["integrated", "validated"]).has(rest[1]) &&
          rest.length !== 3)
      )
        fail(
          "Usage: publication <id> <committed|pushed|validated|integrated> <full-sha> [lock-nonce|hosted-checks.json]",
        );
      return commandPublication(
        validateId(rest[0]),
        rest[1],
        rest[2],
        rest[1] === "integrated" ? rest[3] : undefined,
        rest[1] === "validated" ? rest[3] : undefined,
      );
    case "cleanup":
      if (rest.length !== 1) fail("Usage: cleanup <id>");
      return commandCleanup(validateId(rest[0]));
    case "lock":
      if (rest.length !== 2) fail("Usage: lock <id> <coordinator-pid>");
      return commandLock(validateId(rest[0]), rest[1]);
    case "unlock":
      if (rest.length !== 3)
        fail("Usage: unlock <id> <nonce> <coordinator-pid>");
      return commandUnlock(validateId(rest[0]), rest[1], rest[2]);
    case "recover-lock":
      if (rest.length !== 3) fail("Usage: recover-lock <id> <nonce> <reason>");
      return commandRecoverLock(validateId(rest[0]), rest[1], rest[2]);
    case "recover-capture":
      if (rest.length !== 4)
        fail("Usage: recover-capture <id> <capture-id> <nonce> <reason>");
      return commandRecoverCapture(
        validateId(rest[0]),
        rest[1],
        rest[2],
        rest[3],
      );
    default:
      fail(`Unknown command ${command}\n\n${HELP}`);
  }
}

Promise.resolve()
  .then(() => main(process.argv.slice(2)))
  .catch((error) => {
    console.error(`factory: ${error.message}`);
    process.exitCode = 1;
  });
