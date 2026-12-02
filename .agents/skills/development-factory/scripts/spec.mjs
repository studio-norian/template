import fs from "node:fs";
import path from "node:path";

const ROOT_FIELDS = new Set([
  "schemaVersion",
  "actor",
  "problem",
  "outcome",
  "context",
  "contextEvidence",
  "scope",
  "nonGoals",
  "assumptions",
  "blockingQuestions",
  "acceptanceCriteria",
  "tasks",
  "ux",
  "uiRelevant",
  "ui",
  "security",
  "verification",
  "compatibility",
  "publication",
  "models",
]);
const MODEL_KEYS = [
  "specWriter",
  "builder",
  "security",
  "ux",
  "ui",
  "consistency",
  "approver",
];
const ROLES = ["security", "ux", "ui", "consistency"];

function fail(message) {
  throw new Error(message);
}

function object(value, label) {
  if (!value || typeof value !== "object" || Array.isArray(value))
    fail(`${label} must be an object`);
  return value;
}

function exactFields(value, allowed, label) {
  for (const key of Object.keys(value))
    if (!(allowed instanceof Set ? allowed.has(key) : allowed.includes(key)))
      fail(`unknown ${label} field ${key}`);
}

function string(value, label) {
  if (typeof value !== "string" || value.trim() === "")
    fail(`${label} must be a non-empty string`);
}

function stringArray(value, label, { nonEmpty = false } = {}) {
  if (!Array.isArray(value) || (nonEmpty && value.length === 0))
    fail(`${label} must be ${nonEmpty ? "a non-empty" : "an"} array`);
  value.forEach((item, index) => string(item, `${label}[${index}]`));
}

function evidencePath(repository, evidence, label) {
  object(evidence, label);
  exactFields(evidence, ["path", "establishes"], label);
  string(evidence.path, `${label}.path`);
  string(evidence.establishes, `${label}.establishes`);
  if (
    path.isAbsolute(evidence.path) ||
    evidence.path.split(/[\\/]/).includes("..") ||
    evidence.path === "."
  )
    fail(`${label}.path must be a repository-relative path without traversal`);
  const resolved = path.resolve(repository, evidence.path);
  const repositoryReal = fs.realpathSync(repository);
  let resolvedReal;
  try {
    resolvedReal = fs.realpathSync(resolved);
  } catch {
    fail(
      `${label}.path must reference an existing repository path: ${evidence.path}`,
    );
  }
  const relative = path.relative(repositoryReal, resolvedReal);
  if (relative.startsWith(`..${path.sep}`) || relative === "..")
    fail(`${label}.path must remain inside the repository`);
  if (!fs.existsSync(resolved))
    fail(
      `${label}.path must reference an existing repository path: ${evidence.path}`,
    );
}

function packageScripts(repository) {
  const file = path.join(repository, "package.json");
  if (!fs.existsSync(file)) return null;
  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    fail("package.json must contain valid JSON before commands can be validated");
  }
  return manifest.scripts && typeof manifest.scripts === "object"
    ? manifest.scripts
    : {};
}

function validateExecutable(command, args, scripts, label) {
  if (/\s/.test(command))
    fail(
      `${label}.command must be one executable, not a shell command string; put arguments in args`,
    );
  const alternative = new Set(["pnpm", "yarn", "bun"]);
  if (alternative.has(command))
    fail(
      `${label} uses ${command}; this project documents npm commands. Use npm run <script> or the documented executable`,
    );
  if (
    command === "corepack" &&
    args.length &&
    alternative.has(args[0])
  )
    fail(
      `${label} selects ${args[0]} through corepack; this project documents npm commands`,
    );
  if (command !== "npm" || scripts === null) return;
  if (!["run", "run-script"].includes(args[0])) return;
  const script = args[1];
  if (!script || script.startsWith("-"))
    fail(`${label} must name the npm script after npm run`);
  if (!Object.hasOwn(scripts, script))
    fail(
      `${label} references undocumented npm script ${script}; use an existing script or a direct executable, and add any new alias plus its inventory entry as an implementation task`,
    );
}

function commandPlan(value, label, scripts) {
  object(value, label);
  exactFields(value, ["command", "args"], label);
  string(value.command, `${label}.command`);
  if (
    !Array.isArray(value.args) ||
    value.args.some((arg) => typeof arg !== "string")
  )
    fail(`${label}.args must be an array of strings`);
  validateExecutable(value.command, value.args, scripts, label);
}

function validateVerificationEntry(entry, scripts) {
  const command = entry.trim();
  if (/^(?:pnpm|yarn|bun)(?:\s|$)/.test(command))
    fail(
      `spec.verification uses an undocumented package manager; use npm run <script> with a package.json script`,
    );
  const match = /^npm\s+(?:run|run-script)\s+([^\s]+)/.exec(command);
  if (match && scripts !== null && !Object.hasOwn(scripts, match[1]))
    fail(
      `spec.verification references undocumented npm script ${match[1]}; use an existing script or a direct executable, and add any new alias plus its inventory entry as an implementation task`,
    );
}

function acyclic(tasks) {
  const byId = new Map(tasks.map((task) => [task.id, task]));
  const visited = new Set();
  const active = new Set();
  function visit(id) {
    if (active.has(id)) fail(`spec task dependency cycle includes ${id}`);
    if (visited.has(id)) return;
    active.add(id);
    for (const dependency of byId.get(id).dependsOn) visit(dependency);
    active.delete(id);
    visited.add(id);
  }
  for (const task of tasks) visit(task.id);
}

export function validateSpec(spec, repository, remoteNames) {
  object(spec, "spec");
  exactFields(spec, ROOT_FIELDS, "spec");
  if (spec.schemaVersion !== 1) fail("spec.schemaVersion must equal 1");
  for (const field of [
    "actor",
    "problem",
    "outcome",
    "context",
    "compatibility",
  ])
    string(spec[field], `spec.${field}`);

  if (!Array.isArray(spec.contextEvidence) || spec.contextEvidence.length === 0)
    fail("spec.contextEvidence must be non-empty");
  spec.contextEvidence.forEach((evidence, index) =>
    evidencePath(repository, evidence, `spec.contextEvidence[${index}]`),
  );
  const scripts = packageScripts(repository);
  for (const field of ["scope", "nonGoals", "verification"])
    stringArray(spec[field], `spec.${field}`, { nonEmpty: true });
  spec.verification.forEach((entry) =>
    validateVerificationEntry(entry, scripts),
  );
  stringArray(spec.assumptions, "spec.assumptions");
  if (
    !Array.isArray(spec.blockingQuestions) ||
    spec.blockingQuestions.length !== 0
  )
    fail("spec.blockingQuestions must be empty before planning can proceed");

  if (
    !Array.isArray(spec.acceptanceCriteria) ||
    spec.acceptanceCriteria.length === 0
  )
    fail("spec.acceptanceCriteria must be non-empty");
  const criteria = new Set();
  for (const [index, criterionValue] of spec.acceptanceCriteria.entries()) {
    const criterion = object(
      criterionValue,
      `spec.acceptanceCriteria[${index}]`,
    );
    exactFields(
      criterion,
      ["id", "given", "when", "then"],
      `criterion ${index}`,
    );
    string(criterion.id, `criterion ${index}.id`);
    if (!/^AC-[A-Z0-9]+(?:-[A-Z0-9]+)*$/.test(criterion.id))
      fail(`criterion ${criterion.id} must use a stable AC-* ID`);
    if (criteria.has(criterion.id))
      fail(`Duplicate acceptance criterion ID ${criterion.id}`);
    criteria.add(criterion.id);
    for (const field of ["given", "when", "then"])
      string(criterion[field], `criterion ${criterion.id}.${field}`);
  }

  if (!Array.isArray(spec.tasks) || spec.tasks.length === 0)
    fail("spec.tasks must be non-empty");
  const taskIds = new Set();
  const coveredCriteria = new Set();
  for (const [index, taskValue] of spec.tasks.entries()) {
    const task = object(taskValue, `spec.tasks[${index}]`);
    const fields = [
      "id",
      "description",
      "runtime",
      "dependsOn",
      "paths",
      "criteria",
    ];
    fields.push(task.runtime === true ? "testPlan" : "structuralPlan");
    exactFields(task, fields, `task ${index}`);
    string(task.id, `task ${index}.id`);
    if (!/^T-[A-Z0-9]+(?:-[A-Z0-9]+)*$/.test(task.id))
      fail(`task ${task.id} must use a stable T-* ID`);
    if (taskIds.has(task.id)) fail(`Duplicate spec task ID ${task.id}`);
    taskIds.add(task.id);
    string(task.description, `task ${task.id} description`);
    if (typeof task.runtime !== "boolean")
      fail(`task ${task.id}.runtime must be boolean`);
    if (
      !Array.isArray(task.dependsOn) ||
      task.dependsOn.some((id) => typeof id !== "string")
    )
      fail(`task ${task.id}.dependsOn must be an array of task IDs`);
    if (new Set(task.dependsOn).size !== task.dependsOn.length)
      fail(`task ${task.id}.dependsOn must not contain duplicates`);
    stringArray(task.paths, `task ${task.id}.paths`, { nonEmpty: true });
    for (const ownedPath of task.paths)
      if (path.isAbsolute(ownedPath) || ownedPath.split(/[\\/]/).includes(".."))
        fail(
          `task ${task.id}.paths must be repository-relative paths without traversal`,
        );
    stringArray(task.criteria, `task ${task.id}.criteria`, { nonEmpty: true });
    for (const criterion of task.criteria) {
      if (!criteria.has(criterion))
        fail(`task ${task.id} references unknown criterion ${criterion}`);
      coveredCriteria.add(criterion);
    }
    if (task.runtime)
      commandPlan(task.testPlan, `task ${task.id}.testPlan`, scripts);
    else {
      object(task.structuralPlan, `task ${task.id}.structuralPlan`);
      exactFields(
        task.structuralPlan,
        ["reason", "command", "args"],
        `task ${task.id}.structuralPlan`,
      );
      string(
        task.structuralPlan.reason,
        `task ${task.id}.structuralPlan.reason`,
      );
      commandPlan(
        {
          command: task.structuralPlan.command,
          args: task.structuralPlan.args,
        },
        `task ${task.id}.structuralPlan`,
        scripts,
      );
    }
  }
  for (const criterion of criteria)
    if (!coveredCriteria.has(criterion))
      fail(`Acceptance criterion ${criterion} is not mapped to a task`);
  for (const task of spec.tasks)
    for (const dependency of task.dependsOn)
      if (!taskIds.has(dependency))
        fail(`task ${task.id} references unknown dependency ${dependency}`);
      else if (dependency === task.id)
        fail(`task ${task.id} cannot depend on itself`);
  acyclic(spec.tasks);

  object(spec.ux, "spec.ux");
  exactFields(spec.ux, ["actor", "steps", "recovery", "states"], "spec.ux");
  string(spec.ux.actor, "spec.ux.actor");
  for (const field of ["steps", "recovery", "states"])
    stringArray(spec.ux[field], `spec.ux.${field}`);
  if (typeof spec.uiRelevant !== "boolean")
    fail("spec.uiRelevant must be a boolean");
  object(spec.ui, "spec.ui");
  exactFields(spec.ui, ["reason", "routes", "viewports", "states"], "spec.ui");
  string(spec.ui.reason, "spec.ui.reason");
  for (const field of ["routes", "viewports", "states"])
    stringArray(spec.ui[field], `spec.ui.${field}`);
  object(spec.security, "spec.security");
  exactFields(spec.security, ["boundaries", "checks"], "spec.security");
  stringArray(spec.security.boundaries, "spec.security.boundaries", {
    nonEmpty: true,
  });
  stringArray(spec.security.checks, "spec.security.checks", { nonEmpty: true });

  object(spec.publication, "spec.publication");
  exactFields(
    spec.publication,
    ["authorizedBy", "remote", "target", "hostedChecks"],
    "spec.publication",
  );
  string(spec.publication.authorizedBy, "spec.publication.authorizedBy");
  string(spec.publication.remote, "spec.publication.remote");
  if (!remoteNames.includes(spec.publication.remote))
    fail(
      `spec.publication.remote ${spec.publication.remote} is not a configured Git remote`,
    );
  string(spec.publication.target, "spec.publication.target");
  if (
    !/^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(spec.publication.target) ||
    spec.publication.target.includes("..")
  )
    fail("spec.publication.target must be a valid branch name");
  object(spec.publication.hostedChecks, "spec.publication.hostedChecks");
  exactFields(
    spec.publication.hostedChecks,
    ["state", "required", "evidence"],
    "spec.publication.hostedChecks",
  );
  const hostedChecks = spec.publication.hostedChecks;
  if (!new Set(["required", "not-configured"]).has(hostedChecks.state))
    fail(
      "spec.publication.hostedChecks.state must be required or not-configured",
    );
  if (!Array.isArray(hostedChecks.required))
    fail("spec.publication.hostedChecks.required must be an array");
  if (hostedChecks.state === "required")
    stringArray(
      hostedChecks.required,
      "spec.publication.hostedChecks.required",
      { nonEmpty: true },
    );
  else if (
    hostedChecks.required !== undefined &&
    hostedChecks.required.length !== 0
  )
    fail("not-configured hosted checks cannot list required checks");
  evidencePath(
    repository,
    hostedChecks.evidence,
    "spec.publication.hostedChecks.evidence",
  );
  if (
    !spec.contextEvidence.some(
      (evidence) => evidence.path === hostedChecks.evidence.path,
    )
  )
    fail(
      "spec.publication.hostedChecks.evidence.path must also appear in contextEvidence",
    );

  object(spec.models, "spec.models");
  exactFields(spec.models, MODEL_KEYS, "spec.models");
  for (const key of MODEL_KEYS) string(spec.models[key], `spec.models.${key}`);
  for (const role of ROLES)
    if (!spec.models[role].startsWith("opencode-go/"))
      fail(`spec.models.${role} must use an opencode-go model ID`);
  return spec;
}
