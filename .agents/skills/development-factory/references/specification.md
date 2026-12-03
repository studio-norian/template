# Writing a Buildable Specification

## Evidence before design

Read the input, root/current-state indexes and affected source. Select relevant docs
by their read conditions; identify installed behavior, verification gaps and accepted
ADR constraints. Load implementation skills only when resolving a real contract.
Record paths/sections and what they establish, not a blanket list of every document.
If docs disagree with source, record the discrepancy and resolve it before assuming
either is the intended new requirement. Ask only questions that prevent a correct spec.

## Challenge before planning

A schema-valid spec can still encode the wrong problem. Before `plan`, the coordinator
maps every input clause to a criterion or explicit non-goal, verifies that each command
exists in `package.json` and `.agents/commands.md`, confirms each context evidence path
supports its claim, requires a concrete falsification case for every criterion, and
checks scope, assumptions and publication authority against actual configuration. Record
the challenge result; do not treat successful parsing as requirements validation.

## Required content

- Problem, user/actor and desired outcome; observed and expected behavior for defects.
- Current implementation evidence and relevant decisions, with source paths.
- Scope/non-goals, constraints, impacted routes/components/data/platform boundaries.
- Explicit assumptions and unresolved questions; blocking ambiguity prevents building.
- Acceptance criteria with stable IDs and observable success/failure cases.
- Ordered tasks with stable IDs, dependencies, owned paths and mapped criterion IDs.
- Per-task failing-test plan, expected RED reason and GREEN verification. Identify
  legitimate non-runtime tasks separately; no invented behavioral test for prose.
- UX flow including steps, empty/loading/error/recovery states and intended audience.
- UI relevance, routes, viewports, theme/localization/focus checks and visual evidence plan.
- Security/trust boundaries and affected data, native permissions, storage or network use.
- Verification commands, prerequisites, data migration/compatibility and rollout limits.
- Publication target and invocation authority, plus models/tool requirements for the run.

Make each task small enough for one testable contract. Describe outcomes and constraints,
not line-by-line code dictated before inspecting the system. Preserve KISS: no abstract
framework merely to satisfy a hypothetical future requirement. Use SOLID where it helps
real ownership, not as a mandate to add classes or layers.

Keep one run a cohesive publication unit. If the input contains independent deliverables
that project rules require in separate commits, propose separate sibling runs/specs before
building; the coordinator retains their IDs and combined request coverage. Dependent tasks
belonging to one coherent change may share a run. Do not approve a partially implemented
spec merely to split its final tree into intermediate commits.

## Handoff quality

Use [spec.json](../templates/spec.json) exactly: `schemaVersion: 1`; unknown fields
are rejected, including nested fields. `actor`, `problem`, `outcome`, `context` and
`compatibility` are nonempty strings. `scope`, `nonGoals` and `verification` are
nonempty string arrays; `assumptions` may be empty and `blockingQuestions` must be empty.
`contextEvidence` is a nonempty array of `{path, establishes}`; paths must exist inside
the repository, be relative and contain no traversal (including symlink escapes).

Criteria use unique `AC-*` IDs and `{id, given, when, then}`. Tasks use unique `T-*`
IDs and `{id, description, runtime, dependsOn, paths, criteria}`. Dependencies must
exist, be unique and acyclic; every criterion must map to a task. Paths are nonempty
relative path arrays without traversal. Runtime tasks add only
`testPlan: {command, args}`; non-runtime tasks instead add
`structuralPlan: {reason, command, args}`. Commands are executables plus string argument
arrays, not shell command strings; RED and GREEN must use that identical plan. The helper
rejects `pnpm`, `yarn`, `bun` and `corepack` package-manager selection, and validates
`npm run <script>` plans and `verification` entries against `package.json`. A plan must
name an existing script; when implementation introduces a new alias, plan the direct
executable for RED/GREEN and include the alias plus its inventory entry as a task. Do not
assume an alias that does not exist at planning time.
Runtime final `check` verification also uses that plan after GREEN, against the final
staged candidate; the candidate must supply its `verificationCaptureId`. A changed spec
hash or changed selected context content archives/resets capture slots in building
status; identical spec and context hashes preserve them. Context evidence must identify
regular tracked files matching the recorded baseline under Git's checkout conversions,
with no selected index or worktree changes. Manifests hash actual checkout bytes. After preparation,
planning inspects the run's assigned worktree, not another invoking checkout.

Required nested objects are `ux: {actor, steps, recovery, states}`,
`ui: {reason, routes, viewports, states}`, `security: {boundaries, checks}` and boolean
`uiRelevant`. UX/UI arrays may be empty; security arrays must not be empty.
`publication` contains `authorizedBy`, an existing configured `remote`, valid branch
`target`, and `hostedChecks: {state, required, evidence}`. State is `required` with
nonempty check names, or `not-configured` with `required: []`. Its evidence uses
`{path, establishes}` and that existing path must also occur in `contextEvidence`.
Inspect real configuration; the template's `not-configured` value is not a default verdict.
Planning freezes a hash of fetch/push URLs; changed URLs require invalidation/replanning.

The exact seven model keys are `specWriter`, `builder`, `security`, `ux`, `ui`,
`consistency`, `approver`. Reviewers require `opencode-go/` IDs; security may share
the builder's model and reasoning variant. Model diversity is only a recommendation.
Verifier/publisher profiles are executors, not extra keys in this schema. The
checked-in template mirrors the applied profiles and `test:factory` verifies them
together; saved specs remain historical evidence.

The builder must be able to implement without inventing requirements. The four reviewers
must be able to independently falsify a criterion. The approver must map each result to
a task/criterion and identify unverified scope. Include human-readable detail alongside
the helper's structured spec contract. A template that parses but contains vague goals
such as “works correctly” is not a completed spec.
